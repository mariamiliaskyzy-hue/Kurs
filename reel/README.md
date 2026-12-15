# Symbat Reel — Remotion (9:16, 1080×1920, 60fps, 41 с)

## Құрылым
```
reel/
├─ src/
│  ├─ config/timeline.json   ← БАРЛЫҚ мәтін (TTS + субтитр) және сахна/дауыс уақыттары
│  ├─ config/index.ts        ← түстер, шрифт, сахна ішіндегі мәтіндер (TEXT), монтаж фазалары (MONTAGE)
│  ├─ components/
│  │  ├─ Avatar.tsx          ← қайта қолданылатын аватар = түпнұсқа фото, фоны алынған; mouthOpen (lip-sync), tilt, body, sweater
│  │  ├─ Room.tsx            ← түнгі бөлме + қазақ кілемі (Carpet), шам, ноутбук, шай
│  │  ├─ Subtitles.tsx       ← сөз-сөзімен CAPS субтитр (ақ + *сары акцент*)
│  │  ├─ CameraBadge.tsx     ← LIVE камера-кадр + @symbat_pixel
│  │  ├─ Cursor.tsx          ← "Claude" курсоры (кадрлар сахна файлдарында)
│  │  └─ ui.tsx, Backdrop.tsx
│  ├─ scenes/                ← әр сахна жеке компонент + оның cursor/sfx метадерегі
│  ├─ generated/audio.json   ← build_audio.py шығарады: сөз уақыттары + lip-sync амплитудасы
│  ├─ Reel.tsx               ← сахналар, 0.4 с ауысулар (zoom/slide/blur), аудио, ducking
│  └─ AvatarPreview.tsx      ← аватардың бөлек превьюі
├─ scripts/build_audio.py    ← VO (TTS/өз дауысың), музыка, SFX, субтитр тайминг
├─ scripts/stills.mjs        ← тексеру кадрлары → out/stills/
├─ scripts/master.sh         ← −14 LUFS (loudnorm, 2-pass)
└─ out/symbat_reel.mp4
```

## Сахналар
| # | Уақыт | Сахна | Субтитр |
|---|---|---|---|
| 1 | 0–3 | Intro — бөлмеде аватар қол бұлғайды | CLAUDE CODE БӘРІН ӨЗІ ЖАСАЙДЫ! |
| 2 | 3–6 | Landing — код терілед, «AI-ды 7 күнде үйрен», «Тіркелу» басылады | ЛЕНДИНГТІ ДЕ... |
| 3 | 6–9 | Carousel — «5 AI ҚҰРАЛЫ», палитра 3 рет ауысады | КАРУСЕЛЬДІ ДЕ... |
| 4 | 9–11 | Logo — логотип + бос промпт | ...ҚАЛАЙ ЖАСАЙТЫНЫН КӨРСЕТЕМ |
| 5 | 11–30 | Montage — «рилс жаса», кесу, SUB, микшер/MUS/SFX, анимация, «!» → түзету, рендер 0→100% | 7 субтитр |
| 6 | 30–33 | Done — ноутбукта ✓100% + дайын рилс, аватар шай ішеді | КЛОД МОНТАЖДАДЫ — МЕН ШАЙ ІШТІМ ☕ |
| 7 | 33–37 | Teaser — бот чат → слайдтар → жылан ойыны | БОТ · ПРЕЗЕНТАЦИЯ · ОЙЫН — КЕЛЕСІ ВИДЕОДА |
| 8 | 37–41 | Outro — профиль, «Жазылу» → «Жазылдыңыз ✓», 4 820 → 4 821 | ЖАЗЫЛЫП ҚОЙ! |

## Аватар (фото)
Фото репозиторийге салынбайды (.gitignore). Өз компьютеріңде:
`assets/symbat_photo.jpg` қой → `python3 scripts/cutout.py` (тек ақ фонды алады → `public/avatar/symbat.png`).
Сөйлегенде ерін сызығынан астыңғы ерін/иек төмен жылжиды; mouthOpen=0 кезінде фото дәл түпнұсқа.

## Іске қосу
```bash
npm i
pip install piper-tts numpy scipy        # TTS + аудио
# Piper қазақ дауысы (kk_KZ-issai-high, speaker 4 = әйел дауысы) → voices/
npm run audio      # дауыс, музыка, SFX, тайминг
npm run studio     # превью
npm run stills     # тексеру кадрлары
npm run render     # out/symbat_reel.mp4 (−14 LUFS)
```

## Өз дауысыңды қою
`voice/c01.wav … voice/c14.wav` (немесе .mp3) — әр жол бөлек файл (timeline.json-дағы `id`).
Сосын `npm run audio && npm run render`. Субтитр уақыты сөйлеу басы/соңына қарай қайта есептеледі.

## Мәтінді өзгерту
- Дауыс + субтитр: `src/config/timeline.json` (`*СӨЗ*` = сары акцент), сосын `npm run audio`.
- Сахна ішіндегі мәтіндер, жазылушы саны т.б.: `src/config/index.ts` → `TEXT`.
