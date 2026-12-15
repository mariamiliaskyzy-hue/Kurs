// src/config.ts-тен бөлімдер уақытын шығарады: out/sections.json + out/timecodes.md
import {build} from 'esbuild';
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tmp = path.join(root, 'out/.config.mjs');
fs.mkdirSync(path.join(root, 'out'), {recursive: true});
await build({entryPoints: [path.join(root, 'src/config.ts')], bundle: true, format: 'esm', platform: 'node', outfile: tmp, logLevel: 'error'});
const C = await import(tmp + '?t=' + Date.now());
const tc = (f) => {
  const s = f / C.FPS;
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  const fr = Math.round(f % C.FPS);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
};
const out = C.SECTIONS.map((s) => {
  const mid = s.sentences[Math.floor(s.sentences.length / 2)];
  const probe = [s.from + Math.round((mid.from + mid.to) / 2)];
  if (s.sentences.length > 1) probe.unshift(s.from + s.sentences[0].from + 40);
  return {id: s.id, title: s.title, from: s.from, to: s.from + s.durationInFrames, probe, sentences: s.sentences.map((x) => ({id: x.id, from: s.from + x.from, to: s.from + x.to, text: x.text}))};
});
fs.writeFileSync(path.join(root, 'out/sections.json'), JSON.stringify(out, null, 1));
let md = `# Бөлімдер уақыты (timecode, мм:сс:кадр @ ${C.FPS} fps)\n\nДауыс: ${C.AUDIO.voice ?? 'ЖОҚ — бағалау (estimate)'} · синхрон тәсілі: ${C.TIMING_METHOD}\nЖалпы ұзақтығы: ${tc(C.TOTAL_FRAMES)} (${C.TOTAL_FRAMES} кадр)\n\n| # | Бөлім | Басы | Соңы | Ұзақтығы |\n|---|---|---|---|---|\n`;
out.forEach((s, i) => (md += `| ${i + 1} | ${s.title} | ${tc(s.from)} | ${tc(s.to)} | ${((s.to - s.from) / C.FPS).toFixed(1)} c |\n`));
md += `\n## Сөйлемдер\n\n| id | Басы | Соңы | Мәтін |\n|---|---|---|---|\n`;
out.forEach((s) => s.sentences.forEach((x) => (md += `| ${x.id} | ${tc(x.from)} | ${tc(x.to)} | ${x.text.slice(0, 80)}${x.text.length > 80 ? '…' : ''} |\n`)));
fs.writeFileSync(path.join(root, 'out/timecodes.md'), md);
fs.unlinkSync(tmp);
console.log(md.split('\n## ')[0]);
