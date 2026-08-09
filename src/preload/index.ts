import { contextBridge, ipcRenderer, webUtils } from 'electron'
import { IPC, type GpfApi } from '@shared/api'
import type { GoProStatus, TransferProgress } from '@shared/types'

function subscribe<T>(channel: string) {
  return (cb: (payload: T) => void): (() => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: T): void => cb(payload)
    ipcRenderer.on(channel, listener)
    return () => ipcRenderer.removeListener(channel, listener)
  }
}

const api: GpfApi = {
  settings: {
    get: () => ipcRenderer.invoke(IPC.settingsGet),
    chooseLibraryFolder: () => ipcRenderer.invoke(IPC.settingsChooseLibrary)
  },
  gopro: {
    getStatus: () => ipcRenderer.invoke(IPC.goproStatus),
    onStatus: subscribe<GoProStatus>(IPC.goproStatusEvent)
  },
  fs: {
    list: (providerId, dir) => ipcRenderer.invoke(IPC.fsList, providerId, dir),
    search: (providerId, query) => ipcRenderer.invoke(IPC.fsSearch, providerId, query),
    capabilities: (providerId) => ipcRenderer.invoke(IPC.fsCapabilities, providerId),
    remove: (providerId, paths) => ipcRenderer.invoke(IPC.fsRemove, providerId, paths),
    rename: (providerId, path, newName) => ipcRenderer.invoke(IPC.fsRename, providerId, path, newName),
    move: (providerId, paths, destDir) => ipcRenderer.invoke(IPC.fsMove, providerId, paths, destDir),
    createFolder: (providerId, parentDir, name) =>
      ipcRenderer.invoke(IPC.fsCreateFolder, providerId, parentDir, name),
    open: (providerId, path) => ipcRenderer.invoke(IPC.fsOpen, providerId, path),
    reveal: (providerId, path) => ipcRenderer.invoke(IPC.fsReveal, providerId, path),
    localThumbnail: (path) => ipcRenderer.invoke(IPC.fsLocalThumbnail, path),
    startDrag: (providerId, paths) => ipcRenderer.invoke(IPC.fsStartDrag, providerId, paths),
    quickLook: (providerId, path) => ipcRenderer.invoke(IPC.fsQuickLook, providerId, path),
    importFiles: (absPaths, destRelDir) => ipcRenderer.invoke(IPC.fsImportFiles, absPaths, destRelDir)
  },
  native: {
    pathForFile: (file) => webUtils.getPathForFile(file)
  },
  dialog: {
    chooseFolder: (defaultPath) => ipcRenderer.invoke(IPC.dialogChooseFolder, defaultPath)
  },
  transfer: {
    check: (items, destDir) => ipcRenderer.invoke(IPC.transferCheck, items, destDir),
    start: (items, destDir, policies) => ipcRenderer.invoke(IPC.transferStart, items, destDir, policies),
    cancel: (jobId) => ipcRenderer.invoke(IPC.transferCancel, jobId),
    onProgress: subscribe<TransferProgress>(IPC.transferProgressEvent)
  }
}

contextBridge.exposeInMainWorld('gpf', api)
