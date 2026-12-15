import type {CursorKey} from '../components/Cursor';
export type SfxName = 'click' | 'keys' | 'whoosh' | 'ding' | 'pop' | 'error';
export type SfxEvent = {t: number; name: SfxName; volume?: number; dur?: number}; // t: local seconds
export type SceneProps = {from: number}; // absolute start frame (for lip-sync)
export type SceneMeta = {cursor?: CursorKey[]; sfx?: SfxEvent[]};
