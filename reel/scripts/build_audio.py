#!/usr/bin/env python3
"""Builds every audio asset for the reel and the timing data the video uses.

  * VO:    voice/<cue-id>.wav|mp3 if you recorded it, otherwise temporary Piper TTS (Kazakh)
  * words: per-word subtitle timings inside each cue (syllable-weighted over the speech span)
  * lips:  per-frame mouth-open envelope for the avatar (60 fps)
  * SFX:   keys / click / whoosh / ding / pop / error, synthesised
  * MUS:   ~42 s lo-fi / tech beat, synthesised

Usage:  python3 scripts/build_audio.py [--voice-model PATH] [--speaker 4]
"""
import argparse, json, os, re, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src/config/timeline.json"), encoding="utf-8"))
PUB = os.path.join(ROOT, "public/audio")
SR = 48000
FPS = TL["fps"]
VOWELS = set("аәеёиоөуұүыіэюяaeiouy")


def write_wav(path, x, sr=SR):
    x = np.clip(x, -1, 1)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def read_audio(path):
    """Decode any audio file to mono float32 @ SR via ffmpeg."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


# ---------------------------------------------------------------- VO
def make_vo(cue, model, speaker, length_scale):
    out = os.path.join(PUB, "vo", f"{cue['id']}.wav")
    for ext in ("wav", "mp3", "m4a"):
        user = os.path.join(ROOT, "voice", f"{cue['id']}.{ext}")
        if os.path.exists(user):
            x = read_audio(user)
            break
    else:
        tmp = out + ".tmp.wav"
        subprocess.run(["piper", "-m", model, "-s", str(speaker), "--length-scale", str(length_scale),
                        "-f", tmp], input=cue["tts"].encode(), check=True, capture_output=True)
        x = read_audio(tmp); os.remove(tmp)
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    write_wav(out, x)
    return x


def speech_span(x):
    win = int(SR * 0.01)
    n = len(x) // win
    rms = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(1))
    on = np.where(rms > rms.max() * 0.08)[0]
    if len(on) == 0:
        return 0.0, len(x) / SR
    return on[0] * win / SR, (on[-1] + 1) * win / SR


def word_timings(sub, s0, s1):
    toks = []
    for raw in sub.split():
        accent = raw.startswith("*") and raw.endswith("*") and len(raw) > 1
        text = raw.strip("*")
        weight = sum(c.lower() in VOWELS for c in text)
        if re.search(r"[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]", text) and weight == 0:
            weight = 1
        toks.append({"text": text, "accent": accent, "w": weight})
    total = sum(t["w"] for t in toks) or 1
    t = s0
    for tok in toks:
        tok["start"] = round(t, 3)
        t += (s1 - s0) * tok["w"] / total
        tok["end"] = round(t, 3)
        del tok["w"]
    return toks


# ---------------------------------------------------------------- SFX
def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def lowpass(x, cutoff):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(4, cutoff, "low", fs=SR, output="sos"), x)


def bandpass(x, lo, hi):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


rng = np.random.default_rng(7)


def sfx_click():
    n = int(SR * 0.06)
    x = bandpass(rng.standard_normal(n), 1800, 6000) * env(n, 0.0005, 0.008)
    x += np.sin(2 * np.pi * 2200 * np.arange(n) / SR) * env(n, 0.0005, 0.004) * 0.5
    return x / np.abs(x).max() * 0.8


def sfx_keys(sec=1.6):
    n = int(SR * sec); x = np.zeros(n); t = 0.02
    while t < sec - 0.08:
        k = int(SR * 0.05); i = int(t * SR)
        hit = bandpass(rng.standard_normal(k), 900 + rng.random() * 1500, 5000) * env(k, 0.0005, 0.012)
        x[i:i + k] += hit * (0.5 + 0.5 * rng.random())
        t += 0.06 + rng.random() * 0.07
    return x / np.abs(x).max() * 0.7


def sfx_whoosh(sec=0.45):
    n = int(SR * sec); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    from scipy.signal import butter, sosfilt
    out = np.zeros(n); blk = 512
    for i in range(0, n, blk):
        f = 400 + 5000 * np.sin(np.pi * min(1, i / n)) ** 2
        sos = butter(2, [f * 0.6, min(f * 1.6, SR / 2 - 100)], "band", fs=SR, output="sos")
        out[i:i + blk] = sosfilt(sos, noise[i:i + blk])
    shape = np.sin(np.pi * t / sec) ** 1.5
    return out * shape / np.abs(out * shape).max() * 0.7


def sfx_ding():
    n = int(SR * 1.6); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
            for f, a, d in [(1318.5, 1, 0.6), (2637, 0.35, 0.3), (1975.5, 0.25, 0.4), (3951, 0.1, 0.15)])
    x[: int(SR * 0.003)] *= np.linspace(0, 1, int(SR * 0.003))
    return x / np.abs(x).max() * 0.8


def sfx_pop():
    n = int(SR * 0.12); t = np.arange(n) / SR
    f = 300 + 900 * np.exp(-t / 0.02)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.04)
    return x * 0.8


def sfx_error():
    n = int(SR * 0.32); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 220 * t)) * 0.3 * (t < 0.12) + np.sign(np.sin(2 * np.pi * 180 * t)) * 0.3 * (t >= 0.16)
    return lowpass(x * env(n, 0.002, 0.2), 2500)


# ---------------------------------------------------------------- MUSIC
def music(sec):
    bpm = 86; beat = 60 / bpm; n = int(SR * sec); t = np.arange(n) / SR
    out = np.zeros(n)
    chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]]  # Am7 Fmaj7 Cmaj7 G7
    m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
    bar = beat * 4
    # electric-piano pad
    for b in range(int(sec / bar) + 1):
        ch = chords[b % 4]; s = int(b * bar * SR); L = int(bar * SR)
        if s >= n: break
        L = min(L, n - s); tt = np.arange(L) / SR
        for hit in (0, 2.5 * beat):
            hs = int(hit * SR)
            if hs >= L: continue
            tl = tt[: L - hs]
            for m in ch:
                f = m2f(m) * (1 + 0.002 * np.sin(2 * np.pi * 5 * tl))
                v = (np.sin(2 * np.pi * f * tl) + 0.3 * np.sin(4 * np.pi * f * tl)) * np.exp(-tl / 1.4) * 0.06
                out[s + hs: s + L] += v
        # bass
        bf = m2f(ch[0] - 12)
        out[s: s + L] += np.sin(2 * np.pi * bf * tt) * np.exp(-tt / 0.9) * 0.22 * np.minimum(1, tt / 0.01)
    out = lowpass(out, 3200)
    # drums
    for i in range(int(sec / beat * 2) + 1):
        pos = i * beat / 2; s = int(pos * SR)
        if s >= n: break
        step = i % 8
        if step in (0, 5):  # kick
            L = int(0.3 * SR); tt = np.arange(min(L, n - s)) / SR
            f = 50 + 90 * np.exp(-tt / 0.03)
            out[s:s + len(tt)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.14) * 0.55
        if step in (2, 6):  # snare
            L = min(int(0.2 * SR), n - s)
            out[s:s + L] += bandpass(rng.standard_normal(L), 900, 6000) * env(L, 0.001, 0.06) * 0.25
        # hats (swung)
        hs = s + (int(0.045 * SR) if i % 2 else 0)
        L = min(int(0.05 * SR), n - hs)
        if L > 0:
            out[hs:hs + L] += bandpass(rng.standard_normal(L), 6000, 14000) * env(L, 0.0005, 0.015) * (0.12 if i % 2 else 0.18)
    # vinyl crackle
    crack = np.zeros(n); idx = rng.integers(0, n, int(sec * 25)); crack[idx] = rng.standard_normal(len(idx)) * 0.15
    out += lowpass(crack, 5000) + lowpass(rng.standard_normal(n), 1200) * 0.004
    fade = np.minimum(1, np.minimum(t / 0.8, (sec - t) / 1.5))
    out *= np.clip(fade, 0, 1)
    return out / np.abs(out).max() * 0.85


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice-model", default=os.environ.get("PIPER_MODEL", os.path.join(ROOT, "voices/kk_KZ-issai-high.onnx")))
    ap.add_argument("--speaker", type=int, default=4)
    ap.add_argument("--length-scale", type=float, default=0.9)
    a = ap.parse_args()
    os.makedirs(os.path.join(PUB, "vo"), exist_ok=True); os.makedirs(os.path.join(PUB, "sfx"), exist_ok=True)

    total_frames = int(TL["durationSec"] * FPS)
    timeline = np.zeros(int(TL["durationSec"] * SR) + SR)
    cues = {}
    for i, cue in enumerate(TL["cues"]):
        x = make_vo(cue, a.voice_model, a.speaker, a.length_scale)
        s0, s1 = speech_span(x)
        dur = len(x) / SR
        nxt = TL["cues"][i + 1]["start"] if i + 1 < len(TL["cues"]) else TL["durationSec"]
        if cue["start"] + s1 > nxt:
            print(f"WARNING {cue['id']}: speech ends {cue['start'] + s1:.2f}s, after next cue at {nxt:.2f}s", file=sys.stderr)
        st = int(cue["start"] * SR)
        timeline[st: st + len(x)] += x[: len(timeline) - st]
        cues[cue["id"]] = {"file": f"audio/vo/{cue['id']}.wav", "duration": round(dur, 3),
                           "speechStart": round(s0, 3), "speechEnd": round(s1, 3),
                           "words": word_timings(cue["sub"], cue["start"] + s0, cue["start"] + s1)}
        print(f"{cue['id']}  {cue['start']:5.2f}s  speech {cue['start'] + s0:5.2f}-{cue['start'] + s1:5.2f}  {cue['tts']}")

    # mouth envelope per frame
    hop = SR // FPS
    frames = np.array([np.sqrt(np.mean(timeline[f * hop:(f + 1) * hop] ** 2)) for f in range(total_frames)])
    frames = frames / (np.percentile(frames[frames > 1e-4], 90) + 1e-9)
    frames = np.clip(frames, 0, 1)
    sm = np.convolve(frames, [0.25, 0.5, 0.25], "same")
    lips = [round(float(v), 2) for v in sm]

    json.dump({"cues": cues, "lips": lips}, open(os.path.join(ROOT, "src/generated/audio.json"), "w", encoding="utf-8"),
              ensure_ascii=False)

    for name, fn in [("click", sfx_click), ("keys", sfx_keys), ("whoosh", sfx_whoosh), ("ding", sfx_ding),
                     ("pop", sfx_pop), ("error", sfx_error)]:
        write_wav(os.path.join(PUB, "sfx", f"{name}.wav"), fn())
    write_wav(os.path.join(PUB, "music.wav"), music(TL["durationSec"] + 1))
    print("audio ok")


if __name__ == "__main__":
    main()
