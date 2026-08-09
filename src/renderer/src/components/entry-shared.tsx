import { useEffect, useRef, useState } from 'react'
import type { FsEntry } from '@shared/types'
import { useBrowser } from '@/stores/browser'
import { useUi } from '@/stores/ui'
import { clickSelect, selectedEntries } from '@/lib/selection'
import { dropIntoLibraryFolder, hasDragData, setDragData } from '@/lib/drag'
import { expandChapters } from '@/lib/chapters'
import { openEntry, renameEntry } from '@/lib/ops'

/** Interaction props shared by grid tiles and list rows. */
export function useEntryHandlers(entry: FsEntry, displayed: FsEntry[]) {
  const openContextMenu = useUi((s) => s.openContextMenu)
  const setSelection = useBrowser((s) => s.setSelection)
  const [dropTarget, setDropTarget] = useState(false)
  const isDroppableFolder = entry.kind === 'folder' && entry.providerId === 'library'

  return {
    dropTarget,
    handlers: {
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation()
        clickSelect(entry, displayed, e)
      },
      onDoubleClick: () => openEntry(entry),
      onContextMenu: (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        let targets = selectedEntries(displayed)
        if (!targets.some((t) => t.path === entry.path)) {
          targets = [entry]
          setSelection([entry.path], entry.path)
        }
        openContextMenu({ x: e.clientX, y: e.clientY, entries: targets, background: false })
      },
      draggable: true,
      onDragStart: (e: React.DragEvent) => {
        let targets = selectedEntries(displayed)
        if (!targets.some((t) => t.path === entry.path)) targets = [entry]
        if (entry.providerId === 'library') {
          // Native OS drag: the files can be dropped straight into Finder
          // (and land back in our own drop targets as dataTransfer.files).
          e.preventDefault()
          void window.gpf.fs.startDrag(
            'library',
            expandChapters(targets).map((t) => t.path)
          )
        } else {
          setDragData(e, targets)
        }
      },
      onDragOver: (e: React.DragEvent) => {
        if (!isDroppableFolder || !hasDragData(e)) return
        e.preventDefault()
        e.stopPropagation()
        setDropTarget(true)
      },
      onDragLeave: () => setDropTarget(false),
      onDrop: (e: React.DragEvent) => {
        if (!isDroppableFolder) return
        e.preventDefault()
        e.stopPropagation()
        setDropTarget(false)
        void dropIntoLibraryFolder(e, entry.path)
      }
    }
  }
}

/** Inline rename input, Finder-style: pre-selects the name without its extension. */
export function RenameInput({ entry }: { entry: FsEntry }) {
  const ref = useRef<HTMLInputElement>(null)
  const setRenaming = useBrowser((s) => s.setRenaming)

  useEffect(() => {
    const input = ref.current
    if (!input) return
    input.focus()
    const dot = entry.name.lastIndexOf('.')
    input.setSelectionRange(0, dot > 0 ? dot : entry.name.length)
  }, [entry.name])

  return (
    <input
      ref={ref}
      className="rename-input"
      defaultValue={entry.name}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Enter') void renameEntry(entry, e.currentTarget.value)
        if (e.key === 'Escape') setRenaming(null)
      }}
      onBlur={(e) => void renameEntry(entry, e.currentTarget.value)}
    />
  )
}

/** For search results: the folder a hit lives in, shown as a caption. */
export function parentCaption(entry: FsEntry): string | null {
  const idx = entry.path.lastIndexOf('/')
  if (idx <= 0) return null
  return entry.path.slice(0, idx)
}
