import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {COLORS, FONT, LIPS} from '../config';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** 0..1 progress between two local seconds, eased */
export const useProgress = (from: number, to: number, easing = ease) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return interpolate(f / fps, [from, to], [0, 1], {...clamp, easing});
};
export const useSec = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
export const usePop = (atSec: number, damping = 12) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - atSec * fps, fps, config: {damping, stiffness: 180}});
};

/** Lip value for an absolute frame */
export const lipAt = (absFrame: number) => LIPS[Math.max(0, Math.min(LIPS.length - 1, absFrame))] ?? 0;
/** Natural blink: closed for ~6 frames every ~3.3 s */
export const blinkAt = (frame: number) => {
  const p = (frame + 40) % 200;
  return p < 6 ? Math.sin((p / 6) * Math.PI) : 0;
};

export const Card: React.FC<{x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode; title?: string}> = ({x, y, w, h, style, children, title}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: COLORS.card, borderRadius: 28, overflow: 'hidden',
    boxShadow: '0 30px 80px rgba(0,0,0,.55), 0 0 0 2px #2a2a31', fontFamily: FONT, color: COLORS.text, ...style}}>
    {title !== undefined && (
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', background: '#18181c', borderBottom: `2px solid ${COLORS.line}`}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
        <div style={{marginLeft: 14, fontSize: 24, fontWeight: 700, color: COLORS.dim}}>{title}</div>
      </div>
    )}
    {children}
  </div>
);

/** Text typed char by char between t0..t1 (local seconds) */
export const typed = (text: string, t: number, t0: number, t1: number) => {
  const n = Math.round(interpolate(t, [t0, t1], [0, text.length], clamp));
  return text.slice(0, n);
};

export const Caret: React.FC<{color?: string; h?: number}> = ({color = COLORS.coral, h = 34}) => {
  const f = useCurrentFrame();
  return <span style={{display: 'inline-block', width: 4, height: h, background: color, marginLeft: 4, verticalAlign: 'middle', opacity: Math.floor(f / 18) % 2 ? 0 : 1}} />;
};

export const Check: React.FC<{size?: number; color?: string}> = ({size = 28, color = COLORS.green}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Abstract asterisk-like logo mark (not an official logo) */
export const Spark: React.FC<{size?: number; color?: string; rot?: number}> = ({size = 120, color = COLORS.coral, rot = 0}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform: `rotate(${rot}deg)`}}>
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-5} y={-46} width={10} height={40} rx={5} fill={color} transform={`rotate(${i * 45})`} />
    ))}
    <circle r={10} fill={color} />
  </svg>
);
