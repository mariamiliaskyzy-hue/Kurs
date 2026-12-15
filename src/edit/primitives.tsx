import React from 'react';
import {AbsoluteFill, Img, random, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, HEIGHT, SAFE, WIDTH} from '../config';
import {ease, faceCenter, file, photo, sp, tween} from '../lib/util';
import {Grain, OldFilm, Vignette} from '../components/FilmLook';
import {goldText} from '../components/Typography';

/**
 * ТҰРАҚТЫ кадрлар: суреттер қозғалмайды (Ken Burns/parallax жоқ).
 * Қозғалыс — тек мәтін пайда болуында және кесу ауысуларында (engine.tsx).
 */

export type Look = 'color' | 'sepia' | 'warm';
export const SEPIA = 'sepia(0.9) saturate(0.8) contrast(1.08) brightness(0.95)';
const lookFilter = (l: Look) => (l === 'sepia' ? SEPIA : l === 'warm' ? 'sepia(0.25) saturate(1.05) contrast(1.05)' : 'contrast(1.04) saturate(1.06)');

/** Бір сурет толық экранға. Тік суреттер — бұлыңғыр фон үстінде рамкада (кесілмейді). */
export const Still: React.FC<{
  k: string;
  look?: Look;
  dim?: number;
  mode?: 'auto' | 'cover' | 'framed';
  /** framed: сурет орны (credits үшін солға/оңға ығыстыру) */
  place?: 'center' | 'left' | 'right';
  focus?: [number, number];
  film?: boolean;
}> = ({k, look = 'color', dim = 0, mode = 'auto', place = 'center', focus, film}) => {
  const p = photo(k);
  const ar = p.w / p.h;
  const m = mode === 'auto' ? (ar >= 1.3 ? 'cover' : 'framed') : mode;
  const [fx, fy] = focus ?? faceCenter(p);
  const filt = lookFilter(look);
  const isOld = look === 'sepia';
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      {m === 'cover' ? (
        <Img src={file(p.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${fx * 100}% ${Math.min(0.6, fy) * 100}%`, filter: filt}} />
      ) : (
        <>
          <Img src={file(p.src)} style={{position: 'absolute', inset: -80, width: WIDTH + 160, height: HEIGHT + 160, objectFit: 'cover', filter: `${filt} blur(40px) brightness(.38)`}} />
          <Framed k={k} look={look} place={place} maxW={place === 'center' ? 1180 : 900} />
        </>
      )}
      {dim > 0 ? <AbsoluteFill style={{background: `rgba(6,11,20,${dim})`}} /> : null}
      {isOld || film ? <OldFilm amount={isOld ? 0.8 : 0.4} /> : <Vignette strength={0.55} />}
    </AbsoluteFill>
  );
};

/** Рамкадағы сурет (ақ жиек + көлеңке) — тұрақты */
export const Framed: React.FC<{k: string; look?: Look; place?: 'center' | 'left' | 'right'; maxH?: number; maxW?: number; border?: number}> = ({k, look = 'color', place = 'center', maxH = HEIGHT - 2 * SAFE.y - 40, maxW = 1180, border = 10}) => {
  const p = photo(k);
  const ar = p.w / p.h;
  let h = maxH;
  let w = h * ar;
  if (w > maxW) {
    w = maxW;
    h = w / ar;
  }
  const cx = place === 'center' ? WIDTH / 2 : place === 'left' ? SAFE.x + 40 + w / 2 : WIDTH - SAFE.x - 40 - w / 2;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - w / 2 - border,
        top: HEIGHT / 2 - h / 2 - border,
        width: w,
        height: h,
        padding: border,
        background: look === 'sepia' ? '#EADFC4' : '#F7F3EA',
        boxShadow: '0 40px 80px rgba(0,0,0,.65), 0 0 0 1px rgba(0,0,0,.2)',
        boxSizing: 'content-box',
      }}
    >
      <Img src={file(p.src)} style={{width: w, height: h, objectFit: 'cover', display: 'block', filter: lookFilter(look)}} />
    </div>
  );
};

/** 2–3 сурет қатар (split-screen), арасында жіңішке алтын сызық */
export const Split: React.FC<{ks: string[]; look?: Look}> = ({ks, look = 'color'}) => {
  const n = ks.length;
  const gap = 8;
  const w = (WIDTH - gap * (n - 1)) / n;
  return (
    <AbsoluteFill style={{background: COLORS.gold}}>
      {ks.map((k, i) => {
        const p = photo(k);
        const [fx, fy] = faceCenter(p);
        return (
          <div key={k} style={{position: 'absolute', top: 0, bottom: 0, left: i * (w + gap), width: w, overflow: 'hidden', background: COLORS.bgDeep}}>
            <Img src={file(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${fx * 100}% ${Math.min(0.55, fy) * 100}%`, filter: lookFilter(look)}} />
          </div>
        );
      })}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/**
 * Қара кеңістіктегі фотоколлаж (референс-1 сияқты): суреттер жылдам ұшып келіп орнына «отырады»,
 * содан кейін ТҰРАҚТЫ тұрады.
 */
export const Collage: React.FC<{ks: string[]; seed: string; look?: Look; stagger?: number; startAt?: number; dim?: number}> = ({ks, seed, look = 'color', stagger = 3, startAt = 0, dim = 0}) => {
  const f = useCurrentFrame();
  const n = ks.length;
  // екі белдеу (жоғары/төмен), ортасы — тақырыпқа бос
  const top = Math.ceil(n / 2);
  const bands = [
    {y0: SAFE.y - 10, y1: 400},
    {y0: 690, y1: HEIGHT - SAFE.y + 10},
  ];
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #111b2e, ${COLORS.bgDeep} 70%, #000)`, isolation: 'isolate'}}>
      {ks.map((k, i) => {
        const p = photo(k);
        const r = i < top ? 0 : 1;
        const cnt = r === 0 ? top : n - top;
        const c = r === 0 ? i : i - top;
        const cw = (WIDTH - 2 * SAFE.x) / cnt;
        const rh = bands[r].y1 - bands[r].y0;
        const jx = (random(seed + 'x' + i) - 0.5) * cw * 0.16;
        const jy = (random(seed + 'y' + i) - 0.5) * rh * 0.12;
        const cx = SAFE.x + cw * (c + 0.5) + jx + (r ? cw * 0.08 : -cw * 0.04);
        const cy = (bands[r].y0 + bands[r].y1) / 2 + jy;
        const rotEnd = (random(seed + 'r' + i) - 0.5) * 10;
        const ar = p.w / p.h;
        let h = rh * 0.9;
        let w = h * ar;
        if (w > cw * 0.92) {
          w = cw * 0.92;
          h = w / ar;
        }
        const t = sp(f, startAt + i * stagger, {damping: 15, stiffness: 170, mass: 0.7});
        // ұшып келу: экран сыртынан/камера жақтан
        const fromX = (random(seed + 'fx' + i) - 0.5) * 2600;
        const fromY = (random(seed + 'fy' + i) - 0.5) * 1600;
        const x = cx + fromX * (1 - t);
        const y = cy + fromY * (1 - t);
        const s = 2.6 - 1.6 * t;
        const rot = rotEnd + (1 - t) * (random(seed + 'rr' + i) - 0.5) * 70;
        const blur = (1 - Math.min(1, t)) * 18;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x - w / 2,
              top: y - h / 2,
              width: w,
              height: h,
              padding: 7,
              background: '#F7F3EA',
              boxSizing: 'content-box',
              transform: `scale(${s}) rotate(${rot}deg)`,
              opacity: Math.min(1, t * 2.5),
              filter: blur > 0.4 ? `blur(${blur}px)` : undefined,
              boxShadow: '0 26px 50px rgba(0,0,0,.7)',
              zIndex: Math.round(t * 10),
            }}
          >
            <Img src={file(p.src)} style={{width: w, height: h, objectFit: 'cover', display: 'block', filter: lookFilter(look)}} />
          </div>
        );
      })}
      {dim > 0 ? <AbsoluteFill style={{zIndex: 20, background: `linear-gradient(180deg, transparent 30%, rgba(3,6,12,${dim}) 42%, rgba(3,6,12,${dim}) 60%, transparent 70%)`}} /> : null}
      <Grain opacity={0.1} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** Қараңғы түс фоны (графикалық кадрлар үшін) */
export const DarkBg: React.FC<{children?: React.ReactNode; glow?: string}> = ({children, glow = 'rgba(222,184,92,.10)'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${glow}, transparent 60%), radial-gradient(ellipse at 50% 50%, ${COLORS.bg}, ${COLORS.bgDeep} 75%, #000)`}}>
    {children}
    <Grain opacity={0.08} />
  </AbsoluteFill>
);

// ─────────────────────────── Мәтін ───────────────────────────

/** Үлкен мәтін «соғылып» кіреді (slam): масштаб + blur → өткір */
export const Slam: React.FC<{text: string; at?: number; size?: number; gold?: boolean; y?: number; font?: 'title' | 'body'; spacing?: number; weight?: number; shadow?: boolean}> = ({
  text,
  at = 0,
  size = 150,
  gold = true,
  y = HEIGHT / 2,
  font = 'title',
  spacing = 6,
  weight = 700,
  shadow = true,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = ease.out(Math.min(1, (f - at) / 9));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, transform: `translateY(-50%) scale(${1.7 - 0.7 * p})`, textAlign: 'center', opacity: Math.min(1, p * 1.6), filter: p < 1 ? `blur(${(1 - p) * 16}px)` : undefined}}>
      <span
        style={{
          fontFamily: font === 'title' ? FONTS.title : FONTS.body,
          fontWeight: weight,
          fontSize: size,
          letterSpacing: spacing,
          lineHeight: 1.05,
          ...(gold ? goldText : {color: COLORS.cream}),
          filter: shadow ? 'drop-shadow(0 6px 22px rgba(0,0,0,.85))' : undefined,
          whiteSpace: 'pre-line',
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** Кіші мәтін жол (fade + сәл көтерілу) */
export const Line: React.FC<{text: string; at?: number; size?: number; color?: string; y?: number; weight?: number; spacing?: number; font?: 'title' | 'body'; italic?: boolean; align?: 'center' | 'left' | 'right'; x?: number; w?: number}> = ({
  text,
  at = 0,
  size = 40,
  color = COLORS.cream,
  y = HEIGHT / 2,
  weight = 500,
  spacing = 2,
  font = 'body',
  italic,
  align = 'center',
  x,
  w,
}) => {
  const f = useCurrentFrame();
  const p = tween(f, [at, at + 12], [0, 1]);
  if (p <= 0) return null;
  const pos: React.CSSProperties = align === 'center' && x === undefined ? {left: SAFE.x, right: SAFE.x} : {left: x ?? SAFE.x, width: w ?? 900};
  return (
    <div style={{position: 'absolute', ...pos, top: y, transform: `translateY(calc(-50% + ${(1 - p) * 22}px))`, opacity: p, textAlign: align, fontFamily: font === 'title' ? FONTS.title : FONTS.body, fontWeight: weight, fontSize: size, letterSpacing: spacing, color, fontStyle: italic ? 'italic' : undefined, textShadow: '0 3px 16px rgba(0,0,0,.9)', lineHeight: 1.3}}>
      {text}
    </div>
  );
};

/** Төменгі жазу (lower third): алтын сызық + тақырып + түсініктеме */
export const Caption: React.FC<{title: string; sub?: string; at?: number; side?: 'left' | 'right'; size?: number}> = ({title, sub, at = 4, side = 'left', size = 52}) => {
  const f = useCurrentFrame();
  const p = sp(f, at, {damping: 20, stiffness: 150});
  const bar = tween(f, [at, at + 10], [0, 1]);
  if (f < at) return null;
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'linear-gradient(180deg, transparent, rgba(3,6,12,.82))', opacity: Math.min(1, p * 1.5)}} />
      <div style={{position: 'absolute', bottom: SAFE.y + 44, [side]: SAFE.x, display: 'flex', flexDirection: side === 'left' ? 'row' : 'row-reverse', gap: 24, alignItems: 'stretch', maxWidth: 1300}}>
        <div style={{width: 6, borderRadius: 3, background: `linear-gradient(180deg, ${COLORS.goldLight}, ${COLORS.gold}, ${COLORS.goldDeep})`, transform: `scaleY(${bar})`, transformOrigin: 'top', boxShadow: '0 0 18px rgba(222,184,92,.6)'}} />
        <div style={{textAlign: side, padding: '4px 0', transform: `translateX(${(1 - p) * (side === 'left' ? -50 : 50)}px)`, opacity: Math.min(1, p * 1.4)}}>
          <div style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: size, lineHeight: 1.12, ...goldText, filter: 'drop-shadow(0 3px 10px rgba(0,0,0,.9))'}}>{title}</div>
          {sub ? <div style={{fontFamily: FONTS.body, fontWeight: 500, fontSize: Math.round(size * 0.56), color: COLORS.cream, marginTop: 8, letterSpacing: 1, textShadow: '0 2px 10px rgba(0,0,0,.9)', whiteSpace: 'pre-line'}}>{sub}</div> : null}
        </div>
      </div>
    </>
  );
};

/** Титр-баған (credits, референс-1 сияқты): оң/сол жақта жол-жол пайда болады */
export const Credits: React.FC<{
  lines: {t: string; at: number; big?: boolean; gold?: boolean; small?: boolean}[];
  side?: 'left' | 'right';
  width?: number;
  top?: number;
  /** соңғы жолдан бұрынғылары сәл күңгірттенеді */
  focusLast?: boolean;
}> = ({lines, side = 'right', width = 760, top, focusLast}) => {
  const f = useCurrentFrame();
  const shown = lines.filter((l) => f >= l.at).length;
  return (
    <>
      <div style={{position: 'absolute', top: 0, bottom: 0, [side]: 0, width: width + 380, background: `linear-gradient(${side === 'right' ? 270 : 90}deg, rgba(3,6,12,.92) 35%, rgba(3,6,12,.6) 70%, transparent)`}} />
      <div style={{position: 'absolute', [side]: SAFE.x + 20, width, top: top ?? HEIGHT / 2, transform: top === undefined ? 'translateY(-50%)' : undefined, display: 'flex', flexDirection: 'column', gap: 18, textAlign: side === 'right' ? 'right' : 'left'}}>
        {lines.map((l, i) => {
          const p = sp(f, l.at, {damping: 20, stiffness: 140});
          if (f < l.at) return null;
          const faded = focusLast && i < shown - 1 ? 0.55 : 1;
          return (
            <div
              key={i}
              style={{
                fontFamily: l.big ? FONTS.title : FONTS.body,
                fontWeight: l.big ? 700 : l.small ? 600 : 500,
                fontSize: l.big ? 64 : l.small ? 24 : 38,
                letterSpacing: l.small ? 5 : l.big ? 1 : 0.5,
                textTransform: l.small ? 'uppercase' : undefined,
                lineHeight: 1.18,
                ...(l.gold || l.big ? goldText : {color: COLORS.cream}),
                opacity: Math.min(1, p * 1.5) * faded,
                transform: `translateY(${(1 - p) * 30}px)`,
                filter: `blur(${(1 - Math.min(1, p)) * 8}px) drop-shadow(0 2px 8px rgba(0,0,0,.8))`,
              }}
            >
              {l.t}
            </div>
          );
        })}
      </div>
    </>
  );
};

/** Жыл мөрі: үлкен алтын сан, жоғарыдан соғылып түседі + жарқыл */
export const YearStamp: React.FC<{year: string; at?: number; label?: string; x?: number; y?: number; size?: number}> = ({year, at = 2, label, x = WIDTH - SAFE.x - 20, y = SAFE.y + 30, size = 110}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = ease.out(Math.min(1, (f - at) / 8));
  return (
    <div style={{position: 'absolute', right: WIDTH - x, top: y, textAlign: 'right', transform: `scale(${1.6 - 0.6 * p})`, transformOrigin: 'right top', opacity: Math.min(1, p * 1.5), filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined}}>
      {label ? <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: COLORS.cream, opacity: 0.85, textShadow: '0 2px 8px #000'}}>{label}</div> : null}
      <div style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: size, lineHeight: 1, ...goldText, filter: 'drop-shadow(0 4px 16px rgba(0,0,0,.85))', fontVariantNumeric: 'lining-nums'}}>{year}</div>
    </div>
  );
};

/** Жіңішке алтын жиек-рамка (кино кадр сезімі) */
export const GoldFrame: React.FC<{inset?: number; opacity?: number}> = ({inset = 34, opacity = 0.5}) => (
  <div style={{position: 'absolute', inset, border: `1.5px solid rgba(222,184,92,${opacity})`, pointerEvents: 'none'}} />
);
