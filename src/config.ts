/**
 * БАРЛЫҚ УАҚЫТ ОСЫ ФАЙЛДА.
 * Дауыс уақыттары → src/timing.generated.json (scripts/align_voice.py шығарады).
 * Мұнда тек видеодағы орналасу ережелері: интро ұзақтығы, бөлімдер арасындағы үзіліс т.б.
 */
import timing from './timing.generated.json';
import narration from '../script/narration.json';
import audioManifest from '../public/audio/audio.json';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Қауіпсіз аймақ (title-safe ≈ 6%) */
export const SAFE = {x: 116, y: 66};

export const COLORS = {
  bg: '#0B1320',
  bgDeep: '#060B14',
  gold: '#DEB85C',
  goldLight: '#F3D891',
  goldDeep: '#A8822F',
  cream: '#F4ECD6',
  white: '#FFFFFF',
  sky: '#00AFCA',
  sepiaInk: '#2A1E12',
};

export const FONTS = {
  title: "'Lora', serif",
  body: "'Montserrat', sans-serif",
};

/** Интродағы атау сахнасы (дауыс басталғанға дейін), сек */
export const INTRO_TITLE_SEC = 7.2;
/** Бөлім суреті дауыстан қаншалық бұрын ауысады, сек */
export const VISUAL_LEAD_SEC = 0.45;
/** Бөлімдер арасындағы демалыс (әуен «тыныс алады»), сек */
export const SECTION_GAP_SEC: Record<string, number> = {
  intro: 0.9,
  history: 0.7,
  growth: 0.6,
  leaders: 0.6,
  building: 0.5,
  achIntro: 0.3,
  umenova: 0.5,
  rais: 0.5,
  arystanbai: 0.5,
  abdanbek: 0.4,
  sport: 0.8,
  finale: 0,
};
/** Финалдан кейінгі бөлшектер жарылысы + fade, сек */
export const OUTRO_TAIL_SEC = 6.5;

export type SectionId =
  | 'intro'
  | 'history'
  | 'growth'
  | 'leaders'
  | 'building'
  | 'achIntro'
  | 'umenova'
  | 'rais'
  | 'arystanbai'
  | 'abdanbek'
  | 'sport'
  | 'finale';

export type Sentence = {
  id: string;
  text: string;
  /** бөлім басынан кадр */
  from: number;
  to: number;
  anchors: Record<string, number>;
};

export type SectionTiming = {
  id: SectionId;
  title: string;
  /** видеодағы бастау кадры */
  from: number;
  durationInFrames: number;
  /** дауыс клипі: видеодағы кадр және файл ішіндегі аралық (сек) */
  audioAt: number;
  voiceStart: number;
  voiceEnd: number;
  sentences: Sentence[];
};

const sec = (s: number) => Math.round(s * FPS);

type RawSentence = {id: string; section: string; text: string; start: number; end: number; anchorTimes: Record<string, number>};
const raw = timing.sentences as RawSentence[];

function build(): {sections: SectionTiming[]; total: number} {
  const order = narration.sections.map((s) => s.id as SectionId);
  const out: SectionTiming[] = [];
  let audioAtSec = INTRO_TITLE_SEC;
  order.forEach((id, k) => {
    const ss = raw.filter((r) => r.section === id);
    const next = raw.filter((r) => r.section === order[k + 1]);
    const voiceStart = Math.max(0, ss[0].start - 0.12);
    const voiceEnd = Math.min(ss[ss.length - 1].end + 0.25, next.length ? next[0].start - 0.12 : Infinity);
    const visualStartSec = k === 0 ? 0 : audioAtSec - VISUAL_LEAD_SEC;
    const t: SectionTiming = {
      id,
      title: narration.sections[k].title,
      from: sec(visualStartSec),
      durationInFrames: 0,
      audioAt: sec(audioAtSec),
      voiceStart,
      voiceEnd,
      sentences: ss.map((s) => {
        const toFrame = (vs: number) => sec(audioAtSec + (vs - voiceStart) - visualStartSec);
        return {
          id: s.id,
          text: s.text,
          from: toFrame(s.start),
          to: toFrame(s.end),
          anchors: Object.fromEntries(Object.entries(s.anchorTimes).map(([w, v]) => [w, toFrame(v)])),
        };
      }),
    };
    out.push(t);
    audioAtSec += voiceEnd - voiceStart + (SECTION_GAP_SEC[id] ?? 0.5);
  });
  const last = out[out.length - 1];
  const total = sec(audioAtSec - (SECTION_GAP_SEC.finale ?? 0) + OUTRO_TAIL_SEC);
  out.forEach((s, i) => {
    const end = i < out.length - 1 ? out[i + 1].from : total;
    s.durationInFrames = end - s.from;
  });
  void last;
  return {sections: out, total};
}

export const {sections: SECTIONS, total: TOTAL_FRAMES} = build();

export const section = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;
export const sentence = (id: string) => {
  for (const s of SECTIONS) {
    const f = s.sentences.find((x) => x.id === id);
    if (f) return f;
  }
  throw new Error('no sentence ' + id);
};
/** Бөлім ішіндегі анкер кадры (сөйлем + сөз) */
export const anchor = (sentId: string, word: string) => {
  const s = sentence(sentId);
  return s.anchors[word] ?? s.from;
};

export const AUDIO = audioManifest as {
  voice: string | null;
  music: string | null;
  musicGenerated: boolean;
  musicDb: number;
  duckDb: number;
};

/** Дауыс жоқ болса — экранда субтитр (тексеру үшін). Дауыс қосылғанда өзі өшеді. */
export const SHOW_SUBTITLES: boolean = AUDIO.voice === null;
export const TIMING_METHOD: string = timing.method;
