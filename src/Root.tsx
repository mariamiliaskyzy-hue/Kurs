import React from 'react';
import {Composition} from 'remotion';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './config';
import {Main} from './Main';
import {ensureFonts} from './lib/fonts';

ensureFonts();

export const RemotionRoot: React.FC = () => (
  <Composition id="TarihPenTagylym" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
);
