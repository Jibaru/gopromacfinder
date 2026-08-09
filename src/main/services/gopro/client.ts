import { Readable } from 'node:stream'
import { goproApiPath, goproMediaUrl } from '@shared/types'

export interface GoProCameraInfo {
  model_name: string
  serial_number: string
  firmware_version: string
}

export interface GoProMediaFile {
  directory: string
  name: string
  size: number
  mtimeMs: number
}

interface RawMediaList {
  media?: Array<{ d: string; fs?: Array<{ n: string; mod?: string; cre?: string; s?: string }> }>
}

/** Thin HTTP client for the Open GoPro wired API (port 8080 on the camera's USB NCM interface). */
export class GoProClient {
  constructor(readonly baseUrl: string) {}

  private async request(pathname: string, timeoutMs = 10_000): Promise<Response> {
    const res = await fetch(`${this.baseUrl}${pathname}`, { signal: AbortSignal.timeout(timeoutMs) })
    if (!res.ok) throw new Error(`GoPro API ${pathname} failed: HTTP ${res.status}`)
    return res
  }

  async info(timeoutMs = 2000): Promise<GoProCameraInfo> {
    const res = await this.request('/gopro/camera/info', timeoutMs)
    return (await res.json()) as GoProCameraInfo
  }

  async mediaList(): Promise<GoProMediaFile[]> {
    const res = await this.request('/gopro/media/list')
    const raw = (await res.json()) as RawMediaList
    const files: GoProMediaFile[] = []
    for (const dir of raw.media ?? []) {
      for (const f of dir.fs ?? []) {
        files.push({
          directory: dir.d,
          name: f.n,
          size: Number(f.s ?? 0),
          mtimeMs: Number(f.mod ?? f.cre ?? 0) * 1000
        })
      }
    }
    return files
  }

  async deleteFile(path: string): Promise<void> {
    await this.request(`/gopro/media/delete/file?path=${goproApiPath(path)}`)
  }

  async setTurboTransfer(on: boolean): Promise<void> {
    await this.request(`/gopro/media/turbo_transfer?p=${on ? 1 : 0}`)
  }

  /** Open a byte stream for a media file, for the transfer service. */
  async openRead(path: string, signal?: AbortSignal): Promise<{ stream: Readable; size: number }> {
    const res = await fetch(goproMediaUrl(this.baseUrl, path), { signal })
    if (!res.ok || !res.body) throw new Error(`GoPro download failed: HTTP ${res.status}`)
    return {
      stream: Readable.fromWeb(res.body as import('node:stream/web').ReadableStream),
      size: Number(res.headers.get('content-length') ?? 0)
    }
  }
}
