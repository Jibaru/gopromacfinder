import React from 'react'
import { Background, Caption, Cursor, Sfx, Voice, ZoomShot } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[7]

/** Library view with a cursor dragging a clip toward the sidebar. */
export const Organize: React.FC = () => (
  <Background>
    <ZoomShot src="09-library.png" fromScale={1.05} toScale={1.25} originX={16} originY={18} zoomFrames={160}>
      <Cursor
        path={[
          { x: 22, y: 15, frame: 10 },
          { x: 22, y: 15, frame: 36 },
          { x: 5, y: 13.5, frame: 78 }
        ]}
        clickFrame={36}
      />
    </ZoomShot>
    <Sfx src="click.wav" at={36} />
    <Sfx src="whoosh.wav" at={44} volume={0.8} />
    <Voice src={scene.vo} />
    <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
  </Background>
)
