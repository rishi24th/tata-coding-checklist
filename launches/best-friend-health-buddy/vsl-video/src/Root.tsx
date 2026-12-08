import React from 'react'
import { Composition } from 'remotion'
import { VSL, DURATION } from './VSL'
import { FPS, H, W } from './lib'
import { FONT_FACE_CSS } from './fonts.generated'

/* Fonts are embedded as data URIs and injected once per tab (no network, no delayRender: a module-level
   delayRender hung in long renders on this Mac). Sampled frames of the final mp4 are checked for the right faces. */
if (typeof document !== 'undefined' && !document.getElementById('bfhb-fonts')) {
  const style = document.createElement('style')
  style.id = 'bfhb-fonts'
  style.textContent = FONT_FACE_CSS
  document.head.appendChild(style)
}

export const Root: React.FC = () => (
  <Composition id="VSL" component={VSL} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
)
