import { useEffect } from 'react'
import { goproMediaUrl, goproScreennailUrl, localMediaUrl } from '@shared/types'
import { useBrowser } from '@/stores/browser'
import { useGoPro } from '@/stores/gopro'
import { copyToLibrary, openWithDefaultApp } from '@/lib/ops'
import { formatBytes, formatDate } from '@/lib/format'

export function PreviewOverlay() {
  const entry = useBrowser((s) => s.preview)
  const setPreview = useBrowser((s) => s.setPreview)
  const baseUrl = useGoPro((s) => s.status.baseUrl)

  useEffect(() => {
    if (!entry) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setPreview(null)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [entry, setPreview])

  if (!entry) return null

  const isGoPro = entry.providerId === 'gopro'
  if (isGoPro && !baseUrl) return null
  const mediaUrl = isGoPro ? goproMediaUrl(baseUrl!, entry.path) : localMediaUrl(entry.path)

  return (
    <div className="overlay" onClick={() => setPreview(null)}>
      <div className="preview-card" onClick={(e) => e.stopPropagation()}>
        <div className="preview-header">
          <span className="preview-title">{entry.name}</span>
          <button className="preview-close" onClick={() => setPreview(null)} title="Close">
            ×
          </button>
        </div>
        <div className="preview-body">
          {entry.kind === 'video' ? (
            <video
              key={entry.path}
              src={mediaUrl}
              poster={isGoPro ? goproScreennailUrl(baseUrl!, entry.path) : undefined}
              controls
              autoPlay
            />
          ) : (
            <img key={entry.path} src={mediaUrl} alt={entry.name} />
          )}
        </div>
        <div className="preview-footer">
          <span className="preview-meta">
            {formatBytes(entry.size)} · {formatDate(entry.mtimeMs)}
          </span>
          <span className="preview-actions">
            {isGoPro && (
              <button className="button" onClick={() => void copyToLibrary([entry])}>
                Copy to Library
              </button>
            )}
            <button className="button" onClick={() => openWithDefaultApp(entry)}>
              Open in Default App
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}
