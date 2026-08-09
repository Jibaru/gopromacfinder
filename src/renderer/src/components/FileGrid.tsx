import type { FsEntry } from '@shared/types'
import { useBrowser } from '@/stores/browser'
import { Thumb } from './Thumb'
import { RenameInput, parentCaption, useEntryHandlers } from './entry-shared'

function GridTile({ entry, displayed, showCaption }: { entry: FsEntry; displayed: FsEntry[]; showCaption: boolean }) {
  const selected = useBrowser((s) => s.selection.includes(entry.path))
  const renaming = useBrowser((s) => s.renaming === entry.path)
  const { dropTarget, handlers } = useEntryHandlers(entry, displayed)
  const caption = showCaption ? parentCaption(entry) : null

  return (
    <div className={`grid-tile ${selected ? 'selected' : ''} ${dropTarget ? 'drop-target' : ''}`} {...handlers}>
      <div className="grid-thumb">
        <Thumb entry={entry} size={72} />
        {entry.chapters && <span className="chapter-badge">{entry.chapters.length}×</span>}
      </div>
      {renaming ? (
        <RenameInput entry={entry} />
      ) : (
        <div className="grid-name" title={entry.name}>
          {entry.name}
        </div>
      )}
      {caption && <div className="grid-caption">{caption}</div>}
    </div>
  )
}

export function FileGrid({ displayed, searching }: { displayed: FsEntry[]; searching: boolean }) {
  return (
    <div className="file-grid">
      {displayed.map((entry) => (
        <GridTile key={entry.path} entry={entry} displayed={displayed} showCaption={searching} />
      ))}
    </div>
  )
}
