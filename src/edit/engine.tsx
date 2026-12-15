import React from 'react';
import {AbsoluteFill, Sequence, random, useCurrentFrame} from 'remotion';
import {TOTAL_FRAMES, WIDTH, sec} from '../config';
import {ease, noise1, tween} from '../lib/util';
import {FilmBurn, InkBleed, LightFlash} from '../components/Transitions';

/**
 * Монтаж қозғалтқышы.
 * Суреттер ҚОЗҒАЛМАЙДЫ: кадр ішінде фото тұрақты тұрады. Қозғалыс тек кесу сәтіндегі
 * «күшті ауысуларда» (zoom-through, whip, glitch, shake, flash, film burn, ink, dip-to-black) және мәтінде.
 */
export type Tr = 'cut' | 'flash' | 'zoom' | 'whip' | 'glitch' | 'black' | 'burn' | 'shake' | 'ink';

export type ShotDef = {
  id: string;
  /** кесу сәті (видео секунды) */
  at: number;
  /** осы кадрға кіру ауысуы */
  tr?: Tr;
  /** кадр мазмұны; ішінде useCurrentFrame() = кесуден бергі кадр */
  el: React.ReactNode;
  label?: string;
};

/** Шығатын кадр кесуден кейін неше кадр көрінеді (жаңа кадр астында) */
const POST: Record<Tr, number> = {cut: 0, flash: 0, zoom: 2, whip: 10, glitch: 2, black: 0, burn: 4, shake: 0, ink: 18};

const rgbSplit = (id: string, dx: number, dy = 0) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feOffset in="r" dx={dx} dy={dy} result="r2" />
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
      <feOffset in="b" dx={-dx} dy={-dy} result="b2" />
      <feBlend mode="screen" in="r2" in2="g" result="rg" />
      <feBlend mode="screen" in="rg" in2="b2" />
    </filter>
  </svg>
);

const ShotWrap: React.FC<{id: string; inTr: Tr; outTr: Tr; dur: number; children: React.ReactNode}> = ({id, inTr, outTr, dur, children}) => {
  const f = useCurrentFrame();
  let tx = 0;
  let ty = 0;
  let scale = 1;
  let rot = 0;
  let blur = 0;
  let bright = 1;
  let split = 0;
  let hue = 0;

  // ── кіру ──
  if (inTr === 'zoom' && f < 11) {
    const p = ease.out(f / 11);
    scale *= 1.55 - 0.55 * p;
    blur += (1 - p) * 18;
    bright *= 1 + (1 - p) * 0.6;
  }
  if (inTr === 'whip' && f < 10) {
    const p = ease.out(f / 10);
    tx += (1 - p) * WIDTH;
    blur += (1 - p) * 26;
  }
  if (inTr === 'flash' && f < 9) {
    scale *= 1.09 - 0.09 * ease.out(f / 9);
  }
  if (inTr === 'shake' && f < 14) {
    const a = Math.pow(1 - f / 14, 1.6);
    tx += noise1(id + 'sx', f * 0.9) * 46 * a;
    ty += noise1(id + 'sy', f * 0.9 + 7) * 30 * a;
    rot += noise1(id + 'sr', f * 0.7) * 1.6 * a;
    scale *= 1 + 0.07 * a;
  }
  if (inTr === 'glitch' && f < 8) {
    const a = 1 - f / 8;
    split = Math.max(split, 26 * a);
    tx += (random(id + 'gx' + f) - 0.5) * 90 * a;
    hue += (random(id + 'gh' + f) - 0.5) * 70 * a;
  }
  if (inTr === 'black' && f < 12) bright *= ease.out(f / 12);
  if (inTr === 'burn' && f < 10) bright *= 1 + (1 - f / 10) * 0.8;

  // ── шығу (кесуге дейін / кейін) ──
  const g = f - dur; // < 0 кесуге дейін
  if (outTr === 'zoom' && g > -8) {
    const p = ease.in(Math.min(1, (g + 8) / 8));
    scale *= 1 + 0.5 * p;
    blur += p * 16;
    bright *= 1 + p * 0.5;
  }
  if (outTr === 'whip' && g > -4) {
    const p = Math.min(1, (g + 4) / 14);
    tx -= ease.in(p) * WIDTH * 0.7;
    blur += p * 24;
  }
  if (outTr === 'glitch' && g > -5) {
    const a = Math.min(1, (g + 5) / 5);
    split = Math.max(split, 30 * a);
    tx += (random(id + 'ox' + f) - 0.5) * 70 * a;
  }
  if (outTr === 'black' && g > -10) bright *= 1 - ease.in(Math.min(1, (g + 10) / 10));
  if (outTr === 'burn' && g > -8) bright *= 1 + ease.in(Math.min(1, (g + 8) / 8)) * 0.9;
  if (outTr === 'shake' && g > -3) {
    tx += noise1(id + 'osx', f) * 20;
  }

  const filt = [blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : '', bright !== 1 ? `brightness(${bright.toFixed(3)})` : '', hue ? `hue-rotate(${hue.toFixed(0)}deg)` : '', split > 0.5 ? `url(#rgb-${id})` : '']
    .filter(Boolean)
    .join(' ');
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      {split > 0.5 ? rgbSplit(`rgb-${id}`, split, split * 0.15) : null}
      <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rot}deg)`, filter: filt || undefined}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Glitch кезіндегі түсті жолақтар */
const GlitchBars: React.FC<{at: number; seed: string}> = ({at, seed}) => {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < -5 || d > 7) return null;
  const a = 1 - Math.abs(d) / 7;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 9}).map((_, i) => {
        const s = `${seed}-${f}-${i}`;
        const y = random(s + 'y') * 100;
        const h = 0.6 + random(s + 'h') * 7;
        const c = i % 3 === 0 ? '0,255,240' : i % 3 === 1 ? '255,0,120' : '255,255,255';
        return <div key={i} style={{position: 'absolute', left: `${random(s + 'x') * 30 - 10}%`, width: `${60 + random(s + 'w') * 60}%`, top: `${y}%`, height: `${h}%`, background: `rgba(${c},${0.18 + 0.4 * a * random(s + 'o')})`, mixBlendMode: 'screen'}} />;
      })}
      <AbsoluteFill style={{background: `rgba(0,0,0,${random(seed + f) < 0.3 ? 0.35 * a : 0})`}} />
    </AbsoluteFill>
  );
};

/** Zoom-through кезіндегі радиалды жарық */
const ZoomFlash: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < -6 || d > 8) return null;
  const v = d < 0 ? ease.in((d + 6) / 6) : Math.exp(-d / 3);
  return <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', background: `radial-gradient(circle at 50% 50%, rgba(255,246,220,${0.75 * v}), rgba(222,184,92,${0.35 * v}) 45%, transparent 75%)`}} />;
};

export const Edit: React.FC<{shots: ShotDef[]}> = ({shots}) => {
  const sorted = [...shots].sort((a, b) => a.at - b.at);
  return (
    <>
      {sorted.map((s, i) => {
        const from = sec(s.at);
        const to = i < sorted.length - 1 ? sec(sorted[i + 1].at) : TOTAL_FRAMES;
        const outTr: Tr = sorted[i + 1]?.tr ?? 'cut';
        const dur = to - from;
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur + POST[outTr]} name={s.label ?? s.id}>
            <ShotWrap id={s.id} inTr={s.tr ?? 'cut'} outTr={outTr} dur={dur}>
              {s.el}
            </ShotWrap>
          </Sequence>
        );
      })}
      {/* ауысу қабаттары (кесу сәтін жабады) */}
      {sorted.map((s) => {
        const at = sec(s.at);
        const t = s.tr ?? 'cut';
        const P = 30;
        const ov =
          t === 'flash' ? (
            <LightFlash at={P} dur={11} peak={0.95} />
          ) : t === 'shake' ? (
            <LightFlash at={P} dur={8} peak={0.55} />
          ) : t === 'burn' ? (
            <FilmBurn at={P} dur={26} seed={s.id} />
          ) : t === 'ink' ? (
            <InkBleed at={P} dur={30} seed={s.id.length + 2} />
          ) : t === 'glitch' ? (
            <GlitchBars at={P} seed={s.id} />
          ) : t === 'zoom' ? (
            <ZoomFlash at={P} />
          ) : null;
        if (!ov) return null;
        return (
          <Sequence key={'tr-' + s.id} from={Math.max(0, at - P)} durationInFrames={P + 30} name={`ауысу: ${t}`}>
            {at - P < 0 ? <Sequence from={at - P}>{ov}</Sequence> : ov}
          </Sequence>
        );
      })}
    </>
  );
};

/** Кадр ішіндегі «кесуден бергі уақыт» көмекшілері */
export const useLocal = () => useCurrentFrame();
export const fadeIn = (f: number, a: number, d = 10) => tween(f, [a, a + d], [0, 1]);
