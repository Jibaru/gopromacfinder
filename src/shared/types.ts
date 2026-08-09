export type ProviderId = 'gopro' | 'library'

export type EntryKind = 'folder' | 'video' | 'photo' | 'other'

/** A file or folder inside a provider. `path` is always provider-relative ('' = root). */
export interface FsEntry {
  providerId: ProviderId
  path: string
  name: string
  kind: EntryKind
  size: number
  mtimeMs: number
  /**
   * When set, this entry represents a chaptered GoPro recording (GX01xxxx, GX02xxxx, …)
   * shown as one clip: `path`/`name` are the first chapter's, `size` is the total,
   * and operations apply to every chapter listed here.
   */
  chapters?: FsEntry[]
}

/** What operations a provider physically supports. The UI renders from this, never from the provider id. */
export interface Capabilities {
  canRename: boolean
  canMove: boolean
  canCreateFolder: boolean
  canReveal: boolean
  deleteIsPermanent: boolean
}

export interface GoProStatus {
  connected: boolean
  baseUrl: string | null
  modelName: string | null
  serialNumber: string | null
}

export type CollisionPolicy = 'keep-both' | 'replace' | 'skip'

export interface TransferItem {
  providerId: ProviderId
  path: string
  name: string
  size: number
}

export type TransferState = 'running' | 'done' | 'error' | 'cancelled'

export interface TransferProgress {
  jobId: string
  state: TransferState
  label: string
  currentFile: string
  fileIndex: number
  fileCount: number
  bytesDone: number
  bytesTotal: number
  error?: string
}

export interface Settings {
  libraryPath: string
}

export const VIDEO_EXTENSIONS = new Set(['mp4', 'mov', '360', 'avi', 'm4v'])
export const PHOTO_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gpr', 'heic', 'webp', 'gif', 'raw', 'dng'])

export function kindForFileName(name: string): EntryKind {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (VIDEO_EXTENSIONS.has(ext)) return 'video'
  if (PHOTO_EXTENSIONS.has(ext)) return 'photo'
  return 'other'
}

export function goproMediaUrl(baseUrl: string, path: string): string {
  return `${baseUrl}/videos/DCIM/${path.split('/').map(encodeURIComponent).join('/')}`
}

/** The GoPro firmware 400s on %2F — keep slashes literal, encode each segment. */
export function goproApiPath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/')
}

export function goproThumbnailUrl(baseUrl: string, path: string): string {
  return `${baseUrl}/gopro/media/thumbnail?path=${goproApiPath(path)}`
}

export function goproScreennailUrl(baseUrl: string, path: string): string {
  return `${baseUrl}/gopro/media/screennail?path=${goproApiPath(path)}`
}

export function localMediaUrl(path: string): string {
  return `gpmedia://local/${path.split('/').map(encodeURIComponent).join('/')}`
}
