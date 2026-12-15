import React from 'react';
import {Img, interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../config';
import {ease, faceCenter, file, photo, sp, tween} from '../lib/util';

/**
 * 2.5D parallax сурет: фон (адамдар inpaint арқылы алынған) және адамдар қабаты бөлек қозғалады.
 * Ken Burns емес: фон баяу бір бағытқа, адамдар қарсы бағытқа әрі сәл үлкейеді → тереңдік сезімі.
 */
export const ParallaxImage: React.FC<{
  k: string;
  progress: number; // 0..1 сахна ішіндегі уақыт
  depth?: number; // parallax күші (px)
  dir?: 1 | -1;
  zoom?: number; // жалпы баяу жақындау
  fit?: 'cover' | 'contain';
  filter?: string;
  focus?: [number, number];
}> = ({k, progress, depth = 28, dir = 1, zoom = 0.06, fit = 'cover', filter, focus}) => {
  const p = photo(k);
  const [fx, fy] = focus ?? faceCenter(p);
  const t = progress - 0.5;
  const bgMove = t * depth * dir;
  const fgMove = -t * depth * 1.6 * dir;
  const s = 1.06 + zoom * progress;
  const origin = `${fx * 100}% ${fy * 100}%`;
  const imgStyle: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit, objectPosition: origin};
  if (!p.fg || !p.bg) {
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', filter}}>
        <Img src={file(p.src)} style={{...imgStyle, transform: `scale(${s + 0.02}) translateX(${bgMove * 0.6}px)`, transformOrigin: origin}} />
      </div>
    );
  }
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', filter}}>
      <Img src={file(p.bg)} style={{...imgStyle, transform: `scale(${s + 0.03}) translateX(${bgMove}px)`, transformOrigin: origin}} />
      <Img src={file(p.src)} style={{...imgStyle, opacity: 0.35, transform: `scale(${s + 0.03}) translateX(${bgMove}px)`, transformOrigin: origin}} />
      <Img
        src={file(p.fg)}
        style={{
          ...imgStyle,
          transform: `scale(${s + 0.05 + 0.02 * progress}) translateX(${fgMove}px) translateY(${-progress * 4}px)`,
          transformOrigin: origin,
          filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.25))',
        }}
      />
    </div>
  );
};

export const SEPIA = 'sepia(0.92) saturate(0.85) contrast(1.06) brightness(0.96)';

/**
 * Ескі фото-қағаз: кілегей жиек, үстелге 3D құлап түседі (rotateX + көлеңке).
 */
export const PhotoPrint: React.FC<{
  k: string;
  drop: number; // құлау басталатын кадр
  x: number; // орталық, px
  y: number;
  width: number; // сурет бөлігінің ені (жиексіз)
  rotate?: number;
  sepia?: boolean | number; // 0..1
  life?: [number, number]; // parallax уақыт аралығы
  dim?: number; // 0..1 (артқы суреттерді күңгірттеу)
  from?: 'top' | 'left' | 'right';
  caption?: string;
  lift?: number; // қосымша көтерілу/жақындау 0..1
}> = ({k, drop, x, y, width, rotate = 0, sepia = true, life, dim = 0, from = 'top', caption, lift = 0}) => {
  const frame = useCurrentFrame();
  const p = photo(k);
  if (frame < drop) return null;
  const s = sp(frame, drop, {damping: 13, stiffness: 70, mass: 1.1});
  const fall = 1 - s;
  const aspect = p.h / p.w;
  const h = width * aspect;
  const border = Math.max(14, width * 0.045);
  const sx = from === 'left' ? -900 : from === 'right' ? 900 : 120;
  const sy = from === 'top' ? -700 : -200;
  const prog = life ? interpolate(frame, life, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0.5;
  const sepiaAmt = typeof sepia === 'number' ? sepia : sepia ? 1 : 0;
  const filter = sepiaAmt > 0 ? `sepia(${0.92 * sepiaAmt}) saturate(${1 - 0.15 * sepiaAmt}) contrast(${1 + 0.06 * sepiaAmt}) brightness(${1 - 0.04 * sepiaAmt})` : undefined;
  const height = fall * 1 + lift; // «ауадағы» биіктік → көлеңке
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 0,
        height: 0,
        perspective: 2200,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -(width / 2 + border),
          top: -(h / 2 + border),
          width: width + border * 2,
          height: h + border * 2 + (caption ? border * 1.6 : 0),
          transform: `translate3d(${fall * sx}px, ${fall * sy}px, ${fall * 520 + lift * 120}px) rotateX(${fall * 38}deg) rotateY(${fall * (from === 'left' ? -20 : 12)}deg) rotateZ(${rotate + fall * (from === 'right' ? 18 : -14)}deg)`,
          transformStyle: 'preserve-3d',
          boxShadow: `${8 + height * 40}px ${14 + height * 70}px ${18 + height * 80}px rgba(0,0,0,${0.55 - height * 0.18}), 0 1px 2px rgba(0,0,0,.4)`,
          backgroundImage: `url(${file('textures/paper.jpg')})`,
          backgroundSize: 'cover',
          backgroundColor: COLORS.cream,
          borderRadius: 3,
          opacity: Math.min(1, s * 3),
        }}
      >
        <div style={{position: 'absolute', left: border, top: border, width, height: h, overflow: 'hidden', background: '#222'}}>
          <ParallaxImage k={k} progress={prog} filter={filter} depth={width * 0.022} />
          {/* қағаздың жылтыры / қартаю дағы */}
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 20%, rgba(255,250,235,.10), transparent 60%), radial-gradient(ellipse at 85% 90%, rgba(80,50,20,.22), transparent 55%)', mixBlendMode: 'multiply'}} />
          <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 40px rgba(60,35,10,.45)'}} />
        </div>
        {caption ? (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: border * 0.45, textAlign: 'center', fontFamily: "'Lora', serif", fontStyle: 'italic', fontWeight: 500, fontSize: Math.max(18, width * 0.035), color: '#5a4630'}}>
            {caption}
          </div>
        ) : null}
        {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(6,11,20,${dim * 0.6})`, borderRadius: 3}} /> : null}
      </div>
    </div>
  );
};

/** Толық экранды фото-сахна (жаңа суреттер үшін): parallax + түс градиенті */
export const FullPhoto: React.FC<{
  k: string;
  start: number;
  end: number;
  dir?: 1 | -1;
  filter?: string;
  fit?: 'cover' | 'contain';
  blurBg?: boolean;
  focus?: [number, number];
  zoom?: number;
}> = ({k, start, end, dir = 1, filter, fit = 'cover', blurBg, focus, zoom}) => {
  const frame = useCurrentFrame();
  const prog = tween(frame, [start, end], [0, 1], (t) => t);
  const p = photo(k);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      {blurBg || fit === 'contain' ? (
        <Img src={file(p.src)} style={{position: 'absolute', inset: -60, width: 'calc(100% + 120px)', height: 'calc(100% + 120px)', objectFit: 'cover', filter: `blur(38px) brightness(.45) saturate(1.1) ${filter ?? ''}`}} />
      ) : null}
      <ParallaxImage k={k} progress={prog} dir={dir} fit={fit} filter={filter} depth={40} focus={focus} zoom={zoom} />
    </div>
  );
};

/** Портрет «арка» рамкасында (басшылар, кейіпкерлер) */
export const ArchPortrait: React.FC<{
  k: string | null;
  w: number;
  h: number;
  monogram?: string;
  glow?: number;
  focusY?: number;
  progress?: number;
  zoom?: number;
}> = ({k, w, h, monogram, glow = 0, focusY, progress = 0.5, zoom = 1}) => {
  const r = w / 2;
  const p = k ? photo(k) : null;
  const [, fyc] = p ? faceCenter(p) : [0.5, 0.35];
  const fy = focusY ?? Math.max(0.05, fyc - 0.12);
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        borderRadius: `${r}px ${r}px 14px 14px`,
        padding: 6,
        background: `linear-gradient(160deg, ${COLORS.goldLight}, ${COLORS.gold} 40%, ${COLORS.goldDeep})`,
        boxShadow: `0 30px 60px rgba(0,0,0,.55), 0 0 ${20 + glow * 60}px ${glow * 14}px rgba(222,184,92,${0.25 + glow * 0.5})`,
      }}
    >
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: `${r - 6}px ${r - 6}px 10px 10px`, overflow: 'hidden', background: `radial-gradient(circle at 50% 30%, #1c2a44, ${COLORS.bgDeep})`}}>
        {p ? (
          <Img
            src={file(p.src)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: `50% ${fy * 100}%`,
              transform: `scale(${(1.04 + progress * 0.06) * zoom})`,
              transformOrigin: `50% ${fy * 100}%`,
            }}
          />
        ) : (
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Lora', serif", fontWeight: 700, fontSize: w * 0.36, color: COLORS.gold, letterSpacing: 4, textShadow: '0 0 30px rgba(222,184,92,.4)'}}>
            {monogram}
          </div>
        )}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 60%, rgba(6,11,20,.55))'}} />
      </div>
    </div>
  );
};

export const fadeInOut = (frame: number, start: number, end: number, fin = 12, fout = 12) =>
  tween(frame, [start, start + fin], [0, 1], ease.out) * (1 - tween(frame, [end - fout, end], [0, 1], ease.in));
