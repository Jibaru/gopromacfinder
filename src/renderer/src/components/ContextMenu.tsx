import { useEffect } from 'react'
import { useBrowser } from '@/stores/browser'
import { useUi } from '@/stores/ui'
import {
  copyToChosenFolder,
  copyToLibrary,
  createFolder,
  moveToChosenFolder,
  openEntry,
  openWithDefaultApp,
  requestDelete,
  revealInFinder
} from '@/lib/ops'

interface MenuItem {
  label: string
  danger?: boolean
  separatorBefore?: boolean
  action(): void
}

export function ContextMenu() {
  const menu = useUi((s) => s.contextMenu)
  const closeContextMenu = useUi((s) => s.closeContextMenu)
  const browser = useBrowser()

  useEffect(() => {
    if (!menu) return
    const close = () => closeContextMenu()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeContextMenu()
    }
    window.addEventListener('click', close)
    window.addEventListener('contextmenu', close)
    window.addEventListener('keydown', onKey)
    window.addEventListener('blur', close)
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('contextmenu', close)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('blur', close)
    }
  }, [menu, closeContextMenu])

  if (!menu) return null

  const caps = browser.capabilities[browser.root]
  const items: MenuItem[] = []

  if (menu.background) {
    if (caps?.canCreateFolder) items.push({ label: 'New Folder', action: () => void createFolder() })
    items.push({ label: 'Refresh', action: () => void browser.refresh() })
  } else {
    const entries = menu.entries
    const single = entries.length === 1 ? entries[0] : null
    const files = entries.filter((e) => e.kind !== 'folder')
    const isGoPro = entries[0].providerId === 'gopro'

    if (single) items.push({ label: single.kind === 'folder' ? 'Open' : 'Preview', action: () => openEntry(single) })
    if (single && single.kind !== 'folder' && caps?.canReveal)
      items.push({ label: 'Quick Look', action: () => void window.gpf.fs.quickLook('library', single.path) })
    if (single && single.kind !== 'folder')
      items.push({ label: 'Open in Default App', action: () => openWithDefaultApp(single) })
    if (single && caps?.canReveal) items.push({ label: 'Reveal in Finder', action: () => revealInFinder(single) })

    if (files.length > 0) {
      if (isGoPro)
        items.push({
          separatorBefore: true,
          label: `Copy to Library${files.length > 1 ? ` (${files.length} files)` : ''}`,
          action: () => void copyToLibrary(files)
        })
      items.push({ label: 'Copy to…', separatorBefore: !isGoPro, action: () => void copyToChosenFolder(files) })
    }
    if (caps?.canMove) items.push({ label: 'Move to…', action: () => void moveToChosenFolder(entries) })
    if (single && caps?.canRename && !single.chapters)
      items.push({ label: 'Rename', action: () => browser.setRenaming(single.path) })

    items.push({
      separatorBefore: true,
      label: caps?.deleteIsPermanent
        ? `Delete${entries.length > 1 ? ` ${entries.length} Items` : ''}…`
        : `Move to Trash${entries.length > 1 ? ` (${entries.length})` : ''}`,
      danger: true,
      action: () => requestDelete(entries)
    })
  }

  const style: React.CSSProperties = {
    left: Math.min(menu.x, window.innerWidth - 220),
    top: Math.min(menu.y, window.innerHeight - items.length * 30 - 20)
  }

  return (
    <div className="context-menu" style={style} onClick={(e) => e.stopPropagation()}>
      {items.map((item, i) => (
        <div key={i}>
          {item.separatorBefore && i > 0 && <div className="menu-separator" />}
          <button
            className={`menu-item ${item.danger ? 'danger' : ''}`}
            onClick={() => {
              closeContextMenu()
              item.action()
            }}
          >
            {item.label}
          </button>
        </div>
      ))}
    </div>
  )
}
