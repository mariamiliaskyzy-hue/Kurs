import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO, COLORS, FINALE_START_SEC, FONTS, FPS, SENTENCES, SHOW_SUBTITLES, SPEECH, TOTAL_FRAMES, VOICE_AT_SEC, sec} from '../config';
import {tween} from '../lib/util';

const db = (d: number) => Math.pow(10, d / 20);

/** 0..1 — диктор белсенділігі (attack 8 кадр, release 24 кадр; сөйлемдер арасындағы қысқа үзілісте әуен көтерілмейді) */
const voiceActivity = (f: number) => {
  let v = 0;
  for (const [a, b] of SPEECH) {
    if (f >= a - 8 && f <= b + 24) {
      const up = Math.min(1, (f - (a - 8)) / 8);
      const down = f > b ? 1 - (f - b) / 24 : 1;
      v = Math.max(v, Math.min(up, down));
    }
  }
  return v;
};

/**
 * Дыбыс: диктордың өңделген жазбасы (бір тұтас трек) + нәзік фортепиано.
 * Фортепиано: дауыс жоқта AUDIO.musicDb, дауыс кезінде AUDIO.duckDb (ducking), соңында fade-out.
 */
export const Soundtrack: React.FC = () => {
  return (
    <>
      {AUDIO.music ? (
        <Audio
          src={staticFile(AUDIO.music)}
          loop
          volume={(f) => {
            const base = db(AUDIO.musicDb);
            const duck = AUDIO.voice ? db(AUDIO.duckDb) : base;
            const act = AUDIO.voice ? voiceActivity(f) : 0;
            const gain = base * (1 - act) + duck * act;
            const fadeIn = Math.min(1, f / (FPS * 1.2));
            const fadeOut = 1 - tween(f, [TOTAL_FRAMES - FPS * 6, TOTAL_FRAMES - 2], [0, 1], (t) => t);
            // финалда сәл көтеріледі
            const swell = 1 + 0.25 * tween(f, [sec(FINALE_START_SEC), sec(FINALE_START_SEC) + FPS * 2], [0, 1]);
            return gain * fadeIn * fadeOut * swell;
          }}
        />
      ) : null}
      {AUDIO.voice ? (
        <Sequence from={sec(VOICE_AT_SEC)} name="Диктор (өңделген)">
          <Audio src={staticFile(AUDIO.voice)} />
        </Sequence>
      ) : null}
    </>
  );
};

/** Дауыс файлы жоқта — тексеру үшін субтитрлер (SHOW_SUBTITLES) */
export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  if (!SHOW_SUBTITLES) return null;
  for (const x of SENTENCES) {
    const a = sec(VOICE_AT_SEC + x.start);
    const b = sec(VOICE_AT_SEC + x.end);
    if (frame >= a - 4 && frame <= b + 6) {
      const o = Math.min(tween(frame, [a - 4, a + 4], [0, 1]), 1 - tween(frame, [b, b + 6], [0, 1]));
      return (
        <div style={{position: 'absolute', left: 260, right: 260, bottom: 132, textAlign: 'center', opacity: o}}>
          <span style={{fontFamily: FONTS.body, fontWeight: 500, fontSize: 27, lineHeight: 1.45, color: COLORS.cream, background: 'rgba(6,11,20,.62)', padding: '5px 16px', borderRadius: 6}}>{x.text}</span>
        </div>
      );
    }
  }
  return null;
};
