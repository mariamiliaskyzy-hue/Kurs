import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, HEIGHT, SAFE, WIDTH} from '../config';
import {ease, file, photo, tween} from '../lib/util';
import {KoshkarMuiz, OrnamentPattern, OrnamentRing} from '../components/Ornament';
import {GoldParticles, ShineSweep, SunRays} from '../components/Light';
import {WavingFlag} from '../components/Flag';
import {Grain, Vignette} from '../components/FilmLook';
import {ArchPortrait} from '../components/Photo';
import {CountUp, GoldRule, StaggerLetters, goldText} from '../components/Typography';
import {DarkBg, Line, Slam} from './primitives';

/** 0-кадр: атау (дауыс басталғанға дейін) */
export const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const sweep = tween(f, [2, 26], [0, 1], ease.inOut);
  const lineFade = 1 - tween(f, [34, 56], [0, 1]);
  const orn = tween(f, [8, 70], [0, 1], ease.inOut);
  return (
    <AbsoluteFill>
      <Img src={file(photo('today/01_mektep_tobyi_106').src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.32) saturate(.7) blur(3px)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(11,19,32,.35), rgba(6,11,20,.92) 80%)`}} />
      <OrnamentPattern opacity={0.05} />
      <GoldParticles count={60} seed="title" opacity={tween(f, [6, 40], [0, 0.9])} />
      <div style={{position: 'absolute', top: 538, left: 0, height: 2, width: `${sweep * 100}%`, opacity: lineFade, background: `linear-gradient(90deg, transparent, ${COLORS.gold} 60%, #fff)`, boxShadow: '0 0 20px 4px rgba(222,184,92,.7)'}} />
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <KoshkarMuiz progress={orn} size={360} strokeWidth={4.5} glow={0.8} fill={tween(f, [60, 90], [0, 0.8])} />
      </div>
      <div style={{position: 'absolute', top: 440, left: 0, right: 0}}>
        <StaggerLetters text="ТАРИХ ПЕН ТАҒЫЛЫМ" start={14} stagger={2} dur={18} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 124, letterSpacing: 10, filter: 'drop-shadow(0 4px 24px rgba(222,184,92,.35))'}} />
      </div>
      <div style={{position: 'absolute', top: 612, left: 0, right: 0}}>
        <GoldRule progress={tween(f, [40, 62], [0, 1])} width={760} />
      </div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0}}>
        <StaggerLetters text="№106 «ҚАЙНАРБҰЛАҚ» МЕКТЕБІ" start={46} stagger={1.1} dur={16} style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 42, letterSpacing: 8, color: COLORS.cream}} />
      </div>
      <Line text="ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ" at={70} y={736} size={26} spacing={10} color={COLORS.gold} weight={600} />
      <Vignette strength={0.8} />
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};

/** 16 желтоқсан 1991 — ту желбірейді */
export const FlagCard: React.FC<{kz: number}> = ({kz}) => {
  const f = useCurrentFrame();
  return (
    <DarkBg glow="rgba(0,175,202,.16)">
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 0.18}}>
        <SunRays size={1500} opacity={1} rotate={f * 0.05} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: (WIDTH - 1120) / 2, top: 150}}>
        <WavingFlag width={1120} amplitude={20} />
      </div>
      <Slam text="16 ЖЕЛТОҚСАН 1991" at={3} size={92} y={HEIGHT - 250} spacing={8} />
      <Line text="ҚАЗАҚСТАН ТӘУЕЛСІЗДІГІН ЖАРИЯЛАДЫ" at={kz} y={HEIGHT - 150} size={34} spacing={8} weight={600} />
      <Vignette strength={0.7} />
    </DarkBg>
  );
};

/** Ою-өрнек + сөз (графикалық кадр) */
export const OrnamentWord: React.FC<{word: string; sub?: string; subAt?: number}> = ({word, sub, subAt = 20}) => {
  const f = useCurrentFrame();
  return (
    <DarkBg>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 0.22}}>
        <SunRays size={1300} opacity={1} rotate={f * 0.08} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <KoshkarMuiz progress={tween(f, [0, 34], [0, 1], ease.inOut)} size={300} strokeWidth={5} glow={1} fill={tween(f, [30, 50], [0, 0.8])} />
      </div>
      <Slam text={word} at={4} size={140} y={600} spacing={10} />
      {sub ? <Line text={sub} at={subAt} y={740} size={36} spacing={6} weight={500} /> : null}
      <Vignette strength={0.7} />
    </DarkBg>
  );
};

/** «35» — ою сақинасы, санау */
export const Ring35: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <DarkBg glow="rgba(222,184,92,.18)">
      <GoldParticles count={50} seed="r35" opacity={0.8} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{transform: 'translateY(-60px)'}}>
          <OrnamentRing progress={tween(f, [0, 40], [0, 1], ease.inOut)} size={640} rotate={0} />
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 480 - 60, left: 0, right: 0, textAlign: 'center', transform: 'translateY(-50%)'}}>
        <CountUp to={35} start={4} dur={30} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 250, ...goldText, filter: 'drop-shadow(0 6px 30px rgba(222,184,92,.4))'}} />
      </div>
      <Line text="ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ" at={30} y={880} size={46} spacing={12} weight={700} color={COLORS.cream} />
      <ShineSweep progress={tween(f, [36, 66], [0, 1], ease.inOut)} intensity={0.35} />
    </DarkBg>
  );
};

/** Басшы карточкасы: тұрақты портрет (арка) + оң жақта аты, жылдары */
export const LeaderCard: React.FC<{k: string | null; monogram?: string; name: string; role?: string; years: string; nameAt?: number; extra?: string}> = ({k, monogram, name, role = 'МЕКТЕП БАСШЫСЫ', years, nameAt = 3, extra}) => {
  const f = useCurrentFrame();
  const p = k ? photo(k) : null;
  const glow = tween(f, [nameAt, nameAt + 20], [0, 1]);
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      {p ? <Img src={file(p.src)} style={{position: 'absolute', inset: -80, width: WIDTH + 160, height: HEIGHT + 160, objectFit: 'cover', filter: 'blur(46px) brightness(.3) saturate(.8)'}} /> : null}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 50%, rgba(222,184,92,.12), transparent 55%), linear-gradient(90deg, rgba(6,11,20,.3), rgba(6,11,20,.85) 60%)`}} />
      <OrnamentPattern opacity={0.05} />
      <div style={{position: 'absolute', left: 250, top: (HEIGHT - 760) / 2}}>
        <ArchPortrait k={k} w={520} h={760} monogram={monogram} glow={glow * 0.7} progress={0} />
      </div>
      <div style={{position: 'absolute', left: 900, right: SAFE.x + 20, top: HEIGHT / 2, transform: 'translateY(-50%)'}}>
        <RevealText at={nameAt} style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 26, letterSpacing: 8, color: COLORS.cream, opacity: 0.85}}>
          {role}
        </RevealText>
        <RevealText at={nameAt + 4} style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 78, lineHeight: 1.08, marginTop: 16, ...goldText, filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.8))', whiteSpace: 'pre-line'}}>
          {name}
        </RevealText>
        <div style={{marginTop: 26, marginBottom: 22}}>
          <GoldRule progress={tween(f, [nameAt + 8, nameAt + 24], [0, 1])} width={420} style={{marginLeft: 0}} />
        </div>
        <RevealText at={nameAt + 10} style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 56, letterSpacing: 4, color: COLORS.cream}}>
          {years}
        </RevealText>
        {extra ? (
          <RevealText at={nameAt + 16} style={{fontFamily: FONTS.body, fontWeight: 500, fontSize: 30, marginTop: 18, color: 'rgba(244,236,214,.8)', whiteSpace: 'pre-line'}}>
            {extra}
          </RevealText>
        ) : null}
      </div>
      <Vignette strength={0.6} />
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

/** Мәтін солдан «ашылады» (mask wipe) */
export const RevealText: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const p = tween(f, [at, at + 14], [0, 1], ease.out);
  return (
    <div
      style={{
        ...style,
        WebkitMaskImage: `linear-gradient(90deg, #000 ${p * 120 - 20}%, transparent ${p * 120}%)`,
        maskImage: `linear-gradient(90deg, #000 ${p * 120 - 20}%, transparent ${p * 120}%)`,
        transform: `translateX(${(1 - p) * -30}px)`,
      }}
    >
      {children}
    </div>
  );
};

/** Ғимарат: бұрын → кейін (алтын сызықпен шұғыл сүрту) */
export const BeforeAfter: React.FC<{wipeAt: number; beforeLabel: string; afterLabel: string; afterIsBlueprint?: boolean}> = ({wipeAt, beforeLabel, afterLabel, afterIsBlueprint}) => {
  const f = useCurrentFrame();
  const w = tween(f, [wipeAt, wipeAt + 12], [0, 1], ease.whip);
  const x = w * WIDTH;
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      <Img src={file('photos/building/before.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(.35) saturate(.85) brightness(.85)'}} />
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${WIDTH - x}px 0 0)`}}>
        <Img src={file('photos/building/after.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: afterIsBlueprint ? 'none' : 'saturate(1.1) contrast(1.05)'}} />
      </div>
      {w > 0 && w < 1 ? <div style={{position: 'absolute', top: 0, bottom: 0, left: x - 3, width: 6, background: '#fff', boxShadow: '0 0 30px 10px rgba(222,184,92,.9)'}} /> : null}
      <Vignette strength={0.6} />
      <BigTag text={beforeLabel} visible={1 - w} side="left" />
      <BigTag text={afterLabel} visible={w} side="right" />
    </AbsoluteFill>
  );
};

const BigTag: React.FC<{text: string; visible: number; side: 'left' | 'right'}> = ({text, visible, side}) => (
  <div style={{position: 'absolute', top: SAFE.y + 20, [side]: SAFE.x, opacity: visible, fontFamily: FONTS.title, fontWeight: 700, fontSize: 120, ...goldText, filter: 'drop-shadow(0 4px 18px rgba(0,0,0,.9))'}}>{text}</div>
);

/** Фотосы жоқ кейіпкер (Н. Райс): типографиялық карточка */
export const TextHero: React.FC<{kicker: string; name: string; lines: string[]}> = ({kicker, name, lines}) => {
  const f = useCurrentFrame();
  return (
    <DarkBg glow="rgba(200,40,40,.14)">
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 0.12}}>
        <SunRays size={1600} opacity={1} rotate={f * 0.1} />
      </AbsoluteFill>
      <Line text={kicker} at={1} y={300} size={28} spacing={10} weight={600} color={COLORS.cream} />
      <Slam text={name} at={2} size={120} y={420} spacing={4} />
      {lines.map((l, i) => (
        <Line key={i} text={l} at={8 + i * 5} y={580 + i * 64} size={38} weight={500} />
      ))}
      <Vignette strength={0.7} />
    </DarkBg>
  );
};

/** Финал: ұран + 35 сақина + бөлшектер жарылысы → қараңғылық */
export const FinaleCard: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const burstAt = dur - 110;
  const burst = tween(f, [burstAt, burstAt + 40], [0, 1], ease.out);
  const out = tween(f, [dur - 45, dur - 5], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: 1 - out}}>
        <Img src={file(photo('today/01_mektep_tobyi_106').src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.3) saturate(.8) blur(2px)'}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(11,19,32,.2), rgba(3,6,12,.9) 75%)'}} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 0.2}}>
          <SunRays size={1700} opacity={1} rotate={f * 0.06} />
        </AbsoluteFill>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{transform: 'translateY(-150px)', opacity: 0.9}}>
            <OrnamentRing progress={tween(f, [0, 40], [0, 1], ease.inOut)} size={420} />
          </div>
        </AbsoluteFill>
        <div style={{position: 'absolute', top: 390 - 150, left: 0, right: 0, textAlign: 'center', transform: 'translateY(-50%)', fontFamily: FONTS.title, fontWeight: 700, fontSize: 150, ...goldText, opacity: tween(f, [8, 26], [0, 1])}}>35</div>
        <div style={{position: 'absolute', top: 560, left: 0, right: 0}}>
          <StaggerLetters text="ТАРИХЫ ТЕРЕҢ," start={14} stagger={1.6} dur={16} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 96, letterSpacing: 4}} />
        </div>
        <div style={{position: 'absolute', top: 680, left: 0, right: 0}}>
          <StaggerLetters text="БОЛАШАҒЫ ЖАРҚЫН!" start={34} stagger={1.6} dur={16} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 96, letterSpacing: 4}} />
        </div>
        <Line text="№106 «ҚАЙНАРБҰЛАҚ» ЖАЛПЫ ОРТА БІЛІМ БЕРЕТІН МЕКТЕБІ" at={62} y={850} size={30} spacing={5} weight={600} />
        <Line text="ТӘУЕЛСІЗ ҚАЗАҚСТАНҒА 35 ЖЫЛ · 1991–2026" at={74} y={905} size={24} spacing={7} weight={500} color={COLORS.gold} />
        <Vignette strength={0.7} />
      </AbsoluteFill>
      <GoldParticles count={120} seed="fin" opacity={1 - out * 0.8} burst={burst} burstOrigin={[0.5, 0.55]} />
    </AbsoluteFill>
  );
};

/** Тік видео-фрагмент (дыбыссыз) рамкада, қараңғы фон үстінде */
export const VideoFramed: React.FC<{src: string; startFromSec?: number; h?: number; ar?: number}> = ({src, startFromSec = 0, h = HEIGHT - 2 * SAFE.y - 30, ar = 464 / 832}) => {
  const w = h * ar;
  return (
    <DarkBg>
      <OrnamentPattern opacity={0.05} />
      <div style={{position: 'absolute', left: (WIDTH - w) / 2 - 10, top: (HEIGHT - h) / 2 - 10, padding: 10, background: '#F7F3EA', boxShadow: '0 40px 80px rgba(0,0,0,.65)'}}>
        <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(startFromSec * 30)} style={{width: w, height: h, objectFit: 'cover', display: 'block'}} />
      </div>
      <Vignette strength={0.6} />
    </DarkBg>
  );
};
