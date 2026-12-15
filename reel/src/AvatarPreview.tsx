import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Avatar} from './components/Avatar';
import {lipAt} from './components/ui';
// Standalone preview of the reusable photo avatar (rest / open mouth / face-only / lip-sync).
export const AvatarPreview: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#121214', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 20}}>
      <Img src={staticFile('avatar/symbat.png')} style={{display: 'none'}} />
      <Avatar id="a1" size={330} mouthOpen={0} />
      <Avatar id="a2" size={330} mouthOpen={1} />
      <Avatar id="a3" size={300} body={false} mouthOpen={0.5} />
      <Avatar id="a4" size={330} mouthOpen={lipAt(f + 20)} tilt={-3} />
    </AbsoluteFill>
  );
};
