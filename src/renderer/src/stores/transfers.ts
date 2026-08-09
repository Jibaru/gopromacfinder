import { create } from 'zustand'
import type { TransferProgress } from '@shared/types'
import { useBrowser } from './browser'

interface TransferStore {
  jobs: Record<string, TransferProgress>
  init(): void
  dismiss(jobId: string): void
  cancel(jobId: string): Promise<void>
}

export const useTransfers = create<TransferStore>((set) => ({
  jobs: {},
  init: () => {
    window.gpf.transfer.onProgress((progress) => {
      set((s) => ({ jobs: { ...s.jobs, [progress.jobId]: progress } }))
      if (progress.state === 'done') {
        // A finished copy may have landed in the folder being viewed.
        const browser = useBrowser.getState()
        if (browser.root === 'library') void browser.refresh()
      }
    })
  },
  dismiss: (jobId) =>
    set((s) => {
      const jobs = { ...s.jobs }
      delete jobs[jobId]
      return { jobs }
    }),
  cancel: async (jobId) => {
    await window.gpf.transfer.cancel(jobId)
  }
}))
