import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {COLORS, SECTIONS, SectionId, anchor, section} from './config';
import {Intro} from './scenes/Intro';
import {History} from './scenes/History';
import {Growth} from './scenes/Growth';
import {Leaders} from './scenes/Leaders';
import {Building} from './scenes/Building';
import {AchIntro, Abdanbek, Arystanbai, Rais, Umenova} from './scenes/Achievements';
import {Finale, Sport} from './scenes/SportFinale';
import {Soundtrack, Subtitles} from './components/Soundtrack';
import {Timeline, YearKey} from './components/Timeline';
import {FilmBurn, InkBleed, LightFlash} from './components/Transitions';

/** Әр бөлім — бөлек <Sequence>. Уақыттар: src/config.ts (+ timing.generated.json). */
const SCENES: Record<SectionId, React.FC> = {
  intro: Intro,
  history: History,
  growth: Growth,
  leaders: Leaders,
  building: Building,
  achIntro: AchIntro,
  umenova: Umenova,
  rais: Rais,
  arystanbai: Arystanbai,
  abdanbek: Abdanbek,
  sport: Sport,
  finale: Finale,
};

const LABEL: Record<SectionId, string> = {
  intro: '1 · Интро, тәуелсіздік',
  history: '2 · Ескі тарих',
  growth: '3 · 1991–2026',
  leaders: '4 · Басшылар',
  building: '5 · Ғимарат',
  achIntro: '6 · Жетістіктер',
  umenova: '6.1 · Ш. Үменова',
  rais: '6.2 · Н. Райс',
  arystanbai: '6.3 · Н. Арыстанбай',
  abdanbek: '6.4 · А. Жалғасбек',
  sport: '7 · Спортшылар',
  finale: '8 · Финал',
};

/** Бөлімдер арасындағы ауысу түрі (кесу сәтін жабады) */
const TRANSITION_IN: Partial<Record<SectionId, 'burn' | 'ink' | 'flash'>> = {
  history: 'burn',
  growth: 'burn',
  leaders: 'ink',
  building: 'flash',
  achIntro: 'flash',
  umenova: 'ink',
  rais: 'flash',
  arystanbai: 'ink',
  abdanbek: 'flash',
  sport: 'flash',
  finale: 'burn',
};

// Бөлімдер бір-бірін сәл жабады (алдыңғысы ауысу астында ойнай береді)
const OVERLAP = 18;

const g = (id: SectionId, f: number) => section(id).from + f;

export const Main: React.FC = () => {
  const H = section('history');
  const B = section('building');
  const yearKeys: YearKey[] = [
    {frame: H.from, year: 1932},
    {frame: g('growth', 6), year: 1991},
    {frame: g('growth', anchor('g1', '1997–1998')), year: 1997},
    {frame: g('leaders', section('leaders').sentences[2].from + 4), year: 2008},
    {frame: g('building', anchor('b1', '2026')), year: 2026},
  ];
  return (
    <AbsoluteFill style={{background: COLORS.bgDeep}}>
      {SECTIONS.map((s, i) => {
        const Scene = SCENES[s.id];
        const extra = i < SECTIONS.length - 1 ? OVERLAP : 0;
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames + extra} name={LABEL[s.id]}>
            <Scene />
          </Sequence>
        );
      })}
      {/* ауысулар — бөлімдер шекарасында */}
      {SECTIONS.map((s) => {
        const t = TRANSITION_IN[s.id];
        if (!t) return null;
        const at = s.from;
        return (
          <Sequence key={'tr-' + s.id} from={at - 24} durationInFrames={50} name={`ауысу → ${s.id}`}>
            {t === 'burn' ? <FilmBurn at={24} dur={28} seed={s.id} /> : t === 'ink' ? <InkBleed at={24} dur={32} seed={s.id.length} /> : <LightFlash at={24} dur={12} peak={0.75} />}
          </Sequence>
        );
      })}
      <Timeline keys={yearKeys} visibleFrom={H.from + 20} visibleTo={B.from + B.durationInFrames - 6} />
      <Subtitles />
      <Soundtrack />
    </AbsoluteFill>
  );
};
