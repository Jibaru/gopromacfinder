import { shell } from 'electron'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import type { Capabilities, FsEntry } from '@shared/types'
import { kindForFileName } from '@shared/types'
import type { SettingsService } from '../settings'
import { type ReadSource, type StorageProvider } from './provider'

const SEARCH_MAX_DEPTH = 12

/** Full-featured provider over the local Library folder. */
export class LocalProvider implements StorageProvider {
  readonly id = 'library' as const

  constructor(private readonly settings: SettingsService) {}

  capabilities(): Capabilities {
    return {
      canRename: true,
      canMove: true,
      canCreateFolder: true,
      canReveal: true,
      deleteIsPermanent: false
    }
  }

  private root(): string {
    return this.settings.get().libraryPath
  }

  /** Resolve a provider-relative path to an absolute one, refusing traversal outside the library. */
  toAbsolute(rel: string): string {
    const root = this.root()
    const abs = path.resolve(root, rel)
    if (abs !== root && !abs.startsWith(root + path.sep)) {
      throw new Error(`Path escapes the library: ${rel}`)
    }
    return abs
  }

  private async entryFor(rel: string, name: string): Promise<FsEntry | null> {
    try {
      const stat = await fsp.stat(this.toAbsolute(rel))
      return {
        providerId: this.id,
        path: rel,
        name,
        kind: stat.isDirectory() ? 'folder' : kindForFileName(name),
        size: stat.size,
        mtimeMs: stat.mtimeMs
      }
    } catch {
      return null // broken symlink or vanished file — skip it
    }
  }

  async list(dir: string): Promise<FsEntry[]> {
    this.settings.ensureLibraryExists()
    const names = await fsp.readdir(this.toAbsolute(dir))
    const entries = await Promise.all(
      names.filter((n) => !n.startsWith('.')).map((n) => this.entryFor(dir === '' ? n : `${dir}/${n}`, n))
    )
    return entries.filter((e): e is FsEntry => e !== null)
  }

  async search(query: string): Promise<FsEntry[]> {
    const q = query.toLowerCase()
    const results: FsEntry[] = []
    const walk = async (dir: string, depth: number): Promise<void> => {
      if (depth > SEARCH_MAX_DEPTH) return
      const entries = await this.list(dir)
      for (const entry of entries) {
        if (entry.name.toLowerCase().includes(q)) results.push(entry)
        if (entry.kind === 'folder') await walk(entry.path, depth + 1)
      }
    }
    await walk('', 0)
    return results
  }

  async remove(paths: string[]): Promise<void> {
    for (const rel of paths) {
      await shell.trashItem(this.toAbsolute(rel))
    }
  }

  async rename(rel: string, newName: string): Promise<void> {
    if (!newName || newName.includes('/') || newName.includes('\0')) {
      throw new Error(`Invalid name: ${newName}`)
    }
    const abs = this.toAbsolute(rel)
    const dest = path.join(path.dirname(abs), newName)
    if (fs.existsSync(dest)) throw new Error(`"${newName}" already exists`)
    await fsp.rename(abs, dest)
  }

  async move(paths: string[], destDir: string): Promise<void> {
    const destAbs = this.toAbsolute(destDir)
    for (const rel of paths) {
      const abs = this.toAbsolute(rel)
      const dest = path.join(destAbs, path.basename(abs))
      if (abs === dest) continue
      if (fs.existsSync(dest)) throw new Error(`"${path.basename(abs)}" already exists in the destination`)
      await fsp.rename(abs, dest)
    }
  }

  /** Copy external files into a library folder, auto-renaming on collision. */
  async importFiles(absPaths: string[], destRelDir: string): Promise<void> {
    const destDir = this.toAbsolute(destRelDir)
    for (const src of absPaths) {
      let dest = path.join(destDir, path.basename(src))
      const ext = path.extname(dest)
      const base = path.basename(dest, ext)
      for (let i = 2; fs.existsSync(dest); i++) {
        dest = path.join(destDir, `${base} ${i}${ext}`)
      }
      await fsp.copyFile(src, dest)
    }
  }

  async createFolder(parentDir: string, name: string): Promise<void> {
    if (!name || name.includes('/')) throw new Error(`Invalid folder name: ${name}`)
    await fsp.mkdir(path.join(this.toAbsolute(parentDir), name))
  }

  async openRead(rel: string): Promise<ReadSource> {
    const abs = this.toAbsolute(rel)
    const stat = await fsp.stat(abs)
    return { stream: fs.createReadStream(abs), size: stat.size }
  }

  async openExternal(rel: string): Promise<void> {
    const error = await shell.openPath(this.toAbsolute(rel))
    if (error) throw new Error(error)
  }

  reveal(rel: string): void {
    shell.showItemInFolder(this.toAbsolute(rel))
  }
}
