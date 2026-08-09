import { app } from 'electron'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Settings } from '@shared/types'

export class SettingsService {
  private readonly file = path.join(app.getPath('userData'), 'settings.json')
  private settings: Settings

  constructor() {
    this.settings = this.load()
    this.ensureLibraryExists()
  }

  private load(): Settings {
    const defaults: Settings = { libraryPath: path.join(os.homedir(), 'Movies', 'GoPro') }
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8')) as Partial<Settings>
      return { ...defaults, ...raw }
    } catch {
      return defaults
    }
  }

  get(): Settings {
    return this.settings
  }

  setLibraryPath(libraryPath: string): Settings {
    this.settings = { ...this.settings, libraryPath }
    fs.mkdirSync(path.dirname(this.file), { recursive: true })
    fs.writeFileSync(this.file, JSON.stringify(this.settings, null, 2))
    this.ensureLibraryExists()
    return this.settings
  }

  ensureLibraryExists(): void {
    fs.mkdirSync(this.settings.libraryPath, { recursive: true })
  }
}
