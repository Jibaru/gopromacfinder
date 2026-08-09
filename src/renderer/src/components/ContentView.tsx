import { useBrowser, displayedEntries } from '@/stores/browser'
import { useGoPro } from '@/stores/gopro'
import { useUi } from '@/stores/ui'
import { FileColumns } from './FileColumns'
import { FileGrid } from './FileGrid'
import { FileList } from './FileList'

export function ContentView() {
  const browser = useBrowser()
  const connected = useGoPro((s) => s.status.connected)
  const openContextMenu = useUi((s) => s.openContextMenu)
  const displayed = displayedEntries(browser)
  const searching = browser.searchResults !== null

  const onBackgroundClick = () => browser.setSelection([], null)
  const onBackgroundContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    openContextMenu({ x: e.clientX, y: e.clientY, entries: [], background: true })
  }

  let body: React.ReactNode
  if (browser.root === 'gopro' && !connected) {
    body = (
      <div className="empty-state">
        <div className="empty-title">GoPro disconnected</div>
        <div className="empty-detail">
          Plug the camera in via USB, or join its Wi-Fi network (Preferences → Wireless Connections on
          the camera shows the SSID and password).
        </div>
      </div>
    )
  } else if (browser.error) {
    body = (
      <div className="empty-state">
        <div className="empty-title">Something went wrong</div>
        <div className="empty-detail">{browser.error}</div>
        <button className="link-button" onClick={() => void browser.refresh()}>
          Try again
        </button>
      </div>
    )
  } else if (browser.loading && displayed.length === 0) {
    body = <div className="empty-state dimmed">Loading…</div>
  } else if (displayed.length === 0) {
    body = (
      <div className="empty-state dimmed">
        {searching ? `No results for “${browser.query}”` : 'This folder is empty'}
      </div>
    )
  } else if (browser.viewMode === 'columns' && !searching) {
    body = <FileColumns />
  } else if (browser.viewMode === 'grid' || browser.viewMode === 'columns') {
    // search results always render flat — column view has no folder hierarchy to show
    body = <FileGrid displayed={displayed} searching={searching} />
  } else {
    body = <FileList displayed={displayed} searching={searching} />
  }

  return (
    <main className="content" onClick={onBackgroundClick} onContextMenu={onBackgroundContextMenu}>
      {body}
    </main>
  )
}
