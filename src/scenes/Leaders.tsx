import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, anchor, section} from '../config';
import {ArchPortrait, FullPhoto, fadeInOut} from '../components/Photo';
import {CornerOrnament, OrnamentPattern} from '../components/Ornament';
import {GodRays, GoldParticles} from '../components/Light';
import {Grain, Vignette} from '../components/FilmLook';
import {CountUp, LowerThird, StaggerLetters, WordsIn, goldText} from '../components/Typography';
import {hasPhoto, sp, tween} from '../lib/util';

const S = section('leaders');
const st = (id: string) => S.sentences.find((x) => x.id === id)!;

/**
 * Басшылар. Портреттер: ./photos/leaders/<Аты-жөні>.jpg (prepare_photos.py → leaders/<slug>).
 * Сурет жоқ болса — монограмма. ⚠ Портрет пен есімнің сәйкестігін тексеріңіз.
 */
type Leader = {name: string; years: string; k: string; mono: string; role?: string};
const LEADERS: Leader[] = [
  {name: 'Сырлыбек Қабылбеков', years: '1990–1997 · 2001–2011', k: 'leaders/syrlybek_qabylbekov', mono: 'СҚ'},
  {name: 'Уәш Бөрібеков', years: '1997–2001', k: 'leaders/uash_boribekov', mono: 'УБ'},
  {name: 'Абзал Тағаев', years: '2011–2022', k: 'leaders/abzal_tagaev', mono: 'АТ'},
  {name: 'Балжан Дүрен', years: '2022–2024', k: 'leaders/balzhan_duren', mono: 'БД'},
  {name: 'Бауыржан Әбдімутәліпұлы Абдраимов', years: '2025 жылдан бастап', k: 'leaders/bauyrzhan_abdraimov', mono: 'БА', role: 'Мектеп басшысы'},
];
const kOf = (l: Leader) => (hasPhoto(l.k) ? l.k : null);

const Card: React.FC<{l: Leader; glow: number; w?: number; progress?: number; text?: boolean}> = ({l, glow, w = 330, progress = 0.5, text = true}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: w + 80}}>
    <div style={{position: 'relative'}}>
      <ArchPortrait k={kOf(l)} w={w} h={w * 1.3} monogram={l.mono} glow={glow} progress={progress} />
      <div style={{position: 'absolute', left: -18, bottom: -18}}>
        <CornerOrnament size={64} rotate={-90} />
      </div>
      <div style={{position: 'absolute', right: -18, bottom: -18}}>
        <CornerOrnament size={64} rotate={180} />
      </div>
    </div>
    {text ? <div style={{marginTop: 30, fontFamily: FONTS.title, fontWeight: 700, fontSize: w * 0.1, color: COLORS.cream, textAlign: 'center', lineHeight: 1.15, textShadow: '0 2px 14px rgba(0,0,0,.7)'}}>{l.name}</div> : null}
    {text ? <div style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 600, fontSize: w * 0.068, letterSpacing: 2, color: COLORS.gold}}>{l.years}</div> : null}
  </div>
);

export const Leaders: React.FC = () => {
  const frame = useCurrentFrame();
  const l1 = st('l1');
  const l2 = st('l2');
  const l3 = st('l3');
  const l4 = st('l4');
  const l5 = st('l5');
  const a250 = anchor('l2', '250');
  const carouselStart = l4.from - 14;

  // --- A: Сырлыбек ағай (l1–l2) ---
  const heroIn = sp(frame, 4, {damping: 18, stiffness: 80});
  const aVis = fadeInOut(frame, 0, l3.from + 6, 1, 16);
  // --- B: 25 қазан 2008 (l3) ---
  const bVis = fadeInOut(frame, l3.from - 10, carouselStart + 10, 16, 16);
  // --- C: карусель (l4–l5) ---
  const cVis = tween(frame, [carouselStart, carouselStart + 18], [0, 1]);
  const keys: [number, number][] = [
    [carouselStart, 0],
    [anchor('l4', '1997–2001') - 6, 1],
    [anchor('l4', '2011–2022') - 6, 2],
    [anchor('l4', '2022–2024') - 6, 3],
    [Math.min(anchor('l5', 'Бауыржан'), l5.from + 12) - 14, 4],
  ];
  let active = 0;
  for (let i = 1; i < keys.length; i++) {
    const [f, v] = keys[i];
    const prev = keys[i - 1][1];
    active = frame < f ? active : prev + (v - prev) * sp(frame, f, {damping: 20, stiffness: 90});
    if (frame < f) break;
  }
  if (frame < keys[1][0]) active = 0;
  // соңында — Бауыржан ағай ортада, үлкейеді
  const finalHero = sp(frame, Math.min(anchor('l5', 'Бауыржан'), l5.from + 12) + 10, {damping: 18, stiffness: 70});

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #132341, ${COLORS.bg} 55%, ${COLORS.bgDeep})`}}>
      <OrnamentPattern opacity={0.05} offset={frame * 0.25} />
      <GoldParticles count={40} seed="leaders" opacity={0.7} />

      {/* A */}
      <AbsoluteFill style={{opacity: aVis, display: aVis <= 0 ? 'none' : 'block'}}>
        <GodRays opacity={0.45} origin={[34, 42]} />
        <div style={{position: 'absolute', left: 300, top: 150, transform: `translateY(${(1 - heroIn) * 80}px) scale(${0.92 + 0.08 * heroIn})`, opacity: heroIn}}>
          <Card l={LEADERS[0]} glow={0.6} w={430} text={false} progress={tween(frame, [0, l3.from], [0, 1])} />
        </div>
        <div style={{position: 'absolute', left: 930, top: 300, width: 820}}>
          <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, letterSpacing: 8, color: COLORS.gold, opacity: tween(frame, [l1.from, l1.from + 14], [0, 1])}}>МЕКТЕП БАСШЫСЫ</div>
          <WordsIn text="Сырлыбек Қабылбеков" start={l1.from + 6} stagger={5} style={{marginTop: 14, fontFamily: FONTS.title, fontWeight: 700, fontSize: 78, color: COLORS.cream, lineHeight: 1.05}} out={l2.from - 6} />
          <div style={{marginTop: 22, fontFamily: FONTS.title, fontWeight: 600, fontSize: 46, ...goldText, opacity: tween(frame, [l1.from + 24, l1.from + 40], [0, 1]) * (1 - tween(frame, [l2.from - 8, l2.from + 4], [0, 1]))}}>
            1990–1997 · 2001–2011
          </div>
          {/* l2: 250 оқушыға арналған жаңа ғимарат */}
          <div style={{position: 'absolute', top: 40, opacity: tween(frame, [l2.from, l2.from + 12], [0, 1])}}>
            <WordsIn text="аудан әкімдігінің есігін тоздырып жүріп…" start={l2.from + 4} stagger={3} style={{fontFamily: FONTS.title, fontStyle: 'italic', fontWeight: 500, fontSize: 40, color: 'rgba(244,236,214,.85)'}} />
            <div style={{display: 'flex', alignItems: 'baseline', gap: 24, marginTop: 30, opacity: tween(frame, [a250 - 10, a250], [0, 1])}}>
              <CountUp to={250} start={a250 - 8} dur={34} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 190, lineHeight: 1, ...goldText, filter: 'drop-shadow(0 0 24px rgba(222,184,92,.35))'}} />
              <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 34, letterSpacing: 2, color: COLORS.cream, lineHeight: 1.3}}>
                оқушыға арналған
                <br />
                жаңа мектеп ғимараты
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* B */}
      <AbsoluteFill style={{opacity: bVis, display: bVis <= 0 ? 'none' : 'block'}}>
        <FullPhoto k="today/00_zhas_tulek_2021" start={l3.from - 10} end={carouselStart + 10} focus={[0.4, 0.15]} zoom={0.12} filter="saturate(.9) brightness(.85)" />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,11,20,.95), rgba(6,11,20,.55) 55%, rgba(6,11,20,.35))'}} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 60}}>
          <StaggerLetters text="25 ҚАЗАН" start={l3.from} stagger={2.5} style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 70, letterSpacing: 16, color: COLORS.cream}} />
          <StaggerLetters text="2008" start={l3.from + 12} stagger={4} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 220, lineHeight: 1.05, letterSpacing: 10, filter: 'drop-shadow(0 0 30px rgba(222,184,92,.4))'}} />
          <WordsIn text="Жаңа ғимарат ашылды" start={l3.from + 30} stagger={5} style={{justifyContent: 'center', fontFamily: FONTS.title, fontStyle: 'italic', fontWeight: 500, fontSize: 52, color: COLORS.cream}} />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* C — 3D карусель */}
      <AbsoluteFill style={{opacity: cVis, display: cVis <= 0 ? 'none' : 'block', perspective: 2400}}>
        <GodRays opacity={0.35 + 0.25 * finalHero} origin={[50, 40]} spin={0.08} />
        <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `translateY(${-20 - finalHero * 10}px)`}}>
          {LEADERS.map((l, i) => {
            const d = i - active;
            const ad = Math.abs(d);
            const isFinal = i === 4 ? finalHero : 0;
            const enter = sp(frame, carouselStart + i * 4, {damping: 18, stiffness: 100});
            const x = d * 470 * (1 + finalHero * 0.6);
            const z = -ad * 320;
            const ry = -d * 26;
            const sc = 1 + Math.max(0, 1 - ad) * 0.12 + isFinal * 0.12;
            const glow = Math.max(0, 1 - ad * 1.5);
            const opacity = interpolate(ad, [0, 1, 2.6], [1, 0.62, 0], {extrapolateRight: 'clamp'}) * enter * (i === 4 ? 1 : 1 - finalHero * 0.7);
            return (
              <div
                key={l.name}
                style={{
                  position: 'absolute',
                  left: 960,
                  top: 110,
                  transform: `translateX(-50%) translate3d(${x}px, ${(1 - enter) * 200}px, ${z}px) rotateY(${ry}deg) scale(${sc})`,
                  opacity,
                  filter: ad > 0.6 ? `brightness(${1 - Math.min(0.45, ad * 0.25)}) blur(${Math.min(3, (ad - 0.6) * 2)}px)` : undefined,
                }}
              >
                <Card l={l} glow={glow} w={340} progress={tween(frame, [carouselStart, S.durationInFrames], [0, 1])} />
              </div>
            );
          })}
        </AbsoluteFill>
        <LowerThird title="Мектеп басшысы" subtitle="2025–2026 ОҚУ ЖЫЛЫНАН БАСТАП" start={Math.min(anchor('l5', 'Бауыржан'), l5.from + 12) + 18} end={S.durationInFrames + 10} align="right" />
      </AbsoluteFill>

      <Vignette strength={0.6} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
