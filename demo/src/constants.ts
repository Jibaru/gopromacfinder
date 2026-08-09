export const FPS = 30

const f = (seconds: number): number => Math.round(seconds * FPS)

export interface SceneDef {
  id: string
  durationInFrames: number
  vo: string
  voDurationInFrames: number
  caption: string
}

/** Voiceover durations measured with afinfo; scenes pad ~1.2s around each line. */
export const SCENES: SceneDef[] = [
  { id: 'intro', durationInFrames: f(5.5), vo: 'vo-1.wav', voDurationInFrames: f(4.26), caption: 'This is GoPro Finder — a Finder-style macOS app for your GoPro.' },
  { id: 'connect', durationInFrames: f(6.0), vo: 'vo-2.wav', voDurationInFrames: f(4.76), caption: 'Plug in your camera — or join its Wi-Fi — and it shows up instantly in the sidebar.' },
  { id: 'browse', durationInFrames: f(5.0), vo: 'vo-3.wav', voDurationInFrames: f(3.62), caption: 'Browse your footage with real thumbnails, served straight from the camera.' },
  { id: 'search', durationInFrames: f(4.5), vo: 'vo-4.wav', voDurationInFrames: f(2.95), caption: 'Search your clips instantly, across every folder.' },
  { id: 'views', durationInFrames: f(5.5), vo: 'vo-5.wav', voDurationInFrames: f(3.8), caption: 'Switch between grid, list, and Finder-style column views.' },
  { id: 'preview', durationInFrames: f(5.0), vo: 'vo-6.wav', voDurationInFrames: f(3.41), caption: 'Preview photos and videos in place — no download needed.' },
  { id: 'copy', durationInFrames: f(6.0), vo: 'vo-7.wav', voDurationInFrames: f(4.34), caption: 'Copy your keepers to the Library, with Turbo Transfer and live progress.' },
  { id: 'organize', durationInFrames: f(6.0), vo: 'vo-8.wav', voDurationInFrames: f(4.83), caption: 'Then organize locally — rename, move, and drag files straight out to Finder.' },
  { id: 'outro', durationInFrames: f(5.6), vo: 'vo-9.wav', voDurationInFrames: f(3.16), caption: 'GoPro Finder. Your footage, one window away.' }
]

export const TRANSITION_FRAMES = 15

export const TOTAL_FRAMES =
  SCENES.reduce((sum, s) => sum + s.durationInFrames, 0) - TRANSITION_FRAMES * (SCENES.length - 1)
