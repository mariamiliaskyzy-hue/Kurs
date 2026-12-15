import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {COLORS, HEIGHT, WIDTH} from '../config';
import {noise1} from '../lib/util';

/** Ұшып жүрген алтын бөлшектер (bokeh). burst: 0..1 — ортадан жарылу. */
export const GoldParticles: React.FC<{
  count?: number;
  seed?: string;
  opacity?: number;
  burst?: number;
  burstOrigin?: [number, number];
  speed?: number;
  depth?: boolean;
}> = ({count = 70, seed = 'gp', opacity = 1, burst = 0, burstOrigin = [0.5, 0.5], speed = 1, depth = true}) => {
  const frame = useCurrentFrame();
  const t = (frame / 30) * speed;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'screen'}}>
      {Array.from({length: count}).map((_, i) => {
        const s = `${seed}-${i}`;
        const z = random(s + 'z'); // 0 алыс … 1 жақын
        const size = 2 + z * z * (depth ? 16 : 6);
        const baseX = random(s + 'x') * WIDTH;
        const baseY = random(s + 'y') * HEIGHT;
        const vy = -(8 + z * 30);
        const x = baseX + noise1(s + 'nx', t * 0.3 + i) * 60 * (0.4 + z);
        const y = ((((baseY + vy * t) % (HEIGHT + 80)) + HEIGHT + 80) % (HEIGHT + 80)) - 40;
        // жарылыс
        const ang = random(s + 'a') * Math.PI * 2;
        const dist = burst * (300 + random(s + 'd') * 900) * (0.5 + z);
        const bx = burstOrigin[0] * WIDTH + Math.cos(ang) * dist;
        const by = burstOrigin[1] * HEIGHT + Math.sin(ang) * dist;
        const fx = burst > 0 ? bx * Math.min(1, burst * 3) + x * (1 - Math.min(1, burst * 3)) : x;
        const fy = burst > 0 ? by * Math.min(1, burst * 3) + y * (1 - Math.min(1, burst * 3)) : y;
        const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + random(s + 'tw') * 3) + i);
        const blur = depth ? Math.abs(z - 0.45) * 6 : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: fx,
              top: fy,
              width: size,
              height: size,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(255,236,180,${0.95 * tw}) 0%, rgba(222,184,92,${0.6 * tw}) 40%, rgba(222,184,92,0) 72%)`,
              filter: blur > 0.5 ? `blur(${blur}px)` : undefined,
              transform: 'translate(-50%,-50%)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Алтын сәулелер (god rays) — портрет артында */
export const GodRays: React.FC<{opacity?: number; origin?: [number, number]; color?: string; rays?: number; spin?: number}> = ({
  opacity = 0.55,
  origin = [50, 45],
  color = '222,184,92',
  rays = 24,
  spin = 0.15,
}) => {
  const frame = useCurrentFrame();
  const a = frame * spin;
  const step = 360 / rays;
  const breathe = 0.85 + 0.15 * Math.sin(frame / 22);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: opacity * breathe, mixBlendMode: 'screen'}}>
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${a}deg at ${origin[0]}% ${origin[1]}%, rgba(${color},0) 0deg, rgba(${color},.42) ${step * 0.18}deg, rgba(${color},0) ${step * 0.45}deg, rgba(${color},0) ${step}deg)`,
          WebkitMaskImage: `radial-gradient(circle at ${origin[0]}% ${origin[1]}%, black 0%, rgba(0,0,0,.6) 30%, transparent 70%)`,
          maskImage: `radial-gradient(circle at ${origin[0]}% ${origin[1]}%, black 0%, rgba(0,0,0,.6) 30%, transparent 70%)`,
          filter: 'blur(6px)',
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${origin[0]}% ${origin[1]}%, rgba(${color},.45) 0%, rgba(${color},.12) 22%, transparent 48%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Shine sweep — медаль/жазу үстінен жылт етіп өтетін жарық. Ата-аналық элементтің үстіне қойылады. */
export const ShineSweep: React.FC<{
  progress: number; // 0..1
  angle?: number;
  width?: number;
  intensity?: number;
  style?: React.CSSProperties;
  mask?: string;
}> = ({progress, angle = 115, width = 16, intensity = 0.9, style, mask}) => {
  const pos = -40 + progress * 180;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        background: `linear-gradient(${angle}deg, transparent ${pos - width}%, rgba(255,245,210,${intensity * 0.35}) ${pos - width / 3}%, rgba(255,255,255,${intensity}) ${pos}%, rgba(255,245,210,${intensity * 0.35}) ${pos + width / 3}%, transparent ${pos + width}%)`,
        WebkitMaskImage: mask,
        maskImage: mask,
        ...style,
      }}
    />
  );
};

/** Блик-жұлдызша (медаль үстінде) */
export const Sparkle: React.FC<{x: number | string; y: number | string; size?: number; t: number}> = ({x, y, size = 80, t}) => {
  if (t <= 0 || t >= 1) return null;
  const s = Math.sin(t * Math.PI);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -size / 2, top: -1.5, width: size, height: 3, background: 'linear-gradient(90deg,transparent,#fff,transparent)', transform: `scaleX(${s}) rotate(${t * 40}deg)`, opacity: s}} />
      <div style={{position: 'absolute', left: -1.5, top: -size / 2, width: 3, height: size, background: 'linear-gradient(180deg,transparent,#fff,transparent)', transform: `scaleY(${s}) rotate(${t * 40}deg)`, opacity: s}} />
      <div style={{position: 'absolute', left: -size / 6, top: -size / 6, width: size / 3, height: size / 3, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,.95), rgba(255,230,160,.4) 40%, transparent 70%)', opacity: s}} />
    </div>
  );
};

/** Күн шұғыласы — тудағыдай 32 сәуле, ақырын айналады */
export const SunRays: React.FC<{size?: number; opacity?: number; rotate?: number; color?: string}> = ({size = 900, opacity = 0.35, rotate = 0, color = COLORS.gold}) => (
  <svg viewBox="-100 -100 200 200" width={size} height={size} style={{opacity, transform: `rotate(${rotate}deg)`, overflow: 'visible'}}>
    {Array.from({length: 32}).map((_, i) => (
      <path key={i} d="M-2.2 -30 L0 -92 L2.2 -30 Z" fill={color} transform={`rotate(${(360 / 32) * i})`} opacity={0.85} />
    ))}
    <circle r={26} fill={color} />
  </svg>
);
