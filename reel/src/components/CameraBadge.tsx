import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Avatar} from './Avatar';
import {COLORS, FONT, HANDLE} from '../config';
import {blinkAt, lipAt} from './ui';

/** Top-left rounded-square "LIVE" camera frame with the avatar talking */
export const CameraBadge: React.FC<{opacity?: number}> = ({opacity = 1}) => {
  const f = useCurrentFrame();
  const S = 230;
  return (
    <div style={{position: 'absolute', left: 44, top: 120, opacity, zIndex: 40, fontFamily: FONT}}>
      <div style={{width: S, height: S, borderRadius: 56, overflow: 'hidden', border: `6px solid ${COLORS.coral}`, background: 'radial-gradient(circle at 50% 35%, #3a2a3a, #1a1420)',
        position: 'relative', boxShadow: '0 16px 40px rgba(0,0,0,.6)'}}>
        <div style={{position: 'absolute', left: -48, top: -38}}>
          <Avatar id="cam" size={310} mouthOpen={lipAt(f)} blink={blinkAt(f)} outline={4} tilt={Math.sin(f / 50) * 2} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 14, top: -16, background: COLORS.red, color: '#fff', fontWeight: 900, fontSize: 24, letterSpacing: 2,
        padding: '5px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8}}>
        <span style={{width: 11, height: 11, borderRadius: 6, background: '#fff', opacity: Math.floor(f / 30) % 2 ? 0.35 : 1}} />LIVE
      </div>
      <div style={{marginTop: 10, width: S, textAlign: 'center', color: '#fff', fontWeight: 700, fontSize: 26, textShadow: '0 2px 8px #000'}}>{HANDLE}</div>
    </div>
  );
};
