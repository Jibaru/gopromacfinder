import type { FsEntry } from '@shared/types'

/**
 * GoPro splits long recordings into chapter files sharing one clip number:
 * GX010214.MP4, GX020214.MP4, … (GX/GH prefix + 2-digit chapter + 4-digit clip).
 * Group them into a single displayed clip whose operations cover every chapter.
 */
const CHAPTER_RE = /^(GX|GH)(\d{2})(\d{4})\.(MP4|360)$/i

interface ChapterMatch {
  entry: FsEntry
  chapter: number
}

function parentDir(path: string): string {
  const idx = path.lastIndexOf('/')
  return idx === -1 ? '' : path.slice(0, idx)
}

export function groupChapters(entries: FsEntry[]): FsEntry[] {
  const groups = new Map<string, ChapterMatch[]>()
  for (const entry of entries) {
    const m = CHAPTER_RE.exec(entry.name)
    if (!m) continue
    const key = `${parentDir(entry.path)}|${m[1].toUpperCase()}|${m[3]}|${m[4].toUpperCase()}`
    const list = groups.get(key) ?? []
    list.push({ entry, chapter: Number(m[2]) })
    groups.set(key, list)
  }

  const merged = new Map<string, FsEntry>() // first-chapter path -> merged entry
  const swallowed = new Set<string>() // non-primary chapter paths to drop
  for (const list of groups.values()) {
    if (list.length < 2) continue
    list.sort((a, b) => a.chapter - b.chapter)
    const chapters = list.map((c) => c.entry)
    const primary = chapters[0]
    merged.set(primary.path, {
      ...primary,
      size: chapters.reduce((sum, c) => sum + c.size, 0),
      mtimeMs: Math.max(...chapters.map((c) => c.mtimeMs)),
      chapters
    })
    for (const c of chapters.slice(1)) swallowed.add(c.path)
  }

  if (merged.size === 0) return entries
  return entries.filter((e) => !swallowed.has(e.path)).map((e) => merged.get(e.path) ?? e)
}

/** Expand grouped clips back into their underlying chapter files for file operations. */
export function expandChapters(entries: FsEntry[]): FsEntry[] {
  return entries.flatMap((e) => e.chapters ?? [e])
}
