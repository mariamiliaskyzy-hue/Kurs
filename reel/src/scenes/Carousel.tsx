import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolateColors, interpolate} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Card, clamp} from '../components/ui';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT, TEXT} from '../config';

// [background, accent, text]
const PALETTES = [
  ['#ff6b5b', '#f5c542', '#121214'],
  ['#4b5bff', '#7cf5c8', '#ffffff'],
  ['#121214', '#ff6b5b', '#f5c542'],
  ['#f5c542', '#121214', '#ff6b5b'],
];
const CLICKS = [0.7, 1.5, 2.3]; // local sec: palette 1,2,3 chosen
const SW_Y = 1320;
const swX = (i: number) => 120 + i * 220;

/** 6–9s: design editor builds an Instagram carousel, palette switches */
export const Carousel: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const pal = (k: number) => {
    const times = [0, ...CLICKS.map((c) => c + 0.05)];
    const ends = times.map((x) => x + 0.25);
    const inp = times.flatMap((x, i) => [x, ends[i]]).slice(1);
    const cols = PALETTES.flatMap((p) => [p[k], p[k]]).slice(1);
    return interpolateColors(t, inp, cols);
  };
  const [bg, ac, tx] = [pal(0), pal(1), pal(2)];
  const active = CLICKS.filter((c) => t >= c).length;
  const build = (i: number) => interpolate(t, [0.1 + i * 0.12, 0.45 + i * 0.12], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Backdrop />
      <Card x={40} y={420} w={1000} h={980} title="Дизайн — Instagram карусель">
        {/* toolbar */}
        <div style={{position: 'absolute', left: 0, top: 56, bottom: 0, width: 76, background: '#18181c', borderRight: `2px solid ${COLORS.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, paddingTop: 30}}>
          {['▢', 'T', '◯', '✎', '⬚'].map((s, i) => (
            <div key={i} style={{width: 48, height: 48, borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 28, color: i === 1 ? '#fff' : COLORS.dim, background: i === 1 ? COLORS.coral : 'transparent'}}>{s}</div>
          ))}
        </div>
        {/* canvas */}
        <div style={{position: 'absolute', left: 106, top: 96, right: 0, height: 620, overflow: 'hidden'}}>
          <div style={{display: 'flex', gap: 30}}>
            {[0, 1, 2].map((i) => {
              const s = build(i);
              const size = i === 0 ? 560 : 420;
              return (
                <div key={i} style={{flex: 'none', width: size, height: size, marginTop: i === 0 ? 0 : 70, borderRadius: 24, background: bg, position: 'relative', overflow: 'hidden',
                  transform: `scale(${0.85 + 0.15 * s})`, opacity: s, outline: i === 0 ? `4px solid ${COLORS.blue}` : 'none', outlineOffset: 6, fontFamily: FONT}}>
                  <div style={{position: 'absolute', right: -60, top: -60, width: 240, height: 240, borderRadius: '50%', background: ac, opacity: 0.9}} />
                  {i === 0 ? (
                    <div style={{position: 'absolute', left: 44, bottom: 60, color: tx}}>
                      <div style={{fontSize: 210, fontWeight: 900, lineHeight: 0.9}}>5</div>
                      <div style={{fontSize: 64, fontWeight: 900, lineHeight: 1}}>AI<br />ҚҰРАЛЫ</div>
                      <div style={{marginTop: 18, fontSize: 24, fontWeight: 700, opacity: 0.8}}>@symbat_pixel →</div>
                    </div>
                  ) : (
                    <div style={{position: 'absolute', left: 34, top: 60, right: 30, color: tx}}>
                      <div style={{fontSize: 90, fontWeight: 900, color: ac === bg ? tx : ac, WebkitTextStroke: `3px ${tx}`}}>0{i}</div>
                      <div style={{fontSize: 56, fontWeight: 900}}>{TEXT.carouselItems[i - 1]}</div>
                      {[0.9, 0.7, 0.8].map((w, k) => <div key={k} style={{height: 16, width: `${w * 100}%`, borderRadius: 8, background: tx, opacity: 0.25, marginTop: 16}} />)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{position: 'absolute', left: 106, top: 735, display: 'flex', gap: 10}}>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{width: i === 0 ? 30 : 12, height: 12, borderRadius: 6, background: i === 0 ? COLORS.blue : '#444'}} />)}
        </div>
        {/* palette picker */}
        <div style={{position: 'absolute', left: 106, right: 30, top: 790, fontFamily: FONT, color: COLORS.dim, fontSize: 26, fontWeight: 700}}>Түстер палитрасы</div>
      </Card>
      {PALETTES.map((p, i) => (
        <div key={i} style={{position: 'absolute', left: swX(i) + 40, top: SW_Y - 40, width: 190, height: 96, borderRadius: 18, display: 'flex', overflow: 'hidden',
          outline: i === active ? `5px solid ${COLORS.yellow}` : `2px solid ${COLORS.line}`, outlineOffset: 4, transform: `scale(${i === active ? 1.06 : 1})`}}>
          {p.map((c, k) => <div key={k} style={{flex: 1, background: c}} />)}
        </div>
      ))}
    </div>
  );
};
export const carouselMeta: SceneMeta = {
  cursor: [{t: 0.2, x: 700, y: 1500}, ...CLICKS.map((c, i) => ({t: c, x: swX(i + 1) + 130, y: SW_Y + 20, click: true})), {t: 2.8, x: 900, y: 1300}],
  sfx: [{t: 0.1, name: 'pop', volume: 0.5}, {t: 0.25, name: 'pop', volume: 0.4}, {t: 0.37, name: 'pop', volume: 0.4}],
};
