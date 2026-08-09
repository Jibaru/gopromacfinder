import React from 'react'
import { Background, Caption, Voice, ZoomShot } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[5]

export const Preview: React.FC = () => (
  <Background>
    <ZoomShot src="08-preview.png" fromScale={1} toScale={1.18} originX={50} originY={48} zoomFrames={145} />
    <Voice src={scene.vo} />
    <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
  </Background>
)
