import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {CUES, COLORS, FONT} from '../config';
import {clamp} from './ui';

/** Big word-by-word CAPS subtitles (white + yellow accent). Timing comes from build_audio.py. */
export const Subtitles: React.FC<{y?: number}> = ({y = 1430}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const idx = CUES.findIndex((c, i) => {
    const next = CUES[i + 1]?.start ?? 999;
    const end = i === CUES.length - 1 ? 999 : Math.min(next - 0.05, c.start + c.speechEnd + 1.2);
    return t >= c.words[0].start - 0.05 && t < end;
  });
  if (idx < 0) return null;
  const cue = CUES[idx];
  const next = CUES[idx + 1]?.start ?? 999;
  const end = idx === CUES.length - 1 ? 999 : Math.min(next - 0.05, cue.start + cue.speechEnd + 1.2);
  const out = interpolate(t, [end - 0.15, end], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start',
      columnGap: 22, rowGap: 4, fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.08, textTransform: 'uppercase', opacity: out, textAlign: 'center'}}>
      {cue.words.map((w, i) => {
        const s = spring({frame: frame - Math.round((w.start - 0.03) * fps), fps, config: {damping: 11, stiffness: 220}});
        const shown = t >= w.start - 0.03;
        const active = t >= w.start && t < w.end + 0.05;
        return (
          <span key={i} data-sub-word style={{display: 'inline-block', opacity: shown ? 1 : 0, transform: `translateY(${(1 - s) * 30}px) scale(${0.7 + 0.3 * s + (active ? 0.06 : 0)})`,
            color: w.accent ? COLORS.yellow : '#fff',
            WebkitTextStroke: '10px #000', paintOrder: 'stroke fill',
            textShadow: '0 8px 0 rgba(0,0,0,.55), 0 0 30px rgba(0,0,0,.4)'}}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
