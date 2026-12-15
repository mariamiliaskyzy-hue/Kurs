import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, anchor, section} from '../config';
import {FullPhoto, ParallaxImage} from '../components/Photo';
import {GoldParticles, ShineSweep, Sparkle} from '../components/Light';
import {Grain, Vignette, LightLeak} from '../components/FilmLook';
import {LowerThird, WordsIn} from '../components/Typography';
import {LightFlash, whip} from '../components/Transitions';
import {ease, sp, tween} from '../lib/util';

const S = section('growth');
const st = (id: string) => S.sentences.find((x) => x.id === id)!;

/** «Алтын белгі» — алтын медаль графикасы (shine sweep + блик) */
const GoldBadge: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame();
  const p = sp(frame, start, {damping: 12, stiffness: 90});
  const shine = tween(frame, [start + 22, start + 52], [0, 1], ease.inOut);
  return (
    <div style={{position: 'relative', width: 240, height: 240, transform: `scale(${p}) rotate(${(1 - p) * -40}deg)`, opacity: Math.min(1, p * 2)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #fff3c4, ${COLORS.goldLight} 25%, ${COLORS.gold} 55%, ${COLORS.goldDeep} 100%)`, boxShadow: '0 20px 50px rgba(0,0,0,.6), inset 0 -10px 30px rgba(120,80,10,.6), 0 0 60px rgba(222,184,92,.45)'}} />
      <div style={{position: 'absolute', inset: 22, borderRadius: '50%', border: '3px solid rgba(255,245,210,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <svg viewBox="-50 -50 100 100" width={92} height={92}>
          <path d="M0 -42 L10 -13 L40 -13 L16 5 L25 35 L0 17 L-25 35 L-16 5 L-40 -13 L-10 -13 Z" fill="rgba(120,80,10,.55)" />
        </svg>
        <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 3, color: 'rgba(90,60,10,.85)', marginTop: 4}}>АЛТЫН БЕЛГІ</div>
      </div>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden'}}>
        <ShineSweep progress={shine} />
      </div>
      <Sparkle x={70} y={60} size={110} t={tween(frame, [start + 40, start + 64], [0, 1], (t) => t)} />
    </div>
  );
};

export const Growth: React.FC = () => {
  const frame = useCurrentFrame();
  const g1 = st('g1');
  const g2 = st('g2');
  const g3 = st('g3');
  const g4 = st('g4');
  const a1997 = anchor('g1', '1997–1998');
  const W1 = whip(frame, g2.from - 10, 12, 1);
  const W2 = whip(frame, g3.from - 10, 12, -1);
  const lines = ['Техника ғылымдарының докторлары', 'Медицина ғылымдарының докторлары', 'Педагогика ғылымдарының кандидаттары'];
  const L3 = Math.round((g3.to - g3.from) / 4);
  // g4: үш бөлікті split-screen
  const panels = ['today/01_mektep_tobyi_106', 'today/02_qyzyl_formada_tulary', 'today/03_kok_formada_tulary'];
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      {/* g1 — сегіз жылдық → орта мектеп (түсті, бірақ ескі реңк) */}
      <AbsoluteFill style={{display: frame > g2.from + 4 ? 'none' : 'block'}}>
        <FullPhoto k="old/12_pionerler_tusti" start={0} end={g2.from} filter={`sepia(${0.55 - 0.35 * tween(frame, [a1997, a1997 + 30], [0, 1])}) saturate(1.05) contrast(1.05)`} />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,11,20,.88) 0%, rgba(6,11,20,.25) 50%, rgba(6,11,20,.35) 100%)'}} />
        <LightFlash at={a1997} dur={14} peak={0.35} />
        <LowerThird title="Сегіз жылдық мектеп" subtitle="САЙРАМ АУДАНЫ · ОҢТҮСТІК ҚАЗАҚСТАН ОБЛЫСЫ" start={g1.from + 8} end={a1997 - 4} />
        <LowerThird title="1997–1998 оқу жылы — орта мектеп" subtitle="ЖАҢА БЕЛЕС" start={a1997 + 4} end={g2.from} />
      </AbsoluteFill>
      {/* g2 — Алтын белгі */}
      <AbsoluteFill style={{display: frame < g2.from - 12 || frame > g3.from + 4 ? 'none' : 'block', transform: `translateX(${W1.x}px)`, filter: W1.blur > 0.5 ? `blur(${W1.blur * 0.25}px)` : undefined}}>
        <FullPhoto k="old/04_tulekter_ulttyk_kiimde" start={g2.from - 12} end={g3.from} filter="sepia(.45) contrast(1.08)" />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,11,20,.2) 0%, rgba(6,11,20,.5) 55%, rgba(6,11,20,.9) 100%)'}} />
        <div style={{position: 'absolute', right: 230, top: 250}}>
          <GoldBadge start={g2.from + 6} />
        </div>
        <LowerThird title="Үздік аттестат, «Алтын белгі»" subtitle="МЕКТЕП ТҮЛЕКТЕРІНІҢ ЖЕТІСТІГІ" start={g2.from + 14} end={g3.from} align="right" />
      </AbsoluteFill>
      {/* g3 — Жас түлек 2021 */}
      <AbsoluteFill style={{display: frame < g3.from - 12 || frame > g4.from + 14 ? 'none' : 'block', transform: `translateX(${W2.x}px)`, filter: W2.blur > 0.5 ? `blur(${W2.blur * 0.25}px)` : undefined}}>
        <FullPhoto k="today/00_zhas_tulek_2021" start={g3.from - 12} end={g4.from + 10} focus={[0.45, 0.55]} />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,11,20,.92) 0%, rgba(6,11,20,.7) 38%, rgba(6,11,20,.05) 70%)'}} />
        <div style={{position: 'absolute', left: 120, top: 250, width: 760}}>
          <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: COLORS.gold, opacity: tween(frame, [g3.from, g3.from + 14], [0, 1])}}>БҮГІНДЕ ТҮЛЕКТЕР АРАСЫНДА</div>
          {lines.map((l, i) => (
            <div key={l} style={{marginTop: 24, display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 46, height: 2, background: COLORS.gold, transform: `scaleX(${tween(frame, [g3.from + 10 + i * L3, g3.from + 24 + i * L3], [0, 1])})`, transformOrigin: 'left'}} />
              <WordsIn text={l} start={g3.from + 12 + i * L3} stagger={3} from="left" style={{fontFamily: FONTS.title, fontWeight: 600, fontSize: 44, color: COLORS.cream, lineHeight: 1.15}} />
            </div>
          ))}
        </div>
        <LowerThird title="«Жас түлек – 2021»" subtitle="№106 «ҚАЙНАРБҰЛАҚ» ЖОМ" start={g3.from + 20} end={g4.from + 12} align="right" />
      </AbsoluteFill>
      {/* g4 — түкпір-түкпірде: split screen */}
      <AbsoluteFill style={{display: frame < g4.from - 2 ? 'none' : 'block'}}>
        {panels.map((k, i) => {
          const p = sp(frame, g4.from + i * 5, {damping: 20, stiffness: 120});
          const w = 1920 / 3;
          return (
            <div key={k} style={{position: 'absolute', left: i * w, top: 0, width: w + 1, height: 1080, overflow: 'hidden', transform: `translateY(${(1 - p) * (i % 2 ? -1080 : 1080)}px)`, borderLeft: i ? `3px solid ${COLORS.gold}` : undefined}}>
              <ParallaxImage k={k} progress={tween(frame, [g4.from, S.durationInFrames], [0, 1], (t) => t)} depth={30} dir={i % 2 ? 1 : -1} />
              <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,11,20,.8), transparent 50%)'}} />
            </div>
          );
        })}
        <LowerThird title="Қазақстанның түкпір-түкпірінде" subtitle="ТҮЛЕКТЕР ЕЛГЕ ҚЫЗМЕТ ЕТУДЕ" start={g4.from + 16} end={S.durationInFrames + 10} />
      </AbsoluteFill>
      <GoldParticles count={25} seed="growth" opacity={0.5} />
      <LightLeak intensity={0.15} seed="gr" />
      <Vignette strength={0.55} />
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};
