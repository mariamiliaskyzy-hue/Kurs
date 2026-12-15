// Әр монтаж кадрынан 1 кадр (still) шығару: мәтін суретті жаппауын, қазақ әріптерін, сурет бағытын тексеру үшін.
// Қолданылуы: node scripts/render_stills.mjs [scale=0.5] [frame1,frame2,...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const scale = Number(process.argv[2] ?? 0.5);
const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(shell) ? shell : undefined;

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const comp = await selectComposition({serveUrl, id: 'TarihPenTagylym', browserExecutable});
const shots = JSON.parse(fs.readFileSync(path.join(root, 'out/shots.json'), 'utf8'));
const outDir = path.join(root, 'out/stills');
fs.mkdirSync(outDir, {recursive: true});

const frames = only
  ? only.map((f) => ({name: `f${f}`, frame: f}))
  : shots.map((s, i) => ({name: `${String(i + 1).padStart(2, '0')}_${s.id}`, frame: s.probe}));

for (const {name, frame} of frames) {
  const output = path.join(outDir, `${name}.jpg`);
  await renderStill({composition: comp, serveUrl, output, frame, scale, imageFormat: 'jpeg', jpegQuality: 88, browserExecutable, chromiumOptions: {gl: 'swangle'}});
  console.log('✓', name, frame);
}
