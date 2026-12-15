# «Тарих пен тағылым» — №106 «Қайнарбұлақ» мектебі · Тәуелсіздікке 35 жыл

Remotion (React + TypeScript) деректі видео. 1920×1080, 30 fps, H.264 (CRF 18), AAC 48 kHz.

## Жылдам бастау

```bash
npm install
pip install opencv-python-headless "opencv-python-headless<4.11" pillow numpy   # суреттерді өңдеу
npm run prepare-assets     # суреттер → public/, дауыс синхроны, timecode
npm run studio             # Remotion Studio-да preview
npm run stills             # әр бөлімнен 1–2 кадр → out/stills/
npm run render             # → out/tarih-pen-tagylym.mp4
```

## Дауыс пен әуен

| Файл | Не болады |
|---|---|
| `audio/voice.mp3` (ElevenLabs) | `npm run align` → сөйлем шекаралары (faster-whisper/whisper болса — сөз деңгейі, әйтпесе `ffmpeg silencedetect`) → `src/timing.generated.json`. Видео ұзақтығы дауысқа өзі бейімделеді. Субтитрлер автоматты өшеді. |
| `audio/music.mp3` | -18 dB деңгейінде, диктор сөйлегенде -28 dB-ге басылады (ducking), соңында fade out. |
| әуен жоқ | Уақытша синтезделген фондық әуен (`public/audio/music_generated.mp3`). |

**Дауыс файлы әзірге жоқ**, сондықтан уақыттар мәтін бойынша бағаланған (≈150 сөз/мин), ал экранда тексеру үшін субтитр шығады. `voice.mp3` қосып, `npm run align && npm run render` іске қосу жеткілікті.

## Құрылым

- `src/config.ts`: **барлық уақыт**, түстер, шрифттер, бөлімдер арасындағы үзілістер.
- `script/narration.json`: диктор мәтіні (сөйлемдер және анкер сөздер).
- `src/Main.tsx`: әр бөлім бөлек `<Sequence>`, ауысулар (film burn, ink bleed, light flash), timeline, дыбыс.
- `src/scenes/*`: бөлім сахналары.
- `src/components/*`: пленка эффектілері, ою (қошқар мүйіз SVG), бөлшектер, god rays, shine sweep, ту толқыны, lower third, timeline-одометр, 3D фото-қағаз, 2.5D parallax.
- `scripts/prepare_photos.py`: EXIF және бет детекторы арқылы автоматты бұру, Instagram белгілерін қию, қайталанған суреттерді алып тастау, parallax қабаттары (адамдар / фон).

## Шрифт

Тақырыптарда **Lora**, мәтінде **Montserrat** (екеуінде де cyrillic-ext бар). Playfair Display-де Ә Ғ Қ Ң Ө Ү Һ әріптері жоқ, сондықтан ол қолданылмады.

## Суреттерді ауыстыру / қосу

- `photos/leaders/<Аты-жөні>.jpg`: басшылардың портреттері. Абзал Тағаевтың суреті жоқ, сондықтан оның карточкасында монограмма тұр (`photos/leaders/Абзал Тағаев.jpg` қосылса, сурет өзі шығады).
- `photos/building/after.jpg`: 2026 жылғы жөндеуден кейінгі ғимарат. Жоқ болса, ескі қасбеттің алтын сызбасы (blueprint) көрсетіледі. `photos/building/before.jpg` (раушан гүлді ескі ғимарат) да қосуға болады.
- `photos/rais/`: Нұрғанат Райстың суреттері әзірге жоқ, сондықтан сахна типографика мен бокс графикасынан тұрады.
- Қолмен түзету (бұру, IG-аймақ): `photos/overrides.json`.

Өзгерістен кейін `npm run prepare-assets` қайта іске қосылады.
