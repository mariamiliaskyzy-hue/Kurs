#!/usr/bin/env python3
"""
Ғимарат сахнасы (before/after wipe) үшін суреттер:
  before: photos/building/before.jpg болса — сол, әйтпесе «Жас түлек – 2021» суретіндегі ғимарат қасбеті.
  after:  photos/building/after.jpg болса — сол (2026 жөндеуден кейінгі нақты сурет),
          әйтпесе — сол қасбеттің алтын «сызба» (blueprint) нұсқасы: жөндеу жобасы ретінде.
Нәтиже: public/photos/building/{before,after}.jpg + building.json
"""
import json
from pathlib import Path
import cv2, numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "photos" / "building"
OUT.mkdir(parents=True, exist_ok=True)
src_before = ROOT / "photos" / "building" / "before.jpg"
src_after = ROOT / "photos" / "building" / "after.jpg"

def fit169(img):
    h, w = img.shape[:2]
    th = int(w * 9 / 16)
    if th <= h:
        return img[:th]
    tw = int(h * 16 / 9)
    x0 = (w - tw) // 2
    return img[:, x0:x0 + tw]

if src_before.exists():
    before = fit169(cv2.imread(str(src_before)))
else:
    before = fit169(cv2.imread(str(ROOT / "public/photos/today/00_zhas_tulek_2021.jpg")))
before = cv2.resize(before, (1920, 1080), interpolation=cv2.INTER_CUBIC)
cv2.imwrite(str(OUT / "before.jpg"), before, [cv2.IMWRITE_JPEG_QUALITY, 92])

meta = {"before": "photos/building/before.jpg", "after": "photos/building/after.jpg", "afterIsBlueprint": not src_after.exists()}
if src_after.exists():
    after = cv2.resize(fit169(cv2.imread(str(src_after))), (1920, 1080), interpolation=cv2.INTER_CUBIC)
else:
    g = cv2.cvtColor(before, cv2.COLOR_BGR2GRAY)
    g = cv2.bilateralFilter(g, 9, 50, 50)
    e = cv2.Canny(g, 60, 150)
    e = cv2.dilate(e, np.ones((2, 2), np.uint8))
    glow = cv2.GaussianBlur(e.astype(np.float32), (0, 0), 6)
    navy = np.zeros_like(before, np.float32)
    navy[:] = (40, 26, 14)  # BGR ≈ #0E1A28
    # сызба торы
    for x in range(0, 1920, 48):
        cv2.line(navy, (x, 0), (x, 1080), (70, 52, 34) if x % 240 else (95, 72, 48), 1)
    for y in range(0, 1080, 48):
        cv2.line(navy, (0, y), (1920, y), (70, 52, 34) if y % 240 else (95, 72, 48), 1)
    gold = np.array([92, 184, 222], np.float32)
    a = (e.astype(np.float32) / 255)[..., None]
    gl = (glow / max(glow.max(), 1))[..., None]
    after = navy * (1 - a) + gold * a + gold * gl * 0.55
    # фотоның өзі өте әлсіз (тереңдік үшін)
    after = after * 0.88 + before.astype(np.float32) * 0.12 * np.array([1.1, 1.0, 0.8])
    after = np.clip(after, 0, 255).astype(np.uint8)
cv2.imwrite(str(OUT / "after.jpg"), after, [cv2.IMWRITE_JPEG_QUALITY, 92])
(OUT / "building.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))
print(meta)
