import { useEffect, useRef } from 'react'
import { useBrowser, displayedEntries } from '@/stores/browser'
import { useGoPro } from '@/stores/gopro'
import { useSettings } from '@/stores/settings'
import { useTransfers } from '@/stores/transfers'
import { useLayout } from '@/stores/layout'
import { selectedEntries } from '@/lib/selection'
import { openEntry, requestDelete } from '@/lib/ops'
import { startHorizontalDrag } from '@/lib/resize'
import { Sidebar } from '@/components/Sidebar'
import { Toolbar } from '@/components/Toolbar'
import { ContentView } from '@/components/ContentView'
import { PathBar } from '@/components/PathBar'
import { PreviewOverlay } from '@/components/PreviewOverlay'
import { TransfersPanel } from '@/components/TransfersPanel'
import { ContextMenu } from '@/components/ContextMenu'
import { CollisionDialog, DeleteConfirmDialog, Toast } from '@/components/Dialogs'

export default function App() {
  const connected = useGoPro((s) => s.status.connected)
  const autoSwitched = useRef(false)

  useEffect(() => {
    void useSettings.getState().load()
    void useGoPro.getState().init()
    useTransfers.getState().init()
    void useBrowser.getState().refresh()
  }, [])

  // First camera appearance jumps to it; later reconnects just refresh the view.
  useEffect(() => {
    const browser = useBrowser.getState()
    if (connected) {
      if (!autoSwitched.current) {
        autoSwitched.current = true
        browser.navigate('gopro', '')
      } else if (browser.root === 'gopro') {
        void browser.refresh()
      }
    }
  }, [connected])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return
      const browser = useBrowser.getState()
      const displayed = displayedEntries(browser)

      if (e.metaKey && e.key === 'a') {
        e.preventDefault()
        browser.setSelection(displayed.map((d) => d.path))
      } else if ((e.metaKey && e.key === 'Backspace') || e.key === 'Delete') {
        e.preventDefault()
        requestDelete(selectedEntries(displayed))
      } else if (e.key === ' ') {
        const first = selectedEntries(displayed).find((s) => s.kind !== 'folder')
        if (first) {
          e.preventDefault()
          if (first.providerId === 'library') {
            // Native macOS Quick Look for anything on disk
            void window.gpf.fs.quickLook('library', first.path)
          } else if (first.kind === 'video' || first.kind === 'photo') {
            browser.setPreview(first)
          }
        }
      } else if (e.key === 'Enter') {
        const selected = selectedEntries(displayed)
        if (selected.length === 1 && browser.capabilities[browser.root]?.canRename) {
          e.preventDefault()
          browser.setRenaming(selected[0].path)
        }
      } else if (e.key === 'Escape') {
        browser.setSelection([], null)
      } else if (e.metaKey && e.key === 'ArrowDown') {
        const selected = selectedEntries(displayed)
        if (selected.length === 1) openEntry(selected[0])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="app">
      <Sidebar />
      <div
        className="sidebar-resizer"
        onMouseDown={(e) => {
          const base = useLayout.getState().sidebarWidth
          startHorizontalDrag(e, (dx) => useLayout.getState().setSidebarWidth(base + dx))
        }}
      />
      <div className="main-pane">
        <Toolbar />
        <ContentView />
        <PathBar />
      </div>
      <PreviewOverlay />
      <TransfersPanel />
      <ContextMenu />
      <DeleteConfirmDialog />
      <CollisionDialog />
      <Toast />
    </div>
  )
}
