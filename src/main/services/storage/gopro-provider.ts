import type { Capabilities, FsEntry } from '@shared/types'
import { kindForFileName } from '@shared/types'
import type { GoProConnection } from '../gopro/connection'
import type { GoProMediaFile } from '../gopro/client'
import { CapabilityError, type ReadSource, type StorageProvider } from './provider'

const MEDIA_LIST_TTL_MS = 3000

/** Read/delete-only view of the camera via the Open GoPro wired API. */
export class GoProProvider implements StorageProvider {
  readonly id = 'gopro' as const
  private cache: { at: number; files: GoProMediaFile[] } | null = null

  constructor(private readonly connection: GoProConnection) {}

  capabilities(): Capabilities {
    return {
      canRename: false,
      canMove: false,
      canCreateFolder: false,
      canReveal: false,
      deleteIsPermanent: true
    }
  }

  private requireClient() {
    const client = this.connection.client
    if (!client) throw new Error('GoPro is not connected')
    return client
  }

  private async files(): Promise<GoProMediaFile[]> {
    if (this.cache && Date.now() - this.cache.at < MEDIA_LIST_TTL_MS) return this.cache.files
    const files = await this.requireClient().mediaList()
    this.cache = { at: Date.now(), files }
    return files
  }

  invalidate(): void {
    this.cache = null
  }

  private toEntry(f: GoProMediaFile): FsEntry {
    return {
      providerId: this.id,
      path: `${f.directory}/${f.name}`,
      name: f.name,
      kind: kindForFileName(f.name),
      size: f.size,
      mtimeMs: f.mtimeMs
    }
  }

  async list(dir: string): Promise<FsEntry[]> {
    const files = await this.files()
    if (dir === '') {
      const byDir = new Map<string, { count: number; mtimeMs: number }>()
      for (const f of files) {
        const agg = byDir.get(f.directory) ?? { count: 0, mtimeMs: 0 }
        agg.count += 1
        agg.mtimeMs = Math.max(agg.mtimeMs, f.mtimeMs)
        byDir.set(f.directory, agg)
      }
      return [...byDir.entries()].map(([name, agg]) => ({
        providerId: this.id,
        path: name,
        name,
        kind: 'folder',
        size: agg.count,
        mtimeMs: agg.mtimeMs
      }))
    }
    return files.filter((f) => f.directory === dir).map((f) => this.toEntry(f))
  }

  async search(query: string): Promise<FsEntry[]> {
    const q = query.toLowerCase()
    return (await this.files()).filter((f) => f.name.toLowerCase().includes(q)).map((f) => this.toEntry(f))
  }

  async remove(paths: string[]): Promise<void> {
    const client = this.requireClient()
    for (const path of paths) {
      await client.deleteFile(path)
    }
    this.invalidate()
  }

  rename(): Promise<void> {
    throw new CapabilityError(this.id, 'rename')
  }

  move(): Promise<void> {
    throw new CapabilityError(this.id, 'move')
  }

  createFolder(): Promise<void> {
    throw new CapabilityError(this.id, 'creating folders')
  }

  openRead(path: string, signal?: AbortSignal): Promise<ReadSource> {
    return this.requireClient().openRead(path, signal)
  }
}
