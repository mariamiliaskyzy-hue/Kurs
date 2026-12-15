import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, anchor, section} from '../config';
import {FullPhoto, ParallaxImage} from '../components/Photo';
import {GodRays, GoldParticles} from '../components/Light';
import {KoshkarMuiz, OrnamentPattern, OrnamentRing} from '../components/Ornament';
import {Grain, LightLeak, Vignette} from '../components/FilmLook';
import {GoldRule, StaggerLetters, WordsIn, goldText} from '../components/Typography';
import {Fade, LightFlash} from '../components/Transitions';
import {ease, sp, tween} from '../lib/util';

// ───────────────────────── 7 Спортшылар: жылдам ритм, split-screen ─────────────────────────
type Cut = {at: number; panels: string[]; word?: string; dir: 1 | -1; focus?: [number, number][]};

const Panel: React.FC<{k: string; idx: number; n: number; at: number; end: number; dir: 1 | -1; focus?: [number, number]}> = ({k, idx, n, at, end, dir, focus}) => {
  const frame = useCurrentFrame();
  const w = 1920 / n;
  // whip pan + zoom punch
  const t = tween(frame, [at + idx * 2, at + idx * 2 + 9], [0, 1], ease.whip);
  const prevT = tween(frame - 1, [at + idx * 2, at + idx * 2 + 9], [0, 1], ease.whip);
  const vel = Math.abs(t - prevT) * w;
  const x = (1 - t) * w * 1.2 * dir;
  const punch = 1 + 0.22 * Math.exp(-Math.max(0, frame - at - idx * 2) / 5);
  return (
    <div style={{position: 'absolute', left: idx * w, top: 0, width: w + 1, height: 1080, overflow: 'hidden', borderLeft: idx ? `4px solid ${COLORS.gold}` : undefined}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${x}px) scale(${punch})`, filter: vel > 2 ? `blur(${Math.min(24, vel * 0.08)}px)` : undefined}}>
        <ParallaxImage k={k} progress={tween(frame, [at, end], [0, 1], (q) => q)} depth={24} focus={focus} zoom={0.1} />
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(6,11,20,.75), transparent 45%)'}} />
    </div>
  );
};

export const Sport: React.FC = () => {
  const frame = useCurrentFrame();
  const S = section('sport');
  const s1 = S.sentences[0];
  const aK = anchor('s1', 'қазақ');
  const aB = anchor('s1', 'бокс,');
  const aKa = anchor('s1', 'каратэ');
  const aM = anchor('s1', 'медальдар');
  const mid = Math.round((s1.from + aK) / 2);
  const cuts: Cut[] = [
    {at: 0, panels: ['today/01_mektep_tobyi_106'], dir: 1, focus: [[0.3, 0.55]]},
    {at: mid, panels: ['achievements/a12_ozhuran_aldynda', 'today/02_qyzyl_formada_tulary'], dir: -1},
    {at: aK - 3, panels: ['sport/abdanbek_qazaq_kuresi_belbeu'], word: 'ҚАЗАҚ КҮРЕСІ', dir: 1, focus: [[0.5, 0.45]]},
    {at: aB - 3, panels: ['achievements/a01_medaldar_tusti_qabyrga', 'sport/abdanbek_medaldar'], word: 'БОКС', dir: -1, focus: [[0.5, 0.5], [0.5, 0.6]]},
    {at: aKa - 3, panels: ['today/03_kok_formada_tulary', 'achievements/a11_medaldar_tu_aldynda', 'today/02_qyzyl_formada_tulary'], word: 'КАРАТЭ', dir: 1},
    {at: aM - 3, panels: ['sport/abdanbek_medaldar', 'sport/abdanbek_qazaq_kuresi_belbeu'], word: 'МЕДАЛЬДАР · БЕЛБЕУЛЕР', dir: -1, focus: [[0.5, 0.7], [0.5, 0.85]]},
  ];
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      {cuts.map((c, i) => {
        const end = i < cuts.length - 1 ? cuts[i + 1].at + 10 : S.durationInFrames + 10;
        if (frame < c.at || frame > end) return null;
        return (
          <AbsoluteFill key={i}>
            {c.panels.map((k, j) => (
              <Panel key={k + j} k={k} idx={j} n={c.panels.length} at={c.at} end={end} dir={c.dir} focus={c.focus?.[j]} />
            ))}
          </AbsoluteFill>
        );
      })}
      {cuts.map((c, i) => (i > 0 ? <LightFlash key={'f' + i} at={c.at + 1} dur={8} peak={0.45} /> : null))}
      {/* сөздер — бит бойынша «соққы» */}
      {cuts.map((c, i) => {
        if (!c.word) return null;
        const end = i < cuts.length - 1 ? cuts[i + 1].at : S.durationInFrames;
        if (frame < c.at || frame > end + 2) return null;
        const p = sp(frame, c.at + 2, {damping: 11, stiffness: 180});
        const out = tween(frame, [end - 4, end + 2], [0, 1], ease.in);
        return (
          <AbsoluteFill key={'w' + i} style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 230}}>
            <div style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: c.word.length > 14 ? 96 : 140, letterSpacing: 10, ...goldText, transform: `scale(${1.6 - 0.6 * p})`, opacity: Math.min(1, p * 1.5) * (1 - out), filter: `blur(${(1 - p) * 10 + out * 10}px) drop-shadow(0 6px 26px rgba(0,0,0,.85))`}}>
              {c.word}
            </div>
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 140, opacity: 1 - tween(frame, [aK - 8, aK], [0, 1])}}>
        <WordsIn text="Бүгінгі шәкірттер — аға буынның жолында" start={s1.from + 4} stagger={4} style={{justifyContent: 'center', fontFamily: FONTS.title, fontStyle: 'italic', fontWeight: 600, fontSize: 58, color: COLORS.cream, textShadow: '0 4px 24px rgba(0,0,0,.85)'}} />
      </AbsoluteFill>
      <Vignette strength={0.55} />
      <Grain opacity={0.09} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 8 Финал ─────────────────────────
export const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const S = section('finale');
  const f1 = S.sentences[0];
  const a106 = anchor('f1', '№106');
  const aInd = anchor('f1', 'тәуелсіз');
  const embAt = Math.max(aInd - 6, a106 + 40);
  const emb = tween(frame, [embAt, embAt + 24], [0, 1], ease.inOut);
  const ring = tween(frame, [embAt, embAt + 70], [0, 1], ease.inOut);
  const num = sp(frame, embAt + 12, {damping: 12, stiffness: 80});
  const burstAt = f1.to + 20;
  const burst = tween(frame, [burstAt, burstAt + 70], [0, 1], ease.out);
  const fadeStart = S.durationInFrames - 70;
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      {/* фон — бүгінгі мектеп командасы (№106 «Қайнарбұлақ» белгісі) */}
      <AbsoluteFill style={{opacity: 1 - emb * 0.85}}>
        <FullPhoto k="today/01_mektep_tobyi_106" start={0} end={S.durationInFrames} focus={[0.25, 0.6]} zoom={0.12} filter="saturate(1.05)" />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(6,11,20,.55), rgba(6,11,20,.9) 80%)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: emb}}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #172b4e, ${COLORS.bg} 50%, ${COLORS.bgDeep})`}} />
        <OrnamentPattern opacity={0.05} offset={frame * 0.25} />
        <GodRays opacity={0.5} origin={[50, 40]} spin={0.12} />
      </AbsoluteFill>
      <GoldParticles count={90} seed="fin" burst={burst} burstOrigin={[0.5, 0.42]} opacity={1 - tween(frame, [fadeStart, S.durationInFrames], [0, 1])} />
      {/* «Тарихы терең, болашағы жарқын!» */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - emb, paddingBottom: 60}}>
        <div style={{marginBottom: 26}}>
          <KoshkarMuiz progress={tween(frame, [0, 50], [0, 1], ease.inOut)} size={260} strokeWidth={4} glow={0.8} />
        </div>
        <WordsIn text="Тарихы терең," start={f1.from} stagger={6} gold style={{justifyContent: 'center', fontFamily: FONTS.title, fontWeight: 700, fontSize: 112, letterSpacing: 2}} />
        <WordsIn text="болашағы жарқын!" start={f1.from + 22} stagger={6} gold style={{justifyContent: 'center', fontFamily: FONTS.title, fontWeight: 700, fontSize: 112, letterSpacing: 2}} />
        <div style={{marginTop: 26}}>
          <GoldRule progress={tween(frame, [a106 - 6, a106 + 16], [0, 1])} width={700} />
        </div>
        <div style={{marginTop: 22, fontFamily: FONTS.body, fontWeight: 600, fontSize: 40, letterSpacing: 8, color: COLORS.cream, opacity: tween(frame, [a106, a106 + 14], [0, 1])}}>№106 «ҚАЙНАРБҰЛАҚ» МЕКТЕБІ</div>
      </AbsoluteFill>
      {/* «35» эмблемасы */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: emb, paddingBottom: 100}}>
        <div style={{position: 'relative', width: 620, height: 620, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * emb})`}}>
          <div style={{position: 'absolute'}}>
            <OrnamentRing progress={ring} size={620} rotate={-frame * 0.1} />
          </div>
          <div style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 270, lineHeight: 1, ...goldText, transform: `scale(${0.5 + 0.5 * num})`, opacity: Math.min(1, num * 1.4), filter: `drop-shadow(0 0 ${30 + 30 * burst}px rgba(222,184,92,.55))`}}>35</div>
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 790, left: 0, right: 0, opacity: emb}}>
        {frame > embAt ? <StaggerLetters text="ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ" start={embAt + 26} stagger={1.8} style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 50, letterSpacing: 14, color: COLORS.cream}} /> : null}
        <div style={{marginTop: 18, textAlign: 'center', fontFamily: FONTS.title, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: COLORS.gold, opacity: tween(frame, [embAt + 50, embAt + 70], [0, 1])}}>1991 — 2026</div>
      </div>
      <LightFlash at={burstAt} dur={16} peak={0.5} color="255,236,190" />
      <LightLeak intensity={0.2} seed="fin" />
      <Vignette strength={0.6} />
      <Grain opacity={0.07} />
      <Fade from={fadeStart} to={S.durationInFrames - 4} dir="out" />
    </AbsoluteFill>
  );
};
