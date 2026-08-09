import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { CollisionPolicy, ProviderId, TransferItem, TransferProgress } from '@shared/types'
import type { GoProConnection } from './gopro/connection'
import type { StorageProvider } from './storage/provider'

const PROGRESS_THROTTLE_MS = 150

interface JobOptions {
  /** Open the (single) destination file with the default app when done. */
  openAfter?: boolean
  label?: string
}

interface Job {
  abort: AbortController
}

/**
 * Copies files from any provider into a local destination folder, with progress,
 * cancellation, collision policies and GoPro Turbo Transfer.
 */
export class TransferService {
  private jobs = new Map<string, Job>()
  private nextId = 1

  constructor(
    private readonly providerFor: (id: ProviderId) => StorageProvider,
    private readonly gopro: GoProConnection,
    private readonly emit: (progress: TransferProgress) => void,
    private readonly openPath: (absPath: string) => Promise<void>
  ) {}

  async check(items: TransferItem[], destDir: string): Promise<string[]> {
    const collisions: string[] = []
    for (const item of items) {
      if (fs.existsSync(path.join(destDir, item.name))) collisions.push(item.name)
    }
    return collisions
  }

  start(
    items: TransferItem[],
    destDir: string,
    policies: Record<string, CollisionPolicy>,
    options: JobOptions = {}
  ): string {
    const jobId = `job-${this.nextId++}`
    const job: Job = { abort: new AbortController() }
    this.jobs.set(jobId, job)
    void this.run(jobId, job, items, destDir, policies, options)
    return jobId
  }

  cancel(jobId: string): void {
    this.jobs.get(jobId)?.abort.abort()
  }

  private availableName(destDir: string, name: string): string {
    const ext = path.extname(name)
    const base = path.basename(name, ext)
    for (let i = 2; ; i++) {
      const candidate = path.join(destDir, `${base} ${i}${ext}`)
      if (!fs.existsSync(candidate)) return candidate
    }
  }

  private async run(
    jobId: string,
    job: Job,
    items: TransferItem[],
    destDir: string,
    policies: Record<string, CollisionPolicy>,
    options: JobOptions
  ): Promise<void> {
    const label = options.label ?? `Copying to ${path.basename(destDir) || destDir}`
    const planned = items.filter((item) => policies[item.name] !== 'skip')
    const bytesTotal = planned.reduce((sum, item) => sum + item.size, 0)
    let bytesDone = 0
    let lastEmit = 0
    let lastDest = ''
    const { signal } = job.abort

    const progress = (state: TransferProgress['state'], currentFile: string, fileIndex: number, error?: string) => {
      this.emit({
        jobId,
        state,
        label,
        currentFile,
        fileIndex,
        fileCount: planned.length,
        bytesDone,
        bytesTotal,
        error
      })
    }

    const usesGoPro = planned.some((item) => item.providerId === 'gopro')
    if (usesGoPro) await this.setTurbo(true)

    try {
      await fsp.mkdir(destDir, { recursive: true })
      for (const [index, item] of planned.entries()) {
        if (signal.aborted) throw new Error('cancelled')
        let dest = path.join(destDir, item.name)
        if (fs.existsSync(dest)) {
          dest = policies[item.name] === 'replace' ? dest : this.availableName(destDir, item.name)
        }
        lastDest = dest
        progress('running', item.name, index)

        const provider = this.providerFor(item.providerId)
        const source = await provider.openRead(item.path, signal)
        const counter = new Transform({
          transform: (chunk: Buffer, _enc, cb) => {
            bytesDone += chunk.length
            const now = Date.now()
            if (now - lastEmit > PROGRESS_THROTTLE_MS) {
              lastEmit = now
              progress('running', item.name, index)
            }
            cb(null, chunk)
          }
        })
        try {
          await pipeline(source.stream, counter, fs.createWriteStream(dest), { signal })
        } catch (err) {
          await fsp.rm(dest, { force: true }) // never leave partial files behind
          throw err
        }
      }
      progress('done', '', planned.length)
      if (options.openAfter && lastDest) await this.openPath(lastDest)
    } catch (err) {
      const cancelled = signal.aborted
      progress(cancelled ? 'cancelled' : 'error', '', 0, cancelled ? undefined : String(err))
    } finally {
      if (usesGoPro) await this.setTurbo(false)
      this.jobs.delete(jobId)
    }
  }

  private async setTurbo(on: boolean): Promise<void> {
    try {
      await this.gopro.client?.setTurboTransfer(on)
    } catch {
      // turbo is an optimization — never fail a transfer over it
    }
  }
}
