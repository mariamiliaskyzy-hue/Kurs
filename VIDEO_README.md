# «Тарих пен тағылым» — №106 «Қайнарбұлақ» мектебі · Тәуелсіздікке 35 жыл

Remotion (React + TypeScript) деректі видео. 1920×1080, 30 fps, H.264 (CRF 18), AAC 48 kHz.

## Жылдам бастау

```bash
npm install
pip install "opencv-python-headless<4.11" pillow numpy faster-whisper   # суреттер, дауыс синхроны
npm run prepare-assets     # суреттер → public/, дауыс синхроны, timecode
npm run studio             # Remotion Studio-да preview
npm run stills             # әр кадрдан 1 still → out/stills/
npm run render             # → out/tarih-pen-tagylym.mp4
```

## Монтаж стилі

- **Суреттер қозғалмайды**: кадр ішінде фото тұрақты (Ken Burns / parallax жоқ). Тік суреттер бұлыңғыр фон үстінде рамкада көрсетіледі, кесілмейді.
- **Күшті ауысулар** тек кесу сәтінде: zoom-through, whip-pan, glitch (RGB split), shake, light flash, film burn, ink bleed, dip-to-black.
- Кесулер диктордың нақты сөздеріне (whisper) және дауыстан кейінгі монтажда фортепиано доптарына (66 BPM) түседі.
- Референс-1 сияқты: қара кеңістіктегі фотоколлаж, оң/сол жақтағы титр-баған (credits).

## Дауыс пен әуен

| Файл | Не болады |
|---|---|
| `audio/voice_tts.mp3` | ElevenLabs диктор дауысы (басымдық осыған): тек 60 Гц highpass, сәл анықтық, -16 LUFS → `public/audio/voice.m4a`. |
| `audio/voice_raw.m4a` | Телефонмен жазылған дауыс (voice_tts жоқ болса). `prepare_audio.py` жеңіл өңдейді: 75 Гц highpass, шу азайту, 250 Гц «гуілді» азайту, 3.2 кГц анықтық, de-esser, жұмсақ компрессия, -16 LUFS → `public/audio/voice.m4a`. |
| `script/narration.json` | Дауыстағы мәтін (сөйлемдер, анкер сөздер). `npm run align` → faster-whisper (medium) сөздерін мәтінмен Needleman–Wunsch арқылы теңестіреді → `src/timing.generated.json`. Whisper нәтижесі `script/whisper_words.json`-да сақталады. |
| `audio/music.mp3` | Болса, сол қолданылады. |
| әуен жоқ | Нәзік фортепиано синтезделеді (A минор / C мажор, арпеджио + сирек әуен, реверб) → `public/audio/music_piano.mp3`. Деңгей: дауыс жоқта -6 dB, диктор сөйлегенде -17 dB (ducking), соңында fade-out. |

## Құрылым

- `src/config.ts`: **барлық уақыт**: дауыстың басталуы, монтаж/финал ұзақтығы, `S()/E()/A()` (сөйлем, сөз уақыты), доп торы.
- `src/edit/shots.tsx`: **монтаж парағы** (54 кадр): әр кадрдың уақыты, ауысуы, мазмұны.
- `src/edit/engine.tsx`: кадрлар `<Sequence>`, ауысулар.
- `src/edit/primitives.tsx`, `src/edit/cards.tsx`: тұрақты фото, split-screen, коллаж, титрлер, басшы карточкасы, ту, «35» сақинасы, финал.
- `src/components/*`: пленка эффектілері, ою (қошқар мүйіз SVG), бөлшектер, ту толқыны.
- `scripts/prepare_photos.py`: EXIF және бет детекторы арқылы автоматты бұру, Instagram белгілерін қию, қайталанған суреттерді алып тастау.
- `TIMECODES.md`: бөлімдер мен кадрлар timecode-ы.

## Шрифт

Тақырыптарда **Lora**, мәтінде **Montserrat** (екеуінде де cyrillic-ext бар). Playfair Display-де Ә Ғ Қ Ң Ө Ү Һ әріптері жоқ, сондықтан ол қолданылмады.

## Суреттерді ауыстыру / қосу

- `photos/leaders/<Аты-жөні>.jpg`: басшылардың портреттері. Абзал Тағаевтың суреті жоқ, сондықтан оның карточкасында монограмма тұр (`photos/leaders/Абзал Тағаев.jpg` қосылса, сурет өзі шығады).
- `photos/building/after.jpg`: 2026 жылғы жөндеуден кейінгі ғимарат. Жоқ болса, ескі қасбеттің алтын сызбасы (blueprint) көрсетіледі. `photos/building/before.jpg` (раушан гүлді ескі ғимарат) да қосуға болады.
- `photos/rais/`: Нұрғанат Райстың суреттері әзірге жоқ, сондықтан оның кадры тек типографика.
- Қолмен түзету (бұру, IG-аймақ): `photos/overrides.json`.

Өзгерістен кейін `npm run prepare-assets` қайта іске қосылады.
