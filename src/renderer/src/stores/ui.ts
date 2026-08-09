import { create } from 'zustand'
import type { CollisionPolicy, FsEntry, TransferItem } from '@shared/types'

export interface ContextMenuState {
  x: number
  y: number
  entries: FsEntry[]
  background: boolean
}

export interface CollisionRequest {
  items: TransferItem[]
  destDir: string
  collisions: string[]
}

interface UiStore {
  contextMenu: ContextMenuState | null
  deleteConfirm: FsEntry[] | null
  collision: CollisionRequest | null
  toast: string | null

  openContextMenu(state: ContextMenuState): void
  closeContextMenu(): void
  askDeleteConfirm(entries: FsEntry[]): void
  closeDeleteConfirm(): void
  askCollision(request: CollisionRequest): void
  resolveCollision(policies: Record<string, CollisionPolicy> | null): Promise<void>
  showToast(message: string): void
}

let toastTimer: ReturnType<typeof setTimeout> | undefined

export const useUi = create<UiStore>((set, get) => ({
  contextMenu: null,
  deleteConfirm: null,
  collision: null,
  toast: null,

  openContextMenu: (contextMenu) => set({ contextMenu }),
  closeContextMenu: () => set({ contextMenu: null }),
  askDeleteConfirm: (deleteConfirm) => set({ deleteConfirm }),
  closeDeleteConfirm: () => set({ deleteConfirm: null }),
  askCollision: (collision) => set({ collision }),

  resolveCollision: async (policies) => {
    const request = get().collision
    set({ collision: null })
    if (!request || !policies) return
    await window.gpf.transfer.start(request.items, request.destDir, policies)
  },

  showToast: (message) => {
    clearTimeout(toastTimer)
    set({ toast: message })
    toastTimer = setTimeout(() => set({ toast: null }), 4500)
  }
}))
