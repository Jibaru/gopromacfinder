import type { FsEntry } from '@shared/types'
import { useBrowser } from '@/stores/browser'
import { useSettings } from '@/stores/settings'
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
  return e.dataTransfer.types.includes(MIME) || e.dataTransfer.types.includes('Files')
}

/**
 * Drop onto a library folder (destRel '' = library root).
 * - GoPro entries (internal drag) copy from the camera
 * - Native file drags of library files move within the library
 * - Native file drags from outside (e.g. Finder) import copies
 */
export async function dropIntoLibraryFolder(e: React.DragEvent, destRel: string): Promise<void> {
  const entries = getDragData(e)
  if (entries && entries.length > 0) {
    if (entries[0].providerId === 'gopro') {
      await copyToLibraryFolder(entries, destRel)
    } else {
      await moveWithinLibrary(entries, destRel)
    }
    return
  }

  const files = [...e.dataTransfer.files]
  if (files.length === 0) return
  const root = useSettings.getState().settings?.libraryPath
  if (!root) return
  const absPaths = files.map((f) => window.gpf.native.pathForFile(f))

  const inside = absPaths.filter((p) => p === root || p.startsWith(root + '/'))
  const outside = absPaths.filter((p) => !inside.includes(p))

  if (inside.length > 0) {
    const rels = inside.map((p) => (p === root ? '' : p.slice(root.length + 1))).filter((r) => r !== '')
    const fake: FsEntry[] = rels.map((rel) => ({
      providerId: 'library',
      path: rel,
      name: rel.split('/').pop() ?? rel,
      kind: 'other',
      size: 0,
      mtimeMs: 0
    }))
    await moveWithinLibrary(fake, destRel)
  }
  if (outside.length > 0) {
    await window.gpf.fs.importFiles(outside, destRel)
    await useBrowser.getState().refresh()
  }
}
