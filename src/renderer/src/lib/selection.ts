import type { FsEntry } from '@shared/types'
import { useBrowser } from '@/stores/browser'

/** Finder-style click selection: plain click, cmd-toggle, shift-range. */
export function clickSelect(entry: FsEntry, displayed: FsEntry[], e: React.MouseEvent): void {
  const { selection, selectionAnchor, setSelection } = useBrowser.getState()
  if (e.metaKey) {
    const next = selection.includes(entry.path)
      ? selection.filter((p) => p !== entry.path)
      : [...selection, entry.path]
    setSelection(next, entry.path)
  } else if (e.shiftKey && selectionAnchor) {
    const paths = displayed.map((d) => d.path)
    const a = paths.indexOf(selectionAnchor)
    const b = paths.indexOf(entry.path)
    if (a === -1 || b === -1) {
      setSelection([entry.path], entry.path)
    } else {
      setSelection(paths.slice(Math.min(a, b), Math.max(a, b) + 1))
    }
  } else {
    setSelection([entry.path], entry.path)
  }
}

export function selectedEntries(displayed: FsEntry[]): FsEntry[] {
  const { selection } = useBrowser.getState()
  const set = new Set(selection)
  return displayed.filter((e) => set.has(e.path))
}
