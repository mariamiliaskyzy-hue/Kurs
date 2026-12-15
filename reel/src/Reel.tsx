import React from 'react';
import {AbsoluteFill, Img, Audio, Sequence, staticFile, useCurrentFrame, interpolate, delayRender, continueRender} from 'remotion';
import {CUES, DURATION, TL, TRANSITION, scene, sec, COLORS} from './config';
import {Subtitles} from './components/Subtitles';
import {CameraBadge} from './components/CameraBadge';
import {Cursor, CursorSegment} from './components/Cursor';
import {clamp} from './components/ui';
import {SceneMeta, SceneProps, SfxEvent} from './scenes/types';
import {Intro, introMeta} from './scenes/Intro';
import {Landing, landingMeta} from './scenes/Landing';
import {Carousel, carouselMeta} from './scenes/Carousel';
import {Logo, logoMeta} from './scenes/Logo';
import {Montage, montageMeta} from './scenes/Montage';
import {Done, doneMeta} from './scenes/Done';
import {Teaser, teaserMeta} from './scenes/Teaser';
import {Outro, outroMeta} from './scenes/Outro';

const SCENES: Record<string, [React.FC<SceneProps>, SceneMeta]> = {
  intro: [Intro, introMeta], landing: [Landing, landingMeta], carousel: [Carousel, carouselMeta], logo: [Logo, logoMeta],
  montage: [Montage, montageMeta], done: [Done, doneMeta], teaser: [Teaser, teaserMeta], outro: [Outro, outroMeta],
};

// ---- derive cursor segments + SFX list from scene metadata (local → absolute seconds)
const CURSOR: CursorSegment[] = [];
const SFX: SfxEvent[] = [];
for (const s of TL.scenes) {
  const meta = SCENES[s.id][1];
  if (meta.cursor) {
    CURSOR.push(meta.cursor.map((k) => ({...k, t: k.t + s.start})));
    meta.cursor.filter((k) => k.click).forEach((k) => SFX.push({t: k.t + s.start, name: 'click', volume: 0.8}));
  }
  meta.sfx?.forEach((e) => SFX.push({...e, t: e.t + s.start}));
  if (s.transition !== 'none') SFX.push({t: s.start - 0.12, name: 'whoosh', volume: 0.5});
}

/** Enter transition (zoom / slide / blur), 0.4 s; the previous scene keeps playing underneath */
const Enter: React.FC<{type: string; children: React.ReactNode}> = ({type, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, TRANSITION], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});
  if (type === 'none' || p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const style: React.CSSProperties =
    type === 'zoom' ? {transform: `scale(${1.35 - 0.35 * p})`, filter: `blur(${(1 - p) * 18}px)`, opacity: p}
    : type === 'slide' ? {transform: `translateX(${(1 - p) * 1080}px)`, filter: `blur(${(1 - p) * 8}px)`}
    : {filter: `blur(${(1 - p) * 40}px)`, opacity: p, transform: `scale(${1.06 - 0.06 * p})`};
  return <AbsoluteFill style={{...style, overflow: 'hidden'}}>{children}</AbsoluteFill>;
};

// music ducking under voice
const VO_RANGES = CUES.map((c) => [c.start + c.speechStart, c.start + c.speechEnd]);
const musicVolume = (frame: number) => {
  const t = frame / TL.fps;
  let d = 0;
  for (const [a, b] of VO_RANGES) d = Math.max(d, interpolate(t, [a - 0.25, a, b, b + 0.35], [0, 1, 1, 0], clamp));
  const fadeOut = interpolate(t, [TL.durationSec - 1.2, TL.durationSec], [1, 0], clamp);
  return (0.42 - 0.27 * d) * fadeOut;
};

// make sure Geologica is loaded before frames are captured
const fontHandle = typeof document !== 'undefined' ? delayRender('fonts') : 0;
if (typeof document !== 'undefined') {
  Promise.all([900, 700, 500].map((w) => document.fonts.load(`${w} 40px Geologica`, 'ӘҒҚҢӨҰҮҺІ AI'))).then(() => continueRender(fontHandle));
}

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / TL.fps;
  // LIVE camera badge is hidden while the avatar is already on screen in the room scenes
  const room = TL.scenes.filter((s) => ['intro', 'done', 'outro'].includes(s.id));
  const badge = Math.min(...room.map((s) => interpolate(t, [s.start - 0.2, s.start + 0.1, s.end - 0.1, s.end + 0.2], [1, 0, 0, 1], clamp)));
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {/* preload avatar photo so SVG <image> is decoded before capture */}
      <Img src={staticFile('avatar/symbat.png')} style={{position: 'absolute', width: 1, height: 1, opacity: 0}} />
      {TL.scenes.map((s) => {
        const sc = scene(s.id);
        const Comp = SCENES[s.id][0];
        const isLast = s.id === TL.scenes[TL.scenes.length - 1].id;
        return (
          <Sequence key={s.id} from={sc.from} durationInFrames={sc.frames + (isLast ? 0 : TRANSITION)} name={s.id}>
            <Enter type={s.transition}><Comp from={sc.from} /></Enter>
          </Sequence>
        );
      })}

      <CameraBadge opacity={badge} />
      <Subtitles />
      <Cursor segments={CURSOR} />

      {/* ---- audio ---- */}
      <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
      {CUES.map((c) => (
        <Sequence key={c.id} from={sec(c.start)} durationInFrames={sec(c.duration) + 2} name={`VO ${c.id}`}>
          <Audio src={staticFile(c.file)} volume={1} />
        </Sequence>
      ))}
      {SFX.filter((e) => e.t >= 0 && e.t < TL.durationSec).map((e, i) => (
        <Sequence key={i} from={sec(e.t)} durationInFrames={Math.max(1, Math.min(DURATION - sec(e.t), sec(e.dur ?? 1.6)))} name={`SFX ${e.name}`}>
          <Audio src={staticFile(`audio/sfx/${e.name}.wav`)} volume={e.volume ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
