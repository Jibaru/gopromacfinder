import React from 'react'
import { Background, Caption, Cursor, Sfx, Voice, ZoomShot } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[3]

/** Zoom toward the search field, cursor clicking into it. */
export const Search: React.FC = () => (
  <Background>
    <ZoomShot src="03-search.png" fromScale={1} toScale={1.45} originX={83} originY={6} zoomFrames={120}>
      <Cursor
        path={[
          { x: 60, y: 45, frame: 0 },
          { x: 80, y: 3.6, frame: 26 }
        ]}
        clickFrame={30}
      />
    </ZoomShot>
    <Sfx src="click.wav" at={30} />
    <Voice src={scene.vo} />
    <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
  </Background>
)
