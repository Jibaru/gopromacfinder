import type {
  Capabilities,
  CollisionPolicy,
  FsEntry,
  GoProStatus,
  ProviderId,
  Settings,
  TransferItem,
  TransferProgress
} from './types'

/** The API the preload script exposes to the renderer as `window.gpf`. */
export interface GpfApi {
  settings: {
    get(): Promise<Settings>
    chooseLibraryFolder(): Promise<Settings>
  }
  gopro: {
    getStatus(): Promise<GoProStatus>
    onStatus(cb: (status: GoProStatus) => void): () => void
  }
  fs: {
    list(providerId: ProviderId, dir: string): Promise<FsEntry[]>
    search(providerId: ProviderId, query: string): Promise<FsEntry[]>
    capabilities(providerId: ProviderId): Promise<Capabilities>
    remove(providerId: ProviderId, paths: string[]): Promise<void>
    rename(providerId: ProviderId, path: string, newName: string): Promise<void>
    move(providerId: ProviderId, paths: string[], destDir: string): Promise<void>
    createFolder(providerId: ProviderId, parentDir: string, name: string): Promise<void>
    open(providerId: ProviderId, path: string): Promise<void>
    reveal(providerId: ProviderId, path: string): Promise<void>
    localThumbnail(path: string): Promise<string | null>
    /** Begin a native OS drag of library files so they can be dropped in Finder. */
    startDrag(providerId: ProviderId, paths: string[]): Promise<void>
    /** Open the native macOS Quick Look panel for a library file. */
    quickLook(providerId: ProviderId, path: string): Promise<void>
    /** Copy external files (absolute paths) into a library folder. */
    importFiles(absPaths: string[], destRelDir: string): Promise<void>
  }
  native: {
    /** Resolve a dropped File object to its absolute path (preload-local, no IPC). */
    pathForFile(file: File): string
  }
  dialog: {
    chooseFolder(defaultPath?: string): Promise<string | null>
  }
  transfer: {
    /** Returns the names among `items` that already exist in `destDir` (absolute path). */
    check(items: TransferItem[], destDir: string): Promise<string[]>
    start(items: TransferItem[], destDir: string, policies: Record<string, CollisionPolicy>): Promise<string>
    cancel(jobId: string): Promise<void>
    onProgress(cb: (progress: TransferProgress) => void): () => void
  }
}

export const IPC = {
  settingsGet: 'settings:get',
  settingsChooseLibrary: 'settings:choose-library',
  goproStatus: 'gopro:get-status',
  goproStatusEvent: 'gopro:status',
  fsList: 'fs:list',
  fsSearch: 'fs:search',
  fsCapabilities: 'fs:capabilities',
  fsRemove: 'fs:remove',
  fsRename: 'fs:rename',
  fsMove: 'fs:move',
  fsCreateFolder: 'fs:create-folder',
  fsOpen: 'fs:open',
  fsReveal: 'fs:reveal',
  fsLocalThumbnail: 'fs:local-thumbnail',
  fsStartDrag: 'fs:start-drag',
  fsQuickLook: 'fs:quick-look',
  fsImportFiles: 'fs:import-files',
  dialogChooseFolder: 'dialog:choose-folder',
  transferCheck: 'transfer:check',
  transferStart: 'transfer:start',
  transferCancel: 'transfer:cancel',
  transferProgressEvent: 'transfer:progress'
} as const
