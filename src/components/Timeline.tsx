import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, SAFE, WIDTH} from '../config';
import {ease, tween} from '../lib/util';

/** Жылдар және олардың сызықтағы орны (0..1) */
export const YEARS: [number, number][] = [
  [1932, 0],
  [1991, 0.42],
  [1997, 0.58],
  [2008, 0.78],
  [2026, 1],
];

export type YearKey = {frame: number; year: number};

/** Одометр — әр цифр тік бағытта айналады */
const Odometer: React.FC<{value: number; size: number}> = ({value, size}) => {
  const digits = 4;
  const cols = [] as React.ReactNode[];
  for (let k = digits - 1; k >= 0; k--) {
    const pow = Math.pow(10, k);
    const x = value / pow;
    let d = Math.floor(x) % 10;
    let roll = 0;
    if (k === 0) roll = x - Math.floor(x);
    else {
      const lower = value % pow;
      roll = lower > pow - 1 ? lower - (pow - 1) : 0;
    }
    if (roll >= 1) {
      d = (d + 1) % 10;
      roll = 0;
    }
    const blur = roll > 0.02 && roll < 0.98 ? 1.8 : 0;
    cols.push(
      <div key={k} style={{height: size * 1.05, overflow: 'hidden', width: size * 0.62, position: 'relative'}}>
        <div style={{transform: `translateY(${-(d + roll) * size * 1.05}px)`, filter: blur ? `blur(${blur}px)` : undefined}}>
          {Array.from({length: 11}).map((_, i) => (
            <div key={i} style={{height: size * 1.05, lineHeight: `${size * 1.05}px`, textAlign: 'center'}}>
              {i % 10}
            </div>
          ))}
        </div>
      </div>,
    );
  }
  return <div style={{display: 'flex'}}>{cols}</div>;
};

/**
 * Төменгі алтын timeline сызығы + жыл есептегіші.
 * keys: қай кадрда қай жылға жету керек (бөлім/сөйлем анкерлерінен).
 */
export const Timeline: React.FC<{keys: YearKey[]; visibleFrom: number; visibleTo: number}> = ({keys, visibleFrom, visibleTo}) => {
  const frame = useCurrentFrame();
  if (frame < visibleFrom - 2 || frame > visibleTo + 2) return null;
  const vis = tween(frame, [visibleFrom, visibleFrom + 24], [0, 1]) * (1 - tween(frame, [visibleTo - 20, visibleTo], [0, 1], ease.in));
  // ағымдағы жыл (одометр үшін үздіксіз мән)
  const ROLL = 34;
  let year = keys[0].year;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const prev = keys[i - 1];
    if (frame >= k.frame) year = k.year;
    else if (frame > k.frame - ROLL) {
      year = interpolate(frame, [k.frame - ROLL, k.frame], [prev.year, k.year], {easing: ease.inOut});
      break;
    } else break;
  }
  const pos = (y: number) => {
    for (let i = 1; i < YEARS.length; i++) {
      if (y <= YEARS[i][0]) return interpolate(y, [YEARS[i - 1][0], YEARS[i][0]], [YEARS[i - 1][1], YEARS[i][1]]);
    }
    return 1;
  };
  const left = SAFE.x;
  const width = WIDTH - SAFE.x * 2;
  const head = pos(year);
  const y0 = 1080 - SAFE.y - 46;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: vis, pointerEvents: 'none'}}>
      {/* фон-градиент оқылу үшін */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 170, background: 'linear-gradient(180deg, transparent, rgba(6,11,20,.7))'}} />
      {/* жыл есептегіші — жоғарғы оң бұрышта */}
      <div
        style={{
          position: 'absolute',
          right: SAFE.x,
          top: SAFE.y - 6,
          textAlign: 'right',
        }}
      >
        <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 16, letterSpacing: 6, color: 'rgba(244,236,214,.65)', marginBottom: 2}}>ЖЫЛ</div>
        <div
          style={{
            fontFamily: FONTS.title,
            fontWeight: 700,
            fontSize: 72,
            color: COLORS.gold,
            textShadow: '0 0 28px rgba(222,184,92,.45), 0 2px 10px rgba(0,0,0,.8)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <Odometer value={year} size={72} />
        </div>
        <div style={{height: 2, marginTop: 6, marginLeft: 'auto', width: 150, background: `linear-gradient(90deg, transparent, ${COLORS.gold})`}} />
      </div>
      {/* негізгі сызық */}
      <div style={{position: 'absolute', left, top: y0, width, height: 2, background: 'rgba(244,236,214,.22)'}} />
      <div
        style={{
          position: 'absolute',
          left,
          top: y0 - 1,
          width: width * head,
          height: 4,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${COLORS.goldDeep}, ${COLORS.gold} 70%, ${COLORS.goldLight})`,
          boxShadow: '0 0 16px rgba(222,184,92,.8)',
        }}
      />
      {/* басы — жарқыраған нүкте */}
      <div style={{position: 'absolute', left: left + width * head - 9, top: y0 - 8, width: 18, height: 18, borderRadius: '50%', background: '#fff', boxShadow: `0 0 18px 6px rgba(243,216,145,.9), 0 0 50px 12px rgba(222,184,92,.5)`}} />
      {YEARS.map(([y, p]) => {
        const lit = year >= y - 0.01;
        const litAt = keys.find((k) => k.year === y)?.frame ?? 0;
        const flash = lit ? Math.exp(-Math.max(0, frame - litAt) / 8) : 0;
        return (
          <div key={y} style={{position: 'absolute', left: left + width * p, top: y0 + 1, transform: 'translate(-50%,-50%)'}}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                border: `2px solid ${lit ? COLORS.goldLight : 'rgba(244,236,214,.45)'}`,
                background: lit ? COLORS.gold : COLORS.bg,
                boxShadow: lit ? `0 0 ${10 + flash * 30}px ${2 + flash * 10}px rgba(222,184,92,${0.6 + flash * 0.4})` : 'none',
                transform: `scale(${1 + flash * 0.8})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 18,
                left: '50%',
                transform: 'translateX(-50%)',
                fontFamily: FONTS.body,
                fontWeight: 600,
                fontSize: 19,
                letterSpacing: 2,
                color: lit ? COLORS.gold : 'rgba(244,236,214,.5)',
              }}
            >
              {y}
            </div>
          </div>
        );
      })}
    </div>
  );
};
