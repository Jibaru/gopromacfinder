import type { Readable } from 'node:stream'
import type { Capabilities, FsEntry, ProviderId } from '@shared/types'

export interface ReadSource {
  stream: Readable
  size: number
}

/**
 * A browsable file source. Paths are provider-relative ('' = root).
 * Operations a provider cannot physically perform throw CapabilityError;
 * the UI never offers them because it renders from capabilities().
 */
export interface StorageProvider {
  readonly id: ProviderId
  capabilities(): Capabilities
  list(dir: string): Promise<FsEntry[]>
  search(query: string): Promise<FsEntry[]>
  remove(paths: string[]): Promise<void>
  rename(path: string, newName: string): Promise<void>
  move(paths: string[], destDir: string): Promise<void>
  createFolder(parentDir: string, name: string): Promise<void>
  openRead(path: string, signal?: AbortSignal): Promise<ReadSource>
}

export class CapabilityError extends Error {
  constructor(providerId: ProviderId, operation: string) {
    super(`Provider "${providerId}" does not support ${operation}`)
  }
}
