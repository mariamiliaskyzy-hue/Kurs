import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Card, clamp} from '../components/ui';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT} from '../config';

const PART = 1.36; // seconds per teaser cut

const Chip: React.FC<{n: number; label: string}> = ({n, label}) => (
  <div style={{position: 'absolute', top: 400, right: 60, padding: '12px 26px', borderRadius: 40, background: COLORS.coral, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 36, zIndex: 5}}>
    {n} · {label}
  </div>
);

const Bot: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const f = useCurrentFrame();
  const msgs: [boolean, string, number][] = [
    [true, '/start', 0.05],
    [false, 'Сәлем, Сымбат! 👋\nКурсқа тіркелейік пе?', 0.4],
    [true, 'Иә, қазір! 🚀', 0.85],
  ];
  return (
    <Card x={90} y={470} w={900} h={880} style={{background: '#0f1a24'}}>
      <div style={{height: 110, background: '#1d2b38', display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px'}}>
        <div style={{width: 70, height: 70, borderRadius: 35, background: COLORS.coral, display: 'grid', placeItems: 'center', fontSize: 40}}>🤖</div>
        <div><div style={{fontWeight: 900, fontSize: 36}}>AI Курс Бот</div><div style={{fontSize: 24, color: '#7fa6c4'}}>бот · онлайн</div></div>
      </div>
      <div style={{padding: 34, display: 'flex', flexDirection: 'column', gap: 22}}>
        {msgs.map(([me, text, at], i) => {
          const s = spring({frame: f - at * fps, fps, config: {damping: 13}});
          return (
            <div key={i} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 620, padding: '20px 28px', borderRadius: 28, whiteSpace: 'pre-line',
              background: me ? '#2b5278' : '#1d2b38', fontSize: 36, fontWeight: 500, transform: `scale(${s})`, opacity: s, transformOrigin: me ? 'right' : 'left'}}>{text}</div>
          );
        })}
        <div style={{display: 'flex', gap: 16, opacity: interpolate(t, [0.6, 0.75], [0, 1], clamp)}}>
          {['✅ Тіркелу', '📅 Кесте', '💬 Сұрақ'].map((b) => (
            <div key={b} style={{flex: 1, padding: '18px 0', textAlign: 'center', borderRadius: 18, background: '#24384a', fontSize: 28, fontWeight: 700}}>{b}</div>
          ))}
        </div>
      </div>
    </Card>
  );
};

const Slides: React.FC<{t: number}> = ({t}) => {
  const slides = [
    {title: 'AI-ға кіріспе', bg: COLORS.coral},
    {title: 'Промпт деген не?', bg: '#4b5bff'},
    {title: 'Claude Code', bg: COLORS.yellow},
  ];
  const idx = Math.min(2, Math.floor(t / 0.42));
  const p = (t % 0.42) / 0.42;
  return (
    <Card x={60} y={520} w={960} h={760} title="Презентация.key">
      <div style={{position: 'absolute', left: 40, top: 90, width: 880, height: 495, borderRadius: 18, overflow: 'hidden', background: slides[idx].bg,
        transform: `translateX(${idx > 0 ? interpolate(p, [0, 0.25], [80, 0], clamp) : 0}px)`, color: idx === 2 ? '#121214' : '#fff'}}>
        <div style={{position: 'absolute', left: 50, top: 50, fontSize: 30, fontWeight: 700, opacity: 0.8}}>0{idx + 1} / 03</div>
        <div style={{position: 'absolute', left: 50, top: 120, fontSize: 84, fontWeight: 900, lineHeight: 1}}>{slides[idx].title}</div>
        <div style={{position: 'absolute', left: 50, bottom: 50, display: 'flex', alignItems: 'flex-end', gap: 22}}>
          {[120, 190, 150, 250].map((h, i) => <div key={i} style={{width: 70, height: h * interpolate(p, [0, 0.6], [0.3, 1], clamp), borderRadius: 10, background: 'rgba(255,255,255,.55)'}} />)}
        </div>
      </div>
      <div style={{position: 'absolute', left: 40, bottom: 34, display: 'flex', gap: 18}}>
        {slides.map((s, i) => <div key={i} style={{width: 150, height: 84, borderRadius: 10, background: s.bg, outline: i === idx ? '4px solid #fff' : 'none', outlineOffset: 3}} />)}
      </div>
    </Card>
  );
};

const Snake: React.FC<{t: number}> = ({t}) => {
  const N = 14, C = 56;
  const step = Math.floor(t * 8);
  const path: [number, number][] = [];
  for (let i = 0; i < 40; i++) path.push(i < 10 ? [1 + i, 7] : [10, 7 - (i - 9)]);
  const eaten = step >= 5;
  const len = 5 + (eaten ? 2 : 0);
  const head = Math.min(step + 4, path.length - 1);
  const body = path.slice(Math.max(0, head - len + 1), head + 1);
  const apple: [number, number] = eaten ? [10, 2] : [10, 7];
  return (
    <Card x={150} y={480} w={780} h={880} title="snake.js">
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 34, fontWeight: 900, color: COLORS.yellow}}>ҰПАЙ: {eaten ? 10 : 0}</div>
      <div style={{position: 'absolute', left: (780 - N * C) / 2, top: 130, width: N * C, height: N * C, background: '#0e0e10', borderRadius: 12,
        backgroundImage: 'linear-gradient(#1c1c20 2px, transparent 2px), linear-gradient(90deg, #1c1c20 2px, transparent 2px)', backgroundSize: `${C}px ${C}px`}}>
        <div style={{position: 'absolute', left: apple[0] * C + 8, top: apple[1] * C + 8, width: C - 16, height: C - 16, borderRadius: '50%', background: COLORS.red}} />
        {body.map(([x, y], i) => (
          <div key={i} style={{position: 'absolute', left: x * C + 3, top: y * C + 3, width: C - 6, height: C - 6, borderRadius: 12,
            background: i === body.length - 1 ? COLORS.yellow : COLORS.green}} />
        ))}
      </div>
    </Card>
  );
};

/** 33–37s: fast teaser cuts — bot chat → slides → game */
export const Teaser: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const part = Math.min(2, Math.floor(t / PART));
  const lt = t - part * PART;
  const flash = interpolate(lt, [0, 0.12], [1, 0], clamp) * (part > 0 ? 1 : 0);
  const zoom = 1 + interpolate(lt, [0, PART], [0.04, 0], clamp);
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONT, color: '#fff'}}>
      <Backdrop />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`}}>
        {part === 0 && <><Chip n={1} label="БОТ" /><Bot t={lt} /></>}
        {part === 1 && <><Chip n={2} label="ПРЕЗЕНТАЦИЯ" /><Slides t={lt} /></>}
        {part === 2 && <><Chip n={3} label="ОЙЫН" /><Snake t={lt} /></>}
      </div>
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.6}} />
    </div>
  );
};
export const teaserMeta: SceneMeta = {sfx: [{t: PART, name: 'whoosh', volume: 0.45}, {t: PART * 2, name: 'whoosh', volume: 0.45}, {t: 0.05, name: 'pop', volume: 0.4}, {t: 0.4, name: 'pop', volume: 0.4}, {t: 0.85, name: 'pop', volume: 0.4}]};
