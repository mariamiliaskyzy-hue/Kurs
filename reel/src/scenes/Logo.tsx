import React from 'react';
import {useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Caret, Spark} from '../components/ui';
import {SceneProps, SceneMeta} from './types';
import {COLORS, FONT, MONO} from '../config';

/** 9–11s: logo mark + empty prompt line */
export const Logo: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 9}});
  const s2 = spring({frame: f - 16, fps, config: {damping: 14}});
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Backdrop />
      <div style={{position: 'absolute', top: 470, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT}}>
        <div style={{transform: `scale(${s})`, filter: 'drop-shadow(0 0 40px rgba(255,107,91,.6))'}}><Spark size={240} rot={f * 0.8} /></div>
        <div style={{marginTop: 40, fontWeight: 900, fontSize: 116, color: '#fff', opacity: s2, transform: `translateY(${(1 - s2) * 40}px)`}}>Claude Code</div>
        <div style={{marginTop: 70, width: 900, height: 130, borderRadius: 30, background: COLORS.card, border: `3px solid ${COLORS.coral}`, display: 'flex', alignItems: 'center',
          padding: '0 36px', fontFamily: MONO, fontSize: 48, color: COLORS.coral, opacity: s2, boxShadow: '0 0 60px rgba(255,107,91,.25)'}}>
          &gt;&nbsp;<Caret h={52} color="#fff" />
        </div>
      </div>
    </div>
  );
};
export const logoMeta: SceneMeta = {cursor: [{t: 0.3, x: 980, y: 1450}, {t: 1.1, x: 560, y: 1110, click: true}, {t: 1.8, x: 600, y: 1150}]};
