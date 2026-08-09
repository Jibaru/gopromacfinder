import { useState } from 'react'
import type { CollisionPolicy } from '@shared/types'
import { useUi } from '@/stores/ui'
import { performDelete } from '@/lib/ops'

export function DeleteConfirmDialog() {
  const entries = useUi((s) => s.deleteConfirm)
  const closeDeleteConfirm = useUi((s) => s.closeDeleteConfirm)
  if (!entries) return null

  const label = entries.length === 1 ? `“${entries[0].name}”` : `${entries.length} items`

  return (
    <div className="overlay">
      <div className="dialog">
        <div className="dialog-title">Delete {label} from the GoPro?</div>
        <div className="dialog-body">This deletes the media from the camera's SD card. It cannot be undone.</div>
        <div className="dialog-buttons">
          <button className="button" onClick={closeDeleteConfirm}>
            Cancel
          </button>
          <button
            className="button danger"
            onClick={() => {
              closeDeleteConfirm()
              void performDelete(entries)
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export function CollisionDialog() {
  const request = useUi((s) => s.collision)
  const resolveCollision = useUi((s) => s.resolveCollision)
  const [index, setIndex] = useState(0)
  const [applyAll, setApplyAll] = useState(false)
  const [policies, setPolicies] = useState<Record<string, CollisionPolicy>>({})

  if (!request) {
    if (index !== 0 || applyAll || Object.keys(policies).length > 0) {
      setIndex(0)
      setApplyAll(false)
      setPolicies({})
    }
    return null
  }

  const name = request.collisions[index]

  const choose = (policy: CollisionPolicy) => {
    const next = { ...policies }
    if (applyAll) {
      for (const n of request.collisions.slice(index)) next[n] = policy
      void resolveCollision(next)
    } else {
      next[name] = policy
      if (index + 1 < request.collisions.length) {
        setPolicies(next)
        setIndex(index + 1)
      } else {
        void resolveCollision(next)
      }
    }
  }

  return (
    <div className="overlay">
      <div className="dialog">
        <div className="dialog-title">An item named “{name}” already exists in this location.</div>
        <div className="dialog-body">Do you want to keep both files, replace it, or skip this file?</div>
        {request.collisions.length - index > 1 && (
          <label className="dialog-check">
            <input type="checkbox" checked={applyAll} onChange={(e) => setApplyAll(e.target.checked)} />
            Apply to all {request.collisions.length - index} conflicts
          </label>
        )}
        <div className="dialog-buttons">
          <button className="button" onClick={() => void resolveCollision(null)}>
            Cancel
          </button>
          <button className="button" onClick={() => choose('skip')}>
            Skip
          </button>
          <button className="button" onClick={() => choose('keep-both')}>
            Keep Both
          </button>
          <button className="button primary" onClick={() => choose('replace')}>
            Replace
          </button>
        </div>
      </div>
    </div>
  )
}

export function Toast() {
  const toast = useUi((s) => s.toast)
  if (!toast) return null
  return <div className="toast">{toast}</div>
}
