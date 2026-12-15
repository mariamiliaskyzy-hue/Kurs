import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../config';
/** Dark UI background with soft coral/yellow glows and dotted grid */
export const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, background: COLORS.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(#2a2a31 2px, transparent 2px)', backgroundSize: '44px 44px', opacity: 0.6}} />
      <div style={{position: 'absolute', left: -300 + Math.sin(f / 60) * 60, top: 200, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,91,.22), transparent 65%)'}} />
      <div style={{position: 'absolute', right: -350, top: 1000 + Math.cos(f / 70) * 60, width: 1000, height: 1000, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,197,66,.14), transparent 65%)'}} />
    </div>
  );
};
