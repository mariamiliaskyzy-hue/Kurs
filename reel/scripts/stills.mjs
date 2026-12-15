// Renders check frames to out/stills/*.jpg (bundles once). Usage: node scripts/stills.mjs [sec ...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const secs = process.argv.slice(2).map(Number);
const list = secs.length ? secs : [1.2, 4.0, 5.35, 7.6, 10.0, 12.0, 14.0, 17.0, 20.5, 23.2, 25.6, 28.4, 29.7, 31.7, 33.8, 35.2, 36.4, 38.0, 39.6];
const bin = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(bin) ? bin : undefined;
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'SymbatReel', browserExecutable});
fs.mkdirSync(path.join(root, 'out/stills'), {recursive: true});
for (const s of list) {
  const frame = Math.round(s * composition.fps);
  const output = path.join(root, `out/stills/t${s.toFixed(2).padStart(5, '0')}.jpg`);
  await renderStill({serveUrl, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, browserExecutable});
  console.log(output);
}
