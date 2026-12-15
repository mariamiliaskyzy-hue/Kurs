import React from 'react';
import {COLORS} from '../config';

/**
 * Қошқар мүйіз оюы. Барлық жолдар pathLength=1 → stroke-dashoffset арқылы «сызылады».
 * progress: 0..1 (сызылу), fill: 0..1 (ішінің алтынмен толуы)
 */
// Оң жақ үлкен мүйіз (ортадан жоғары-сыртқа, ішке бұралады)
const HORN_R =
  'M0 40 C0 4 26 -26 70 -30 C122 -34 162 -2 160 46 C158 86 120 102 96 82 C76 66 86 34 112 38 C128 41 132 58 120 66';
const HORN_L = 'M0 40 C0 4 -26 -26 -70 -30 C-122 -34 -162 -2 -160 46 C-158 86 -120 102 -96 82 C-76 66 -86 34 -112 38 C-128 41 -132 58 -120 66';
// Төменгі кіші мүйіздер
const LOW_R = 'M0 70 C6 100 34 118 64 112 C88 107 94 84 78 76 C68 71 58 80 64 88';
const LOW_L = 'M0 70 C-6 100 -34 118 -64 112 C-88 107 -94 84 -78 76 C-68 71 -58 80 -64 88';
// Жоғарғы «тұмарша» жапырақ
const LEAF = 'M0 -6 C-16 -30 -10 -64 0 -84 C10 -64 16 -30 0 -6 Z';
const STEM = 'M0 -6 L0 128';
// Сыртқы контур (ою жиегі)
const OUTLINE_R = 'M0 -100 C40 -100 70 -70 96 -56 C150 -28 190 8 186 56 C182 112 120 136 84 124';
const OUTLINE_L = 'M0 -100 C-40 -100 -70 -70 -96 -56 C-150 -28 -190 8 -186 56 C-182 112 -120 136 -84 124';

const PATHS = [STEM, LEAF, HORN_R, HORN_L, LOW_R, LOW_L, OUTLINE_R, OUTLINE_L];

export const KoshkarMuiz: React.FC<{
  progress: number;
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  glow?: number;
  fill?: number;
  style?: React.CSSProperties;
}> = ({progress, size = 520, stroke = COLORS.gold, strokeWidth = 4, glow = 1, fill = 0, style}) => {
  const p = (i: number) => {
    // әр жол аздап кешігіп басталады (stagger)
    const start = i * 0.07;
    return Math.max(0, Math.min(1, (progress - start) / (1 - 0.07 * (PATHS.length - 1))));
  };
  return (
    <svg
      viewBox="-200 -120 400 260"
      width={size}
      height={(size * 260) / 400}
      style={{overflow: 'visible', filter: glow ? `drop-shadow(0 0 ${8 * glow}px rgba(222,184,92,.7)) drop-shadow(0 0 ${24 * glow}px rgba(222,184,92,.35))` : undefined, ...style}}
    >
      <defs>
        <linearGradient id="goldStroke" x1="0" y1="-1" x2="0" y2="1">
          <stop offset="0" stopColor={COLORS.goldLight} />
          <stop offset="0.5" stopColor={stroke} />
          <stop offset="1" stopColor={COLORS.goldDeep} />
        </linearGradient>
      </defs>
      {PATHS.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          fill={d === LEAF ? `rgba(222,184,92,${fill})` : 'none'}
          stroke="url(#goldStroke)"
          strokeWidth={i >= 6 ? strokeWidth * 0.6 : strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={1}
          strokeDashoffset={1 - p(i)}
        />
      ))}
    </svg>
  );
};

/** Шеңбер бойымен қайталанатын кіші мүйіздер — «35» эмблемасы, финал */
export const OrnamentRing: React.FC<{progress: number; size?: number; count?: number; rotate?: number; strokeWidth?: number}> = ({
  progress,
  size = 700,
  count = 12,
  rotate = 0,
  strokeWidth = 3,
}) => {
  const R = 300;
  const motif = 'M0 0 C0 -18 12 -32 32 -32 C52 -32 62 -16 58 0 C54 14 38 16 34 6 C31 -2 38 -10 46 -6';
  const motifL = 'M0 0 C0 -18 -12 -32 -32 -32 C-52 -32 -62 -16 -58 0 C-54 14 -38 16 -34 6 C-31 -2 -38 -10 -46 -6';
  const items = Array.from({length: count});
  return (
    <svg viewBox="-400 -400 800 800" width={size} height={size} style={{overflow: 'visible', transform: `rotate(${rotate}deg)`, filter: 'drop-shadow(0 0 10px rgba(222,184,92,.55))'}}>
      <circle r={R + 52} fill="none" stroke={COLORS.gold} strokeWidth={strokeWidth * 0.7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} transform="rotate(-90)" />
      <circle r={R - 40} fill="none" stroke={COLORS.gold} strokeWidth={strokeWidth * 0.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} transform="rotate(90)" opacity={0.7} />
      {items.map((_, i) => {
        const local = Math.max(0, Math.min(1, progress * 1.6 - (i / count) * 0.6));
        return (
          <g key={i} transform={`rotate(${(360 / count) * i}) translate(0 ${-R})`}>
            {[motif, motifL].map((d, j) => (
              <path key={j} d={d} pathLength={1} fill="none" stroke={COLORS.gold} strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - local} />
            ))}
            <circle cy={18} r={4} fill={COLORS.gold} opacity={local} />
          </g>
        );
      })}
    </svg>
  );
};

/** Бұрыштық ою (карточкалар үшін) */
export const CornerOrnament: React.FC<{size?: number; color?: string; rotate?: number; progress?: number}> = ({size = 70, color = COLORS.gold, rotate = 0, progress = 1}) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{transform: `rotate(${rotate}deg)`, overflow: 'visible'}}>
    {['M4 96 L4 30 C4 14 14 4 30 4 L96 4', 'M16 84 L16 40 C16 26 26 16 40 16 L60 16 C74 16 78 30 68 36 C60 41 52 34 56 28', 'M16 84 C30 84 36 74 30 66 C25 60 18 64 20 70'].map((d, i) => (
      <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} fill="none" stroke={color} strokeWidth={i ? 2.5 : 2} strokeLinecap="round" />
    ))}
  </svg>
);

/** Фонға арналған нәзік қайталанатын ою өрнегі */
export const OrnamentPattern: React.FC<{opacity?: number; offset?: number}> = ({opacity = 0.06, offset = 0}) => {
  const d = 'M0 20 C0 2 13 -13 35 -15 C61 -17 81 -1 80 23 C79 43 60 51 48 41 C38 33 43 17 56 19 C64 20 66 29 60 33';
  const dl = 'M0 20 C0 2 -13 -13 -35 -15 C-61 -17 -81 -1 -80 23 C-79 43 -60 51 -48 41 C-38 33 -43 17 -56 19 C-64 20 -66 29 -60 33';
  return (
    <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity}}>
      <defs>
        <pattern id="orn-pat" width={240} height={200} patternUnits="userSpaceOnUse" patternTransform={`translate(${offset} ${offset * 0.4})`}>
          <g transform="translate(120 90)" fill="none" stroke={COLORS.gold} strokeWidth={2}>
            <path d={d} />
            <path d={dl} />
            <path d="M0 -15 L0 60" />
          </g>
          <g transform="translate(0 190) scale(0.6)" fill="none" stroke={COLORS.gold} strokeWidth={2.5}>
            <path d={d} />
            <path d={dl} />
          </g>
          <g transform="translate(240 190) scale(0.6)" fill="none" stroke={COLORS.gold} strokeWidth={2.5}>
            <path d={d} />
            <path d={dl} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#orn-pat)" />
    </svg>
  );
};
