import React from 'react';
import {useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
import {Room} from '../components/Room';
import {Avatar} from '../components/Avatar';
import {blinkAt, lipAt, clamp, ease, Check} from '../components/ui';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT, TEXT} from '../config';

const DoneScreen: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 6, fps, config: {damping: 10}});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 18, padding: 18, fontFamily: FONT}}>
      <div style={{flex: 1, color: '#fff'}}>
        <div style={{width: 84, height: 84, borderRadius: 42, background: COLORS.green, display: 'grid', placeItems: 'center', transform: `scale(${s})`}}>
          <Check size={56} color="#fff" />
        </div>
        <div style={{fontWeight: 900, fontSize: 54, marginTop: 8}}>100%</div>
        <div style={{fontSize: 15, color: COLORS.dim, fontWeight: 500}}>{TEXT.renderFile}</div>
      </div>
      {/* mini reel playing */}
      <div style={{width: 132, height: 236, borderRadius: 16, border: '4px solid #333', overflow: 'hidden', position: 'relative', background: '#251a22'}}>
        <div style={{position: 'absolute', left: -14, top: 26}}><Avatar id="mini" size={160} mouthOpen={Math.abs(Math.sin(f / 4)) * 0.8} outline={3} /></div>
        <div style={{position: 'absolute', bottom: 22, width: '100%', textAlign: 'center', fontWeight: 900, fontSize: 15, color: COLORS.yellow, WebkitTextStroke: '3px #000', paintOrder: 'stroke fill'}}>
          {['CLAUDE', 'CODE', 'БӘРІН', 'ӨЗІ'][Math.floor(f / 18) % 4]}
        </div>
        <div style={{position: 'absolute', bottom: 6, left: 8, right: 8, height: 4, background: '#444', borderRadius: 2}}>
          <div style={{height: 4, width: `${(f % 180) / 1.8}%`, background: COLORS.coral, borderRadius: 2}} />
        </div>
      </div>
    </div>
  );
};

/** 30–33s: laptop shows ✓100% + finished reel; pull back to avatar sipping tea */
export const Done: React.FC<SceneProps> = ({from}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [10, 75], [0, 1], {...clamp, easing: ease});
  const scale = 2.1 - 1.1 * z;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: '270px 1010px'}}>
      <Room avatar={{id: 'done', mouthOpen: lipAt(from + f), blink: blinkAt(f + 50), cup: true, tilt: -3, look: -0.6}} screen={<DoneScreen />} />
    </div>
  );
};
export const doneMeta: SceneMeta = {};
