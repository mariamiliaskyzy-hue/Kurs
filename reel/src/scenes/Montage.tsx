import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Avatar} from '../components/Avatar';
import {Card, Caret, Check, clamp, ease, typed, lipAt, blinkAt, Spark} from '../components/ui';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT, MONO, MONTAGE as M, TEXT} from '../config';

// Window geometry (absolute px)
const WX = 40, WY = 420, WW = 1000, WH = 990;
const PROMPT_Y = 72, MID_Y = 158, MID_H = 440, TL_Y = 614;

// V1 clip segments (relative widths). bad = flubbed take, sil = silence
const SEGS: {w: number; k: 'ok' | 'bad' | 'sil'}[] = [
  {w: 9, k: 'ok'}, {w: 3, k: 'sil'}, {w: 11, k: 'ok'}, {w: 5, k: 'bad'}, {w: 8, k: 'ok'}, {w: 2.5, k: 'sil'},
  {w: 12, k: 'ok'}, {w: 4, k: 'bad'}, {w: 7, k: 'ok'}, {w: 3, k: 'sil'}, {w: 10, k: 'ok'}, {w: 4, k: 'bad'}, {w: 8, k: 'ok'},
];
const LOG: [number, string, string?][] = [
  [1.9, '▶ видео талдануда…'],
  [2.9, '✓ 3 қате дубль, 4 үнсіз жер'],
  [M.cutEnd, '✂ 7 кесінді жойылды (−6.4с)'],
  [M.subEnd, '✓ субтитр: 42 сөз'],
  [M.mixEnd, '✓ VO −14 LUFS · MUS −22 dB'],
  [M.checks[5], '✓ 4 анимация қосылды'],
  [M.fixWarn, '⚠ мәтін шетке шықты', COLORS.red],
  [M.fixDone, '✓ өзі түзетті'],
  [M.renderStart, '⏺ рендер басталды…'],
];
const PHONE_SUB = ['CLAUDE', 'CODE', 'БӘРІН', 'ӨЗІ', 'ЖАСАЙДЫ'];

const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 20, fontWeight: 700, color: COLORS.dim, letterSpacing: 1, marginBottom: 10}}>{children}</div>
);

export const Montage: React.FC<SceneProps> = ({from}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const pop = (at: number, d = 12) => spring({frame: f - at * fps, fps, config: {damping: d, stiffness: 200}});

  // --- phases
  const scan = interpolate(t, [M.scanStart, M.cutStart], [0, 1], clamp);
  const cut = interpolate(t, [M.cutStart, M.cutEnd], [0, 1], {...clamp, easing: ease});
  const subP = interpolate(t, [M.subStart, M.subEnd], [0, 1], clamp);
  const mix = interpolate(t, [M.mixStart + 0.3, M.mixEnd - 0.4], [0, 1], {...clamp, easing: ease});
  const render = interpolate(t, [M.renderStart, M.renderEnd], [0, 1], {...clamp, easing: (x) => x});
  const inRender = t >= M.renderStart - 0.1;
  const entered = t >= M.enter;

  // timeline geometry
  const trackX = 100, trackW = 860;
  const total = SEGS.reduce((a, s) => a + s.w, 0);
  const unit = trackW / total;
  const cutTotal = SEGS.reduce((a, s) => a + (s.k === 'ok' ? s.w : s.w * (1 - cut)), 0) * unit;
  let acc = 0;

  const playhead = trackX + (inRender ? render * cutTotal : ((t * 0.07) % 1) * cutTotal);

  // phone overflow / fix
  const warn = t >= M.fixWarn && t < M.fixDone;
  const fixP = interpolate(t, [M.fixDone - 0.35, M.fixDone], [0, 1], clamp);
  const showFix = t >= M.fixStart && t < M.renderStart;

  const tracks = ['V1', 'SUB', 'VO', 'MUS', 'SFX'];
  const trackH = 44, trackGap = 8, rulerH = 34;
  const ty = (i: number) => TL_Y + 50 + rulerH + i * (trackH + trackGap);

  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONT, color: COLORS.text}}>
      <Backdrop />
      <Card x={WX} y={WY} w={WW} h={WH} title={TEXT.editorTitle}>
        {/* ---------- prompt bar ---------- */}
        <div style={{position: 'absolute', left: 20, right: 20, top: PROMPT_Y, height: 70, borderRadius: 18, background: '#121214',
          border: `3px solid ${entered ? COLORS.line : COLORS.coral}`, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 14}}>
          <Spark size={34} rot={entered ? f * 3 : 0} />
          <span style={{fontFamily: MONO, fontSize: 32, color: COLORS.coral}}>&gt;</span>
          <span style={{fontFamily: MONO, fontSize: 32}}>{typed(TEXT.prompt, t, M.typeStart, M.typeEnd)}</span>
          {!entered && <Caret h={34} color="#fff" />}
          <div style={{flex: 1}} />
          {t >= M.typeEnd && t < M.enter + 0.3 && (
            <div style={{padding: '6px 14px', borderRadius: 10, background: t >= M.enter ? COLORS.coral : COLORS.card2, fontSize: 22, fontWeight: 700}}>Enter ⏎</div>
          )}
          {t >= M.enter + 0.3 && (
            <div style={{padding: '8px 20px', borderRadius: 12, fontSize: 24, fontWeight: 900, transform: `scale(${t >= M.renderBtn - 0.05 && t < M.renderBtn + 0.12 ? 0.92 : 1})`,
              background: inRender ? COLORS.green : COLORS.coral, color: '#fff'}}>{inRender ? (render >= 1 ? '✓ Дайын' : 'Рендер…') : '▶ Рендер'}</div>
          )}
        </div>

        {/* ---------- phone preview ---------- */}
        <div style={{position: 'absolute', left: 20, top: MID_Y, width: 242, height: MID_H - 10, borderRadius: 30, border: '6px solid #3a3a42', background: 'linear-gradient(#2a1d2c, #1a1420)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -6, top: 70}}><Avatar id="ph" size={250} outline={4} mouthOpen={lipAt(from + f)} blink={blinkAt(f)} /></div>
          {/* word-by-word subtitle demo */}
          {t >= M.subStart && t < M.fixStart && (
            <div style={{position: 'absolute', left: 10, right: 10, bottom: 46, textAlign: 'center', fontWeight: 900, fontSize: 24, lineHeight: 1.1}}>
              {PHONE_SUB.map((w, i) => {
                const at = M.subStart + 0.2 + i * 0.4;
                const s = pop(at, 10);
                return t >= at ? (
                  <span key={i} style={{display: 'inline-block', margin: '0 4px', transform: `scale(${s})`, color: i < 2 ? COLORS.yellow : '#fff', WebkitTextStroke: '5px #000', paintOrder: 'stroke fill'}}>{w}</span>
                ) : null;
              })}
            </div>
          )}
          {/* overflow error → auto fix */}
          {showFix && (
            <div style={{position: 'absolute', left: fixP > 0 ? 10 : -30, width: fixP > 0 ? 220 : 340, bottom: 50, textAlign: 'center', fontWeight: 900,
              fontSize: 40 - 16 * fixP, lineHeight: 1.05, whiteSpace: fixP > 0.5 ? 'normal' : 'nowrap', color: '#fff', WebkitTextStroke: '5px #000', paintOrder: 'stroke fill',
              outline: warn ? `3px dashed ${COLORS.red}` : 'none'}}>
              ӨЗІ ҚИЯДЫ, ӨЗІ ҚОЯДЫ
            </div>
          )}
          {/* animations over avatar */}
          {t >= M.animStart && t < M.fixStart && (
            <>
              <div style={{position: 'absolute', left: 16, top: 26, display: 'flex', alignItems: 'flex-end', gap: 5, transform: `scale(${pop(M.animStart)})`, transformOrigin: 'bottom left'}}>
                {[22, 34, 48, 66].map((h, i) => (
                  <div key={i} style={{width: 14, borderRadius: 4, background: i === 3 ? COLORS.green : COLORS.yellow, height: h * interpolate(t, [M.animStart + i * 0.1, M.animStart + 0.4 + i * 0.1], [0, 1], clamp)}} />
                ))}
              </div>
              <div style={{position: 'absolute', right: 14, top: 40 - (t - M.animStart) * 14, fontSize: 46, transform: `scale(${pop(M.animStart + 0.5)}) rotate(${Math.sin(f / 6) * 12}deg)`}}>🔥</div>
              <div style={{position: 'absolute', right: 20, top: 180 - (t - M.animStart) * 10, fontSize: 40, transform: `scale(${pop(M.animStart + 0.9)})`}}>😍</div>
              <svg style={{position: 'absolute', left: 10, top: 150, transform: `scale(${pop(M.animStart + 1.3)})`}} width={80} height={80} viewBox="0 0 80 80">
                <path d="M10 10 Q10 60 60 62" stroke={COLORS.coral} strokeWidth={7} fill="none" strokeLinecap="round" />
                <path d="M48 50 L62 62 L46 72" stroke={COLORS.coral} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>
          )}
          <div style={{position: 'absolute', top: 10, left: 0, right: 0, textAlign: 'center', fontSize: 16, color: COLORS.dim, fontWeight: 700}}>9:16 · превью</div>
        </div>
        {/* "!" badge */}
        {t >= M.fixWarn && t < M.renderStart && (
          <div style={{position: 'absolute', left: 226, top: MID_Y - 14, width: 54, height: 54, borderRadius: 27, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 34,
            background: t >= M.fixDone ? COLORS.green : COLORS.red, color: '#fff', transform: `scale(${pop(M.fixWarn, 8)})`, boxShadow: '0 0 0 5px #1c1c20'}}>
            {t >= M.fixDone ? <Check size={32} color="#fff" /> : '!'}
          </div>
        )}
        {warn && (
          <div style={{position: 'absolute', left: 290, top: MID_Y + 4, padding: '12px 18px', borderRadius: 14, background: COLORS.red, color: '#fff', fontSize: 24, fontWeight: 700,
            transform: `scale(${pop(M.fixWarn + 0.1)})`, transformOrigin: 'left center', zIndex: 10, whiteSpace: 'nowrap'}}>
            ⚠ {TEXT.overflowWarn}
          </div>
        )}

        {/* ---------- log + mixer ---------- */}
        <div style={{position: 'absolute', left: 278, top: MID_Y, width: 340, height: 200, borderRadius: 18, background: '#16161a', padding: '16px 18px', overflow: 'hidden'}}>
          <Label>АГЕНТ ЛОГЫ</Label>
          {LOG.filter(([at]) => t >= at).slice(-4).map(([at, line, col]) => (
            <div key={line} style={{fontFamily: MONO, fontSize: 17.5, lineHeight: 1.75, whiteSpace: 'nowrap', color: col ?? (line.startsWith('✓') ? COLORS.green : '#cfcbd6'),
              opacity: interpolate(t, [at, at + 0.15], [0, 1], clamp)}}>{line}</div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 278, top: MID_Y + 214, width: 340, height: MID_H - 224, borderRadius: 18, background: '#16161a', padding: '14px 18px'}}>
          <Label>МИКШЕР · −14 LUFS</Label>
          <div style={{display: 'flex', justifyContent: 'space-around', height: 140}}>
            {[['VO', 0.55, 0.85, COLORS.coral], ['MUS', 0.9, 0.35, '#b07cff'], ['SFX', 0.2, 0.55, COLORS.yellow]].map(([n, a, b, c]) => {
              const v = (a as number) + ((b as number) - (a as number)) * mix;
              return (
                <div key={n as string} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
                  <div style={{position: 'relative', width: 12, height: 110, borderRadius: 6, background: '#2a2a31'}}>
                    <div style={{position: 'absolute', bottom: 0, width: 12, height: 110 * v, borderRadius: 6, background: c as string}} />
                    <div style={{position: 'absolute', left: -14, bottom: 110 * v - 10, width: 40, height: 20, borderRadius: 6, background: '#fff'}} />
                  </div>
                  <div style={{fontSize: 18, fontWeight: 700, color: COLORS.dim}}>{n as string} {Math.round(-30 + 30 * v)}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ---------- checklist ---------- */}
        <div style={{position: 'absolute', left: 634, top: MID_Y, width: 346, height: MID_H - 10, borderRadius: 18, background: '#16161a', padding: '16px 18px'}}>
          <Label>ЖОСПАР</Label>
          {TEXT.checklist.map((item, i) => {
            const done = t >= M.checks[i];
            const s = pop(M.checks[i], 9);
            const current = !done && (i === 0 || t >= M.checks[i - 1]) && entered;
            return (
              <div key={item} style={{display: 'flex', alignItems: 'center', gap: 12, height: 45, fontSize: 23, fontWeight: done ? 700 : 500,
                color: done ? '#fff' : current ? COLORS.yellow : COLORS.dim}}>
                <div style={{width: 30, height: 30, borderRadius: 15, display: 'grid', placeItems: 'center', flex: 'none',
                  border: done ? 'none' : `3px solid ${current ? COLORS.yellow : '#44444c'}`, background: done ? COLORS.green : 'transparent', transform: done ? `scale(${s})` : undefined}}>
                  {done && <Check size={22} color="#fff" />}
                </div>
                {item}
              </div>
            );
          })}
        </div>

        {/* ---------- timeline ---------- */}
        <div style={{position: 'absolute', left: 20, right: 20, top: TL_Y, bottom: 20, borderRadius: 18, background: '#16161a'}} />
        <div style={{position: 'absolute', left: 40, top: TL_Y + 14}}><Label>ТАЙМЛАЙН</Label></div>
        {/* ruler */}
        <div style={{position: 'absolute', left: trackX, top: TL_Y + 50, width: trackW, height: rulerH, display: 'flex', justifyContent: 'space-between', color: '#55555f', fontSize: 16, fontFamily: MONO}}>
          {['00:00', '00:10', '00:20', '00:30', '00:40'].map((s) => <span key={s}>{s}</span>)}
        </div>
        {tracks.map((name, i) => (
          <React.Fragment key={name}>
            <div style={{position: 'absolute', left: 36, top: ty(i), width: 56, height: trackH, display: 'grid', placeItems: 'center', fontSize: 18, fontWeight: 900, color: COLORS.dim,
              background: '#202026', borderRadius: 10}}>{name}</div>
            <div style={{position: 'absolute', left: trackX, top: ty(i), width: trackW, height: trackH, borderRadius: 10, background: '#1f1f25'}} />
          </React.Fragment>
        ))}
        {/* V1 clips */}
        {SEGS.map((s, i) => {
          const w = (s.k === 'ok' ? s.w : s.w * (1 - cut)) * unit;
          const x = trackX + acc; acc += w;
          const flagged = s.k !== 'ok' && scan * total * unit > (x - trackX);
          if (w < 0.5) return null;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: ty(0) + 3, width: Math.max(0, w - 3), height: trackH - 6, borderRadius: 8, overflow: 'hidden',
              background: flagged ? `repeating-linear-gradient(45deg, ${COLORS.red}, ${COLORS.red} 8px, #a3202b 8px, #a3202b 16px)` : '#3d5bd9',
              opacity: s.k !== 'ok' ? 1 - cut * 0.5 : 1, display: 'grid', placeItems: 'center', fontSize: 20}}>
              {flagged && w > 20 ? (s.k === 'bad' ? '✕' : '…') : ''}
            </div>
          );
        })}
        {/* scan line */}
        {t >= M.scanStart && t < M.cutStart + 0.1 && (
          <div style={{position: 'absolute', left: trackX + scan * trackW, top: ty(0) - 6, width: 4, height: trackH + 12, background: COLORS.yellow, boxShadow: `0 0 14px ${COLORS.yellow}`}} />
        )}
        {/* SUB blocks */}
        {Array.from({length: 12}).map((_, i) => {
          const at = i / 12;
          if (subP <= at) return null;
          const s = pop(M.subStart + at * (M.subEnd - M.subStart), 11);
          return <div key={i} style={{position: 'absolute', left: trackX + (i / 12) * cutTotal + 2, top: ty(1) + 6, width: cutTotal / 12 - 6, height: trackH - 12, borderRadius: 6, background: COLORS.yellow, transform: `scaleY(${s})`}} />;
        })}
        {/* VO waveform */}
        <div style={{position: 'absolute', left: trackX, top: ty(2), width: cutTotal, height: trackH, display: 'flex', alignItems: 'center', gap: 2, overflow: 'hidden'}}>
          {Array.from({length: 120}).map((_, i) => (
            <div key={i} style={{flex: 'none', width: 5, height: 6 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.37)) * 38 * (0.6 + 0.4 * mix), borderRadius: 2, background: COLORS.coral}} />
          ))}
        </div>
        {/* MUS */}
        {t >= M.mixStart + 0.4 && (
          <div style={{position: 'absolute', left: trackX, top: ty(3) + 4, height: trackH - 8, borderRadius: 8, background: 'linear-gradient(90deg,#7c4dff,#b07cff)', overflow: 'hidden',
            width: cutTotal * interpolate(t, [M.mixStart + 0.4, M.mixStart + 1.1], [0, 1], {...clamp, easing: ease}), display: 'flex', alignItems: 'center', paddingLeft: 12, fontSize: 18, fontWeight: 700}}>
            ♪ lofi_beat.wav
          </div>
        )}
        {/* SFX diamonds */}
        {[0.08, 0.22, 0.37, 0.5, 0.66, 0.8, 0.94].map((p, i) => {
          const at = M.mixStart + 1.2 + i * 0.18;
          if (t < at) return null;
          const s = pop(at, 8);
          return <div key={i} style={{position: 'absolute', left: trackX + p * cutTotal - 13, top: ty(4) + 9, width: 26, height: 26, background: COLORS.yellow, transform: `rotate(45deg) scale(${s})`, borderRadius: 4}} />;
        })}
        {/* playhead */}
        {entered && <div style={{position: 'absolute', left: playhead, top: TL_Y + 46, width: 4, height: ty(4) + trackH - TL_Y - 40, background: '#fff', borderRadius: 2}} />}

        {/* render overlay */}
        {inRender && (
          <div style={{position: 'absolute', left: 20, right: 20, top: TL_Y, bottom: 20, borderRadius: 18, background: 'rgba(18,18,20,.9)', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 24, opacity: interpolate(t, [M.renderStart - 0.1, M.renderStart + 0.15], [0, 1], clamp)}}>
            <div style={{fontSize: 34, fontWeight: 900}}>{render >= 1 ? '✓ ' : ''}{TEXT.renderFile}</div>
            <div style={{width: 760, height: 34, borderRadius: 17, background: '#2a2a31', overflow: 'hidden'}}>
              <div style={{width: `${render * 100}%`, height: '100%', borderRadius: 17, background: render >= 1 ? COLORS.green : `linear-gradient(90deg, ${COLORS.coral}, ${COLORS.yellow})`}} />
            </div>
            <div style={{fontSize: 64, fontWeight: 900, color: render >= 1 ? COLORS.green : '#fff'}}>{Math.round(render * 100)}%</div>
          </div>
        )}
      </Card>
    </div>
  );
};

// Cursor (local seconds; absolute px)
const promptY = WY + PROMPT_Y + 35;
export const montageMeta: SceneMeta = {
  cursor: [
    {t: 0.0, x: 900, y: 1300}, {t: 0.25, x: 420, y: promptY, click: true},
    {t: 2.3, x: 500, y: WY + 760}, {t: M.cutStart, x: WX + 100 + 260, y: WY + TL_Y + 120, click: true},
    {t: M.mixStart + 0.2, x: WX + 278 + 170, y: WY + MID_Y + 300, click: true}, {t: M.mixEnd - 0.4, x: WX + 278 + 170, y: WY + MID_Y + 360},
    {t: M.fixWarn + 0.25, x: WX + 250, y: WY + MID_Y + 14, click: true},
    {t: M.renderBtn, x: WX + 905, y: promptY, click: true}, {t: M.renderEnd, x: WX + 760, y: WY + 820},
  ],
  sfx: [
    {t: M.typeStart, name: 'keys', volume: 0.45, dur: M.typeEnd - M.typeStart},
    {t: M.enter, name: 'click', volume: 0.7},
    {t: M.cutStart + 0.05, name: 'whoosh', volume: 0.35},
    {t: M.fixWarn, name: 'error', volume: 0.35},
    ...M.checks.map((c) => ({t: c, name: 'pop' as const, volume: 0.35})),
    {t: M.renderEnd, name: 'ding', volume: 0.6},
  ],
};
