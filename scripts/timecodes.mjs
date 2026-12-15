// Монтаж парағынан (src/edit/shots.tsx) timecode шығарады: out/shots.json + out/timecodes.md
import {build} from 'esbuild';
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tmp = path.join(root, 'out/.shots.mjs');
fs.mkdirSync(path.join(root, 'out'), {recursive: true});
await build({
  entryPoints: [path.join(root, 'scripts/_timecodes_entry.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmp,
  logLevel: 'error',
  jsx: 'automatic',
  loader: {'.css': 'empty', '.woff2': 'empty', '.woff': 'empty'},
});
const {C, SHOTS} = await import(tmp + '?t=' + Date.now());
fs.unlinkSync(tmp);
const tc = (f) => {
  const s = f / C.FPS;
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}:${String(Math.round(f % C.FPS)).padStart(2, '0')}`;
};
const shots = SHOTS.map((s, i) => {
  const from = C.sec(s.at);
  const to = i < SHOTS.length - 1 ? C.sec(SHOTS[i + 1].at) : C.TOTAL_FRAMES;
  return {id: s.id, label: s.label ?? '', tr: s.tr ?? 'cut', from, to, probe: Math.round(from + Math.min(to - from - 2, Math.max(18, (to - from) * 0.6)))};
});
fs.writeFileSync(path.join(root, 'out/shots.json'), JSON.stringify(shots, null, 1));
let md = `# Монтаж timecode (мм:сс:кадр @ ${C.FPS} fps)\n\nДауыс: ${C.AUDIO.voice ?? 'ЖОҚ'} · синхрон: ${C.TIMING_METHOD} · дауыс видеода ${C.VOICE_AT_SEC} c-тан басталады\nЖалпы ұзақтығы: ${tc(C.TOTAL_FRAMES)} (${(C.TOTAL_FRAMES / C.FPS).toFixed(1)} c, ${C.TOTAL_FRAMES} кадр) · кадр саны: ${shots.length}\n\n## Бөлімдер\n\n| Бөлім | Басы |\n|---|---|\n`;
shots.filter((s) => s.label).forEach((s) => (md += `| ${s.label} | ${tc(s.from)} |\n`));
md += `\n## Кадрлар (cut list)\n\n| # | id | Басы | Ұзақтығы | Ауысу |\n|---|---|---|---|---|\n`;
shots.forEach((s, i) => (md += `| ${i + 1} | ${s.id} | ${tc(s.from)} | ${((s.to - s.from) / C.FPS).toFixed(2)} c | ${s.tr} |\n`));
md += `\n## Диктор сөйлемдері\n\n| id | Басы | Соңы | Мәтін |\n|---|---|---|---|\n`;
C.SENTENCES.forEach((x) => (md += `| ${x.id} | ${tc(C.sec(C.VOICE_AT_SEC + x.start))} | ${tc(C.sec(C.VOICE_AT_SEC + x.end))} | ${x.text.slice(0, 80)}${x.text.length > 80 ? '…' : ''} |\n`));
fs.writeFileSync(path.join(root, 'out/timecodes.md'), md);
console.log(md.split('\n## Кадрлар')[0]);
