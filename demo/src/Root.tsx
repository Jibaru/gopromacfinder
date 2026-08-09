import React from 'react'
import { Composition } from 'remotion'
import './index.css'
import { Demo } from './Demo'
import { FPS, TOTAL_FRAMES } from './constants'

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Demo"
      component={Demo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
    />
  )
}
