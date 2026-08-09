import { useBrowser, displayedEntries } from '@/stores/browser'
import { useGoPro } from '@/stores/gopro'

export function PathBar() {
  const browser = useBrowser()
  const modelName = useGoPro((s) => s.status.modelName)
  const displayed = displayedEntries(browser)

  const rootName = browser.root === 'gopro' ? (modelName ?? 'GoPro') : 'Library'
  const segments = browser.path === '' ? [] : browser.path.split('/')

  return (
    <footer className="path-bar">
      <div className="path-segments">
        <button className="path-segment" onClick={() => browser.navigate(browser.root, '')}>
          {rootName}
        </button>
        {segments.map((segment, i) => (
          <span key={i} className="path-piece">
            <span className="path-sep">›</span>
            <button
              className="path-segment"
              onClick={() => browser.navigate(browser.root, segments.slice(0, i + 1).join('/'))}
            >
              {segment}
            </button>
          </span>
        ))}
      </div>
      <div className="path-status">
        {displayed.length} item{displayed.length === 1 ? '' : 's'}
        {browser.selection.length > 0 && ` · ${browser.selection.length} selected`}
      </div>
    </footer>
  )
}
