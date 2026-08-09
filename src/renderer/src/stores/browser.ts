import { create } from 'zustand'
import type { Capabilities, FsEntry, ProviderId } from '@shared/types'
import { groupChapters } from '@/lib/chapters'

export type ViewMode = 'grid' | 'list' | 'columns'
export type SortKey = 'name' | 'mtimeMs' | 'size' | 'kind'

interface Location {
  root: ProviderId
  path: string
}

interface BrowserStore {
  root: ProviderId
  path: string
  history: Location[]
  future: Location[]
  entries: FsEntry[]
  capabilities: Partial<Record<ProviderId, Capabilities>>
  loading: boolean
  error: string | null
  query: string
  searchResults: FsEntry[] | null
  viewMode: ViewMode
  sortKey: SortKey
  sortDir: 'asc' | 'desc'
  selection: string[]
  selectionAnchor: string | null
  renaming: string | null
  preview: FsEntry | null

  navigate(root: ProviderId, path: string): void
  back(): void
  forward(): void
  refresh(): Promise<void>
  setQuery(query: string): void
  runSearch(query: string): Promise<void>
  setViewMode(mode: ViewMode): void
  setSort(key: SortKey): void
  setSelection(selection: string[], anchor?: string | null): void
  setRenaming(path: string | null): void
  setPreview(entry: FsEntry | null): void
}

export const useBrowser = create<BrowserStore>((set, get) => ({
  root: 'library',
  path: '',
  history: [],
  future: [],
  entries: [],
  capabilities: {},
  loading: false,
  error: null,
  query: '',
  searchResults: null,
  viewMode: 'grid',
  sortKey: 'name',
  sortDir: 'asc',
  selection: [],
  selectionAnchor: null,
  renaming: null,
  preview: null,

  navigate: (root, path) => {
    const state = get()
    set({
      history: [...state.history, { root: state.root, path: state.path }],
      future: [],
      root,
      path,
      query: '',
      searchResults: null,
      selection: [],
      selectionAnchor: null,
      renaming: null
    })
    void get().refresh()
  },

  back: () => {
    const state = get()
    const prev = state.history.at(-1)
    if (!prev) return
    set({
      history: state.history.slice(0, -1),
      future: [{ root: state.root, path: state.path }, ...state.future],
      root: prev.root,
      path: prev.path,
      query: '',
      searchResults: null,
      selection: [],
      selectionAnchor: null
    })
    void get().refresh()
  },

  forward: () => {
    const state = get()
    const next = state.future[0]
    if (!next) return
    set({
      history: [...state.history, { root: state.root, path: state.path }],
      future: state.future.slice(1),
      root: next.root,
      path: next.path,
      query: '',
      searchResults: null,
      selection: [],
      selectionAnchor: null
    })
    void get().refresh()
  },

  refresh: async () => {
    const { root, path, capabilities } = get()
    set({ loading: true, error: null })
    try {
      const [entries, caps] = await Promise.all([
        window.gpf.fs.list(root, path),
        capabilities[root] ? Promise.resolve(capabilities[root]!) : window.gpf.fs.capabilities(root)
      ])
      const alive = new Set(entries.map((e) => e.path))
      set((s) => ({
        entries,
        capabilities: { ...s.capabilities, [root]: caps },
        loading: false,
        selection: s.selection.filter((p) => alive.has(p))
      }))
    } catch (err) {
      set({ entries: [], loading: false, error: String(err) })
    }
  },

  setQuery: (query) => {
    set({ query })
    if (query.trim() === '') set({ searchResults: null })
  },

  runSearch: async (query) => {
    const { root } = get()
    if (query.trim() === '') {
      set({ searchResults: null })
      return
    }
    set({ loading: true })
    try {
      const searchResults = await window.gpf.fs.search(root, query.trim())
      if (get().query === query) set({ searchResults, loading: false, selection: [] })
    } catch (err) {
      set({ searchResults: [], loading: false, error: String(err) })
    }
  },

  setViewMode: (viewMode) => set({ viewMode }),

  setSort: (key) => {
    const { sortKey, sortDir } = get()
    if (key === sortKey) {
      set({ sortDir: sortDir === 'asc' ? 'desc' : 'asc' })
    } else {
      set({ sortKey: key, sortDir: 'asc' })
    }
  },

  setSelection: (selection, anchor) =>
    set((s) => ({ selection, selectionAnchor: anchor === undefined ? s.selectionAnchor : anchor })),
  setRenaming: (renaming) => set({ renaming }),
  setPreview: (preview) => set({ preview })
}))

/** Entries as currently displayed: search results when searching, else the folder, chapter-grouped and sorted. */
export function displayedEntries(s: Pick<BrowserStore, 'entries' | 'searchResults' | 'sortKey' | 'sortDir'>): FsEntry[] {
  const source = groupChapters(s.searchResults ?? s.entries)
  const dir = s.sortDir === 'asc' ? 1 : -1
  return [...source].sort((a, b) => {
    if ((a.kind === 'folder') !== (b.kind === 'folder')) return a.kind === 'folder' ? -1 : 1
    switch (s.sortKey) {
      case 'mtimeMs':
        return (a.mtimeMs - b.mtimeMs) * dir
      case 'size':
        return (a.size - b.size) * dir
      case 'kind':
        return a.kind.localeCompare(b.kind) * dir || a.name.localeCompare(b.name)
      default:
        return a.name.localeCompare(b.name, undefined, { numeric: true }) * dir
    }
  })
}
