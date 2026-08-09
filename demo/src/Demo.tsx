import React from 'react'
import { AbsoluteFill, Audio, interpolate, staticFile } from 'remotion'
import { TransitionSeries, linearTiming, type TransitionPresentation } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import { slide } from '@remotion/transitions/slide'
import { wipe } from '@remotion/transitions/wipe'
import { SCENES, TOTAL_FRAMES, TRANSITION_FRAMES } from './constants'
import { Intro } from './scenes/Intro'
import { Connect } from './scenes/Connect'
import { Browse } from './scenes/Browse'
import { Search } from './scenes/Search'
import { Views } from './scenes/Views'
import { Preview } from './scenes/Preview'
import { Copy } from './scenes/Copy'
import { Organize } from './scenes/Organize'
import { Outro } from './scenes/Outro'

const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES })

const components = [Intro, Connect, Browse, Search, Views, Preview, Copy, Organize, Outro]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transitions: TransitionPresentation<any>[] = [
  fade(),
  slide({ direction: 'from-right' }),
  wipe({ direction: 'from-left' }),
  slide({ direction: 'from-bottom' }),
  fade(),
  slide({ direction: 'from-right' }),
  wipe({ direction: 'from-right' }),
  fade()
]

export const Demo: React.FC = () => (
  <AbsoluteFill style={{ background: '#05080d' }}>
    <Audio
      src={staticFile('music.mp3')}
      volume={(f) =>
        interpolate(f, [0, 40, TOTAL_FRAMES - 70, TOTAL_FRAMES - 5], [0, 0.13, 0.13, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp'
        })
      }
    />
    <TransitionSeries>
      {components.map((Scene, i) => (
        <React.Fragment key={SCENES[i].id}>
          <TransitionSeries.Sequence durationInFrames={SCENES[i].durationInFrames} name={SCENES[i].id}>
            <Scene />
          </TransitionSeries.Sequence>
          {i < components.length - 1 && (
            <TransitionSeries.Transition presentation={transitions[i]} timing={timing} />
          )}
        </React.Fragment>
      ))}
    </TransitionSeries>
  </AbsoluteFill>
)
