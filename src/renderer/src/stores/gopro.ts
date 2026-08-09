import { create } from 'zustand'
import type { GoProStatus } from '@shared/types'

interface GoProStore {
  status: GoProStatus
  init(): Promise<void>
}

export const useGoPro = create<GoProStore>((set) => ({
  status: { connected: false, baseUrl: null, modelName: null, serialNumber: null },
  init: async () => {
    window.gpf.gopro.onStatus((status) => set({ status }))
    set({ status: await window.gpf.gopro.getStatus() })
  }
}))
