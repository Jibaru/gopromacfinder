import type { FsEntry, TransferItem } from '@shared/types'
import { useBrowser } from '@/stores/browser'
import { useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { expandChapters } from '@/lib/chapters'

/**
 * All user-triggered file operations live here, so components stay declarative
 * and every action funnels errors into the same toast.
 */

function toast(message: string): void {
  useUi.getState().showToast(message)
}

async function guarded(action: () => Promise<void>): Promise<void> {
  try {
    await action()
  } catch (err) {
    toast(String(err instanceof Error ? err.message : err))
  }
}

function toTransferItems(entries: FsEntry[]): TransferItem[] {
  return expandChapters(entries)
    .filter((e) => e.kind !== 'folder')
    .map((e) => ({ providerId: e.providerId, path: e.path, name: e.name, size: e.size }))
}

function libraryPath(): string {
  const settings = useSettings.getState().settings
  if (!settings) throw new Error('Settings not loaded yet')
  return settings.libraryPath
}

export function openEntry(entry: FsEntry): void {
  const browser = useBrowser.getState()
  if (entry.kind === 'folder') {
    browser.navigate(entry.providerId, entry.path)
  } else if (entry.kind === 'video' || entry.kind === 'photo') {
    browser.setPreview(entry)
  } else {
    void guarded(() => window.gpf.fs.open(entry.providerId, entry.path))
  }
}

export function openWithDefaultApp(entry: FsEntry): void {
  void guarded(() => window.gpf.fs.open(entry.providerId, entry.path))
}

export function revealInFinder(entry: FsEntry): void {
  void guarded(() => window.gpf.fs.reveal(entry.providerId, entry.path))
}

/** Copy files into an absolute local folder, asking about collisions first. */
export async function copyTo(entries: FsEntry[], destDir: string): Promise<void> {
  await guarded(async () => {
    const items = toTransferItems(entries)
    if (items.length === 0) return
    const collisions = await window.gpf.transfer.check(items, destDir)
    if (collisions.length > 0) {
      useUi.getState().askCollision({ items, destDir, collisions })
    } else {
      await window.gpf.transfer.start(items, destDir, {})
    }
  })
}

export async function copyToLibrary(entries: FsEntry[]): Promise<void> {
  await copyTo(entries, libraryPath())
}

/** Copy into a library-relative folder (used by drag & drop onto folders). */
export async function copyToLibraryFolder(entries: FsEntry[], destRel: string): Promise<void> {
  const base = libraryPath()
  await copyTo(entries, destRel === '' ? base : `${base}/${destRel}`)
}

export async function copyToChosenFolder(entries: FsEntry[]): Promise<void> {
  const dest = await window.gpf.dialog.chooseFolder()
  if (dest) await copyTo(entries, dest)
}

/** Move library entries into a library-relative folder. */
export async function moveWithinLibrary(entries: FsEntry[], destRel: string): Promise<void> {
  await guarded(async () => {
    const paths = expandChapters(entries)
      .map((e) => e.path)
      .filter((p) => p !== destRel)
    if (paths.length === 0) return
    await window.gpf.fs.move('library', paths, destRel)
    await useBrowser.getState().refresh()
  })
}

export async function moveToChosenFolder(entries: FsEntry[]): Promise<void> {
  const base = libraryPath()
  const dest = await window.gpf.dialog.chooseFolder(base)
  if (!dest) return
  if (dest !== base && !dest.startsWith(base + '/')) {
    toast('Move destination must be inside the Library')
    return
  }
  await moveWithinLibrary(entries, dest === base ? '' : dest.slice(base.length + 1))
}

/** Delete entries; camera deletions are irreversible so they go through a confirm dialog. */
export function requestDelete(entries: FsEntry[]): void {
  if (entries.length === 0) return
  const caps = useBrowser.getState().capabilities[entries[0].providerId]
  if (caps?.deleteIsPermanent) {
    useUi.getState().askDeleteConfirm(entries)
  } else {
    void performDelete(entries)
  }
}

export async function performDelete(entries: FsEntry[]): Promise<void> {
  await guarded(async () => {
    await window.gpf.fs.remove(
      entries[0].providerId,
      expandChapters(entries).map((e) => e.path)
    )
    useBrowser.getState().setSelection([])
    await useBrowser.getState().refresh()
  })
}

export async function renameEntry(entry: FsEntry, newName: string): Promise<void> {
  const browser = useBrowser.getState()
  browser.setRenaming(null)
  if (newName === entry.name || newName.trim() === '') return
  await guarded(async () => {
    await window.gpf.fs.rename(entry.providerId, entry.path, newName.trim())
    await browser.refresh()
  })
}

export async function createFolder(): Promise<void> {
  const browser = useBrowser.getState()
  await guarded(async () => {
    for (let i = 1; i <= 50; i++) {
      const name = i === 1 ? 'untitled folder' : `untitled folder ${i}`
      try {
        await window.gpf.fs.createFolder(browser.root, browser.path, name)
        await browser.refresh()
        return
      } catch {
        // name taken — try the next one
      }
    }
    throw new Error('Could not create a new folder')
  })
}
