import { nativeImage } from 'electron'

const cache = new Map<string, string | null>()
const CACHE_LIMIT = 500

/** QuickLook-backed thumbnail for a local file, as a data URL. */
export async function localThumbnail(absPath: string): Promise<string | null> {
  const hit = cache.get(absPath)
  if (hit !== undefined) return hit
  let result: string | null = null
  try {
    const image = await nativeImage.createThumbnailFromPath(absPath, { width: 480, height: 480 })
    if (!image.isEmpty()) result = image.toDataURL()
  } catch {
    result = null
  }
  if (cache.size >= CACHE_LIMIT) {
    const first = cache.keys().next().value
    if (first !== undefined) cache.delete(first)
  }
  cache.set(absPath, result)
  return result
}
