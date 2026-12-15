import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import buildingMeta from '../../public/photos/building/building.json';
import {COLORS, FONTS, anchor, section} from '../config';
import {FullPhoto} from '../components/Photo';
import {Grain, Vignette} from '../components/FilmLook';
import {LowerThird, StaggerLetters} from '../components/Typography';
import {GoldParticles} from '../components/Light';
import {ease, file, sp, tween} from '../lib/util';

const S = section('building');
const st = (id: string) => S.sentences.find((x) => x.id === id)!;

/**
 * Ескі ғимарат → жаңа ғимарат: ортасынан сырғитын before/after wipe (slider).
 * after.jpg — 2026 жөндеуден кейінгі сурет (photos/building/after.jpg). Жоқ болса — алтын сызба (жөндеу жобасы).
 */
export const Building: React.FC = () => {
  const frame = useCurrentFrame();
  const b1 = st('b1');
  const b2 = st('b2');
  const a2026 = anchor('b1', '2026');
  // слайдер: алдымен ортаға шығады, сәл «ойнайды», содан кейін толық оңға (after) сырғиды
  const intro = tween(frame, [4, 34], [0, 1], ease.out);
  const wobble = Math.sin(frame / 14) * 0.04 * (1 - tween(frame, [a2026 - 20, a2026], [0, 1]));
  const sweep = tween(frame, [a2026 - 6, a2026 + 40], [0, 1], ease.inOut);
  const pos = 1 - intro * 0.5 + wobble - sweep * 0.5; // 1 = бәрі «before», 0 = бәрі «after»
  const clip = Math.max(0, Math.min(1, pos)) * 100;
  const slideX = (clip / 100) * 1920;
  const zoom = 1.02 + tween(frame, [0, b2.from], [0, 0.05], (t) => t);
  const b2Vis = tween(frame, [b2.from - 14, b2.from + 6], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {/* after — толық */}
        <Img src={file(buildingMeta.after)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
        {/* before — сол жақтан clip */}
        <AbsoluteFill style={{clipPath: `inset(0 ${100 - clip}% 0 0)`}}>
          <Img src={file(buildingMeta.before)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.9) contrast(1.03)'}} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,11,20,.55), transparent 30%, transparent 62%, rgba(6,11,20,.8))'}} />
      {/* slider сызығы */}
      {clip > 0.5 && clip < 99.5 ? (
        <div style={{position: 'absolute', top: 0, bottom: 0, left: slideX - 2, width: 4, background: `linear-gradient(180deg, transparent, ${COLORS.goldLight} 15%, ${COLORS.gold} 85%, transparent)`, boxShadow: '0 0 24px 6px rgba(222,184,92,.6)'}}>
          <div style={{position: 'absolute', top: 470, left: -34, width: 72, height: 72, borderRadius: '50%', border: `3px solid ${COLORS.goldLight}`, background: 'rgba(11,19,32,.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: COLORS.goldLight, fontFamily: FONTS.body, fontWeight: 700, fontSize: 28}}>
            ‹ ›
          </div>
        </div>
      ) : null}
      {/* белгілер */}
      <div style={{position: 'absolute', left: 130, top: 120, opacity: intro * (1 - sweep)}}>
        <div style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 110, color: COLORS.cream, textShadow: '0 4px 24px rgba(0,0,0,.8)'}}>2008</div>
        <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, letterSpacing: 5, color: COLORS.gold}}>ПАЙДАЛАНУҒА БЕРІЛДІ</div>
      </div>
      <div style={{position: 'absolute', right: 130, top: 270, textAlign: 'right', opacity: tween(frame, [a2026 - 10, a2026 + 10], [0, 1]) * (1 - b2Vis)}}>
        <StaggerLetters text="2026" start={a2026 - 8} stagger={4} gold style={{justifyContent: 'flex-end', fontFamily: FONTS.title, fontWeight: 700, fontSize: 130, filter: 'drop-shadow(0 4px 20px rgba(0,0,0,.8))'}} />
        <div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: COLORS.cream, textShadow: '0 2px 12px rgba(0,0,0,.9)', opacity: tween(frame, [a2026 + 12, a2026 + 28], [0, 1])}}>КҮРДЕЛІ ЖӨНДЕУ</div>
        {buildingMeta.afterIsBlueprint ? (
          <div style={{marginTop: 8, fontFamily: FONTS.body, fontWeight: 400, fontSize: 20, letterSpacing: 3, color: 'rgba(244,236,214,.7)', opacity: tween(frame, [a2026 + 20, a2026 + 36], [0, 1])}}>жаңғырту жобасы</div>
        ) : null}
      </div>
      {/* b2 — бүгінгі заманауи сынып/зал */}
      <AbsoluteFill style={{opacity: b2Vis, display: b2Vis <= 0 ? 'none' : 'block', transform: `scale(${1.06 - 0.06 * sp(frame, b2.from - 14, {damping: 20})})`}}>
        <FullPhoto k="achievements/a10_ramizder_aldynda" start={b2.from - 14} end={S.durationInFrames + 10} focus={[0.5, 0.4]} />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,11,20,.85), transparent 55%)'}} />
        <GoldParticles count={30} seed="bld" opacity={0.6} />
        <LowerThird title="Заманауи ғимаратта білім алуда" subtitle="БҮГІНГІ «ҚАЙНАРБҰЛАҚ»" start={b2.from + 4} end={S.durationInFrames + 10} />
      </AbsoluteFill>
      <LowerThird title="Ғимарат жаңарды" subtitle="2008 → 2026" start={b1.from + 10} end={b2.from - 10} />
      <Vignette strength={0.45} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
