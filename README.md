<img src="build/icon.png" width="96" align="right" alt="GoPro Finder icon">

# gopromacfinder

A Finder-style macOS app for browsing a GoPro connected over USB, built with Electron, React, and TypeScript.

Modern GoPros (HERO9+) don't mount as disks on macOS — they expose the [Open GoPro](https://gopro.github.io/OpenGoPro/) HTTP API over a USB network interface (the camera answers at `172.2x.x.51:8080`). This app speaks that protocol directly and pairs the camera with a local Library folder so every file operation lives where it's physically possible:

| Operation | GoPro | Library (`~/Movies/GoPro`) |
|---|---|---|
| Browse, search, thumbnails | ✅ | ✅ |
| Preview (in-app) / Open in default app | ✅ | ✅ |
| Copy (with progress, Turbo Transfer, collision dialog) | ✅ → Mac | ✅ |
| Delete | ✅ permanent, confirmed | ✅ to Trash |
| Rename / Move / New Folder | — not in the protocol | ✅ |

## Develop

```sh
pnpm install
pnpm dev
```

Plug the GoPro in via USB and turn it on — the app detects it within ~3 seconds and switches to it.

`GPF_DEBUG_PORT=9222 pnpm dev` exposes a Chrome DevTools Protocol port for debugging.

## Build

```sh
pnpm build        # bundles main/preload/renderer into out/
pnpm start        # run the production bundle
pnpm typecheck
```

## Architecture

- `src/shared/` — domain types and the typed IPC contract (`GpfApi`) both processes compile against.
- `src/main/` — all filesystem and network access. `services/storage/provider.ts` defines the `StorageProvider` interface with capability flags; `GoProProvider` (Open GoPro HTTP) and `LocalProvider` (library folder) implement it. `services/transfer.ts` streams copies with progress, cancellation, and collision policies. `media-protocol.ts` serves library files to the sandboxed renderer as `gpmedia://` with Range support so video can seek. `index.ts` is the composition root.
- `src/preload/` — the only bridge between worlds; exposes `window.gpf` via `contextBridge`.
- `src/renderer/` — React UI. Zustand stores per concern (`browser`, `gopro`, `transfers`, `settings`, `ui`); every user file action funnels through `lib/ops.ts`. The UI renders from `capabilities()`, never from provider identity — unsupported verbs simply don't appear.

The renderer runs fully sandboxed (`contextIsolation`, no `nodeIntegration`).

## Notes

- The GoPro firmware rejects `%2F` in the `path` query param — URL builders encode per-segment and keep slashes literal (`goproApiPath`).
- Turbo Transfer is switched on for the duration of camera downloads and off afterwards; the camera screen is locked out while it's active.
- The sidebar and list-view columns are resizable by dragging; widths persist in `localStorage` (`gpf-layout`).
- App icon lives in `build/` (`icon.svg` is the source; `icon.png`/`icon.icns` are rendered from it) and doubles as the splash screen artwork.
