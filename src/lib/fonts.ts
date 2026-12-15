// Қазақ әріптерін (Ә Ғ Қ Ң Ө Ұ Ү Һ І) толық қамтитын шрифттер: Lora (cyrillic-ext) + Montserrat (cyrillic-ext).
// Ескерту: Playfair Display-де cyrillic-ext жоқ (Ә, Ғ, Қ, Ң, Ө, Ү, Һ шықпайды) — сондықтан тақырыптарға Lora.
import '@fontsource/lora/500.css';
import '@fontsource/lora/600.css';
import '@fontsource/lora/700.css';
import '@fontsource/lora/500-italic.css';
import '@fontsource/lora/700-italic.css';
import '@fontsource/montserrat/300.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import {continueRender, delayRender} from 'remotion';

const KZ = 'ӘҒҚҢӨҰҮҺІ әғқңөұүһі ТАРИХ ПЕН ТАҒЫЛЫМ 0123456789';
let started = false;

export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Шрифттер жүктелуде');
  const loads = [
    '700 40px Lora',
    '600 40px Lora',
    '500 40px Lora',
    'italic 500 40px Lora',
    'italic 700 40px Lora',
    '300 40px Montserrat',
    '400 40px Montserrat',
    '500 40px Montserrat',
    '600 40px Montserrat',
    '700 40px Montserrat',
    '800 40px Montserrat',
  ].map((f) => document.fonts.load(f, KZ));
  Promise.all(loads)
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
