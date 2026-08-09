import { create } from 'zustand'
import type { Settings } from '@shared/types'

interface SettingsStore {
  settings: Settings | null
  load(): Promise<void>
  chooseLibraryFolder(): Promise<void>
}

export const useSettings = create<SettingsStore>((set) => ({
  settings: null,
  load: async () => {
    set({ settings: await window.gpf.settings.get() })
  },
  chooseLibraryFolder: async () => {
    set({ settings: await window.gpf.settings.chooseLibraryFolder() })
  }
}))
