<div align="center">
  <img src="build/icon.png" width="140" alt="GoPro Finder icon">

  # GoPro Finder

  **A Finder-style macOS browser for your GoPro.**

  Plug in the camera, see your footage instantly — search, preview, copy, and organize
  without ever pulling the SD card.

  ![Platform](https://img.shields.io/badge/platform-macOS-black?logo=apple)
  ![Electron](https://img.shields.io/badge/Electron-37-47848F?logo=electron&logoColor=white)
  ![React](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
  ![License](https://img.shields.io/badge/license-MIT-green)

  <img src="docs/screenshot-camera-grid.png" width="850" alt="Browsing a HERO13 Black's media in grid view">
</div>

---

## Why

Modern GoPros (HERO9 and newer) **don't mount as disks on macOS**. They speak MTP — which macOS
doesn't support — and expose the [Open GoPro](https://gopro.github.io/OpenGoPro/) HTTP API over a
USB network interface instead. Finder shows nothing; GoPro's own app wants to own your library.

GoPro Finder talks that wired API directly and pairs the camera with a local **Library** folder,
in one window that looks and behaves like Finder.

## Features

- 🔌 **Zero-setup detection** — plug the camera in and it appears in the sidebar within seconds, with live connect/disconnect state and auto-reconnect
- 🖼️ **Real thumbnails** — served straight from the camera; QuickLook-powered for local files
- 🔍 **Search** — instant filename search across the camera or your Library
- ▶️ **In-app preview** — play videos and view photos without downloading first; or open in the default macOS app
- ⚡ **Fast copies** — GoPro Turbo Transfer switched on automatically, per-file progress, cancellation, and Finder-style *Keep Both / Replace / Skip* collision handling
- 🗂️ **Full file management** on the Library side — rename, move, new folders, drag & drop from the camera
- 🗑️ **Safe deletes** — camera deletions always confirm (they're permanent); Library deletions go to the Trash
- 🎨 **Native feel** — vibrancy sidebar, grid & sortable list views, resizable panels and columns, dark mode, macOS-style overlay scrollbars

### What works where

The camera's protocol is read/delete-only — the UI offers each operation only where the hardware supports it:

| Operation | GoPro (wired API) | Library (local folder) |
|---|:---:|:---:|
| Browse · Search · Thumbnails | ✅ | ✅ |
| Preview · Open | ✅ | ✅ |
| Copy | ✅ → Mac | ✅ |
| Delete | ✅ permanent, confirmed | ✅ to Trash |
| Rename · Move · New Folder | — not in the protocol | ✅ |

<div align="center">
  <img src="docs/screenshot-list-view.png" width="850" alt="List view with resizable columns">
</div>

## Getting started

Requires **Node 22+** and **pnpm**. A GoPro connected over USB (in its default "GoPro Connect" mode) is detected automatically. Wi-Fi works too: enable the camera's wireless connections, join its network from the macOS Wi-Fi menu (SSID and password are shown under Preferences → Wireless Connections on the camera), and it appears the same way — USB remains the faster transfer path. The Library defaults to `~/Movies/GoPro` and is changeable in the sidebar.

```sh
pnpm install
pnpm dev          # run in development
```

```sh
pnpm build        # bundle main / preload / renderer into out/
pnpm start        # run the production bundle
pnpm typecheck    # strict TS across both processes
```

## Architecture

```mermaid
flowchart LR
    subgraph Renderer["Renderer (sandboxed)"]
        UI[React UI] --> Stores[Zustand stores] --> Ops[lib/ops.ts]
    end
    Ops -->|"window.gpf (typed IPC)"| Preload[Preload bridge]
    Preload --> IPC[IPC layer]
    subgraph Main["Main process"]
        IPC --> SP{{StorageProvider}}
        SP --> GP[GoProProvider]
        SP --> LP[LocalProvider]
        IPC --> TS[TransferService]
        GP --> API["Open GoPro HTTP API<br/>172.2x.x.51:8080"]
        LP --> FS["~/Movies/GoPro"]
    end
```

- **`src/shared/`** — domain types and the typed IPC contract (`GpfApi`) both processes compile against.
- **`src/main/`** — all filesystem and network access. `StorageProvider` is an interface with **capability flags**; `GoProProvider` and `LocalProvider` implement it, and the UI renders from `capabilities()` — never from provider identity — so unsupported verbs simply don't appear. `TransferService` streams copies with progress, cancellation, and collision policies. A custom `gpmedia://` protocol serves Library files to the sandboxed renderer with HTTP Range support so `<video>` can seek. `index.ts` is the composition root.
- **`src/preload/`** — the only bridge between worlds, exposing `window.gpf` via `contextBridge`.
- **`src/renderer/`** — React 19 + Zustand, one store per concern; every user file action funnels through `lib/ops.ts` with unified error handling.

The renderer runs fully sandboxed: `contextIsolation` on, `nodeIntegration` off.

## Development notes

- `GPF_DEBUG_PORT=9222 pnpm dev` exposes a Chrome DevTools Protocol port for headless driving and screenshots.
- The GoPro firmware rejects `%2F` in `path` query params — URL builders encode per-segment and keep slashes literal (`goproApiPath` in `src/shared/types.ts`).
- Layout state (sidebar width, list columns) persists in `localStorage` under `gpf-layout`.
- The app icon source is `build/icon.svg`; `icon.png` and `icon.icns` are rendered from it and it doubles as the splash screen artwork.

## Roadmap

- [x] Chapter grouping (`GX01xxxx` / `GX02xxxx` chapters of one recording as a single clip)
- [x] Drag files out of the app straight into Finder (Library files; camera files copy first)
- [x] Column (Miller) view and Quick Look (native panel for Library files)
- [x] Open GoPro over Wi-Fi (join the camera's AP; USB stays the fast path)
- [x] Signed & notarized DMG — pipeline ready via `pnpm dist:signed` (needs an Apple Developer ID; see Releasing)

## Releasing

`pnpm dist` produces an **unsigned** arm64 DMG + zip in `dist/` (first launch needs right-click → Open, or `xattr -dr com.apple.quarantine`).

`pnpm dist:signed` produces a signed & notarized build. It needs, one time:

1. An [Apple Developer](https://developer.apple.com) account with a **Developer ID Application** certificate installed in your login keychain (Xcode → Settings → Accounts → Manage Certificates), and
2. these environment variables for notarization:

```sh
export APPLE_ID="you@example.com"
export APPLE_APP_SPECIFIC_PASSWORD="xxxx-xxxx-xxxx-xxxx"   # appleid.apple.com → App-Specific Passwords
export APPLE_TEAM_ID="XXXXXXXXXX"
```

The signed config (`electron-builder-signed.yml`) enables the hardened runtime with `build/entitlements.mac.plist` and submits the build to Apple's notary service automatically.

## License

[MIT](LICENSE) © Ignacio Rueda
