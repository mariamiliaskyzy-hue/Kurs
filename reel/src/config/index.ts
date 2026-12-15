// Single source of truth for timing, text and style.
// Texts & cue times live in timeline.json (shared with scripts/build_audio.py).
// Re-run `npm run audio` after editing cue texts/times there.
import timeline from './timeline.json';
import audio from '../generated/audio.json';

export const TL = timeline;
export const FPS = timeline.fps;
export const W = timeline.width;
export const H = timeline.height;
export const DURATION = Math.round(timeline.durationSec * FPS);
export const TRANSITION = Math.round(timeline.transitionSec * FPS);
export const HANDLE = timeline.handle;

export const sec = (s: number) => Math.round(s * FPS);

export type SceneId = (typeof timeline.scenes)[number]['id'];
export const scene = (id: string) => {
  const s = timeline.scenes.find((x) => x.id === id)!;
  return {...s, from: sec(s.start), frames: sec(s.end - s.start)};
};

export type Word = {text: string; accent: boolean; start: number; end: number};
export type Cue = {id: string; start: number; file: string; duration: number; speechStart: number; speechEnd: number; words: Word[]};
export const CUES: Cue[] = timeline.cues.map((c) => ({...c, ...(audio.cues as any)[c.id]}));
export const LIPS: number[] = audio.lips;

export const COLORS = {
  bg: '#121214',
  card: '#1c1c20',
  card2: '#26262c',
  line: '#33333b',
  text: '#f4f1ee',
  dim: '#8d8a94',
  coral: '#ff6b5b',
  yellow: '#f5c542',
  green: '#4cd38a',
  red: '#ff3b4a',
  blue: '#5b9dff',
};

export const FONT = 'Geologica, sans-serif';
export const MONO = '"DejaVu Sans Mono", "Menlo", monospace';

// ---- Texts shown inside scenes (edit freely) ----
export const TEXT = {
  landingTitle: 'AI-ды 7 күнде үйрен',
  landingSub: 'Нөлден бастап — ChatGPT, Claude, автоматтандыру',
  landingBtn: 'Тіркелу',
  carouselTitle: '5 AI ҚҰРАЛЫ',
  carouselItems: ['Claude', 'ChatGPT', 'Midjourney', 'ElevenLabs', 'Runway'],
  editorTitle: 'Claude Code — монтаж',
  prompt: 'рилс жаса',
  checklist: ['Видеоны тексеру', 'Қате жерлерді кесу', 'Субтитр', 'Музыка', 'SFX + деңгей', 'Анимация', 'Өзі қарап, түзету', 'Рендер'],
  overflowWarn: 'мәтін шетке шығып кетті',
  renderFile: 'claude_montage.mp4',
  profileName: 'Symbat | AI & Pixel',
  profileBio: 'AI курстар · Claude Code · монтаж',
  followers: 4820,
  posts: 128,
  following: 213,
  follow: 'Жазылу',
  followed: 'Жазылдыңыз ✓',
};

// Montage scene inner timeline (seconds relative to scene start = 11s)
export const MONTAGE = {
  typeStart: 0.3, typeEnd: 1.5, enter: 1.8,
  scanStart: 2.2, cutStart: 3.6, cutEnd: 4.8,
  subStart: 5.2, subEnd: 7.9,
  mixStart: 8.2, mixEnd: 11.0,
  animStart: 11.2, animEnd: 13.6,
  fixStart: 13.9, fixWarn: 14.3, fixDone: 15.6,
  renderBtn: 16.1, renderStart: 16.3, renderEnd: 18.5,
  // when each checklist item gets its ✓
  checks: [2.9, 4.8, 7.9, 9.9, 10.9, 13.4, 15.6, 18.5],
};
