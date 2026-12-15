import {Easing, interpolate, random, spring, staticFile} from 'remotion';
import manifest from '../../public/photos/manifest.json';
import {FPS} from '../config';

export type Photo = {
  src: string;
  fg: string | null;
  bg: string | null;
  w: number;
  h: number;
  faces: number[][];
  title: string;
};
const M = manifest as Record<string, Photo>;

export const photo = (key: string): Photo => {
  const p = M[key];
  if (!p) throw new Error(`Сурет табылмады: ${key}. python3 scripts/prepare_photos.py іске қосыңыз.`);
  return p;
};
export const hasPhoto = (key: string) => key in M;
export const photosIn = (folder: string) =>
  Object.keys(M)
    .filter((k) => k.startsWith(folder + '/'))
    .sort();
export const file = (p: string) => staticFile(p);

/** Беттер орталығы (0..1) — Ken Burns/parallax фокусы үшін */
export const faceCenter = (p: Photo): [number, number] => {
  if (!p.faces.length) return [0.5, 0.45];
  let sx = 0,
    sy = 0;
  p.faces.forEach(([x, y, w, h]) => {
    sx += x + w / 2;
    sy += y + h / 2;
  });
  return [sx / p.faces.length, sy / p.faces.length];
};

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.33, 1, 0.68, 1),
  whip: Easing.bezier(0.85, 0, 0.15, 1),
};

/** interpolate + clamp + easing */
export const tween = (
  frame: number,
  [a, b]: [number, number],
  [from, to]: [number, number],
  easing: (t: number) => number = ease.out,
) => interpolate(frame, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const sp = (frame: number, delay = 0, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  spring({frame: frame - delay, fps: FPS, config: {damping: 16, stiffness: 120, mass: 0.9, ...cfg}});

/** Жылдамдыққа негізделген «motion blur» (px). value(frame) функциясынан. */
export const velocity = (fn: (f: number) => number, frame: number) => Math.abs(fn(frame) - fn(frame - 1));

export const rnd = (seed: string | number) => random(seed);

/** Кадрға тәуелді детерминистік шу (-1..1) */
export const noise1 = (seed: string, t: number) => {
  const i = Math.floor(t);
  const f = t - i;
  const a = random(`${seed}-${i}`) * 2 - 1;
  const b = random(`${seed}-${i + 1}`) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};

export const sec = (s: number) => Math.round(s * FPS);
