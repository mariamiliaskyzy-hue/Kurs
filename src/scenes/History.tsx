import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, section} from '../config';
import {PhotoPrint} from '../components/Photo';
import {OldFilm} from '../components/FilmLook';
import {LowerThird, StaggerLetters} from '../components/Typography';
import {InkBleed, TearEdge, paperTearClip} from '../components/Transitions';
import {ease, file, tween} from '../lib/util';

const S = section('history');
const st = (id: string) => S.sentences.find((x) => x.id === id)!;

type Drop = {k: string; x: number; y: number; w: number; r: number; from?: 'top' | 'left' | 'right'};

/** Үстелге құлайтын ескі суреттер — үш топ (h1, h2, h3) */
const GROUPS: Drop[][] = [
  [
    {k: 'old/06_baqshada', x: 700, y: 520, w: 860, r: -4, from: 'left'},
    {k: 'old/09_kitaphanada', x: 1290, y: 470, w: 640, r: 5, from: 'right'},
    {k: 'old/02_mektep_aldynda_sap', x: 960, y: 560, w: 980, r: -1.5},
  ],
  [
    {k: 'old/08_ustazdar_eskertkish', x: 640, y: 500, w: 820, r: 3.5, from: 'left'},
    {k: 'old/07_sabaq_ustinde', x: 1300, y: 560, w: 700, r: -5, from: 'right'},
    {k: 'old/03_synyp_mugalimmen', x: 930, y: 520, w: 940, r: 1.5},
    {k: 'old/05_pionerler_sherusi', x: 1010, y: 560, w: 960, r: -2.5, from: 'right'},
  ],
  [
    {k: 'old/01_synyp_agash_arasynda', x: 700, y: 540, w: 860, r: -3, from: 'left'},
    {k: 'old/10_synyp_koktemde', x: 1250, y: 500, w: 760, r: 4},
    {k: 'old/11_synyp_aq_algyshta', x: 960, y: 545, w: 1000, r: -1},
  ],
];

const Desk: React.FC<{group: Drop[]; start: number; end: number; push?: number}> = ({group, start, end, push = 0}) => {
  const frame = useCurrentFrame();
  const span = end - start;
  const step = span / group.length;
  // камера: баяу жақындау + дрейф (2.5D сахна)
  const cam = tween(frame, [start, end + 40], [0, 1], (t) => t);
  const scale = 1 + cam * 0.07 + push;
  const tx = (cam - 0.5) * -30;
  return (
    <AbsoluteFill style={{transform: `scale(${scale}) translateX(${tx}px)`}}>
      <Img src={file('textures/desk.jpg')} style={{position: 'absolute', inset: -40, width: 'calc(100% + 80px)', height: 'calc(100% + 80px)', objectFit: 'cover', filter: 'sepia(.35) brightness(.9)'}} />
      {group.map((d, i) => {
        const drop = Math.round(start + i * step);
        const isLast = i === group.length - 1;
        // жаңасы түскенде алдыңғылары сәл күңгірттеледі
        const nextDrop = Math.round(start + (i + 1) * step);
        const dim = isLast ? 0 : tween(frame, [nextDrop, nextDrop + 20], [0, 0.55]);
        return <PhotoPrint key={d.k} k={d.k} drop={drop} x={d.x} y={d.y} width={d.w} rotate={d.r} from={d.from} life={[drop, end + 60]} dim={dim} />;
      })}
    </AbsoluteFill>
  );
};

export const History: React.FC = () => {
  const frame = useCurrentFrame();
  const h1 = st('h1');
  const h2 = st('h2');
  const h3 = st('h3');
  const g0 = 0;
  const g1 = h2.from - 10; // paper tear
  const g2 = h3.from - 8; // ink bleed
  const tearP = tween(frame, [g1, g1 + 26], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: '#120d08'}}>
      {/* 1-топ */}
      <AbsoluteFill style={{display: frame > g1 + 28 ? 'none' : 'block'}}>
        <Desk group={GROUPS[0]} start={g0 + 6} end={g1} />
      </AbsoluteFill>
      {/* 2-топ — қағаз жыртылуымен кіреді */}
      <AbsoluteFill style={{display: frame < g1 || frame > g2 + 20 ? 'none' : 'block', clipPath: tearP < 1 ? paperTearClip(tearP) : undefined}}>
        <Desk group={GROUPS[1]} start={g1 + 4} end={g2} />
      </AbsoluteFill>
      <TearEdge progress={tearP} />
      {/* 3-топ — сия жайылуымен */}
      <AbsoluteFill style={{display: frame < g2 ? 'none' : 'block'}}>
        <Desk group={GROUPS[2]} start={g2 + 6} end={S.durationInFrames - 10} />
      </AbsoluteFill>
      <InkBleed at={g2} dur={30} color="#0e0904" seed={7} />

      <OldFilm amount={1} />

      {/* Мәтін */}
      <LowerThird title="№106 «Қайнарбұлақ» мектебі" subtitle="ТАРИХЫ ТЕРЕҢДЕ ЖАТЫР" start={h1.from + 6} end={g1 + 4} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, opacity: 1 - tween(frame, [h2.to - 10, h2.to + 6], [0, 1])}}>
        {frame >= h2.from ? (
          <StaggerLetters text="1932 – 1933" start={h2.from + 6} stagger={2.4} gold style={{fontFamily: FONTS.title, fontWeight: 700, fontSize: 120, letterSpacing: 8, filter: 'drop-shadow(0 6px 22px rgba(0,0,0,.8))'}} />
        ) : null}
      </div>
      <LowerThird title="Мектеп тарихының бастауы" subtitle="ХАЛЫҚ БАСЫНАН ӨТКЕН ЗОБАЛАҢНЫҢ ІЗДЕРІ" start={h2.from + 30} end={g2} />
      <LowerThird title="Білім шамы сөнген жоқ" subtitle="АҒАРТУШЫЛЫҚ ЖҰМЫС ҮЗДІКСІЗ ЖАЛҒАСТЫ" start={h3.from + 14} end={S.durationInFrames - 6} />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: `inset 0 0 0 0 ${COLORS.bg}`}} />
    </AbsoluteFill>
  );
};
