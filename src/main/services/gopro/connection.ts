import { EventEmitter } from 'node:events'
import os from 'node:os'
import type { GoProStatus } from '@shared/types'
import { GoProClient } from './client'

const POLL_INTERVAL_MS = 3000

/** In Wi-Fi AP mode the camera always answers at this address once the Mac joins its network. */
const WIFI_AP_BASE_URL = 'http://10.5.5.9:8080'

/**
 * Watches for a GoPro over USB or Wi-Fi.
 * - USB: the camera exposes an NCM network interface where the host gets a
 *   172.2x.1xx.5x address and the camera answers at .51 on port 8080.
 * - Wi-Fi: when the Mac joins the camera's own access point (SSID shown under
 *   Preferences → Wireless Connections), the camera answers at 10.5.5.9:8080.
 */
export class GoProConnection extends EventEmitter {
  private status: GoProStatus = { connected: false, baseUrl: null, modelName: null, serialNumber: null }
  private timer: NodeJS.Timeout | null = null
  private probing = false

  get current(): GoProStatus {
    return this.status
  }

  get client(): GoProClient | null {
    return this.status.connected && this.status.baseUrl ? new GoProClient(this.status.baseUrl) : null
  }

  start(): void {
    if (this.timer) return
    void this.probe()
    this.timer = setInterval(() => void this.probe(), POLL_INTERVAL_MS)
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  private candidateBaseUrls(): string[] {
    const urls = new Set<string>()
    if (this.status.baseUrl) urls.add(this.status.baseUrl)
    for (const addrs of Object.values(os.networkInterfaces())) {
      for (const addr of addrs ?? []) {
        if (addr.family !== 'IPv4' || addr.internal) continue
        const parts = addr.address.split('.')
        if (parts[0] === '172') {
          urls.add(`http://${parts[0]}.${parts[1]}.${parts[2]}.51:8080`) // USB NCM
        }
        if (parts[0] === '10' && parts[1] === '5' && parts[2] === '5') {
          urls.add(WIFI_AP_BASE_URL) // joined the camera's Wi-Fi AP
        }
      }
    }
    // Cheap last resort: catches AP setups where the interface list is ambiguous.
    urls.add(WIFI_AP_BASE_URL)
    return [...urls]
  }

  private async probe(): Promise<void> {
    if (this.probing) return
    this.probing = true
    try {
      for (const baseUrl of this.candidateBaseUrls()) {
        try {
          const info = await new GoProClient(baseUrl).info()
          this.update({
            connected: true,
            baseUrl,
            modelName: info.model_name,
            serialNumber: info.serial_number
          })
          return
        } catch {
          // not this interface — keep probing
        }
      }
      this.update({ connected: false, baseUrl: null, modelName: null, serialNumber: null })
    } finally {
      this.probing = false
    }
  }

  private update(next: GoProStatus): void {
    const changed =
      next.connected !== this.status.connected ||
      next.baseUrl !== this.status.baseUrl ||
      next.serialNumber !== this.status.serialNumber
    this.status = next
    if (changed) this.emit('status', next)
  }
}
