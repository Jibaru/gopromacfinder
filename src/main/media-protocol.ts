import { protocol } from 'electron'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import type { LocalProvider } from './services/storage/local-provider'

const MIME: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.360': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.heic': 'image/heic',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
}

function toWeb(stream: fs.ReadStream): ReadableStream {
  return Readable.toWeb(stream) as unknown as ReadableStream
}

/**
 * Serves library files to the sandboxed renderer as gpmedia://local/<path>,
 * with HTTP Range support so <video> can seek.
 */
export function registerMediaProtocol(local: LocalProvider): void {
  protocol.handle('gpmedia', async (request) => {
    try {
      const url = new URL(request.url)
      if (url.host !== 'local') return new Response('Not found', { status: 404 })
      const rel = url.pathname
        .split('/')
        .filter(Boolean)
        .map(decodeURIComponent)
        .join('/')
      const abs = local.toAbsolute(rel)
      const stat = await fsp.stat(abs)
      const mime = MIME[path.extname(abs).toLowerCase()] ?? 'application/octet-stream'

      const range = /bytes=(\d+)-(\d*)/.exec(request.headers.get('range') ?? '')
      if (range) {
        const start = Number(range[1])
        const end = range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1
        return new Response(toWeb(fs.createReadStream(abs, { start, end })), {
          status: 206,
          headers: {
            'Content-Type': mime,
            'Accept-Ranges': 'bytes',
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Content-Length': String(end - start + 1)
          }
        })
      }
      return new Response(toWeb(fs.createReadStream(abs)), {
        headers: {
          'Content-Type': mime,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(stat.size)
        }
      })
    } catch {
      return new Response('Not found', { status: 404 })
    }
  })
}
