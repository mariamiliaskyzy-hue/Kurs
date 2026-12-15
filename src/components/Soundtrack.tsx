import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO, COLORS, FONTS, FPS, SECTIONS, SHOW_SUBTITLES, TOTAL_FRAMES} from '../config';
import {tween} from '../lib/util';

const db = (d: number) => Math.pow(10, d / 20);

/** Диктор сөйлеп тұрған аралықтар (видео кадрлары) */
const speech: [number, number][] = SECTIONS.flatMap((s) => s.sentences.map((x) => [s.from + x.from, s.from + x.to] as [number, number]));

/** 0..1 — диктор белсенділігі (attack 6 кадр, release 18 кадр) */
const voiceActivity = (f: number) => {
  let v = 0;
  for (const [a, b] of speech) {
    if (f >= a - 6 && f <= b + 18) {
      const up = Math.min(1, (f - (a - 6)) / 6);
      const down = f > b ? 1 - (f - b) / 18 : 1;
      v = Math.max(v, Math.min(up, down));
    }
  }
  return v;
};

export const Soundtrack: React.FC = () => {
  return (
    <>
      {AUDIO.music ? (
        <Audio
          src={staticFile(AUDIO.music)}
          loop
          volume={(f) => {
            const base = db(AUDIO.musicDb);
            const duck = AUDIO.voice ? db(AUDIO.duckDb) / base : 1;
            const act = AUDIO.voice ? voiceActivity(f) : 0;
            const gain = base * (1 - act + act * duck);
            const fadeIn = Math.min(1, f / (FPS * 1.5));
            const fadeOut = 1 - tween(f, [TOTAL_FRAMES - FPS * 5.5, TOTAL_FRAMES - 4], [0, 1], (t) => t);
            // финалда әуен сәл көтеріледі (салтанат)
            const finale = SECTIONS[SECTIONS.length - 1];
            const swell = AUDIO.voice ? 1 : 1 + 0.6 * tween(f, [finale.from, finale.from + FPS * 3], [0, 1]);
            return gain * fadeIn * fadeOut * swell;
          }}
        />
      ) : null}
      {AUDIO.voice
        ? SECTIONS.map((s) => (
            <Sequence key={s.id} from={s.audioAt} durationInFrames={Math.ceil((s.voiceEnd - s.voiceStart) * FPS) + 2} name={`voice:${s.id}`}>
              <Audio src={staticFile(AUDIO.voice!)} startFrom={Math.round(s.voiceStart * FPS)} endAt={Math.round(s.voiceEnd * FPS)} />
            </Sequence>
          ))
        : null}
    </>
  );
};

/** Дауыс файлы жоқта — тексеру үшін субтитрлер (SHOW_SUBTITLES) */
export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  if (!SHOW_SUBTITLES) return null;
  for (const s of SECTIONS) {
    for (const x of s.sentences) {
      const a = s.from + x.from;
      const b = s.from + x.to;
      if (frame >= a - 4 && frame <= b + 6) {
        const o = Math.min(tween(frame, [a - 4, a + 4], [0, 1]), 1 - tween(frame, [b, b + 6], [0, 1]));
        return (
          <div style={{position: 'absolute', left: 260, right: 260, bottom: 132, textAlign: 'center', opacity: o}}>
            <span
              style={{
                fontFamily: FONTS.body,
                fontWeight: 500,
                fontSize: 27,
                lineHeight: 1.45,
                color: COLORS.cream,
                background: 'rgba(6,11,20,.62)',
                padding: '5px 16px',
                borderRadius: 6,
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
              }}
            >
              {x.text}
            </span>
          </div>
        );
      }
    }
  }
  return null;
};
