import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {HEIGHT, WIDTH} from '../config';
import {ease, tween} from '../lib/util';

/**
 * Барлық ауысулар «кесу кадрының» (at) айналасында экранды жабатын қабат ретінде жасалған:
 * алдыңғы бөлім астында қалады, кесу ең жарқын/қараңғы сәтте жасырын өтеді.
 */

/** Film burn: пленка күйгендей қызғылт-ақ дақтар ұлғаяды, кесуде экран толық жанады */
export const FilmBurn: React.FC<{at: number; dur?: number; seed?: string}> = ({at, dur = 26, seed = 'burn'}) => {
  const frame = useCurrentFrame();
  const a = at - dur / 2;
  const b = at + dur / 2;
  if (frame < a || frame > b) return null;
  const up = tween(frame, [a, at], [0, 1], ease.in);
  const down = tween(frame, [at, b], [1, 0], ease.out);
  const v = frame < at ? up : down;
  const blobs = Array.from({length: 5}).map((_, i) => {
    const s = `${seed}-${i}`;
    const cx = 10 + random(s + 'x') * 80;
    const cy = 10 + random(s + 'y') * 80;
    const r = 10 + v * (60 + random(s + 'r') * 80);
    return `radial-gradient(circle at ${cx}% ${cy}%, rgba(255,252,235,${v}) ${r * 0.25}%, rgba(255,170,60,${v * 0.95}) ${r * 0.55}%, rgba(200,60,10,${v * 0.6}) ${r * 0.8}%, transparent ${r}%)`;
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: blobs.join(','), mixBlendMode: 'screen', filter: 'blur(10px)'}} />
      <AbsoluteFill style={{background: `rgba(255,236,200,${Math.pow(v, 3)})`}} />
    </AbsoluteFill>
  );
};

/** Жарық жарқылы (light flash) — спорт монтажы, color bloom */
export const LightFlash: React.FC<{at: number; dur?: number; color?: string; peak?: number}> = ({at, dur = 10, color = '255,248,225', peak = 1}) => {
  const frame = useCurrentFrame();
  if (frame < at - 3 || frame > at + dur) return null;
  const v = frame < at ? tween(frame, [at - 3, at], [0, 1], ease.in) : Math.exp(-(frame - at) / (dur / 3));
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(${color},${v * peak}), rgba(${color},${v * peak * 0.7}) 60%)`, mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};

/** Тушь жайылуы (ink bleed): қара сия дақтары экранды жауып, кейін ашылады (маска SVG turbulence) */
export const InkBleed: React.FC<{at: number; dur?: number; color?: string; seed?: number}> = ({at, dur = 30, color = '#060B14', seed = 3}) => {
  const frame = useCurrentFrame();
  const a = at - dur * 0.55;
  const b = at + dur * 0.45;
  if (frame < a || frame > b) return null;
  const v = frame < at ? tween(frame, [a, at], [0, 1], ease.inOut) : tween(frame, [at, b], [1, 0], ease.inOut);
  const r = v * 1250;
  const id = `ink-${seed}`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={WIDTH} height={HEIGHT}>
        <defs>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={4} seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={180} xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
        </defs>
        <g filter={`url(#${id})`}>
          <circle cx={WIDTH * 0.32} cy={HEIGHT * 0.45} r={r * 0.8} fill={color} />
          <circle cx={WIDTH * 0.72} cy={HEIGHT * 0.6} r={r * 0.7} fill={color} />
          <circle cx={WIDTH * 0.52} cy={HEIGHT * 0.2} r={r * 0.55} fill={color} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Қағаз жыртылуы: жаңа сахна жыртылған жиекпен оңнан солға ашылады (clip-path) */
export const paperTearClip = (progress: number, seed = 'tear') => {
  // progress 0 → жасырын, 1 → толық көрінеді
  const pts: string[] = [];
  const steps = 26;
  const xEdge = (1 - progress) * 118 - 9; // %
  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * 100;
    const jag = (random(`${seed}-${i}`) - 0.5) * 5 + Math.sin(i * 1.3) * 1.5;
    pts.push(`${xEdge + jag}% ${y}%`);
  }
  return `polygon(${pts.join(',')}, 110% 100%, 110% 0%)`;
};

export const TearEdge: React.FC<{progress: number; seed?: string}> = ({progress, seed = 'tear'}) => {
  if (progress <= 0 || progress >= 1) return null;
  const steps = 26;
  const xEdge = (1 - progress) * 118 - 9;
  const pts = Array.from({length: steps + 1}).map((_, i) => {
    const y = (i / steps) * HEIGHT;
    const jag = (random(`${seed}-${i}`) - 0.5) * 5 + Math.sin(i * 1.3) * 1.5;
    return `${((xEdge + jag) / 100) * WIDTH},${y}`;
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={WIDTH} height={HEIGHT}>
        <polyline points={pts.join(' ')} fill="none" stroke="#F4ECD6" strokeWidth={14} strokeLinejoin="round" opacity={0.95} style={{filter: 'blur(1.5px) drop-shadow(-10px 0 16px rgba(0,0,0,.6))'}} />
        <polyline points={pts.join(' ')} fill="none" stroke="#fffaf0" strokeWidth={4} opacity={0.8} />
      </svg>
    </AbsoluteFill>
  );
};

/** Whip pan: көлденең жылдам сырғу + бағытталған жылдамдық бұлдыры (motion blur) */
export const whip = (frame: number, at: number, dur = 10, dir: 1 | -1 = 1) => {
  // кіретін сахна үшін: at-тан бастап dur ішінде орнына келеді
  const t = tween(frame, [at, at + dur], [0, 1], ease.whip);
  const x = (1 - t) * WIDTH * dir;
  const v = Math.abs(tween(frame, [at, at + dur], [0, 1], ease.whip) - tween(frame - 1, [at, at + dur], [0, 1], ease.whip)) * WIDTH;
  return {x, blur: Math.min(60, v * 0.35)};
};

/** Көлденең motion-blur SVG фильтрі (stdDeviation x y) */
export const DirBlurDefs: React.FC<{id: string; x: number; y?: number}> = ({id, x, y = 0}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation={`${Math.max(0, x)} ${Math.max(0, y)}`} />
    </filter>
  </svg>
);

/** Қараңғыға / қараңғыдан */
export const Fade: React.FC<{from: number; to: number; dir: 'in' | 'out'; color?: string}> = ({from, to, dir, color = '#000'}) => {
  const frame = useCurrentFrame();
  const v = dir === 'in' ? 1 - tween(frame, [from, to], [0, 1], ease.inOut) : tween(frame, [from, to], [0, 1], ease.inOut);
  if (v <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: v, pointerEvents: 'none'}} />;
};
