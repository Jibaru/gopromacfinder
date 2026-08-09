import { create } from 'zustand'

export interface ColumnWidths {
  date: number
  size: number
  kind: number
}

interface LayoutStore {
  sidebarWidth: number
  columns: ColumnWidths
  setSidebarWidth(width: number): void
  setColumnWidth(key: keyof ColumnWidths, width: number): void
}

const STORAGE_KEY = 'gpf-layout'

const DEFAULTS = { sidebarWidth: 210, columns: { date: 170, size: 90, kind: 90 } }

const LIMITS: Record<'sidebar' | keyof ColumnWidths, [number, number]> = {
  sidebar: [170, 420],
  date: [110, 320],
  size: [60, 200],
  kind: [60, 240]
}

const clamp = (value: number, [min, max]: [number, number]): number => Math.min(max, Math.max(min, value))

function load(): typeof DEFAULTS {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<typeof DEFAULTS>
    return {
      sidebarWidth: clamp(raw.sidebarWidth ?? DEFAULTS.sidebarWidth, LIMITS.sidebar),
      columns: { ...DEFAULTS.columns, ...raw.columns }
    }
  } catch {
    return DEFAULTS
  }
}

export const useLayout = create<LayoutStore>((set, get) => {
  const persist = (): void => {
    const { sidebarWidth, columns } = get()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ sidebarWidth, columns }))
  }
  return {
    ...load(),
    setSidebarWidth: (width) => {
      set({ sidebarWidth: clamp(width, LIMITS.sidebar) })
      persist()
    },
    setColumnWidth: (key, width) => {
      set((s) => ({ columns: { ...s.columns, [key]: clamp(width, LIMITS[key]) } }))
      persist()
    }
  }
})
