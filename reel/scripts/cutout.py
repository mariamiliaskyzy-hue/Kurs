#!/usr/bin/env python3
"""Removes the white background from assets/symbat_photo.jpg → public/avatar/symbat.png.
The person's pixels are not altered: only the background becomes transparent
(soft alpha on fine hair strands, with white de-spill)."""
import os, numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = np.asarray(Image.open(os.path.join(ROOT, 'assets/symbat_photo.jpg')).convert('RGB')).astype(np.float32)
mn = im.min(2); mx = im.max(2)
# "near white" = bright and unsaturated
whiteish = (mn > 228) & (mx - mn < 22)
lab, _ = ndi.label(whiteish)
border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
bg = np.isin(lab, border[border > 0])
# fill tiny holes inside the subject so skin highlights stay opaque
fg = ndi.binary_fill_holes(~bg)
fg = ndi.binary_opening(fg, iterations=1)
# soft alpha in a thin band around the edge (hair strands)
dist_out = ndi.distance_transform_edt(~fg)
dist_in = ndi.distance_transform_edt(fg)
soft = np.clip((255 - mn) / (255 - 170), 0, 1)
alpha = np.where(fg, np.where(dist_in < 3, np.maximum(soft, dist_in / 3), 1.0), np.where(dist_out < 6, soft * (dist_out < 6), 0.0))
alpha = np.clip(alpha, 0, 1)
# de-spill white from semi-transparent pixels: I = a*C + (1-a)*255
a = alpha[..., None]
col = np.where(a > 0.02, (im - (1 - a) * 255) / np.maximum(a, 0.02), 0)
col = np.where(a >= 0.999, im, col)
out = np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)
img = Image.fromarray(out, 'RGBA')
bbox = img.getbbox()
img = img.crop(bbox)
img.save(os.path.join(ROOT, 'public/avatar/symbat.png'))
import json
json.dump({'w': img.size[0], 'h': img.size[1], 'ox': bbox[0], 'oy': bbox[1]}, open(os.path.join(ROOT, 'src/generated/avatar.json'), 'w'))
print('saved', img.size, bbox)
