import { useEffect, useState } from 'react'
import type { FsEntry } from '@shared/types'
import { goproThumbnailUrl } from '@shared/types'
import { useGoPro } from '@/stores/gopro'
import { FileIcon, FolderIcon, PhotoIcon, VideoIcon } from './icons'

const localThumbCache = new Map<string, string | null>()

function FallbackIcon({ entry, size }: { entry: FsEntry; size: number }) {
  switch (entry.kind) {
    case 'folder':
      return <FolderIcon size={size} />
    case 'video':
      return <VideoIcon size={size} />
    case 'photo':
      return <PhotoIcon size={size} />
    default:
      return <FileIcon size={size} />
  }
}

export function Thumb({ entry, size = 64 }: { entry: FsEntry; size?: number }) {
  const baseUrl = useGoPro((s) => s.status.baseUrl)
  const isMedia = entry.kind === 'video' || entry.kind === 'photo'
  const [localUrl, setLocalUrl] = useState<string | null>(
    entry.providerId === 'library' ? (localThumbCache.get(entry.path) ?? null) : null
  )

  useEffect(() => {
    if (entry.providerId !== 'library' || !isMedia) return
    const cached = localThumbCache.get(entry.path)
    if (cached !== undefined) {
      setLocalUrl(cached)
      return
    }
    let alive = true
    void window.gpf.fs.localThumbnail(entry.path).then((url) => {
      localThumbCache.set(entry.path, url)
      if (alive) setLocalUrl(url)
    })
    return () => {
      alive = false
    }
  }, [entry.providerId, entry.path, isMedia])

  if (entry.providerId === 'gopro' && isMedia && baseUrl) {
    return (
      <img
        className="thumb-img"
        src={goproThumbnailUrl(baseUrl, entry.path)}
        style={{ width: size, height: size }}
        loading="lazy"
        draggable={false}
        alt=""
      />
    )
  }
  if (entry.providerId === 'library' && isMedia && localUrl) {
    return (
      <img
        className="thumb-img"
        src={localUrl}
        style={{ width: size, height: size }}
        draggable={false}
        alt=""
      />
    )
  }
  return <FallbackIcon entry={entry} size={size} />
}
