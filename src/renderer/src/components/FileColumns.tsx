import { useEffect, useMemo, useState } from 'react'
import type { FsEntry } from '@shared/types'
import { useBrowser } from '@/stores/browser'
import { useUi } from '@/stores/ui'
import { groupChapters } from '@/lib/chapters'
import { openEntry } from '@/lib/ops'
import { formatBytes, formatDate, kindLabel } from '@/lib/format'
import { Thumb } from './Thumb'
import { ChevronIcon } from './icons'

function sortEntries(entries: FsEntry[]): FsEntry[] {
  return [...groupChapters(entries)].sort((a, b) => {
    if ((a.kind === 'folder') !== (b.kind === 'folder')) return a.kind === 'folder' ? -1 : 1
    return a.name.localeCompare(b.name, undefined, { numeric: true })
  })
}

function ColumnRow({ entry, selected, dir }: { entry: FsEntry; selected: boolean; dir: string }) {
  const browser = useBrowser()
  const openContextMenu = useUi((s) => s.openContextMenu)

  const onClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (entry.kind === 'folder') {
      browser.navigate(browser.root, entry.path)
    } else {
      if (dir !== browser.path) browser.navigate(browser.root, dir)
      browser.setSelection([entry.path], entry.path)
    }
  }

  const onContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    browser.setSelection([entry.path], entry.path)
    openContextMenu({ x: e.clientX, y: e.clientY, entries: [entry], background: false })
  }

  return (
    <button
      className={`column-row ${selected ? 'selected' : ''}`}
      onClick={onClick}
      onDoubleClick={() => openEntry(entry)}
      onContextMenu={onContextMenu}
    >
      <Thumb entry={entry} size={20} />
      <span className="column-row-name" title={entry.name}>
        {entry.name}
        {entry.chapters && <span className="chapter-badge inline">{entry.chapters.length}×</span>}
      </span>
      {entry.kind === 'folder' && (
        <span className="column-chevron">
          <ChevronIcon direction="right" />
        </span>
      )}
    </button>
  )
}

export function FileColumns() {
  const { root, path, entries, selection } = useBrowser()
  const [lists, setLists] = useState<Record<string, FsEntry[]>>({})

  // '' plus every ancestor of the current path, in order — one column each.
  const dirs = useMemo(() => {
    const segs = path === '' ? [] : path.split('/')
    return ['', ...segs.map((_, i) => segs.slice(0, i + 1).join('/'))]
  }, [path])

  useEffect(() => {
    let alive = true
    void Promise.all(
      dirs.map(async (d) => [d, await window.gpf.fs.list(root, d).catch(() => [] as FsEntry[])] as const)
    ).then((pairs) => {
      if (alive) setLists(Object.fromEntries(pairs))
    })
    return () => {
      alive = false
    }
    // `entries` in deps keeps ancestor columns fresh after refresh() (copy/delete/rename).
  }, [root, dirs, entries])

  const segs = path === '' ? [] : path.split('/')
  const selectedEntry =
    selection.length === 1
      ? sortEntries(lists[path] ?? []).find((e) => e.path === selection[0] && e.kind !== 'folder')
      : undefined

  return (
    <div className="file-columns">
      {dirs.map((dir, i) => {
        const selectedName = i < segs.length ? segs[i] : undefined
        return (
          <div className="column" key={`${root}:${dir}`}>
            {sortEntries(lists[dir] ?? []).map((entry) => (
              <ColumnRow
                key={entry.path}
                entry={entry}
                dir={dir}
                selected={entry.name === selectedName || (dir === path && selection.includes(entry.path))}
              />
            ))}
          </div>
        )
      })}
      {selectedEntry && (
        <div className="column column-preview">
          <div className="column-preview-thumb">
            <Thumb entry={selectedEntry} size={150} />
          </div>
          <div className="column-preview-name">{selectedEntry.name}</div>
          <div className="column-preview-meta">
            {kindLabel(selectedEntry.kind)}
            {selectedEntry.chapters && ` · ${selectedEntry.chapters.length} chapters`}
            <br />
            {formatBytes(selectedEntry.size)}
            <br />
            {formatDate(selectedEntry.mtimeMs)}
          </div>
          <button className="button" onClick={() => openEntry(selectedEntry)}>
            {selectedEntry.kind === 'video' || selectedEntry.kind === 'photo' ? 'Preview' : 'Open'}
          </button>
        </div>
      )}
    </div>
  )
}
