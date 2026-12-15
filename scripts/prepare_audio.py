#!/usr/bin/env python3
"""
./audio → ./public/audio
  - audio/voice.mp3 (ElevenLabs) болса — көшіреді.
  - audio/music.mp3 болса — көшіреді. Болмаса, уақытша фондық әуен синтездейді
    (жұмсақ оркестрлік pad, D minor → F major), public/audio/music_generated.mp3.
  - public/audio/audio.json манифест (Remotion оқиды).
Әуен деңгейі -18 dB, диктор сөйлегенде ducking (-28 dB) — src/components/Soundtrack.tsx.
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


CHORDS = {  # MIDI ноталары
    "Dm": [38, 50, 57, 62, 65, 69], "Bb": [34, 46, 53, 58, 62, 65], "F": [41, 53, 57, 60, 65, 69],
    "C": [36, 48, 55, 60, 64, 67], "Gm": [43, 50, 55, 58, 62, 67], "A": [33, 45, 52, 57, 61, 64],
    "Fmaj": [41, 53, 60, 65, 69, 72], "Csus": [36, 48, 55, 60, 65, 67],
}
PROG = ["Dm", "Bb", "F", "C", "Dm", "Gm", "Bb", "A"] * 3 + ["Bb", "C", "Fmaj", "Csus", "Fmaj", "Fmaj"]


def pad_segment(midis, dur, rng):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((2, n), np.float32)
    for i, m in enumerate(midis):
        base = note(m)
        amp = 0.9 if i == 0 else 0.55
        for d, pan in ((-0.07, 0.25), (0.0, 0.5), (0.07, 0.75)):
            f = base * 2 ** (d / 12)
            ph = rng.uniform(0, 2 * np.pi)
            wave = np.zeros(n, np.float32)
            for h in range(1, 7):  # «жұмсақ» ара-тіс: жоғары гармоникалар әлсіз
                if f * h > 5000:
                    break
                wave += (np.sin(2 * np.pi * f * h * t + ph * h) / h ** 1.6).astype(np.float32)
            lfo = 1 + 0.15 * np.sin(2 * np.pi * (0.11 + 0.03 * i) * t + ph)
            sig = wave * lfo * amp
            out[0] += sig * (1 - pan)
            out[1] += sig * pan
    # ADSR: баяу кіру, баяу шығу (crossfade үшін)
    env = np.minimum(1, t / 2.2) * np.minimum(1, (dur - t) / 2.2 + 0.0)
    env = np.clip(env, 0, 1) ** 1.3
    return out * env


def bells(total, rng):
    n = int(total * SR)
    out = np.zeros((2, n), np.float32)
    scale = [62, 65, 69, 72, 74, 77, 81]
    t = 3.0
    while t < total - 3:
        m = scale[rng.integers(len(scale))] + 12
        f = note(m)
        L = int(3.5 * SR)
        s = int(t * SR)
        tt = np.arange(min(L, n - s)) / SR
        sig = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 1.6) * 0.18
        pan = rng.uniform(0.2, 0.8)
        out[0, s:s + len(tt)] += sig * (1 - pan)
        out[1, s:s + len(tt)] += sig * pan
        t += rng.uniform(1.6, 4.2)
    return out


def reverb(x):
    y = x.copy()
    for d, g in ((0.031, 0.5), (0.047, 0.45), (0.071, 0.4), (0.113, 0.35), (0.173, 0.3), (0.257, 0.25)):
        k = int(d * SR)
        for _ in range(3):
            y[:, k:] += y[:, :-k] * g * 0.5
    return y


def generate(path: Path, total=230.0):
    rng = np.random.default_rng(106)
    seg = total / len(PROG)
    hop = seg
    L = int(total * SR) + SR * 4
    mix = np.zeros((2, L), np.float32)
    for i, c in enumerate(PROG):
        s = int(i * hop * SR)
        p = pad_segment(CHORDS[c], seg + 2.5, rng)
        mix[:, s:s + p.shape[1]] += p[:, : L - s]
    mix = mix[:, : int(total * SR)]
    mix += bells(total, rng)
    # sub-pulse (жүрек соғысы) — ақырын
    t = np.arange(mix.shape[1]) / SR
    pulse = np.sin(2 * np.pi * 36.7 * t) * (np.exp(-((t % 2.0)) * 5)) * 0.25
    mix += pulse
    mix = reverb(mix)
    fade = np.minimum(1, t / 4) * np.minimum(1, (total - t) / 8)
    mix *= fade
    mix /= np.max(np.abs(mix)) + 1e-9
    mix *= 0.89
    wav = path.with_suffix(".wav")
    import wave
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5",
                    "-ar", "48000", "-b:a", "256k", str(path)], check=True)
    wav.unlink()


def main():
    DST.mkdir(parents=True, exist_ok=True)
    man = {"voice": None, "music": None, "musicGenerated": False, "musicDb": -18, "duckDb": -28}
    v = find("voice")
    if v:
        shutil.copy(v, DST / f"voice{v.suffix}")
        man["voice"] = f"audio/voice{v.suffix}"
    m = find("music")
    if m:
        shutil.copy(m, DST / f"music{m.suffix}")
        man["music"] = f"audio/music{m.suffix}"
    else:
        out = DST / "music_generated.mp3"
        if not out.exists():
            print("audio/music.mp3 жоқ → уақытша фондық әуен синтездеймін…")
            generate(out)
        man["music"] = "audio/music_generated.mp3"
        man["musicGenerated"] = True
    (DST / "audio.json").write_text(json.dumps(man, ensure_ascii=False, indent=1), "utf-8")
    print(json.dumps(man, ensure_ascii=False))


if __name__ == "__main__":
    main()
