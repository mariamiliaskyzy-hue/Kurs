import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {COLORS, FONT} from '../config';

export type CursorKey = {t: number; x: number; y: number; click?: boolean};
export type CursorSegment = CursorKey[]; // absolute seconds

/** "Claude" cursor; moves through keyframes, visible inside each segment */
export const Cursor: React.FC<{segments: CursorSegment[]}> = ({segments}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const seg = segments.find((s) => t >= s[0].t - 0.25 && t <= s[s.length - 1].t + 0.5);
  if (!seg) return null;
  let x = seg[0].x, y = seg[0].y;
  for (let i = 0; i < seg.length - 1; i++) {
    const a = seg[i], b = seg[i + 1];
    if (t >= a.t && t <= b.t) {
      const p = interpolate(t, [a.t, b.t], [0, 1], {easing: Easing.bezier(0.45, 0, 0.2, 1)});
      x = a.x + (b.x - a.x) * p; y = a.y + (b.y - a.y) * p - Math.sin(p * Math.PI) * 40;
    }
  }
  if (t > seg[seg.length - 1].t) ({x, y} = seg[seg.length - 1]);
  const opacity = interpolate(t, [seg[0].t - 0.25, seg[0].t, seg[seg.length - 1].t + 0.3, seg[seg.length - 1].t + 0.5], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const click = seg.find((k) => k.click && t >= k.t - 0.05 && t < k.t + 0.35);
  const cp = click ? (t - click.t + 0.05) / 0.4 : 0;
  const press = click && t < click.t + 0.12 ? 0.85 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity, pointerEvents: 'none', zIndex: 50}}>
      {click && (
        <div style={{position: 'absolute', left: -40 * (0.3 + cp), top: -40 * (0.3 + cp), width: 80 * (0.3 + cp), height: 80 * (0.3 + cp), borderRadius: '50%',
          border: `5px solid ${COLORS.yellow}`, opacity: 1 - cp}} />
      )}
      <svg width={56} height={64} viewBox="0 0 28 32" style={{transform: `scale(${press})`, transformOrigin: '0 0', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.5))'}}>
        <path d="M2 2 L2 26 L8.5 20 L13 30 L17.5 28 L13 18.5 L22 18.5Z" fill="#fff" stroke="#111" strokeWidth={2} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 40, top: 52, background: COLORS.coral, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 26,
        padding: '6px 16px', borderRadius: 14, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(0,0,0,.4)'}}>Claude</div>
    </div>
  );
};
