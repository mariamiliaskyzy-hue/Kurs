import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Avatar} from './components/Avatar';
// Standalone preview of the reusable avatar (mouth / blink / wave / cup states).
export const AvatarPreview: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#121214', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 20}}>
      <Avatar id="a1" size={330} mouthOpen={0} />
      <Avatar id="a2" size={330} mouthOpen={0.9} tilt={-4} />
      <Avatar id="a3" size={330} blink={1} wave={Math.sin(f / 6) * 15} />
      <Avatar id="a4" size={330} cup look={0.8} />
    </AbsoluteFill>
  );
};
