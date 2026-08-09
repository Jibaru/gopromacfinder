import { app, BrowserWindow } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

export const SPLASH_MIN_MS = 900

function iconSvg(): string {
  try {
    return fs.readFileSync(path.join(app.getAppPath(), 'build', 'icon.svg'), 'utf8')
  } catch {
    return ''
  }
}

/** Small frameless splash shown while the main window loads. */
export function createSplash(): BrowserWindow {
  const splash = new BrowserWindow({
    width: 360,
    height: 300,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: true,
    webPreferences: { sandbox: true, contextIsolation: true }
  })

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; height: 100%; background: transparent; }
  .card {
    height: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    border-radius: 26px;
    background: rgba(28, 28, 31, 0.94);
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    color: #f5f5f7;
    -webkit-user-select: none;
  }
  .icon { width: 128px; height: 128px; }
  .icon svg { width: 100%; height: 100%; }
  .title { font-size: 17px; font-weight: 600; letter-spacing: 0.2px; }
  .hint { font-size: 12px; color: #98989d; animation: pulse 1.4s ease-in-out infinite; }
  @keyframes pulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
</style></head>
<body><div class="card">
  <div class="icon">${iconSvg()}</div>
  <div class="title">GoPro Finder</div>
  <div class="hint">Looking for your GoPro…</div>
</div></body></html>`

  void splash.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
  return splash
}
