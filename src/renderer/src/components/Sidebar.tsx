import { useState } from 'react'
import { useBrowser } from '@/stores/browser'
import { useGoPro } from '@/stores/gopro'
import { useSettings } from '@/stores/settings'
import { useLayout } from '@/stores/layout'
import { useUi } from '@/stores/ui'
import { dropIntoLibraryFolder, hasDragData } from '@/lib/drag'
import { CameraDot } from './icons'

export function Sidebar() {
  const { root, navigate } = useBrowser()
  const status = useGoPro((s) => s.status)
  const { settings, chooseLibraryFolder } = useSettings()
  const showToast = useUi((s) => s.showToast)
  const sidebarWidth = useLayout((s) => s.sidebarWidth)
  const [libraryDropTarget, setLibraryDropTarget] = useState(false)

  const selectGoPro = () => {
    if (!status.connected) {
      showToast('No GoPro detected. Plug it in via USB, or join the camera’s Wi-Fi network.')
      return
    }
    navigate('gopro', '')
  }

  return (
    <aside className="sidebar" style={{ width: sidebarWidth }}>
      <div className="sidebar-drag-region" />
      <div className="sidebar-section">Locations</div>

      <button
        className={`sidebar-item ${root === 'gopro' ? 'active' : ''} ${status.connected ? '' : 'dimmed'}`}
        onClick={selectGoPro}
      >
        <CameraDot connected={status.connected} />
        <span className="sidebar-label">{status.modelName ?? 'GoPro'}</span>
        {!status.connected && <span className="sidebar-hint">off</span>}
      </button>

      <button
        className={`sidebar-item ${root === 'library' ? 'active' : ''} ${libraryDropTarget ? 'drop-target' : ''}`}
        onClick={() => navigate('library', '')}
        onDragOver={(e) => {
          if (!hasDragData(e)) return
          e.preventDefault()
          setLibraryDropTarget(true)
        }}
        onDragLeave={() => setLibraryDropTarget(false)}
        onDrop={(e) => {
          e.preventDefault()
          setLibraryDropTarget(false)
          void dropIntoLibraryFolder(e, '')
        }}
      >
        <span className="sidebar-emoji" aria-hidden>
          🎞️
        </span>
        <span className="sidebar-label">Library</span>
      </button>

      <div className="sidebar-footer">
        <div className="sidebar-path" title={settings?.libraryPath ?? ''}>
          {settings?.libraryPath.replace(/^\/Users\/[^/]+/, '~') ?? ''}
        </div>
        <button className="link-button" onClick={() => void chooseLibraryFolder()}>
          Change…
        </button>
      </div>
    </aside>
  )
}
