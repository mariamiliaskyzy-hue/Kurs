/**
 * БАРЛЫҚ УАҚЫТ ОСЫ ФАЙЛДА.
 * Дауыс уақыттары → src/timing.generated.json (scripts/align_voice.py шығарады, whisper арқылы).
 * Монтаж (кадрлар тізімі) → src/edit/shots.tsx: әр кадр осы файлдағы S()/E()/A()/beat() арқылы уақытталады.
 */
import timing from './timing.generated.json';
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

/** Дауыс файлы видеоның қай секундында басталады (алдында — атау сахнасы) */
export const VOICE_AT_SEC = 3.4;
/** Дауыстан кейінгі жетістіктер монтажы: неше «доп» (beat), әр кадрға 2 доп */
export const MONTAGE_SHOTS = 11;
export const MONTAGE_BEATS_PER_SHOT = 2;
/** Финал ұзақтығы, сек */
export const FINALE_SEC = 10.5;

/** Фортепиано әуенінің ырғағы (scripts/prepare_audio.py: BPM 66, бірінші такт 1.0 c) */
export const MUSIC_BPM = 66;
export const MUSIC_FIRST_BEAT_SEC = 1.0;

export type RawSentence = {id: string; section: string; text: string; start: number; end: number; anchorTimes: Record<string, number>};
export const SENTENCES = timing.sentences as RawSentence[];
export const VOICE_DURATION: number = timing.voiceDuration;
export const TIMING_METHOD: string = timing.method;

export const sec = (s: number) => Math.round(s * FPS);

const find = (id: string) => {
  const s = SENTENCES.find((x) => x.id === id);
  if (!s) throw new Error('Сөйлем жоқ: ' + id);
  return s;
};
/** Сөйлем басы (видео секунды) */
export const S = (id: string) => VOICE_AT_SEC + find(id).start;
/** Сөйлем соңы (видео секунды) */
export const E = (id: string) => VOICE_AT_SEC + find(id).end;
/** Сөйлем ішіндегі сөз (анкер) басы (видео секунды) */
export const A = (id: string, word: string) => {
  const s = find(id);
  return VOICE_AT_SEC + (s.anchorTimes[word] ?? s.start);
};

const BEAT = 60 / MUSIC_BPM;
/** t секундынан кейінгі ең жақын доп (beat) */
export const beatAfter = (t: number) => MUSIC_FIRST_BEAT_SEC + Math.ceil((t - MUSIC_FIRST_BEAT_SEC) / BEAT) * BEAT;
export const BEAT_SEC = BEAT;

/** Дауыс аяқталатын сәт (видео секунды) */
export const VOICE_END_SEC = VOICE_AT_SEC + VOICE_DURATION;
/** Монтаж: дауыс біткен соң бірінші доптан */
export const MONTAGE_START_SEC = beatAfter(VOICE_AT_SEC + SENTENCES[SENTENCES.length - 1].end + 0.9);
export const FINALE_START_SEC = MONTAGE_START_SEC + MONTAGE_SHOTS * MONTAGE_BEATS_PER_SHOT * BEAT;
export const TOTAL_FRAMES = sec(FINALE_START_SEC + FINALE_SEC);

export const AUDIO = audioManifest as {
  voice: string | null;
  music: string | null;
  musicGenerated: boolean;
  musicDb: number;
  duckDb: number;
};

/** Дауыс жоқ болса — экранда субтитр (тексеру үшін). Дауыс қосылғанда өзі өшеді. */
export const SHOW_SUBTITLES: boolean = AUDIO.voice === null;

/** Диктор сөйлеп тұрған аралықтар (видео кадрлары) — ducking үшін */
export const SPEECH: [number, number][] = SENTENCES.map((s) => [sec(VOICE_AT_SEC + s.start), sec(VOICE_AT_SEC + s.end)]);
