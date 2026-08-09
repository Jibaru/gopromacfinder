import React from 'react'
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { Background, Caption, Sfx, Voice } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[4]
const SWITCH_AT = 78

/** List view crossfading into column view mid-scene. */
export const Views: React.FC = () => {
  const frame = useCurrentFrame()
  const columnsOpacity = interpolate(frame, [SWITCH_AT, SWITCH_AT + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  })
  const scale = interpolate(frame, [0, 160], [1.04, 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  })
  return (
    <Background>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            width: 1560,
            borderRadius: 18,
            overflow: 'hidden',
            boxShadow: '0 40px 120px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)',
            scale: String(scale),
            position: 'relative'
          }}
        >
          <Img src={staticFile('04-list.png')} style={{ width: '100%', display: 'block' }} />
          <Img
            src={staticFile('05-columns.png')}
            style={{ width: '100%', display: 'block', position: 'absolute', inset: 0, opacity: columnsOpacity }}
          />
        </div>
      </AbsoluteFill>
      <Sfx src="pop.wav" at={SWITCH_AT} volume={0.6} />
      <Voice src={scene.vo} />
      <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
    </Background>
  )
}
