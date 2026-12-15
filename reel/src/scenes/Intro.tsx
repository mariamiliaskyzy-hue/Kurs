import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {Room} from '../components/Room';
import {blinkAt, lipAt, clamp} from '../components/ui';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT} from '../config';

const LaptopIdle: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{padding: 18, fontFamily: 'monospace', fontSize: 15, color: '#9a9aa6', lineHeight: 1.6}}>
      {['$ claude', '✻ Claude Code', '> _'].map((l, i) => <div key={i} style={{color: i === 1 ? COLORS.coral : undefined}}>{l}</div>)}
      <div style={{marginTop: 10, height: 8, width: `${(f % 120) / 1.2}%`, background: COLORS.coral, borderRadius: 4}} />
    </div>
  );
};

/** 0–3s: avatar in the room smiling at camera */
export const Intro: React.FC<SceneProps> = ({from}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 200], [1.0, 1.07], clamp);
  const wave = f < 100 ? -10 + Math.sin(f / 5) * 14 : null;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '55% 45%'}}>
      <Room avatar={{id: 'intro', mouthOpen: lipAt(from + f), blink: blinkAt(f), tilt: Math.sin(f / 25) * 2.5, wave, smile: 1}} screen={<LaptopIdle />} />
    </div>
  );
};
export const introMeta: SceneMeta = {};
export {LaptopIdle};
