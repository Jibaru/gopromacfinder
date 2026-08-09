import React from 'react'
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame
} from 'remotion'

export const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif'

export const Background: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      background:
        'radial-gradient(1200px 800px at 30% 20%, #1d3a5f 0%, #0c1522 55%, #05080d 100%)',
      fontFamily: FONT
    }}
  >
    {children}
  </AbsoluteFill>
)

/** App screenshot in a rounded card with a slow Ken Burns zoom toward an origin point. */
export const ZoomShot: React.FC<{
  src: string
  fromScale?: number
  toScale?: number
  originX?: number
  originY?: number
  zoomFrames?: number
  children?: React.ReactNode
}> = ({ src, fromScale = 1, toScale = 1.12, originX = 50, originY = 50, zoomFrames = 150, children }) => {
  const frame = useCurrentFrame()
  const scale = interpolate(frame, [0, zoomFrames], [fromScale, toScale], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  })
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          width: 1560,
          borderRadius: 18,
          overflow: 'hidden',
          boxShadow: '0 40px 120px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)',
          scale: String(scale),
          transformOrigin: `${originX}% ${originY}%`,
          position: 'relative'
        }}
      >
        <Img src={staticFile(src)} style={{ width: '100%', display: 'block' }} />
        {children}
      </div>
    </AbsoluteFill>
  )
}

/** Animated macOS-style cursor moving through waypoints (percent coords of the shot). */
export const Cursor: React.FC<{
  path: Array<{ x: number; y: number; frame: number }>
  clickFrame?: number
}> = ({ path, clickFrame }) => {
  const frame = useCurrentFrame()
  const xs = path.map((p) => p.frame)
  const x = interpolate(frame, xs, path.map((p) => p.x), {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  })
  const y = interpolate(frame, xs, path.map((p) => p.y), {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1)
  })
  const ripple =
    clickFrame !== undefined && frame >= clickFrame
      ? interpolate(frame, [clickFrame, clickFrame + 16], [0, 1], {
          extrapolateRight: 'clamp'
        })
      : null
  return (
    <>
      {ripple !== null && ripple < 1 && (
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            width: 90,
            height: 90,
            marginLeft: -45,
            marginTop: -45,
            borderRadius: '50%',
            border: '4px solid rgba(90,170,255,0.9)',
            scale: String(0.2 + ripple * 1.1),
            opacity: 1 - ripple
          }}
        />
      )}
      <svg
        viewBox="0 0 24 24"
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: `${y}%`,
          width: 34,
          height: 34,
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
        }}
      >
        <path
          d="M5 2 L5 19 L9.5 15.5 L12.5 21.5 L15 20 L12 14.5 L18 14 Z"
          fill="#fff"
          stroke="#000"
          strokeWidth="1.2"
        />
      </svg>
    </>
  )
}

/** Burned-in subtitle synced to the scene's voiceover. */
export const Caption: React.FC<{ text: string; voDurationInFrames: number }> = ({
  text,
  voDurationInFrames
}) => {
  const frame = useCurrentFrame()
  const start = 6
  const end = start + voDurationInFrames + 18
  const opacity = interpolate(frame, [start, start + 10, end - 10, end], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  })
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 46 }}>
      <div
        style={{
          opacity,
          maxWidth: 1500,
          background: 'rgba(8, 10, 14, 0.78)',
          borderRadius: 14,
          padding: '16px 34px',
          fontSize: 40,
          fontWeight: 600,
          color: '#f5f7fa',
          textAlign: 'center',
          lineHeight: 1.3,
          boxShadow: '0 8px 30px rgba(0,0,0,0.4)'
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  )
}

/** Scene voiceover, slightly delayed so transitions don't clip the first word. */
export const Voice: React.FC<{ src: string }> = ({ src }) => (
  <Sequence from={6}>
    <Audio src={staticFile(src)} />
  </Sequence>
)

export const Sfx: React.FC<{ src: string; at: number; volume?: number }> = ({ src, at, volume = 0.7 }) => (
  <Sequence from={at}>
    <Audio src={staticFile(src)} volume={volume} />
  </Sequence>
)
