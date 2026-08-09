import type { GpfApi } from '@shared/api'

declare global {
  interface Window {
    gpf: GpfApi
  }
}

export {}
