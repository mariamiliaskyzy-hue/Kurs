import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, SAFE, SHOW_SUBTITLES} from '../config';
import {ease, sp, tween} from '../lib/util';

export const goldText: React.CSSProperties = {
  background: `linear-gradient(180deg, ${COLORS.goldLight} 0%, ${COLORS.gold} 45%, ${COLORS.goldDeep} 100%)`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

/** Әріптер бір-бірлеп пайда болады: blur → sharp, төменнен, stagger. */
export const StaggerLetters: React.FC<{
  text: string;
  start: number;
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
  gold?: boolean;
  out?: number; // кету кадры
}> = ({text, start, stagger = 2.2, dur = 22, style, gold = false, out}) => {
  const frame = useCurrentFrame();
  const letters = Array.from(text);
  const outP = out !== undefined ? tween(frame, [out, out + 16], [0, 1], ease.in) : 0;
  return (
    <div style={{display: 'flex', justifyContent: 'center', whiteSpace: 'pre', ...style}}>
      {letters.map((ch, i) => {
        const f = frame - start - i * stagger;
        const p = interpolate(f, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: p * (1 - outP),
              filter: `blur(${(1 - p) * 14 + outP * 10}px)`,
              transform: `translateY(${(1 - p) * 34 - outP * 20}px) scale(${1.25 - 0.25 * p})`,
              ...(gold ? goldText : {}),
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/** Сөздер жолма-жол ұшып кіреді (kinetic typography) */
export const WordsIn: React.FC<{
  text: string;
  start: number;
  stagger?: number;
  style?: React.CSSProperties;
  from?: 'below' | 'left' | 'right';
  gold?: boolean;
  out?: number;
}> = ({text, start, stagger = 3, style, from = 'below', gold, out}) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  const outP = out !== undefined ? tween(frame, [out, out + 14], [0, 1], ease.in) : 0;
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', columnGap: '0.28em', ...style}}>
      {words.map((w, i) => {
        const p = sp(frame, start + i * stagger, {damping: 18, stiffness: 140});
        const d = 1 - p;
        const tr =
          from === 'below' ? `translateY(${d * 60}px)` : from === 'left' ? `translateX(${-d * 120}px)` : `translateX(${d * 120}px)`;
        return (
          <span key={i} style={{display: 'inline-block', opacity: Math.min(1, p * 1.4) * (1 - outP), transform: `${tr} translateY(${-outP * 24}px)`, filter: `blur(${d * 8 + outP * 8}px)`, ...(gold ? goldText : {})}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Сан count-up (1-орын, 55 кг, 250 т.б.) */
export const CountUp: React.FC<{to: number; start: number; dur?: number; from?: number; style?: React.CSSProperties; suffix?: string; prefix?: string; pad?: number}> = ({
  to,
  start,
  dur = 36,
  from = 0,
  style,
  suffix = '',
  prefix = '',
  pad = 0,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, start + dur], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out});
  const done = frame >= start + dur;
  const pop = done ? 1 + 0.12 * Math.exp(-(frame - start - dur) / 5) * Math.cos((frame - start - dur) / 2) : 1;
  return (
    <span style={{display: 'inline-block', fontVariantNumeric: 'tabular-nums', transform: `scale(${pop})`, ...style}}>
      {prefix}
      {String(Math.round(v)).padStart(pad, '0')}
      {suffix}
    </span>
  );
};

/** Төменгі субтитр (lower third): алтын тік сызық + тақырып + түсініктеме */
export const LowerThird: React.FC<{
  title: string;
  subtitle?: string;
  start: number;
  end?: number;
  align?: 'left' | 'right';
  bottom?: number;
  titleSize?: number;
}> = ({title, subtitle, start, end, align = 'left', bottom, titleSize = 46}) => {
  const frame = useCurrentFrame();
  const inP = sp(frame, start, {damping: 20, stiffness: 110});
  const outP = end !== undefined ? tween(frame, [end - 12, end], [0, 1], ease.in) : 0;
  const bar = tween(frame, [start, start + 14], [0, 1], ease.out);
  const vis = inP * (1 - outP);
  if (frame < start - 1 || (end !== undefined && frame > end + 1)) return null;
  const b = bottom ?? (SHOW_SUBTITLES ? 250 : 200);
  const side = align === 'left' ? {left: SAFE.x} : {right: SAFE.x};
  return (
    <div style={{position: 'absolute', bottom: b, ...side, display: 'flex', flexDirection: align === 'left' ? 'row' : 'row-reverse', alignItems: 'stretch', gap: 26, maxWidth: 1100}}>
      <div style={{width: 5, borderRadius: 3, background: `linear-gradient(180deg, ${COLORS.goldLight}, ${COLORS.gold} 50%, ${COLORS.goldDeep})`, transform: `scaleY(${bar * (1 - outP)})`, transformOrigin: 'top', boxShadow: '0 0 18px rgba(222,184,92,.6)'}} />
      <div style={{textAlign: align, overflow: 'hidden', padding: '6px 0'}}>
        <div
          style={{
            fontFamily: FONTS.title,
            fontWeight: 700,
            fontSize: titleSize,
            lineHeight: 1.12,
            color: COLORS.cream,
            textShadow: '0 2px 18px rgba(0,0,0,.65)',
            transform: `translateX(${(align === 'left' ? -1 : 1) * (1 - vis) * 60}px)`,
            opacity: vis,
            filter: `blur(${(1 - vis) * 6}px)`,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              marginTop: 10,
              fontFamily: FONTS.body,
              fontWeight: 500,
              fontSize: 26,
              letterSpacing: 1.2,
              color: COLORS.gold,
              textShadow: '0 2px 12px rgba(0,0,0,.7)',
              opacity: tween(frame, [start + 8, start + 24], [0, 1]) * (1 - outP),
              transform: `translateY(${(1 - tween(frame, [start + 8, start + 24], [0, 1])) * 16}px)`,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** Ортаңғы алтын ажыратқыш сызық */
export const GoldRule: React.FC<{progress: number; width?: number; style?: React.CSSProperties}> = ({progress, width = 520, style}) => (
  <div
    style={{
      width,
      height: 2,
      margin: '0 auto',
      background: `linear-gradient(90deg, transparent, ${COLORS.gold} 20%, ${COLORS.goldLight} 50%, ${COLORS.gold} 80%, transparent)`,
      transform: `scaleX(${progress})`,
      boxShadow: '0 0 14px rgba(222,184,92,.7)',
      ...style,
    }}
  />
);
