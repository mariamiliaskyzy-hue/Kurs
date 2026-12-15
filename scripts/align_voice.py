#!/usr/bin/env python3
"""
Диктор дауысын (audio/voice.mp3) script/narration.json сөйлемдеріне синхрондау.

Тәсілдер (бар болса, ретімен):
  1. faster-whisper / openai-whisper — сөз деңгейіндегі timestamps (language="kk").
  2. ffmpeg silencedetect — дауыстағы үзілістер.
  3. Дауыс жоқ болса — буын санына негізделген бағалау (кейін дауыс қосылғанда қайта іске қосыңыз).

Сөйлем шекаралары динамикалық бағдарламалау арқылы таңдалады: әр шекара буын санына
пропорционал күтілетін уақытқа ең жақын әрі ең ұзын үзіліске түседі.

Нәтиже: src/timing.generated.json  (уақыттар — дауыс файлының ішіндегі секундтар)
Іске қосу: python3 scripts/align_voice.py [--model small]
"""
import json, re, subprocess, sys, math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NARR = ROOT / "script" / "narration.json"
OUT = ROOT / "src" / "timing.generated.json"
VOICE_CANDIDATES = [ROOT / "audio" / "voice.mp3", ROOT / "audio" / "voice.wav", ROOT / "public" / "audio" / "voice.mp3"]

VOWELS = set("аәеиоөұүыіэюяуёaeiouy")
SYL_RATE = 9.4          # «буын»/сек: дауыс жоқта бағалау үшін (≈150 сөз/мин, ElevenLabs қалыпты қарқыны)
PAUSE_SENT = 0.5
PAUSE_COMMA = 0.15


def syllables(text: str) -> float:
    t = text.lower()
    n = 0.0
    for m in re.finditer(r"\d+", t):
        d = m.group()
        n += 10 if len(d) == 4 else 3 * len(d)   # «бір мың тоғыз жүз…» ≈ 10 буын
    t = re.sub(r"\d+", " ", t)
    n += sum(1 for ch in t if ch in VOWELS)
    n += 2 * t.count("№")
    return max(n, 1)


def norm(w: str) -> str:
    return re.sub(r"[^\wәғқңөұүһі]", "", w.lower())


def load():
    data = json.loads(NARR.read_text("utf-8"))
    sents = []
    for sec in data["sections"]:
        for s in sec["sentences"]:
            sents.append({**s, "section": sec["id"], "syl": syllables(s["text"])})
    return sents


def ffprobe_duration(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True).stdout.strip()
    return float(out)


def silences(p, noise="-35dB", d=0.22):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", f"silencedetect=noise={noise}:d={d}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(starts, ends + [ffprobe_duration(p)] * (len(starts) - len(ends))))


def whisper_words(p, model_name):
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel(model_name, compute_type="int8")
        segs, _ = model.transcribe(str(p), language="kk", word_timestamps=True, vad_filter=False)
        return [{"w": w.word.strip(), "s": w.start, "e": w.end} for seg in segs for w in seg.words]
    except Exception as e:  # noqa
        print(f"  faster-whisper қолжетімсіз ({type(e).__name__}: {e}); openai-whisper сынап көремін…")
    try:
        import whisper
        model = whisper.load_model(model_name)
        res = model.transcribe(str(p), language="kk", word_timestamps=True)
        return [{"w": w["word"].strip(), "s": w["start"], "e": w["end"]} for seg in res["segments"] for w in seg["words"]]
    except Exception as e:  # noqa
        print(f"  whisper қолжетімсіз ({type(e).__name__}); silencedetect қолданамын.")
        return None


def choose_boundaries(gaps, sents, t0, t1):
    """gaps: [(start,end)] үзілістер. Әр сөйлем аралығы үшін бір үзіліс таңдау (DP)."""
    n = len(sents)
    if n == 1:
        return []
    total = sum(s["syl"] for s in sents) + PAUSE_SENT * SYL_RATE * (n - 1)
    exp, acc = [], 0
    for s in sents[:-1]:
        acc += s["syl"] + PAUSE_SENT * SYL_RATE / 2
        exp.append(t0 + (t1 - t0) * acc / total)
        acc += PAUSE_SENT * SYL_RATE / 2
    gaps = [g for g in gaps if t0 < (g[0] + g[1]) / 2 < t1]
    m = len(gaps)
    if m < n - 1:
        return None
    span = t1 - t0
    INF = 1e18
    # cost[k][j]: k-шекараны j-үзіліске қою
    def cost(k, j):
        mid = (gaps[j][0] + gaps[j][1]) / 2
        dur = gaps[j][1] - gaps[j][0]
        return ((mid - exp[k]) / (span / n)) ** 2 * 1.0 - math.log(dur + 0.05) * 1.2
    dp = [[INF] * m for _ in range(n - 1)]
    bk = [[-1] * m for _ in range(n - 1)]
    for j in range(m):
        dp[0][j] = cost(0, j)
    for k in range(1, n - 1):
        best, bj = INF, -1
        for j in range(m):
            if j - 1 >= 0 and dp[k - 1][j - 1] < best:
                best, bj = dp[k - 1][j - 1], j - 1
            if best < INF:
                dp[k][j] = best + cost(k, j)
                bk[k][j] = bj
    j = min(range(m), key=lambda x: dp[n - 2][x])
    picks = []
    for k in range(n - 2, -1, -1):
        picks.append(gaps[j])
        j = bk[k][j]
    return picks[::-1]


def proportional_anchor(sent, word, start, end):
    words = sent["text"].split()
    target = norm(word)
    idx = next((i for i, w in enumerate(words) if norm(w).startswith(target) or target.startswith(norm(w)) and norm(w)), None)
    if idx is None:
        return start
    before = syllables(" ".join(words[:idx]))
    tot = syllables(sent["text"])
    return round(start + (end - start) * before / tot, 3)


def main():
    model_name = sys.argv[sys.argv.index("--model") + 1] if "--model" in sys.argv else "small"
    sents = load()
    voice = next((p for p in VOICE_CANDIDATES if p.exists()), None)
    words = None
    if voice is None:
        method = "estimate"
        t = 0.3
        for s in sents:
            commas = s["text"].count(",") + s["text"].count("—")
            dur = s["syl"] / SYL_RATE + commas * PAUSE_COMMA
            s["start"], s["end"] = round(t, 3), round(t + dur, 3)
            t += dur + PAUSE_SENT
        duration = round(t + 0.5, 3)
    else:
        duration = ffprobe_duration(voice)
        words = whisper_words(voice, model_name) if "--no-whisper" not in sys.argv else None
        if words:
            method = "whisper"
            gaps = [(a["e"], b["s"]) for a, b in zip(words, words[1:]) if b["s"] - a["e"] > 0.08]
            t0, t1 = words[0]["s"], words[-1]["e"]
        else:
            method = "silencedetect"
            sil = silences(voice)
            t0 = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
            t1 = sil[-1][0] if sil and sil[-1][1] >= duration - 0.05 else duration
            gaps = [g for g in sil if g[0] > t0 + 0.1 and g[1] < t1 - 0.1]
        picks = choose_boundaries(gaps, sents, t0, t1)
        if picks is None:
            print("  ⚠ үзілістер жеткіліксіз — буынға пропорционал бөлемін")
            total = sum(s["syl"] for s in sents)
            acc = 0
            for s in sents:
                s["start"] = round(t0 + (t1 - t0) * acc / total, 3)
                acc += s["syl"]
                s["end"] = round(t0 + (t1 - t0) * acc / total, 3)
        else:
            bounds = [t0] + [x for g in picks for x in g] + [t1]
            for i, s in enumerate(sents):
                s["start"], s["end"] = round(bounds[2 * i], 3), round(bounds[2 * i + 1], 3)
    for s in sents:
        s["anchorTimes"] = {}
        for a in s.get("anchors", []):
            t = None
            if words:
                inside = [w for w in words if s["start"] - 0.1 <= w["s"] <= s["end"]]
                tgt = norm(a)
                hit = next((w for w in inside if norm(w["w"]) and (norm(w["w"]).startswith(tgt[:5]) or tgt.startswith(norm(w["w"])[:5]))), None)
                t = hit["s"] if hit else None
            s["anchorTimes"][a] = round(t, 3) if t is not None else proportional_anchor(s, a, s["start"], s["end"])
    out = {
        "method": method,
        "voiceFile": str(voice.relative_to(ROOT)) if voice else None,
        "voiceDuration": duration,
        "sentences": [{k: s[k] for k in ("id", "section", "text", "start", "end", "anchorTimes")} for s in sents],
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), "utf-8")
    print(f"Тәсіл: {method}; дауыс ұзақтығы {duration:.2f} c; {len(sents)} сөйлем → {OUT.relative_to(ROOT)}")
    for s in sents:
        print(f"  {s['id']:3s} {s['start']:7.2f} → {s['end']:7.2f}  {s['text'][:70]}")


if __name__ == "__main__":
    main()
