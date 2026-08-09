import React from 'react'
import { Background, Caption, Sfx, Voice, ZoomShot } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[1]

/** Zooms toward the sidebar where the HERO13 appears with its green dot. */
export const Connect: React.FC = () => (
  <Background>
    <ZoomShot src="01-connected.png" fromScale={1} toScale={1.75} originX={7} originY={11} zoomFrames={140} />
    <Sfx src="pop.wav" at={26} volume={0.5} />
    <Voice src={scene.vo} />
    <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
  </Background>
)
