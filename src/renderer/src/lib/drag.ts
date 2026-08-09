import type { FsEntry } from '@shared/types'
import { copyToLibraryFolder, moveWithinLibrary } from './ops'

const MIME = 'application/x-gpf-entries'

export function setDragData(e: React.DragEvent, entries: FsEntry[]): void {
  e.dataTransfer.setData(MIME, JSON.stringify(entries))
  e.dataTransfer.effectAllowed = 'copyMove'
}

export function getDragData(e: React.DragEvent): FsEntry[] | null {
  const raw = e.dataTransfer.getData(MIME)
  if (!raw) return null
  try {
    return JSON.parse(raw) as FsEntry[]
  } catch {
    return null
  }
}

export function hasDragData(e: React.DragEvent): boolean {
  return e.dataTransfer.types.includes(MIME)
}

/** Drop onto a library folder (destRel '' = library root): GoPro items copy, library items move. */
export async function dropIntoLibraryFolder(e: React.DragEvent, destRel: string): Promise<void> {
  const entries = getDragData(e)
  if (!entries || entries.length === 0) return
  if (entries[0].providerId === 'gopro') {
    await copyToLibraryFolder(entries, destRel)
  } else {
    await moveWithinLibrary(entries, destRel)
  }
}
