import { useEffect, useRef } from 'react'
import { useBrowser } from '@/stores/browser'
import { useGoPro } from '@/stores/gopro'
import { ChevronIcon, ColumnViewIcon, GridViewIcon, ListViewIcon, SearchIcon } from './icons'

export function Toolbar() {
  const { root, path, history, future, back, forward, query, setQuery, runSearch, viewMode, setViewMode } =
    useBrowser()
  const modelName = useGoPro((s) => s.status.modelName)
  const searchDebounce = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(searchDebounce.current), [])

  const title =
    path === ''
      ? root === 'gopro'
        ? (modelName ?? 'GoPro')
        : 'Library'
      : (path.split('/').pop() ?? path)

  const onQueryChange = (value: string) => {
    setQuery(value)
    clearTimeout(searchDebounce.current)
    searchDebounce.current = setTimeout(() => void runSearch(value), 250)
  }

  return (
    <header className="toolbar">
      <div className="toolbar-nav">
        <button className="tool-button" disabled={history.length === 0} onClick={back} title="Back">
          <ChevronIcon direction="left" />
        </button>
        <button className="tool-button" disabled={future.length === 0} onClick={forward} title="Forward">
          <ChevronIcon direction="right" />
        </button>
      </div>
      <div className="toolbar-title">{title}</div>
      <div className="toolbar-spacer" />
      <div className="segmented">
        <button
          className={`segment ${viewMode === 'grid' ? 'active' : ''}`}
          onClick={() => setViewMode('grid')}
          title="Icon view"
        >
          <GridViewIcon />
        </button>
        <button
          className={`segment ${viewMode === 'list' ? 'active' : ''}`}
          onClick={() => setViewMode('list')}
          title="List view"
        >
          <ListViewIcon />
        </button>
        <button
          className={`segment ${viewMode === 'columns' ? 'active' : ''}`}
          onClick={() => setViewMode('columns')}
          title="Column view"
        >
          <ColumnViewIcon />
        </button>
      </div>
      <div className="search-field">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        {query && (
          <button className="search-clear" onClick={() => onQueryChange('')} title="Clear">
            ×
          </button>
        )}
      </div>
    </header>
  )
}
