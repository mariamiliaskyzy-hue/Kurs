import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/geologica/900.css';
import '@fontsource/geologica/700.css';
import '@fontsource/geologica/500.css';
import {Reel} from './Reel';
import {AvatarPreview} from './AvatarPreview';
import {DURATION, FPS, W, H} from './config';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SymbatReel" component={Reel} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="AvatarPreview" component={AvatarPreview} durationInFrames={120} fps={FPS} width={1080} height={1080} />
  </>
);
