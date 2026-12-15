import React from 'react';
import {useCurrentFrame, interpolate, useVideoConfig, spring} from 'remotion';
import {Room} from '../components/Room';
import {Avatar} from '../components/Avatar';
import {blinkAt, lipAt, clamp, ease} from '../components/ui';
import {LaptopIdle} from './Intro';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT, HANDLE, TEXT} from '../config';

const CLICK = 1.55; // local seconds
const fmt = (n: number) => n.toLocaleString('ru-RU').replace(/ /g, ' ');

/** 37–41s: profile card, cursor presses "Жазылу" → "Жазылдыңыз ✓", followers +1 */
export const Outro: React.FC<SceneProps> = ({from}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const cardIn = spring({frame: f - 8, fps, config: {damping: 14}});
  const done = t >= CLICK;
  const press = t >= CLICK - 0.05 && t < CLICK + 0.12 ? 0.93 : 1;
  const roll = interpolate(t, [CLICK + 0.1, CLICK + 0.45], [0, 1], {...clamp, easing: ease});
  const wave = Math.sin(f / 5) * 16 - 6;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Room avatar={{id: 'outro', mouthOpen: lipAt(from + f), blink: blinkAt(f), wave, smile: 1, tilt: Math.sin(f / 20) * 3}} screen={<LaptopIdle />} />
      <div style={{position: 'absolute', left: 80, top: 150, width: 920, padding: 40, borderRadius: 36, background: 'rgba(28,28,32,.96)', boxShadow: '0 30px 80px rgba(0,0,0,.6), 0 0 0 2px #33333b',
        fontFamily: FONT, color: '#fff', transform: `translateY(${(1 - cardIn) * -400}px) scale(${0.9 + 0.1 * cardIn})`, opacity: cardIn}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
          <div style={{width: 170, height: 170, borderRadius: 85, padding: 7, background: `conic-gradient(${COLORS.yellow}, ${COLORS.coral}, #c33ad6, ${COLORS.yellow})`}}>
            <div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#2a1d24', overflow: 'hidden', border: '5px solid #1c1c20', position: 'relative'}}>
              <div style={{position: 'absolute', left: -38, top: -22}}><Avatar id="pf" size={230} outline={3} mouthOpen={0} /></div>
            </div>
          </div>
          <div style={{flex: 1, display: 'flex', justifyContent: 'space-around', textAlign: 'center'}}>
            {[[TEXT.posts, 'жазба'], [null, 'жазылушы'], [TEXT.following, 'жазылым']].map(([n, l], i) => (
              <div key={i}>
                <div style={{fontWeight: 900, fontSize: 46, height: 56, overflow: 'hidden', position: 'relative', color: i === 1 && done ? COLORS.yellow : '#fff'}}>
                  {i === 1 ? (
                    <div style={{transform: `translateY(${-56 * roll}px)`}}>
                      <div style={{height: 56}}>{fmt(TEXT.followers)}</div>
                      <div style={{height: 56}}>{fmt(TEXT.followers + 1)}</div>
                    </div>
                  ) : n}
                </div>
                <div style={{fontSize: 26, color: COLORS.dim, fontWeight: 500}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{marginTop: 24, fontSize: 36, fontWeight: 900}}>{HANDLE}</div>
        <div style={{fontSize: 28, color: '#cfcbd6', fontWeight: 500, marginTop: 4}}>{TEXT.profileName}</div>
        <div style={{fontSize: 26, color: COLORS.dim, fontWeight: 500, marginTop: 2}}>{TEXT.profileBio}</div>
        <div style={{marginTop: 28, display: 'flex', gap: 18}}>
          <div style={{flex: 2, height: 84, borderRadius: 20, display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 900, transform: `scale(${press})`,
            background: done ? COLORS.card2 : COLORS.coral, color: '#fff', boxShadow: done ? 'none' : '0 10px 30px rgba(255,107,91,.45)'}}>
            {done ? TEXT.followed : TEXT.follow}
          </div>
          <div style={{flex: 1, height: 84, borderRadius: 20, display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 700, background: COLORS.card2}}>Хабарлама</div>
        </div>
      </div>
    </div>
  );
};
// button centre ≈ (80+40+ (840*2/3+... )) → computed: left 120..~670, top ≈ 150+40+170+24+44+36+33+28+42 = ~567
export const outroMeta: SceneMeta = {
  cursor: [{t: 0.6, x: 880, y: 1100}, {t: CLICK, x: 390, y: 585, click: true}, {t: 2.6, x: 430, y: 640}],
  sfx: [{t: 0.15, name: 'pop', volume: 0.6}, {t: CLICK + 0.15, name: 'pop', volume: 0.7}],
};
