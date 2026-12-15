import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from './config';
import {Edit} from './edit/engine';
import {SHOTS} from './edit/shots';
import {Soundtrack, Subtitles} from './components/Soundtrack';

/** Монтаж: src/edit/shots.tsx (кадрлар тізімі), уақыт: src/config.ts + timing.generated.json */
export const Main: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.bgDeep}}>
    <Edit shots={SHOTS} />
    <Subtitles />
    <Soundtrack />
  </AbsoluteFill>
);
