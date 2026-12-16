#!/usr/bin/env python3
"""
./audio → ./public/audio
  - audio/voice_raw.* (диктордың өз жазбасы) болса — жеңіл өңдеп (шу, EQ, компрессия,
    -16 LUFS) public/audio/voice.m4a етеді; әйтпесе audio/voice.* көшіріледі.
  - audio/music.* болса — көшіреді. Болмаса, нәзік фортепиано әуенін синтездейді
    (A минор / C мажор, 66 BPM, арпеджио + сирек әуен, реверб) → music_piano.mp3.
  - public/audio/audio.json манифест (Remotion оқиды).
Әуен деңгейі ≈ -17 dB, диктор сөйлегенде ducking — src/components/Soundtrack.tsx.
"""
import json, shutil, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "audio"
DST = ROOT / "public" / "audio"
SR = 44100


def find(stem):
    for ext in (".mp3", ".wav", ".m4a", ".aac", ".ogg"):
        p = SRC / f"{stem}{ext}"
        if p.exists():
            return p
    return None


def note(n):  # MIDI → Hz
    return 440.0 * 2 ** ((n - 69) / 12)


# ── Нәзік фортепиано ────────────────────────────────────────────────────────
# 66 BPM, 4/4. Аккордтар (сол қол — арпеджио, оң қол — сирек әуен).
BPM = 66
BEAT = 60 / BPM
BAR = 4 * BEAT
CHORDS = {  # бас, арпеджио ноталары
    "Am": (45, [57, 60, 64, 69]), "F": (41, [53, 57, 60, 65]), "C": (36, [55, 60, 64, 67]),
    "G": (43, [55, 59, 62, 67]), "Em": (40, [55, 59, 64, 67]), "Dm": (38, [53, 57, 62, 65]),
    "Fmaj7": (41, [53, 57, 60, 64]), "Gsus": (43, [55, 60, 62, 67]),
}
PROG = (["Am", "F", "C", "G"] * 2 + ["Am", "Em", "F", "C", "Dm", "Am", "Fmaj7", "Gsus"]
        + ["F", "C", "G", "Am"] * 2 + ["F", "G", "Em", "Am", "Dm", "Fmaj7", "Gsus", "G"]) * 2 + ["Fmaj7", "C", "C"]
SCALE = [69, 71, 72, 74, 76, 79, 81]  # A минор / C мажор


def piano_note(midi, dur, vel, rng):
    """Фортепиано дыбысы: әр гармоника өз жылдамдығымен өшеді, сәл inharmonicity, балға соққысы."""
    f0 = note(midi)
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = np.zeros(n, np.float32)
    B = 0.0004  # inharmonicity
    base_decay = 0.9 + (midi - 40) * 0.045  # жоғары нота тезірек өшеді
    for h in range(1, 12):
        fh = f0 * h * np.sqrt(1 + B * h * h)
        if fh > 9000:
            break
        amp = (1.0 / h ** 1.35) * (0.55 + 0.45 * vel) ** (h * 0.35)
        dec = base_decay * (1 + 0.38 * (h - 1))
        # екі сатылы өшу (piano «double decay»)
        env = 0.75 * np.exp(-t * dec) + 0.25 * np.exp(-t * dec * 0.18)
        detune = 1 + rng.uniform(-0.0007, 0.0007)  # 2 ішектің сәл айырмасы
        sig += (amp * env * (np.sin(2 * np.pi * fh * t) + 0.6 * np.sin(2 * np.pi * fh * detune * t + 0.3))).astype(np.float32)
    att = np.minimum(1, t / 0.006)
    rel = np.clip((dur - t) / 0.35, 0, 1)
    hammer = rng.normal(0, 1, n).astype(np.float32) * np.exp(-t * 90) * 0.05
    return (sig * att * rel + hammer) * vel * 0.22


def ir(seconds=3.2, rng=None):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = []
    for _ in range(2):
        x = rng.normal(0, 1, n) * np.exp(-t * 6.9 / seconds)
        # жоғары жиіліктер тезірек өшеді: қарапайым low-pass (кумулятивті орта)
        k = 6
        x = np.convolve(x, np.ones(k) / k, mode="same")
        x[: int(0.012 * SR)] = 0  # pre-delay
        out.append(x / np.sqrt(np.sum(x ** 2)))
    return np.array(out)


def fft_conv(x, h):
    n = len(x) + len(h) - 1
    N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[:n]


def generate(path: Path, total=240.0):
    rng = np.random.default_rng(106)
    L = int((total + 6) * SR)
    mix = np.zeros((2, L), np.float32)

    def place(midi, start, dur, vel, pan):
        s = int(start * SR)
        if s >= L:
            return
        x = piano_note(midi, dur, vel, rng)[: L - s]
        mix[0, s:s + len(x)] += x * np.cos(pan * np.pi / 2)
        mix[1, s:s + len(x)] += x * np.sin(pan * np.pi / 2)

    t = 1.0
    bar = 0
    prev_mel = 76
    while t < total - 2 and bar < len(PROG):
        bass, arp = CHORDS[PROG[bar % len(PROG)]]
        intro = bar < 2
        place(bass, t, BAR * 1.6, 0.55, 0.35)
        if not intro:
            place(bass - 12, t, BAR * 1.6, 0.2, 0.35)
        # сол қол: 8-лік арпеджио (1-5-8-10 …)
        pattern = [0, 1, 2, 3, 2, 1, 2, 3]
        for i, k in enumerate(pattern):
            if intro and i % 2:
                continue
            v = 0.42 + 0.08 * (i == 0) + rng.uniform(-0.04, 0.04)
            place(arp[k], t + i * BEAT / 2 + rng.uniform(0, 0.012), BEAT * 2.6, v, 0.4 + 0.05 * k)
        # оң қол: әр тактіде 1–3 сирек әуен нотасы (аккордқа жақын)
        if bar >= 2 and bar % 8 != 7:
            chord_pcs = {m % 12 for m in arp}
            beats = [0, 2.5] if bar % 2 == 0 else [0, 1.5, 3]
            for b in beats:
                cands = [m for m in SCALE if abs(m - prev_mel) <= 5] or SCALE
                good = [m for m in cands if m % 12 in chord_pcs] if b == 0 else cands
                m = int(rng.choice(good or cands))
                prev_mel = m
                place(m, t + b * BEAT + rng.uniform(0, 0.015), BEAT * 3, 0.5 + rng.uniform(-0.05, 0.05), 0.62)
        t += BAR
        bar += 1

    h = ir(3.4, rng)
    wet = np.array([fft_conv(mix[c], h[c])[:L] for c in range(2)], np.float32)
    out = mix * 0.72 + wet * 0.55
    out = out[:, : int(total * SR)]
    tt = np.arange(out.shape[1]) / SR
    out *= np.minimum(1, tt / 2.5) * np.clip((total - tt) / 6, 0, 1)
    out /= np.max(np.abs(out)) + 1e-9
    out *= 0.89
    wav = path.with_suffix(".wav")
    import wave
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((out.T * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af",
                    "highpass=f=55,equalizer=f=180:t=q:w=1:g=-3,highshelf=f=6000:g=-3,loudnorm=I=-18:TP=-1.5",
                    "-ar", "48000", "-b:a", "256k", str(path)], check=True)
    wav.unlink()


VOICE_FX = ("highpass=f=75,afftdn=nr=10:nf=-45,equalizer=f=250:t=q:w=1.2:g=-2,"
            "equalizer=f=3200:t=q:w=1.0:g=2.5,deesser=i=0.35,"
            "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150:makeup=2,"
            "loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000")


VOICE_FX_TTS = "highpass=f=60,equalizer=f=3000:t=q:w=1.2:g=1.5,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000"


def enhance_voice(src: Path, dst: Path, fx: str = VOICE_FX):
    """Дикторды жеңіл өңдеу: шу азайту, төменгі гуіл, анықтық (3 кГц), de-esser, компрессия, -16 LUFS."""
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", fx,
                    "-ac", "1", "-c:a", "aac", "-b:a", "256k", str(dst)], check=True)


def main():
    DST.mkdir(parents=True, exist_ok=True)
    man = {"voice": None, "music": None, "musicGenerated": False, "musicDb": -6, "duckDb": -17}
    v = find("voice_tts")
    if v:  # ElevenLabs диктор: тек деңгей мен анықтық (шу азайту керек емес)
        enhance_voice(v, DST / "voice.m4a", VOICE_FX_TTS)
        man["voice"] = "audio/voice.m4a"
    elif (v := find("voice_raw")):  # өңделмеген жазба → жеңіл өңдеу
        enhance_voice(v, DST / "voice.m4a")
        man["voice"] = "audio/voice.m4a"
    elif (v := find("voice")):
        shutil.copy(v, DST / f"voice{v.suffix}")
        man["voice"] = f"audio/voice{v.suffix}"
    m = find("music")
    if m:
        shutil.copy(m, DST / f"music{m.suffix}")
        man["music"] = f"audio/music{m.suffix}"
    else:
        out = DST / "music_piano.mp3"
        if not out.exists():
            print("audio/music.mp3 жоқ → нәзік фортепиано әуенін синтездеймін…")
            generate(out)
        man["music"] = "audio/music_piano.mp3"
        man["musicGenerated"] = True
    (DST / "audio.json").write_text(json.dumps(man, ensure_ascii=False, indent=1), "utf-8")
    print(json.dumps(man, ensure_ascii=False))


if __name__ == "__main__":
    main()
