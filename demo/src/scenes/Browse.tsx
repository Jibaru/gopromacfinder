import React from 'react'
import { Background, Caption, Voice, ZoomShot } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[2]

/** Slow Ken Burns drift across the thumbnail grid. */
export const Browse: React.FC = () => (
  <Background>
    <ZoomShot src="02-grid.png" fromScale={1.28} toScale={1.06} originX={55} originY={30} zoomFrames={145} />
    <Voice src={scene.vo} />
    <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
  </Background>
)
