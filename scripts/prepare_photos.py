#!/usr/bin/env python3
"""
./photos → ./public/photos өңдеу:
  1. EXIF бағдарын қолдану (exif_transpose).
  2. Бүйірінен тартылған суреттерді автоматты түрде түзету: 0/90/180/270° бұрып,
     бет детекторы (OpenCV Haar) ең көп бет тапқан бағытты таңдайды.
     Қолмен түзету керек болса: photos/overrides.json → {"rotate": {"файл": 90}}.
  3. Instagram интерфейсін («1/4», дыбыс, профиль белгілері) анықтап, қиып/өшіру
     (overrides.json → "ig_cleanup"; белгілер автоматты табылмаса — қолмен аймақтар).
  4. Қайталанатын суреттерді (dHash) алып тастау.
  5. 2.5D parallax қабаттары: адамдар (бет + дене аймағы) → *_fg.png (мөлдір),
     фон → *_bg.jpg (адамдар орны inpaint арқылы толтырылған).
  6. public/photos/manifest.json — барлық сурет: өлшемі, бағыты, беттер, қабаттар.

Іске қосу: python3 scripts/prepare_photos.py
"""
import json, os, re, sys, hashlib, unicodedata
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "photos"
DST = ROOT / "public" / "photos"
OVR = SRC / "overrides.json"
MAX_SIDE = 2400

CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_alt2.xml")

TRANSLIT = dict(zip(
    "аәбвгғдеёжзийкқлмнңоөпрстуұүфхһцчшщъыіьэюя",
    ["a","a","b","v","g","g","d","e","e","zh","z","i","i","k","q","l","m","n","n","o","o","p","r","s","t","u","u","u","f","h","h","ts","ch","sh","sh","","y","i","","e","yu","ya"],
))


def slug(name: str) -> str:
    s = "".join(TRANSLIT.get(ch, ch) for ch in name.lower())
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")


def faces(gray):
    h, w = gray.shape
    scale = 900 / max(h, w)
    small = cv2.resize(gray, (int(w * scale), int(h * scale)))
    small = cv2.equalizeHist(small)
    min_side = max(14, int(min(small.shape) * 0.03))
    det = CASCADE.detectMultiScale(small, scaleFactor=1.08, minNeighbors=6, minSize=(min_side, min_side))
    return [tuple(int(int(v) / scale) for v in f) for f in det]


ROT = {0: None, 90: cv2.ROTATE_90_COUNTERCLOCKWISE, 180: cv2.ROTATE_180, 270: cv2.ROTATE_90_CLOCKWISE}


def auto_orient(bgr):
    """Return (best_angle_ccw, rotated image, faces, scores)."""
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    scores = {}
    for ang, code in ROT.items():
        g = gray if code is None else cv2.rotate(gray, code)
        scores[ang] = len(faces(g))
    best = max(scores, key=lambda a: (scores[a], a == 0))
    s0 = scores[0]
    # Тік суретте бет табылса, бұру үшін айқын басымдық керек (жалған детекцияға қарсы)
    if scores[best] == s0 or (s0 >= 1 and (scores[best] < 3 * s0 or scores[best] - s0 < 3)):
        best = 0
    out = bgr if ROT[best] is None else cv2.rotate(bgr, ROT[best])
    return best, out, scores


def dhash(bgr, size=12):
    g = cv2.resize(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), (size + 1, size))
    return (g[:, 1:] > g[:, :-1]).flatten()


def detect_ig_ui(bgr):
    """Instagram карусель белгілерін іздеу: оң жақ жоғарғы «1/4» күңгірт пилюля және
    төменгі бұрыштардағы күңгірт дөңгелектер. Табылса, (crop_bottom, inpaint_rects) қайтарады."""
    h, w = bgr.shape[:2]
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    rects = []
    # жоғарғы оң бұрыш: ақ мәтіні бар біркелкі күңгірт сұр пилюля
    zone = gray[: int(h * 0.2), int(w * 0.8):]
    hsv = cv2.cvtColor(bgr[: int(h * 0.2), int(w * 0.8):], cv2.COLOR_BGR2HSV)
    pill = ((zone > 45) & (zone < 95) & (hsv[..., 1] < 40)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(pill)
    for i in range(1, n):
        x, y, ww, hh, area = st[i]
        if ww > w * 0.05 and 0.4 < hh / max(ww, 1) < 1.0 and area > 0.55 * ww * hh:
            rects.append([int(w * 0.8) + x - 6, y - 6, ww + 12, hh + 12])
    # төменгі бұрыштар: дөңгелек түймелер
    found_bottom = False
    for x0 in (0, int(w * 0.85)):
        z = gray[int(h * 0.82):, x0: x0 + int(w * 0.15)]
        circ = cv2.HoughCircles(cv2.medianBlur(z, 5), cv2.HOUGH_GRADIENT, 1.2, 40,
                                param1=80, param2=35, minRadius=int(w * 0.02), maxRadius=int(w * 0.06))
        if circ is not None:
            found_bottom = True
    # Instagram қолтаңбасы: «1/4» пилюлясы міндетті (тек дөңгелектер — жалған дабыл болуы мүмкін)
    if not rects:
        return None
    crop_bottom = int(h * 0.875) if found_bottom else h
    return {"crop_bottom": int(crop_bottom), "inpaint": [[int(v) for v in r] for r in rects]}


def apply_ig_cleanup(bgr, spec):
    img = bgr.copy()
    if spec.get("inpaint"):
        mask = np.zeros(img.shape[:2], np.uint8)
        for x, y, ww, hh in spec["inpaint"]:
            cv2.rectangle(mask, (max(0, x), max(0, y)), (x + ww, y + hh), 255, -1)
        mask = cv2.dilate(mask, np.ones((7, 7), np.uint8))
        img = cv2.inpaint(img, mask, 9, cv2.INPAINT_TELEA)
    cb = spec.get("crop_bottom")
    if cb:
        img = img[:cb]
    return img


def layers(bgr, face_list, out_base: Path):
    """2.5D: адамдарды фоннан бөлек қабатқа шығару (беттерге негізделген маска)."""
    h, w = bgr.shape[:2]
    if not face_list:
        return None
    mask = np.zeros((h, w), np.float32)
    for (x, y, fw, fh) in face_list:
        cx = x + fw / 2
        # бас — эллипс, дене — төмен қарай кеңейетін трапеция
        cv2.ellipse(mask, (int(cx), int(y + fh * 0.45)), (int(fw * 0.78), int(fh * 0.85)), 0, 0, 360, 1.0, -1)
        body = np.array([[cx - fw * 0.75, y + fh * 1.05], [cx + fw * 0.75, y + fh * 1.05],
                         [cx + fw * 1.55, h], [cx - fw * 1.55, h]], np.int32)
        cv2.fillPoly(mask, [body], 1.0)
    fs = int(np.median([f[2] for f in face_list]))
    mask = cv2.GaussianBlur(mask, (0, 0), max(3, fs * 0.18))
    mask = np.clip(mask * 1.4, 0, 1)
    rgba = np.dstack([cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB), (mask * 255).astype(np.uint8)])
    Image.fromarray(rgba).save(out_base.with_name(out_base.name + "_fg.png"), optimize=True)
    hole = (cv2.dilate((mask > 0.15).astype(np.uint8) * 255, np.ones((15, 15), np.uint8)))
    small = 700 / max(h, w)
    bg_small = cv2.inpaint(cv2.resize(bgr, None, fx=small, fy=small),
                           cv2.resize(hole, None, fx=small, fy=small), 12, cv2.INPAINT_TELEA)
    bg = cv2.resize(bg_small, (w, h), interpolation=cv2.INTER_CUBIC)
    m3 = (cv2.GaussianBlur(hole.astype(np.float32) / 255, (0, 0), 8))[..., None]
    bg = (bgr * (1 - m3) + cv2.GaussianBlur(bg, (0, 0), 6) * m3).astype(np.uint8)
    cv2.imwrite(str(out_base.with_name(out_base.name + "_bg.jpg")), bg, [cv2.IMWRITE_JPEG_QUALITY, 90])
    return True


def main():
    ovr = json.loads(OVR.read_text("utf-8")) if OVR.exists() else {}
    rot_ovr = ovr.get("rotate", {})
    ig_ovr = ovr.get("ig_cleanup", {})
    DST.mkdir(parents=True, exist_ok=True)
    manifest, hashes, report = {}, [], []
    for folder in sorted(p for p in SRC.iterdir() if p.is_dir()):
        for f in sorted(folder.iterdir()):
            if f.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
                continue
            rel = f"{folder.name}/{f.name}"
            pil = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
            bgr = cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)
            if max(bgr.shape[:2]) > MAX_SIDE:
                s = MAX_SIDE / max(bgr.shape[:2])
                bgr = cv2.resize(bgr, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            if rel in rot_ovr:
                ang = int(rot_ovr[rel]) % 360
                bgr = bgr if ROT[ang] is None else cv2.rotate(bgr, ROT[ang])
                scores = {"manual": ang}
            else:
                ang, bgr, scores = auto_orient(bgr)
            ig = ig_ovr.get(rel) or detect_ig_ui(bgr)
            if ig:
                bgr = apply_ig_cleanup(bgr, ig)
            dh = dhash(bgr)
            dup = next((k for k, hsh in hashes if np.count_nonzero(dh != hsh) <= 6), None)
            if dup:
                report.append(f"  ⧉ {rel:48s} қайталанады → {dup}, алынып тасталды")
                continue
            hashes.append((rel, dh))
            name = slug(f.stem)
            key = f"{folder.name}/{name}"
            out = DST / folder.name / name
            out.parent.mkdir(parents=True, exist_ok=True)
            cv2.imwrite(str(out) + ".jpg", bgr, [cv2.IMWRITE_JPEG_QUALITY, 93])
            fl = faces(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY))
            has_layers = bool(layers(bgr, fl, out))
            h, w = bgr.shape[:2]
            manifest[key] = {
                "src": f"photos/{folder.name}/{name}.jpg",
                "fg": f"photos/{folder.name}/{name}_fg.png" if has_layers else None,
                "bg": f"photos/{folder.name}/{name}_bg.jpg" if has_layers else None,
                "original": rel, "title": f.stem, "w": w, "h": h, "rotated": ang,
                "faces": [[round(x / w, 4), round(y / h, 4), round(fw / w, 4), round(fh / h, 4)] for x, y, fw, fh in fl],
                "ig_cleanup": ig or None,
            }
            report.append(f"  ✓ {rel:48s} бұрылды {ang:>3}°  беттер={len(fl):2d}  {w}×{h}"
                          f"{'  IG-тазаланды' if ig else ''}  ұпай={scores}")
    (DST / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), "utf-8")
    print("\n".join(report))
    print(f"\n{len(manifest)} сурет → public/photos/manifest.json")


if __name__ == "__main__":
    main()
