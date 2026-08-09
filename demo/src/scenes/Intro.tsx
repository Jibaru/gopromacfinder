import React from 'react'
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Background, Caption, Voice } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[0]

export const Intro: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } })
  return (
    <Background>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 34 }}>
        <Img
          src={staticFile('icon.png')}
          style={{
            width: 300,
            scale: String(pop),
            filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.55))'
          }}
        />
        <div
          style={{
            fontSize: 110,
            fontWeight: 800,
            color: '#fff',
            letterSpacing: -2,
            opacity: interpolate(frame, [12, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            translate: `0px ${interpolate(frame, [12, 30], [30, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px`
          }}
        >
          GoPro Finder
        </div>
        <div
          style={{
            fontSize: 42,
            color: '#9fb8d4',
            opacity: interpolate(frame, [24, 42], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          }}
        >
          A Finder for your GoPro
        </div>
      </AbsoluteFill>
      <Voice src={scene.vo} />
      <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
    </Background>
  )
}
