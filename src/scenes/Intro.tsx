import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, INTRO_TITLE_SEC, section} from '../config';
import {OrnamentPattern, KoshkarMuiz, OrnamentRing} from '../components/Ornament';
import {GoldParticles, GodRays, SunRays} from '../components/Light';
import {WavingFlag} from '../components/Flag';
import {FullPhoto, fadeInOut} from '../components/Photo';
import {GoldRule, LowerThird, StaggerLetters, WordsIn, goldText} from '../components/Typography';
import {Grain, Vignette, LightLeak} from '../components/FilmLook';
import {LightFlash} from '../components/Transitions';
import {ease, sec, sp, tween} from '../lib/util';

const S = section('intro');
const st = (id: string) => S.sentences.find((x) => x.id === id)!;

/** 0–7 сек: атау сахнасы */
const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const T = sec(INTRO_TITLE_SEC);
  // алтын жарық сызығы солдан оңға өтеді
  const sweep = tween(frame, [8, 46], [0, 1], ease.inOut);
  const lineFade = 1 - tween(frame, [60, 90], [0, 1]);
  const orn = tween(frame, [26, 120], [0, 1], ease.inOut);
  const out = tween(frame, [T - 22, T + 4], [0, 1], ease.in);
  const camera = 1 + frame * 0.00045;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #13203a 0%, ${COLORS.bg} 45%, ${COLORS.bgDeep} 100%)`}}>
      <AbsoluteFill style={{opacity: tween(frame, [0, 60], [0, 1]) * 0.9}}>
        <OrnamentPattern opacity={0.045} offset={frame * 0.3} />
      </AbsoluteFill>
      <GoldParticles count={80} seed="intro" opacity={tween(frame, [20, 80], [0, 1]) * (1 - out * 0.4)} burst={out * 0.5} />
      {/* жарық сызығы */}
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: 0,
          height: 2,
          width: `${sweep * 100}%`,
          opacity: lineFade,
          background: `linear-gradient(90deg, transparent, ${COLORS.gold} 60%, #fff)`,
          boxShadow: '0 0 20px 4px rgba(222,184,92,.7)',
        }}
      />
      <div style={{position: 'absolute', top: 505, left: `calc(${sweep * 100}% - 160px)`, width: 320, height: 32, opacity: lineFade * (sweep < 1 ? 1 : 0), background: 'radial-gradient(ellipse, rgba(255,250,230,.95), rgba(222,184,92,.4) 40%, transparent 70%)', filter: 'blur(2px)'}} />
      <AbsoluteFill style={{transform: `scale(${camera}) translateY(${-out * 40}px)`, opacity: 1 - out, filter: `blur(${out * 10}px)`}}>
        <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <KoshkarMuiz progress={orn} size={440} strokeWidth={4.5} glow={0.6 + 0.6 * tween(frame, [100, 140], [0, 1])} fill={tween(frame, [110, 150], [0, 0.85])} />
        </div>
        <div style={{position: 'absolute', top: 470, left: 0, right: 0}}>
          <StaggerLetters text="ТАРИХ ПЕН ТАҒЫЛЫМ" start={64} stagger={3} dur={26} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 118, letterSpacing: 10, filter: 'drop-shadow(0 4px 24px rgba(222,184,92,.35))'}} />
        </div>
        <div style={{position: 'absolute', top: 640, left: 0, right: 0}}>
          <GoldRule progress={tween(frame, [112, 140], [0, 1])} width={760} />
        </div>
        <div style={{position: 'absolute', top: 668, left: 0, right: 0}}>
          <StaggerLetters text="№106 «ҚАЙНАРБҰЛАҚ»" start={120} stagger={1.6} dur={20} style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 46, letterSpacing: 9, color: COLORS.cream}} />
        </div>
        <div style={{position: 'absolute', top: 738, left: 0, right: 0, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 400, fontSize: 24, letterSpacing: 5, color: 'rgba(244,236,214,.7)', opacity: tween(frame, [150, 175], [0, 1])}}>
          ЖАЛПЫ ОРТА БІЛІМ БЕРЕТІН МЕКТЕБІ
        </div>
      </AbsoluteFill>
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** i1: «16 желтоқсан 1991» — сепиядан толық түске (color bloom) */
const IndependenceDay: React.FC = () => {
  const frame = useCurrentFrame();
  const s1 = st('i1');
  const a = s1.from - 6;
  const bloomAt = a + 46;
  const bloom = tween(frame, [bloomAt, bloomAt + 34], [0, 1], ease.inOut);
  const sepiaFilter = `sepia(${0.95 * (1 - bloom)}) saturate(${0.8 + 0.5 * bloom}) contrast(${1.05}) brightness(${0.62 + 0.18 * bloom})`;
  const glow = Math.exp(-Math.max(0, frame - bloomAt) / 14) * (frame >= bloomAt ? 1 : 0);
  return (
    <AbsoluteFill>
      <FullPhoto k="old/13_merekede_ulttyk_kiim" start={a} end={st('i2').from + 20} filter={sepiaFilter} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,11,20,.92) 0%, rgba(6,11,20,.72) 40%, rgba(6,11,20,.2) 72%, rgba(6,11,20,.1) 100%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 30% 50%, rgba(255,226,150,${glow * 0.55}), transparent 60%)`, mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', left: 150, top: 300}}>
        <WordsIn text="16 ЖЕЛТОҚСАН" start={a + 10} stagger={6} style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 64, letterSpacing: 12, color: COLORS.cream}} />
        <div style={{marginTop: 4}}>
          <span style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 250, lineHeight: 1, letterSpacing: 4, ...goldText, display: 'inline-block', opacity: tween(frame, [a + 24, a + 44], [0, 1]), transform: `scale(${1.25 - 0.25 * sp(frame, a + 24, {damping: 14})})`, transformOrigin: 'left center', filter: `drop-shadow(0 0 ${20 + glow * 50}px rgba(222,184,92,${0.4 + glow * 0.5}))`}}>
            1991
          </span>
        </div>
        <div style={{marginTop: 16, opacity: tween(frame, [bloomAt + 10, bloomAt + 30], [0, 1]), fontFamily: FONTS.body, fontWeight: 500, fontSize: 30, letterSpacing: 6, color: COLORS.gold}}>
          ҚАЗАҚСТАН РЕСПУБЛИКАСЫНЫҢ ТӘУЕЛСІЗДІГІ
        </div>
      </div>
      <LightFlash at={bloomAt} dur={18} color="255,236,190" peak={0.55} />
    </AbsoluteFill>
  );
};

/** i2–i3: ту толқыны, күн шұғыласы, құндылықтар */
const FlagValues: React.FC = () => {
  const frame = useCurrentFrame();
  const s2 = st('i2');
  const s3 = st('i3');
  const words = ['БЕЙБІТШІЛІК', 'ЕРКІНДІК', 'БОЛАШАҚ'];
  const wordAt = [s3.from + 18, s3.from + 18 + Math.round((s3.to - s3.from) * 0.28), s3.from + 18 + Math.round((s3.to - s3.from) * 0.6)];
  const textOut = s2.to + 6;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #0f2342, ${COLORS.bg} 55%, ${COLORS.bgDeep})`}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{transform: `rotate(-4deg) scale(${1.25 + frame * 0.0004})`, opacity: 0.38}}>
          <WavingFlag width={2200} blur={7} amplitude={34} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(11,19,32,.2), rgba(11,19,32,.85) 80%)'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', mixBlendMode: 'screen'}}>
        <SunRays size={1100} opacity={0.14} rotate={frame * 0.08} />
      </AbsoluteFill>
      <GodRays opacity={0.3} origin={[50, 42]} spin={0.06} />
      <GoldParticles count={45} seed="flag" opacity={0.8} />
      {/* i2 */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 40}}>
        <WordsIn
          text="Ғасырлар бойы армандаған"
          start={s2.from}
          stagger={4}
          out={textOut}
          style={{justifyContent: 'center', fontFamily: FONTS.title, fontStyle: 'italic', fontWeight: 500, fontSize: 64, color: COLORS.cream, textShadow: '0 4px 30px rgba(0,0,0,.6)'}}
        />
        <div style={{height: 18}} />
        <WordsIn text="ЕҢ ҰЛЫ КҮН" start={s2.from + 24} stagger={6} gold out={textOut} style={{justifyContent: 'center', fontFamily: FONTS.title, fontWeight: 700, fontSize: 132, letterSpacing: 12}} />
      </AbsoluteFill>
      {/* i3 */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', gap: 40, alignItems: 'center'}}>
          {words.map((w, i) => {
            const p = sp(frame, wordAt[i], {damping: 15, stiffness: 120});
            const out = tween(frame, [s3.to + 4, s3.to + 18], [0, 1], ease.in);
            return (
              <React.Fragment key={w}>
                {i > 0 ? <div style={{width: 10, height: 10, borderRadius: '50%', background: COLORS.gold, opacity: p * (1 - out), boxShadow: '0 0 14px rgba(222,184,92,.9)'}} /> : null}
                <div style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 70, letterSpacing: 4, ...goldText, opacity: Math.min(1, p * 1.3) * (1 - out), transform: `translateY(${(1 - p) * 70}px) scale(${0.9 + 0.1 * p})`, filter: `blur(${(1 - p) * 10 + out * 8}px) drop-shadow(0 0 18px rgba(222,184,92,.3))`}}>
                  {w}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** i4: білімді ұрпақ — бүгінгі оқушылар */
const Generation: React.FC = () => {
  const s4 = st('i4');
  return (
    <AbsoluteFill>
      <FullPhoto k="achievements/a07_oqushylar_ecosana" start={s4.from - 12} end={s4.to + 20} focus={[0.5, 0.45]} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,11,20,.85) 0%, rgba(6,11,20,.2) 45%, rgba(6,11,20,.15) 100%)'}} />
      <LowerThird title="Білімді ұрпақ мектептен басталады" subtitle="ТӘУЕЛСІЗ ЕЛДІҢ ЕҢ ҮЛКЕН БАЙЛЫҒЫ" start={s4.from + 12} end={s4.to + 16} titleSize={52} />
    </AbsoluteFill>
  );
};

/** i5: «Тәуелсіздікке 35 жыл» эмблемасы */
const Emblem35: React.FC = () => {
  const frame = useCurrentFrame();
  const s5 = st('i5');
  const a = s5.from - 10;
  const ring = tween(frame, [a, a + 60], [0, 1], ease.inOut);
  const num = sp(frame, a + 14, {damping: 12, stiffness: 90});
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, #142640, ${COLORS.bg} 50%, ${COLORS.bgDeep})`}}>
      <OrnamentPattern opacity={0.05} offset={frame * 0.25} />
      <GodRays opacity={0.42} origin={[50, 44]} spin={0.1} />
      <GoldParticles count={60} seed="e35" />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 90}}>
        <div style={{position: 'relative', width: 640, height: 640, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{position: 'absolute'}}>
            <OrnamentRing progress={ring} size={640} rotate={frame * 0.12} />
          </div>
          <div style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 280, lineHeight: 1, ...goldText, transform: `scale(${0.6 + 0.4 * num})`, opacity: Math.min(1, num * 1.5), filter: 'drop-shadow(0 0 30px rgba(222,184,92,.5))'}}>
            35
          </div>
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 820, left: 0, right: 0}}>
        <StaggerLetters text="ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ" start={a + 34} stagger={1.8} style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 50, letterSpacing: 14, color: COLORS.cream}} />
      </div>
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const T = sec(INTRO_TITLE_SEC);
  const i2 = st('i2');
  const i4 = st('i4');
  const i5 = st('i5');
  // сахна ауысулары (кросс-фейд + сәл zoom)
  const layer = (from: number, to: number, fin = 14, fout = 14) => ({
    opacity: fadeInOut(frame, from, to, fin, fout),
    display: frame < from - 1 || frame > to + 1 ? 'none' : 'block',
  });
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      <AbsoluteFill style={{display: frame > T + 6 ? 'none' : 'block'}}>
        <TitleCard />
      </AbsoluteFill>
      <AbsoluteFill style={layer(T - 4, i2.from + 8, 10, 16)}>
        <IndependenceDay />
      </AbsoluteFill>
      <AbsoluteFill style={layer(i2.from - 8, i4.from + 4, 18, 14)}>
        <FlagValues />
      </AbsoluteFill>
      <AbsoluteFill style={layer(i4.from - 10, i5.from + 2, 14, 14)}>
        <Generation />
      </AbsoluteFill>
      <AbsoluteFill style={layer(i5.from - 12, S.durationInFrames + 30, 16, 1)}>
        <Emblem35 />
      </AbsoluteFill>
      <LightLeak intensity={0.18} seed="intro-leak" />
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};
