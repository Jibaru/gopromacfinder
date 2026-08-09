import type { FsEntry } from '@shared/types'
import { useBrowser, type SortKey } from '@/stores/browser'
import { formatBytes, formatDate, kindLabel } from '@/lib/format'
import { Thumb } from './Thumb'
import { RenameInput, parentCaption, useEntryHandlers } from './entry-shared'

function HeaderCell({ label, sortKey, className }: { label: string; sortKey: SortKey; className: string }) {
  const { sortKey: activeKey, sortDir, setSort } = useBrowser()
  const active = activeKey === sortKey
  return (
    <button className={`list-header-cell ${className} ${active ? 'active' : ''}`} onClick={() => setSort(sortKey)}>
      {label}
      {active && <span className="sort-arrow">{sortDir === 'asc' ? '▲' : '▼'}</span>}
    </button>
  )
}

function ListRow({
  entry,
  displayed,
  index,
  searching
}: {
  entry: FsEntry
  displayed: FsEntry[]
  index: number
  searching: boolean
}) {
  const selected = useBrowser((s) => s.selection.includes(entry.path))
  const renaming = useBrowser((s) => s.renaming === entry.path)
  const { dropTarget, handlers } = useEntryHandlers(entry, displayed)
  const caption = searching ? parentCaption(entry) : null
  const isGoProFolder = entry.providerId === 'gopro' && entry.kind === 'folder'

  return (
    <div
      className={`list-row ${selected ? 'selected' : ''} ${index % 2 === 1 ? 'alt' : ''} ${dropTarget ? 'drop-target' : ''}`}
      {...handlers}
    >
      <div className="list-cell cell-name">
        <Thumb entry={entry} size={22} />
        {renaming ? (
          <RenameInput entry={entry} />
        ) : (
          <span className="list-name" title={entry.name}>
            {entry.name}
            {caption && <span className="list-caption"> — {caption}</span>}
          </span>
        )}
      </div>
      <div className="list-cell cell-date">{formatDate(entry.mtimeMs)}</div>
      <div className="list-cell cell-size">
        {entry.kind === 'folder' ? (isGoProFolder ? `${entry.size} items` : '—') : formatBytes(entry.size)}
      </div>
      <div className="list-cell cell-kind">{kindLabel(entry.kind)}</div>
    </div>
  )
}

export function FileList({ displayed, searching }: { displayed: FsEntry[]; searching: boolean }) {
  return (
    <div className="file-list">
      <div className="list-header">
        <HeaderCell label="Name" sortKey="name" className="cell-name" />
        <HeaderCell label="Date Modified" sortKey="mtimeMs" className="cell-date" />
        <HeaderCell label="Size" sortKey="size" className="cell-size" />
        <HeaderCell label="Kind" sortKey="kind" className="cell-kind" />
      </div>
      {displayed.map((entry, i) => (
        <ListRow key={entry.path} entry={entry} displayed={displayed} index={i} searching={searching} />
      ))}
    </div>
  )
}
