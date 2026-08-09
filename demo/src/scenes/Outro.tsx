import React from 'react'
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Background, Caption, Voice } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[8]

export const Outro: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 110 } })
  return (
    <Background>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <Img
          src={staticFile('icon.png')}
          style={{ width: 250, scale: String(pop), filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.55))' }}
        />
        <div style={{ fontSize: 90, fontWeight: 800, color: '#fff', letterSpacing: -1.5 }}>GoPro Finder</div>
        <div
          style={{
            fontSize: 40,
            color: '#7fb3e8',
            opacity: interpolate(frame, [20, 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          }}
        >
          github.com/Jibaru/gopromacfinder
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 120,
            fontSize: 24,
            color: '#5a6b80',
            opacity: interpolate(frame, [40, 60], [0, 0.9], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          }}
        >
          Music: “Wallpaper” — Kevin MacLeod (incompetech.com) · CC BY 4.0
        </div>
      </AbsoluteFill>
      <Voice src={scene.vo} />
      <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
    </Background>
  )
}
