import { app, BrowserWindow, dialog, ipcMain, nativeImage } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { IPC } from '@shared/api'
import type { CollisionPolicy, ProviderId, TransferItem } from '@shared/types'
import type { GoProConnection } from './services/gopro/connection'
import type { SettingsService } from './services/settings'
import type { GoProProvider } from './services/storage/gopro-provider'
import type { LocalProvider } from './services/storage/local-provider'
import type { StorageProvider } from './services/storage/provider'
import { localThumbnail } from './services/thumbnails'
import type { TransferService } from './services/transfer'

interface Services {
  settings: SettingsService
  connection: GoProConnection
  goproProvider: GoProProvider
  localProvider: LocalProvider
  transfers: TransferService
}

export function registerIpc({ settings, connection, goproProvider, localProvider, transfers }: Services): void {
  const providerFor = (id: ProviderId): StorageProvider => {
    if (id === 'gopro') return goproProvider
    if (id === 'library') return localProvider
    throw new Error(`Unknown provider: ${String(id)}`)
  }

  ipcMain.handle(IPC.settingsGet, () => settings.get())

  ipcMain.handle(IPC.settingsChooseLibrary, async () => {
    const result = await dialog.showOpenDialog({
      title: 'Choose Library Folder',
      defaultPath: settings.get().libraryPath,
      properties: ['openDirectory', 'createDirectory']
    })
    const chosen = result.filePaths[0]
    return chosen ? settings.setLibraryPath(chosen) : settings.get()
  })

  ipcMain.handle(IPC.goproStatus, () => connection.current)

  ipcMain.handle(IPC.fsList, (_e, providerId: ProviderId, dir: string) => providerFor(providerId).list(dir))

  ipcMain.handle(IPC.fsSearch, (_e, providerId: ProviderId, query: string) =>
    providerFor(providerId).search(query)
  )

  ipcMain.handle(IPC.fsCapabilities, (_e, providerId: ProviderId) => providerFor(providerId).capabilities())

  ipcMain.handle(IPC.fsRemove, (_e, providerId: ProviderId, paths: string[]) =>
    providerFor(providerId).remove(paths)
  )

  ipcMain.handle(IPC.fsRename, (_e, providerId: ProviderId, p: string, newName: string) =>
    providerFor(providerId).rename(p, newName)
  )

  ipcMain.handle(IPC.fsMove, (_e, providerId: ProviderId, paths: string[], destDir: string) =>
    providerFor(providerId).move(paths, destDir)
  )

  ipcMain.handle(IPC.fsCreateFolder, (_e, providerId: ProviderId, parentDir: string, name: string) =>
    providerFor(providerId).createFolder(parentDir, name)
  )

  ipcMain.handle(IPC.fsOpen, async (_e, providerId: ProviderId, p: string) => {
    if (providerId === 'library') {
      await localProvider.openExternal(p)
      return
    }
    // Camera files must land on disk before macOS can open them.
    const tempDir = path.join(app.getPath('temp'), 'gopromacfinder')
    const name = path.basename(p)
    const entries = await goproProvider.search(name)
    const entry = entries.find((e) => e.path === p)
    if (!entry) throw new Error(`File not found on camera: ${p}`)
    const tempFile = path.join(tempDir, name)
    if (fs.existsSync(tempFile) && fs.statSync(tempFile).size === entry.size) {
      const { shell } = await import('electron')
      const err = await shell.openPath(tempFile)
      if (err) throw new Error(err)
      return
    }
    const item: TransferItem = { providerId: 'gopro', path: p, name, size: entry.size }
    transfers.start([item], tempDir, { [name]: 'replace' }, { openAfter: true, label: `Opening ${name}` })
  })

  ipcMain.handle(IPC.fsReveal, (_e, providerId: ProviderId, p: string) => {
    if (providerId !== 'library') throw new Error('Reveal is only available for library files')
    localProvider.reveal(p)
  })

  ipcMain.handle(IPC.fsLocalThumbnail, (_e, p: string) => localThumbnail(localProvider.toAbsolute(p)))

  let dragIcon: Electron.NativeImage | null = null
  ipcMain.handle(IPC.fsStartDrag, (e, providerId: ProviderId, paths: string[]) => {
    if (providerId !== 'library') throw new Error('Native drag is only available for library files')
    dragIcon ??= nativeImage
      .createFromPath(path.join(app.getAppPath(), 'build', 'icon.png'))
      .resize({ width: 64, height: 64 })
    const absPaths = paths.map((p) => localProvider.toAbsolute(p))
    e.sender.startDrag({ file: absPaths[0], files: absPaths, icon: dragIcon })
  })

  ipcMain.handle(IPC.fsImportFiles, (_e, absPaths: string[], destRelDir: string) =>
    localProvider.importFiles(absPaths, destRelDir)
  )

  ipcMain.handle(IPC.fsQuickLook, (e, providerId: ProviderId, p: string) => {
    if (providerId !== 'library') throw new Error('Quick Look is only available for library files')
    const abs = localProvider.toAbsolute(p)
    BrowserWindow.fromWebContents(e.sender)?.previewFile(abs, path.basename(abs))
  })

  ipcMain.handle(IPC.dialogChooseFolder, async (_e, defaultPath?: string) => {
    const result = await dialog.showOpenDialog({
      defaultPath: defaultPath ?? settings.get().libraryPath,
      properties: ['openDirectory', 'createDirectory']
    })
    return result.filePaths[0] ?? null
  })

  ipcMain.handle(IPC.transferCheck, (_e, items: TransferItem[], destDir: string) =>
    transfers.check(items, destDir)
  )

  ipcMain.handle(
    IPC.transferStart,
    (_e, items: TransferItem[], destDir: string, policies: Record<string, CollisionPolicy>) =>
      transfers.start(items, destDir, policies)
  )

  ipcMain.handle(IPC.transferCancel, (_e, jobId: string) => transfers.cancel(jobId))
}
