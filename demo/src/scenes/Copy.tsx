import React from 'react'
import { Sequence } from 'remotion'
import { Background, Caption, Cursor, Sfx, Voice, ZoomShot } from '../components'
import { SCENES } from '../constants'

const scene = SCENES[6]
const CUT_AT = 88

/** Context menu click on "Copy to Library", cutting to the live transfer panel. */
export const Copy: React.FC = () => (
  <Background>
    <Sequence durationInFrames={CUT_AT} name="ContextMenu">
      <ZoomShot src="06-menu.png" fromScale={1.15} toScale={1.5} originX={40} originY={22} zoomFrames={80}>
        <Cursor
          path={[
            { x: 45, y: 40, frame: 6 },
            { x: 34.5, y: 15.5, frame: 40 }
          ]}
          clickFrame={48}
        />
      </ZoomShot>
    </Sequence>
    <Sequence from={CUT_AT} name="TransferProgress">
      <ZoomShot src="07-transfer.png" fromScale={1.1} toScale={1.7} originX={86} originY={84} zoomFrames={85} />
    </Sequence>
    <Sfx src="click.wav" at={48} />
    <Sfx src="pop.wav" at={CUT_AT} volume={0.5} />
    <Voice src={scene.vo} />
    <Caption text={scene.caption} voDurationInFrames={scene.voDurationInFrames} />
  </Background>
)
