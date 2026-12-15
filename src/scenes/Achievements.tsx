import React from 'react';
import {AbsoluteFill, Img, interpolate, random, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, anchor, section} from '../config';
import {ArchPortrait, FullPhoto, ParallaxImage, fadeInOut} from '../components/Photo';
import {GodRays, GoldParticles, ShineSweep, Sparkle} from '../components/Light';
import {CornerOrnament, OrnamentPattern} from '../components/Ornament';
import {Grain, LightLeak, Vignette} from '../components/FilmLook';
import {CountUp, LowerThird, StaggerLetters, WordsIn, goldText} from '../components/Typography';
import {LightFlash} from '../components/Transitions';
import {ease, file, photo, photosIn, sp, tween} from '../lib/util';

const sentOf = (sec: Parameters<typeof section>[0]) => {
  const S = section(sec);
  return {S, st: (id: string) => S.sentences.find((x) => x.id === id)!};
};

const BG: React.FC<{seed: string; rays?: [number, number]; rayOpacity?: number}> = ({seed, rays = [32, 46], rayOpacity = 0.5}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at ${rays[0]}% ${rays[1]}%, #16284a 0%, ${COLORS.bg} 50%, ${COLORS.bgDeep} 100%)`}} />
      <OrnamentPattern opacity={0.04} offset={frame * 0.2} />
      <GodRays opacity={rayOpacity} origin={rays} />
      <GoldParticles count={50} seed={seed} />
    </>
  );
};

/** Жетістік жолы: алтын нүкте + мәтін, ұшып кіреді */
const Feat: React.FC<{text: string; start: number; size?: number; accent?: string}> = ({text, start, size = 38, accent}) => {
  const frame = useCurrentFrame();
  const p = sp(frame, start, {damping: 18, stiffness: 130});
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 22, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 140}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
      <div style={{width: 14, height: 14, transform: 'rotate(45deg)', background: COLORS.gold, boxShadow: '0 0 14px rgba(222,184,92,.9)', flexShrink: 0}} />
      <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: size, color: COLORS.cream, lineHeight: 1.2, textShadow: '0 2px 14px rgba(0,0,0,.6)'}}>
        {accent ? <span style={{...goldText, fontWeight: 800}}>{accent} </span> : null}
        {text}
      </div>
    </div>
  );
};

// ───────────────────────── 6.0 Жетістіктер мозаикасы ─────────────────────────
export const AchIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {S} = sentOf('achIntro');
  const keys = photosIn('achievements');
  const cols = 5;
  const tile = {w: 400, h: 300};
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `rotate(-6deg) scale(${1.15 + frame * 0.0012}) translateX(${-frame * 0.9}px)`, transformOrigin: '50% 50%'}}>
        {keys.slice(0, 15).map((k, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const d = sp(frame, Math.round(random(k) * 16), {damping: 16, stiffness: 110});
          return (
            <div key={k} style={{position: 'absolute', left: -120 + c * (tile.w + 24) + (r % 2) * 180, top: -60 + r * (tile.h + 24), width: tile.w, height: tile.h, overflow: 'hidden', borderRadius: 6, boxShadow: '0 20px 40px rgba(0,0,0,.6)', opacity: d, transform: `translateY(${(1 - d) * 300}px) scale(${0.8 + 0.2 * d})`}}>
              <Img src={file(photo(k).src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.6) saturate(.9)'}} />
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(11,19,32,.55), rgba(6,11,20,.92) 75%)`}} />
      <GodRays opacity={0.35} origin={[50, 50]} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <StaggerLetters text="ЖЕТІСТІКТЕР" start={6} stagger={3} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 150, letterSpacing: 18, filter: 'drop-shadow(0 0 30px rgba(222,184,92,.4))'}} />
        <WordsIn text="Ұстаздар мен түлектер бағындырған белестер" start={26} stagger={3} style={{justifyContent: 'center', marginTop: 10, fontFamily: FONTS.title, fontStyle: 'italic', fontWeight: 500, fontSize: 42, color: COLORS.cream}} />
      </AbsoluteFill>
      <GoldParticles count={50} seed="ach" burst={tween(frame, [0, 30], [0.6, 0], ease.out)} />
      <Vignette strength={0.5} />
      <Grain opacity={0.07} />
      <div style={{display: 'none'}}>{S.id}</div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 6.1 Шарипа Үменова ─────────────────────────
/** Мақала скриншотына «камера»: аймақтан аймаққа zoom/pan */
const DocCam: React.FC<{k: string; keys: {f: number; fx: number; fy: number; z: number}[]; height?: number; x?: number}> = ({k, keys, height = 980, x = 1180}) => {
  const frame = useCurrentFrame();
  const p = photo(k);
  const frames = keys.map((q) => q.f);
  const opt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.inOut} as const;
  const fx = interpolate(frame, frames, keys.map((q) => q.fx), opt);
  const fy = interpolate(frame, frames, keys.map((q) => q.fy), opt);
  const z = interpolate(frame, frames, keys.map((q) => q.z), opt);
  const h = height;
  const w = (h * p.w) / p.h;
  return (
    <div style={{position: 'absolute', left: x, top: 540, width: 0, height: 0}}>
      <div style={{position: 'absolute', width: w, height: h, transform: `scale(${z}) translate(${-fx * w}px, ${-fy * h}px)`, transformOrigin: '0 0', boxShadow: '0 40px 80px rgba(0,0,0,.6)', borderRadius: 8, overflow: 'hidden', background: '#fff'}}>
        <Img src={file(p.src)} style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

export const Umenova: React.FC = () => {
  const frame = useCurrentFrame();
  const {S, st} = sentOf('umenova');
  const u1 = st('u1');
  const u2 = st('u2');
  const aOrg = anchor('u1', 'Халықаралық');
  const aWin = anchor('u1', '«Көшбасшы');
  const aCar = anchor('u1', 'автокөліктің');
  const docVis = fadeInOut(frame, 0, u2.from + 2, 12, 16);
  const certVis = tween(frame, [u2.from - 14, u2.from + 4], [0, 1], ease.inOut);
  const winVis = fadeInOut(frame, aWin - 6, aCar + 6, 14, 14);
  const medal = {x: 1090 / 1280, y: 590 / 736};
  const shine = tween(frame, [u2.from + 26, u2.from + 60], [0, 1], ease.inOut);
  const shine2 = tween(frame, [u2.from + 80, u2.from + 110], [0, 1], ease.inOut);
  return (
    <AbsoluteFill>
      <BG seed="um" rays={[62, 50]} rayOpacity={0.35} />
      {/* мақала */}
      <AbsoluteFill style={{opacity: docVis * (1 - winVis * 0.85), display: docVis <= 0 ? 'none' : 'block'}}>
        <DocCam
          k="umenova/01_maqala_kolik"
          x={1240}
          keys={[
            {f: 0, fx: 0.5, fy: 0.2, z: 0.85},
            {f: u1.from + 10, fx: 0.5, fy: 0.16, z: 1.35},
            {f: aOrg - 4, fx: 0.5, fy: 0.24, z: 1.3},
            {f: aOrg + 40, fx: 0.5, fy: 0.58, z: 1.05},
            {f: aCar - 4, fx: 0.48, fy: 0.62, z: 1.1},
            {f: aCar + 20, fx: 0.76, fy: 0.92, z: 2.2},
            {f: u2.from, fx: 0.74, fy: 0.92, z: 2.35},
          ]}
        />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,11,20,.95) 0%, rgba(6,11,20,.85) 34%, rgba(6,11,20,.1) 58%, transparent)'}} />
        <div style={{position: 'absolute', left: 130, top: 230, width: 760}}>
          <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, letterSpacing: 8, color: COLORS.gold, opacity: tween(frame, [u1.from, u1.from + 14], [0, 1])}}>ЕЛІМІЗДІҢ ҰСТАЗЫ</div>
          <WordsIn text="Шарипа Алходжақызы Үменова" start={u1.from + 4} stagger={5} style={{marginTop: 12, fontFamily: FONTS.title, fontWeight: 700, fontSize: 76, color: COLORS.cream, lineHeight: 1.08}} />
          <div style={{opacity: tween(frame, [aOrg, aOrg + 12], [0, 1]) * (1 - tween(frame, [aWin - 10, aWin], [0, 1]))}}>
            <Feat start={aOrg + 2} size={27} text="Халықаралық экология, инженерия және педагогика ғылымдар академиясы" />
            <Feat start={aOrg + 18} size={27} text="Ы. Алтынсарин атындағы Ұлттық академия" />
          </div>
          <div style={{opacity: tween(frame, [aCar, aCar + 12], [0, 1])}}>
            <Feat start={aCar + 4} size={34} accent="Автокөліктің кілті" text="— жеңімпазға" />
          </div>
        </div>
      </AbsoluteFill>
      {/* «Көшбасшы педагог – 2021» жеңімпазы */}
      <AbsoluteFill style={{opacity: winVis, display: winVis <= 0 ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 50%, rgba(22,40,74,.7), rgba(6,11,20,.9) 70%)'}}>
        <GodRays opacity={0.6} origin={[50, 50]} spin={0.25} />
        <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 30, letterSpacing: 10, color: COLORS.cream, opacity: tween(frame, [aWin, aWin + 12], [0, 1])}}>БАЙҚАУ ЖЕҢІМПАЗЫ</div>
        <StaggerLetters text="«КӨШБАСШЫ ПЕДАГОГ – 2021»" start={aWin + 4} stagger={1.6} gold style={{marginTop: 14, fontFamily: FONTS.title, fontWeight: 700, fontSize: 92, letterSpacing: 3, filter: 'drop-shadow(0 0 26px rgba(222,184,92,.45))'}} />
        <div style={{marginTop: 30, display: 'flex', alignItems: 'baseline', gap: 18, opacity: tween(frame, [aWin + 30, aWin + 40], [0, 1])}}>
          <CountUp to={1} start={aWin + 30} dur={10} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 120, ...goldText}} />
          <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, letterSpacing: 6, color: COLORS.cream}}>-ОРЫН</span>
        </div>
      </AbsoluteFill>
      <LightFlash at={aWin} dur={14} peak={0.4} />
      {/* u2 — Ы. Алтынсарин куәлігі мен төсбелгісі */}
      <AbsoluteFill style={{opacity: certVis, display: certVis <= 0 ? 'none' : 'block'}}>
        <AbsoluteFill style={{transform: `scale(${1.08 + tween(frame, [u2.from, S.durationInFrames], [0, 0.18], (t) => t)})`, transformOrigin: `${medal.x * 100}% ${medal.y * 100}%`}}>
          <Img src={file(photo('umenova/02_altynsarin_kualik').src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
          {/* медальға shine sweep */}
          <div style={{position: 'absolute', left: `${medal.x * 100 - 6}%`, top: `${medal.y * 100 - 10.5}%`, width: '12%', height: '21%'}}>
            <ShineSweep progress={shine} mask="radial-gradient(circle at 50% 50%, black 55%, transparent 70%)" />
            <ShineSweep progress={shine2} angle={70} mask="radial-gradient(circle at 50% 50%, black 55%, transparent 70%)" />
          </div>
          <Sparkle x={`${medal.x * 100 - 2.5}%`} y={`${medal.y * 100 - 5}%`} size={130} t={tween(frame, [u2.from + 50, u2.from + 74], [0, 1], (t) => t)} />
          <Sparkle x={`${medal.x * 100 + 3}%`} y={`${medal.y * 100 + 3}%`} size={90} t={tween(frame, [u2.from + 96, u2.from + 116], [0, 1], (t) => t)} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,11,20,.9) 0%, rgba(6,11,20,.55) 40%, transparent 65%)'}} />
        <div style={{position: 'absolute', left: 130, top: 300, width: 800}}>
          <StaggerLetters text="2024" start={u2.from + 2} stagger={4} gold style={{justifyContent: 'flex-start', fontFamily: FONTS.title, fontWeight: 700, fontSize: 130}} />
          <WordsIn text="«Ы. Алтынсарин» төсбелгісі" start={u2.from + 14} stagger={5} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 64, color: COLORS.cream, lineHeight: 1.1}} />
          <div style={{marginTop: 18, fontFamily: FONTS.body, fontWeight: 500, fontSize: 26, letterSpacing: 4, color: COLORS.gold, opacity: tween(frame, [u2.from + 30, u2.from + 44], [0, 1])}}>ҚР ОҚУ-АҒАРТУ МИНИСТРЛІГІ</div>
        </div>
      </AbsoluteFill>
      <LightLeak intensity={0.15} seed="um" />
      <Vignette strength={0.5} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 6.2 Нұрғанат Райс (сурет жоқ — типографика + бокс графикасы) ─────────────────────────
const BoxingRing: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  // перспективалы ринг арқандары + соққы толқындары
  return (
    <AbsoluteFill style={{perspective: 1400, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `rotateX(64deg) translateY(${180 + Math.sin(t * 0.5) * 10}px) translateZ(-200px) rotateZ(${t * 2}deg)`, transformOrigin: '50% 60%'}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 960 - (700 + i * 120), top: 540 - (700 + i * 120), width: (700 + i * 120) * 2, height: (700 + i * 120) * 2, border: `${3 - i * 0.6}px solid rgba(222,184,92,${0.5 - i * 0.12})`, boxShadow: `0 0 22px rgba(222,184,92,${0.25 - i * 0.06})`}} />
        ))}
      </AbsoluteFill>
      {/* соққы толқындары */}
      {[0, 1, 2, 3].map((i) => {
        const period = 75;
        const local = ((frame + i * 19) % period) / period;
        return <div key={i} style={{position: 'absolute', left: 1350, top: 520, width: 0, height: 0}}><div style={{position: 'absolute', left: -local * 500, top: -local * 500, width: local * 1000, height: local * 1000, borderRadius: '50%', border: `2px solid rgba(243,216,145,${(1 - local) * 0.5})`}} /></div>;
      })}
      {/* диагональ жарық сызаттары */}
      {Array.from({length: 7}).map((_, i) => {
        const s = `ray-${i}`;
        const x = ((random(s) * 2400 + frame * (14 + random(s + 'v') * 10)) % 2800) - 400;
        return <div key={i} style={{position: 'absolute', left: x, top: -200, width: 2 + random(s + 'w') * 3, height: 1600, transform: 'rotate(28deg)', background: `linear-gradient(180deg, transparent, rgba(243,216,145,${0.08 + random(s + 'o') * 0.18}), transparent)`}} />;
      })}
    </AbsoluteFill>
  );
};

/** Бокс қолғабы — стильдендірілген алтын контур */
const Glove: React.FC<{progress: number}> = ({progress}) => (
  <svg viewBox="0 0 200 220" width={380} height={418} style={{overflow: 'visible', filter: 'drop-shadow(0 0 16px rgba(222,184,92,.6))'}}>
    {[
      'M60 150 C30 140 20 100 30 70 C40 35 75 15 115 18 C160 22 185 55 180 95 C176 125 160 145 135 150 Z',
      'M60 150 L62 196 C62 205 70 210 78 210 L130 210 C138 210 144 204 143 196 L135 150',
      'M62 175 L141 175',
      'M30 70 C10 78 8 110 30 118 C45 123 58 112 60 100',
      'M95 40 C120 36 150 48 158 70',
    ].map((d, i) => (
      <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, progress * 1.4 - i * 0.1))} fill="none" stroke={COLORS.gold} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </svg>
);

export const Rais: React.FC = () => {
  const frame = useCurrentFrame();
  const {S, st} = sentOf('rais');
  const r1 = st('r1');
  const r2 = st('r2');
  const r3 = st('r3');
  const r4 = st('r4');
  const feats: [string, number, string?][] = [
    ['Қазақстанның бірнеше дүркін чемпионы', r2.from + 4],
    ['Азия ойындарының күміс жүлдегері', anchor('r2', 'Азия')],
    ['Әлем чемпионатына қатысушы', anchor('r2', 'әлем')],
    ['«Странджа» кубогының жүлдегері', anchor('r2', '«Странджа»')],
    ['Кіші әлем чемпионатының жүлдегері', anchor('r2', 'кіші')],
  ];
  const listVis = fadeInOut(frame, r2.from - 4, r3.from + 6, 8, 14);
  const r3Vis = fadeInOut(frame, r3.from - 6, r4.from + 4, 10, 12);
  const r4Vis = tween(frame, [r4.from - 6, r4.from + 8], [0, 1]);
  const titleScale = 1 - 0.35 * tween(frame, [r2.from - 6, r2.from + 14], [0, 1], ease.inOut);
  const titleY = -260 * tween(frame, [r2.from - 6, r2.from + 14], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 70% 48%, #1a2c50, ${COLORS.bg} 52%, ${COLORS.bgDeep})`}}>
      <BoxingRing />
      <GoldParticles count={40} seed="rais" opacity={0.6} />
      <div style={{position: 'absolute', right: 170, top: 300, opacity: tween(frame, [10, 40], [0, 0.85]) * (1 - Math.max(r3Vis, r4Vis) * 0.8), transform: `rotate(-14deg) scale(${0.95 + 0.05 * Math.sin(frame / 10)})`}}>
        <Glove progress={tween(frame, [6, 70], [0, 1], ease.inOut)} />
      </div>
      {/* аты-жөні */}
      <AbsoluteFill style={{opacity: 1 - r3Vis - r4Vis > 0 ? 1 - Math.max(r3Vis, r4Vis) : 0}}>
        <div style={{position: 'absolute', left: 130, top: 330, transform: `translateY(${titleY}px) scale(${titleScale})`, transformOrigin: 'left top'}}>
          <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 26, letterSpacing: 9, color: COLORS.gold, opacity: tween(frame, [r1.from, r1.from + 12], [0, 1])}}>МЕКТЕП ТҮЛЕГІ · БОКС</div>
          <StaggerLetters text="НҰРҒАНАТ" start={r1.from + 2} stagger={2.5} style={{justifyContent: 'flex-start', fontFamily: FONTS.title, fontWeight: 700, fontSize: 150, lineHeight: 1.02, color: COLORS.cream}} />
          <StaggerLetters text="НҰРЛЫБЕКҰЛЫ РАЙС" start={r1.from + 14} stagger={1.6} gold style={{justifyContent: 'flex-start', fontFamily: FONTS.title, fontWeight: 700, fontSize: 92, lineHeight: 1.05}} />
          <WordsIn text="— қазақ боксының жарқын жұлдызы" start={r1.from + 40} stagger={3} out={r2.from - 6} style={{marginTop: 18, fontFamily: FONTS.title, fontStyle: 'italic', fontWeight: 500, fontSize: 46, color: COLORS.cream}} />
        </div>
        <div style={{position: 'absolute', left: 130, top: 360, width: 1050, opacity: listVis}}>
          {feats.map(([t, f, acc]) => (
            <Feat key={t} text={t} start={f} accent={acc} size={40} />
          ))}
        </div>
      </AbsoluteFill>
      {/* r3: кәсіпқой бокс */}
      <AbsoluteFill style={{opacity: r3Vis, alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 30, letterSpacing: 12, color: COLORS.cream}}>ЕЛЕУЛІ ЖЕТІСТІКТЕР</div>
        <StaggerLetters text="КӘСІПҚОЙ БОКС" start={r3.from} stagger={2} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 150, letterSpacing: 8, filter: 'drop-shadow(0 0 30px rgba(222,184,92,.4))'}} />
      </AbsoluteFill>
      <LightFlash at={r3.from} dur={10} peak={0.45} />
      {/* r4: дәйексөз */}
      <AbsoluteFill style={{opacity: r4Vis, alignItems: 'center', justifyContent: 'center', padding: '0 220px'}}>
        <GodRays opacity={0.4} origin={[50, 50]} />
        <div style={{fontFamily: FONTS.title, fontSize: 200, lineHeight: 0.6, ...goldText, opacity: 0.8}}>“</div>
        <WordsIn text="Оның әр жеңісі — еліміздің жеңісі," start={r4.from + 2} stagger={4} style={{justifyContent: 'center', fontFamily: FONTS.title, fontStyle: 'italic', fontWeight: 600, fontSize: 70, color: COLORS.cream, textAlign: 'center'}} />
        <WordsIn text="жастарға үлгі" start={r4.from + 30} stagger={5} gold style={{justifyContent: 'center', marginTop: 10, fontFamily: FONTS.title, fontWeight: 700, fontSize: 84}} />
      </AbsoluteFill>
      <Vignette strength={0.6} />
      <Grain opacity={0.08} />
      <div style={{display: 'none'}}>{S.id}</div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 6.3 Нұрғиса Арыстанбай ─────────────────────────
const Notes: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame();
  const glyphs = ['♪', '♫', '♬', '♩'];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 16}).map((_, i) => {
        const s = `note-${i}`;
        const born = start + Math.round(random(s) * 120);
        const life = (frame - born) / 90;
        if (life < 0 || life > 1) return null;
        const x0 = 420 + random(s + 'x') * 260;
        const y0 = 520 + random(s + 'y') * 200;
        const x = x0 + Math.sin(life * 6 + i) * 40 + life * (random(s + 'dx') - 0.3) * 500;
        const y = y0 - life * 520;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 40 + random(s + 'sz') * 50, ...goldText, opacity: Math.sin(life * Math.PI), transform: `rotate(${(random(s + 'r') - 0.5) * 40}deg) scale(${0.6 + life * 0.6})`, filter: 'drop-shadow(0 0 10px rgba(222,184,92,.6))'}}>
            {glyphs[i % glyphs.length]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Arystanbai: React.FC = () => {
  const frame = useCurrentFrame();
  const {S, st} = sentOf('arystanbai');
  const n1 = st('n1');
  const n2 = st('n2');
  const pIn = sp(frame, 2, {damping: 18, stiffness: 90});
  return (
    <AbsoluteFill>
      <BG seed="ar" rays={[30, 44]} />
      <Notes start={6} />
      <div style={{position: 'absolute', left: 300, top: 80, transform: `translateY(${(1 - pIn) * 120}px) scale(${0.94 + 0.06 * pIn})`, opacity: pIn}}>
        <ArchPortrait k="arystanbai/01_golden_dream" w={500} h={860} glow={0.7} focusY={0.35} progress={tween(frame, [0, S.durationInFrames], [0, 1])} />
      </div>
      <div style={{position: 'absolute', left: 940, top: 220, width: 860}}>
        <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, letterSpacing: 8, color: COLORS.gold, opacity: tween(frame, [n1.from, n1.from + 12], [0, 1])}}>МЕКТЕП ТҮЛЕГІ · ВОКАЛ</div>
        <WordsIn text="Нұрғиса Ерболұлы Арыстанбай" start={n1.from + 4} stagger={5} style={{marginTop: 12, fontFamily: FONTS.title, fontWeight: 700, fontSize: 74, color: COLORS.cream, lineHeight: 1.06}} />
        <Feat start={anchor('n1', 'Шымкент')} text="Шымкент қаласының жүлдегері" />
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 22}}>
          {frame >= anchor('n1', 'Алматыда') - 2 ? (
            <>
              <div style={{width: 14, height: 14, transform: 'rotate(45deg)', background: COLORS.gold, boxShadow: '0 0 14px rgba(222,184,92,.9)'}} />
              <span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 38, color: COLORS.cream}}>Алматы —</span>
              <CountUp to={1} start={anchor('n1', 'Алматыда')} dur={12} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 64, ...goldText}} />
              <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 38, ...goldText}}>-ОРЫН</span>
            </>
          ) : null}
        </div>
        <Feat start={n2.from + 4} text="Болгария · халықаралық «Golden Dream» фестивалінің жүлдегері" />
      </div>
      <LightLeak intensity={0.2} seed="ar" />
      <Vignette strength={0.55} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 6.4 Абданбек Жалғасбек ─────────────────────────
export const Abdanbek: React.FC = () => {
  const frame = useCurrentFrame();
  const {S, st} = sentOf('abdanbek');
  const z1 = st('z1');
  const z2 = st('z2');
  const z3 = st('z3');
  const aWin = anchor('z1', 'жеңімпаз');
  const heroVis = 1 - tween(frame, [z2.from - 12, z2.from + 4], [0, 1], ease.inOut);
  const medVis = tween(frame, [z2.from - 12, z2.from + 4], [0, 1], ease.inOut);
  const medalShine = tween(frame, [z2.from + 14, z2.from + 50], [0, 1], ease.inOut);
  const medalShine2 = tween(frame, [z3.from, z3.from + 30], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      {/* hero — туды жайған сурет */}
      <AbsoluteFill style={{opacity: heroVis, display: heroVis <= 0 ? 'none' : 'block'}}>
        <FullPhoto k="sport/abdanbek_tu_instagram" start={0} end={z2.from} focus={[0.53, 0.3]} zoom={0.1} />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,11,20,.92) 0%, rgba(6,11,20,.3) 45%, rgba(6,11,20,.55) 100%)'}} />
        <GodRays opacity={0.4} origin={[53, 22]} />
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 250}}>
          <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, letterSpacing: 8, color: COLORS.gold, opacity: tween(frame, [z1.from, z1.from + 12], [0, 1])}}>МЕКТЕП ТҮЛЕГІ · БЕЛБЕУ КҮРЕСІ</div>
          <StaggerLetters text="АБДАНБЕК ЖАЛҒАСБЕК" start={z1.from + 4} stagger={1.8} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 104, color: COLORS.cream, letterSpacing: 4, filter: 'drop-shadow(0 4px 20px rgba(0,0,0,.8))'}} />
          <div style={{display: 'flex', gap: 60, marginTop: 10, alignItems: 'baseline', opacity: tween(frame, [anchor('z1', 'Якутск'), anchor('z1', 'Якутск') + 12], [0, 1])}}>
            <span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 32, color: COLORS.cream, letterSpacing: 2}}>VIII «Азия балалары» ойындары · Якутск</span>
          </div>
        </AbsoluteFill>
        {/* 1-ОРЫН · 55 КГ */}
        <div style={{position: 'absolute', right: 120, top: 200, textAlign: 'right', opacity: tween(frame, [aWin - 8, aWin + 4], [0, 1])}}>
          <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 12}}>
            <CountUp to={1} start={aWin - 4} dur={14} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 170, lineHeight: 1, ...goldText, filter: 'drop-shadow(0 0 24px rgba(222,184,92,.5))'}} />
            <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 56, letterSpacing: 4, ...goldText}}>-ОРЫН</span>
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 12, marginTop: -6}}>
            <CountUp to={55} start={aWin + 6} dur={30} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 110, lineHeight: 1, color: COLORS.cream, textShadow: '0 4px 20px rgba(0,0,0,.7)'}} />
            <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.cream}}>КГ</span>
          </div>
        </div>
        <LightFlash at={aWin} dur={12} peak={0.4} />
      </AbsoluteFill>
      {/* z2–z3 — медальдар, белбеу, жылдың үздік спортшысы */}
      <AbsoluteFill style={{opacity: medVis, display: medVis <= 0 ? 'none' : 'block'}}>
        <BG seed="ab" rays={[32, 40]} rayOpacity={0.55} />
        <div style={{position: 'absolute', left: 240, top: 70, transform: `scale(${1 + tween(frame, [z2.from, S.durationInFrames], [0, 0.04], (t) => t)})`}}>
          <div style={{position: 'relative', width: 700, height: 940, borderRadius: 12, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,.6), 0 0 60px rgba(222,184,92,.3)', border: `4px solid ${COLORS.gold}`}}>
            <ParallaxImage k="sport/abdanbek_medaldar" progress={tween(frame, [z2.from, S.durationInFrames], [0, 1])} depth={20} />
            {/* медальдарға блик */}
            <div style={{position: 'absolute', left: '25%', top: '42%', width: '42%', height: '42%'}}>
              <ShineSweep progress={medalShine} intensity={1} mask="radial-gradient(ellipse at 50% 55%, black 50%, transparent 72%)" />
              <ShineSweep progress={medalShine2} angle={65} intensity={1} mask="radial-gradient(ellipse at 50% 55%, black 50%, transparent 72%)" />
            </div>
            <div style={{position: 'absolute', left: '15%', top: '45%', width: '22%', height: '30%'}}>
              <ShineSweep progress={tween(frame, [z2.from + 34, z2.from + 66], [0, 1])} mask="radial-gradient(ellipse, black 50%, transparent 72%)" />
            </div>
            <Sparkle x="40%" y="68%" size={120} t={tween(frame, [z2.from + 30, z2.from + 54], [0, 1], (t) => t)} />
            <Sparkle x="52%" y="72%" size={90} t={tween(frame, [z2.from + 58, z2.from + 78], [0, 1], (t) => t)} />
            <Sparkle x="26%" y="58%" size={100} t={tween(frame, [z3.from + 6, z3.from + 28], [0, 1], (t) => t)} />
          </div>
          <div style={{position: 'absolute', left: -20, top: -20}}>
            <CornerOrnament size={90} />
          </div>
          <div style={{position: 'absolute', right: -20, top: -20}}>
            <CornerOrnament size={90} rotate={90} />
          </div>
        </div>
        <div style={{position: 'absolute', left: 1040, top: 290, width: 760}}>
          <StaggerLetters text="2024" start={z2.from} stagger={4} gold style={{justifyContent: 'flex-start', fontFamily: FONTS.title, fontWeight: 700, fontSize: 120}} />
          <WordsIn text="«Жылдың үздік спортшысы»" start={z2.from + 12} stagger={5} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 64, color: COLORS.cream, lineHeight: 1.1}} />
          <div style={{marginTop: 16, fontFamily: FONTS.body, fontWeight: 500, fontSize: 26, letterSpacing: 4, color: COLORS.gold, opacity: tween(frame, [z2.from + 30, z2.from + 44], [0, 1])}}>ЖЫЛ ҚОРЫТЫНДЫСЫ БОЙЫНША</div>
        </div>
        <LowerThird title="Жаттықтырушысы — Жандәулет Кожабеков" start={z3.from + 2} end={S.durationInFrames + 10} align="right" titleSize={40} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

