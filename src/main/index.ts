import { app, BrowserWindow, protocol, shell } from 'electron'
import path from 'node:path'
import { GoProConnection } from './services/gopro/connection'
import { SettingsService } from './services/settings'
import { GoProProvider } from './services/storage/gopro-provider'
import { LocalProvider } from './services/storage/local-provider'
import { TransferService } from './services/transfer'
import { registerIpc } from './ipc'
import { registerMediaProtocol } from './media-protocol'
import { createSplash, SPLASH_MIN_MS } from './splash'
import { IPC } from '@shared/api'

if (process.env['GPF_DEBUG_PORT']) {
  app.commandLine.appendSwitch('remote-debugging-port', process.env['GPF_DEBUG_PORT'])
}

protocol.registerSchemesAsPrivileged([
  { scheme: 'gpmedia', privileges: { secure: true, supportFetchAPI: true, stream: true } }
])

function broadcast(channel: string, payload: unknown): void {
  for (const win of BrowserWindow.getAllWindows()) {
    win.webContents.send(channel, payload)
  }
}

function createWindow(withSplash: boolean): void {
  const splash = withSplash ? createSplash() : null
  const splashShownAt = Date.now()

  const win = new BrowserWindow({
    width: 1150,
    height: 740,
    minWidth: 820,
    minHeight: 500,
    show: false,
    titleBarStyle: 'hiddenInset',
    vibrancy: 'sidebar',
    visualEffectState: 'active',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })

  win.once('ready-to-show', () => {
    const reveal = (): void => {
      splash?.close()
      win.show()
    }
    if (splash) {
      setTimeout(reveal, Math.max(0, SPLASH_MIN_MS - (Date.now() - splashShownAt)))
    } else {
      reveal()
    }
  })
  win.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    void win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    void win.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

void app.whenReady().then(() => {
  // Composition root: every service is constructed and wired here, nowhere else.
  const settings = new SettingsService()
  const connection = new GoProConnection()
  const goproProvider = new GoProProvider(connection)
  const localProvider = new LocalProvider(settings)
  const transfers = new TransferService(
    (id) => (id === 'gopro' ? goproProvider : localProvider),
    connection,
    (progress) => broadcast(IPC.transferProgressEvent, progress),
    async (abs) => {
      const error = await shell.openPath(abs)
      if (error) throw new Error(error)
    }
  )

  connection.on('status', (status) => broadcast(IPC.goproStatusEvent, status))
  connection.start()

  try {
    app.dock?.setIcon(path.join(app.getAppPath(), 'build', 'icon.png'))
  } catch {
    // cosmetic only — never block startup on the dock icon
  }

  registerMediaProtocol(localProvider)
  registerIpc({ settings, connection, goproProvider, localProvider, transfers })
  createWindow(true)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow(false)
  })
})

app.on('window-all-closed', () => {
  app.quit()
})
