import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {noise1} from '../lib/util';

/** Пленка дәні: кішірек SVG turbulence → 2x масштаб (рендер жылдамдығы үшін) */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.16}) => {
  const frame = useCurrentFrame();
  const seed = frame % 12;
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width={960} height={540} style={{width: '100%', height: '100%'}} preserveAspectRatio="none">
        <filter id={`grain-${seed}`} x="0" y="0">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Жарық дірілі (flicker) — фонға жартылай мөлдір қараңғылау */
export const Flicker: React.FC<{strength?: number}> = ({strength = 0.07}) => {
  const frame = useCurrentFrame();
  const v = (random(`flk-${frame}`) - 0.5) * strength + noise1('flk-slow', frame / 9) * strength * 0.6;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: v > 0 ? `rgba(255,240,210,${v * 0.6})` : `rgba(0,0,0,${-v})`,
        mixBlendMode: v > 0 ? 'screen' : 'multiply',
        pointerEvents: 'none',
      }}
    />
  );
};

/** Тік сызаттар және шаң-тозаң */
export const Scratches: React.FC<{amount?: number}> = ({amount = 1}) => {
  const frame = useCurrentFrame();
  const lines = [] as React.ReactNode[];
  const n = Math.floor(random(`scn-${Math.floor(frame / 2)}`) * 3 * amount);
  for (let i = 0; i < n; i++) {
    const s = `sc-${Math.floor(frame / 2)}-${i}`;
    const x = random(s) * 100;
    const o = 0.15 + random(s + 'o') * 0.35;
    const w = random(s + 'w') > 0.8 ? 2 : 1;
    const top = random(s + 't') * 40;
    lines.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: `${top}%`,
          width: w,
          height: `${50 + random(s + 'h') * 60}%`,
          background: random(s + 'c') > 0.5 ? `rgba(255,250,235,${o})` : `rgba(20,12,4,${o})`,
        }}
      />,
    );
  }
  // шаң
  const dust = [] as React.ReactNode[];
  const nd = Math.floor(random(`dn-${frame}`) * 6 * amount);
  for (let i = 0; i < nd; i++) {
    const s = `d-${frame}-${i}`;
    const sz = 2 + random(s + 's') * 5;
    dust.push(
      <div
        key={'d' + i}
        style={{
          position: 'absolute',
          left: `${random(s + 'x') * 100}%`,
          top: `${random(s + 'y') * 100}%`,
          width: sz,
          height: sz * (0.5 + random(s + 'r')),
          borderRadius: '50%',
          background: random(s + 'c') > 0.4 ? 'rgba(20,12,4,.55)' : 'rgba(255,248,230,.5)',
        }}
      />,
    );
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none', filter: 'blur(0.4px)'}}>
      {lines}
      {dust}
    </AbsoluteFill>
  );
};

/** Light leak — жылы түсті жылжымалы жарық дақтары */
export const LightLeak: React.FC<{intensity?: number; seed?: string}> = ({intensity = 0.5, seed = 'lk'}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const x1 = 70 + noise1(seed + 'x1', t * 0.35) * 30;
  const y1 = 20 + noise1(seed + 'y1', t * 0.3) * 25;
  const x2 = 10 + noise1(seed + 'x2', t * 0.25) * 20;
  const y2 = 80 + noise1(seed + 'y2', t * 0.28) * 20;
  const pulse = 0.65 + 0.35 * noise1(seed + 'p', t * 0.6);
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: 'screen',
        opacity: intensity * pulse,
        pointerEvents: 'none',
        background: `radial-gradient(ellipse 45% 60% at ${x1}% ${y1}%, rgba(255,140,40,.55), rgba(255,80,20,.18) 45%, transparent 70%),
           radial-gradient(ellipse 35% 45% at ${x2}% ${y2}%, rgba(255,200,120,.45), transparent 70%)`,
      }}
    />
  );
};

export const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.75, color = '0,0,0'}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 75% 70% at 50% 48%, transparent 45%, rgba(${color},${strength * 0.55}) 78%, rgba(${color},${strength}) 100%)`,
    }}
  />
);

/** Ескі пленканың толық «қабаты» */
export const OldFilm: React.FC<{amount?: number}> = ({amount = 1}) => (
  <>
    <Flicker strength={0.08 * amount} />
    <Scratches amount={amount} />
    <LightLeak intensity={0.35 * amount} />
    <Grain opacity={0.22 * amount} />
    <Vignette strength={0.8} />
  </>
);
