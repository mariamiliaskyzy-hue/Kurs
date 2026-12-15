import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Card, Caret, clamp, ease, typed} from '../components/ui';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT, MONO, TEXT} from '../config';

const CODE: [string, string][] = [
  ['#c678dd', '<section class="hero">'],
  ['#e5c07b', `  <h1>${TEXT.landingTitle}</h1>`],
  ['#98c379', `  <p>${TEXT.landingSub.slice(0, 22)}…</p>`],
  ['#61afef', `  <button>${TEXT.landingBtn}</button>`],
  ['#c678dd', '</section>'],
];
const CLICK = 2.3;

/** 3–6s: code is typed, then the course landing opens in a browser */
export const Landing: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const full = CODE.map((c) => c[1]).join('\n');
  const shown = typed(full, t, 0.15, 1.35);
  let used = 0;
  const br = spring({frame: f - 1.2 * fps, fps, config: {damping: 15}});
  const pressed = t >= CLICK - 0.04 && t < CLICK + 0.12;
  const ripple = interpolate(t, [CLICK, CLICK + 0.5], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Backdrop />
      <Card x={60} y={420} w={960} h={460} title="index.html — Claude Code">
        <div style={{padding: '26px 30px', fontFamily: MONO, fontSize: 31, lineHeight: 1.65, whiteSpace: 'pre'}}>
          {CODE.map(([col, line], i) => {
            const start = used; used += line.length + 1;
            const vis = shown.slice(start, start + line.length);
            if (shown.length < start) return null;
            return (
              <div key={i} style={{color: col}}>
                <span style={{color: '#55555f', marginRight: 22}}>{i + 1}</span>{vis}
                {shown.length >= start && shown.length <= start + line.length && <Caret h={30} />}
              </div>
            );
          })}
        </div>
      </Card>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - br) * 1100}px)`}}>
        <Card x={60} y={600} w={960} h={760} title="">
          <div style={{position: 'absolute', top: 12, left: 140, right: 30, height: 34, borderRadius: 17, background: '#2a2a31', color: COLORS.dim, fontSize: 21, display: 'flex', alignItems: 'center', paddingLeft: 20}}>
            🔒 symbat.ai/kurs
          </div>
          <div style={{position: 'absolute', top: 56, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle at 80% 20%, #3b1f2a, #16161a 60%)', padding: '56px 56px', fontFamily: FONT}}>
            <div style={{display: 'inline-block', padding: '8px 20px', borderRadius: 30, background: 'rgba(245,197,66,.15)', color: COLORS.yellow, fontWeight: 700, fontSize: 26}}>● ЖАҢА ПОТОК · ҚАҢТАР</div>
            <div style={{fontWeight: 900, fontSize: 92, lineHeight: 1.02, marginTop: 26, color: '#fff'}}>
              AI-ды <span style={{color: COLORS.coral}}>7 күнде</span><br />үйрен
            </div>
            <div style={{fontSize: 32, color: '#bdb9c6', marginTop: 24, fontWeight: 500, maxWidth: 760}}>{TEXT.landingSub}</div>
            <div style={{position: 'relative', marginTop: 44, width: 380, height: 104, borderRadius: 26, background: COLORS.coral, display: 'grid', placeItems: 'center',
              fontWeight: 900, fontSize: 42, color: '#fff', transform: `scale(${pressed ? 0.94 : 1})`, boxShadow: '0 16px 40px rgba(255,107,91,.5)', overflow: 'hidden'}}>
              {TEXT.landingBtn} →
              <div style={{position: 'absolute', width: 600 * ripple, height: 600 * ripple, borderRadius: '50%', background: 'rgba(255,255,255,.35)', opacity: 1 - ripple}} />
            </div>
            <div style={{display: 'flex', gap: 30, marginTop: 40, color: COLORS.dim, fontSize: 26, fontWeight: 500}}>
              <span>⭐ 4.9</span><span>👩‍💻 1 200+ оқушы</span><span>🎓 сертификат</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
// button: card x60+56 .. +380, top: 600+56+56+~(chip 50)+26+188+24+~80+44 ≈ 1124 → centre y ≈ 1176
export const landingMeta: SceneMeta = {
  cursor: [{t: 1.2, x: 900, y: 1500}, {t: CLICK, x: 300, y: 1170, click: true}, {t: 2.9, x: 330, y: 1200}],
  sfx: [{t: 0.1, name: 'keys', volume: 0.45, dur: 1.3}],
};
