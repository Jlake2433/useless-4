"""Removes the text labels baked into the creator's character art.

Usage: python3 tools/clean_labels.py <source-dir> <out-dir>
Labels at an image edge are cropped away. Labels painted over the art are
masked (by colour, inside a known box) and filled in with OpenCV inpainting.
"""
import os
import sys

import cv2
import numpy as np

# file: list of operations
#   ('inpaint', (x0, y0, x1, y1), 'dark'|'light')  - text colour inside the box
#   ('crop', (x0, y0, x1, y1))                     - keep only this box (applied last)
CLEAN = {
    '90fbc13a-image.jpg': [('inpaint', (370, 510, 650, 610), 'dark')],           # Rage
    '32635646-image.jpg': [('inpaint', (290, 750, 635, 850), 'dark')],           # Enden
    '8dd7f203-image.jpg': [('crop', (0, 0, 1536, 830))],                         # The Four Guardians
    'a6b145e2-image.png': [('crop', (0, 0, 1024, 1180))],                        # The Manipulator
    '336f3ed0-image.jpg': [('inpaint', (680, 140, 880, 215), 'dark')],           # Rigor
    '99ea115d-image.jpg': [('inpaint', (0, 1230, 800, 1440), 'dark')],           # Faith with Hope (shadow)
    'd0068e3f-image.jpg': [('inpaint', (30, 1250, 840, 1475), 'black')],          # Faith with Hope (street)
    '86b926a8-image.jpg': [('inpaint', (705, 140, 950, 235), 'dark')],           # Faith
    '10c8022d-image.jpg': [('inpaint', (700, 70, 965, 230), 'dark')],           # Hope
    '9166b7b7-image.jpg': [('inpaint', (675, 115, 965, 220), 'dark')],           # Mercy
    '5bed2966-image.jpg': [('inpaint', (220, 555, 845, 670), 'light')],          # Peak Enden
}


def text_mask(img, box, tone):
    x0, y0, x1, y1 = box
    region = img[y0:y1, x0:x1].astype(np.int16)
    if tone == 'dark':
        m = region.max(axis=2) < 70
    elif tone == 'black':  # only near-pure black, so dark starry shadows survive
        m = region.max(axis=2) < 38
    else:
        m = (region.min(axis=2) > 200) & ((region.max(axis=2) - region.min(axis=2)) < 40)
    mask = np.zeros(img.shape[:2], np.uint8)
    mask[y0:y1, x0:x1][m] = 255
    return cv2.dilate(mask, np.ones((7, 7), np.uint8), iterations=1)


def fill(img, mask, box, margin=48):
    # Frequency-selective reconstruction keeps surrounding texture better than diffusion.
    h, w = img.shape[:2]
    x0, y0, x1, y1 = max(0, box[0] - margin), max(0, box[1] - margin), min(w, box[2] + margin), min(h, box[3] + margin)
    sub = img[y0:y1, x0:x1].copy()
    valid = cv2.bitwise_not(mask[y0:y1, x0:x1])
    out = np.zeros_like(sub)
    cv2.xphoto.inpaint(sub, valid, out, cv2.xphoto.INPAINT_FSR_FAST)
    img = img.copy()
    img[y0:y1, x0:x1] = out
    return img


def clean(path, ops):
    img = cv2.imread(path, cv2.IMREAD_COLOR)
    crop = None
    for op in ops:
        if op[0] == 'inpaint':
            mask = text_mask(img, op[1], op[2])
            img = fill(img, mask, op[1])
        elif op[0] == 'crop':
            crop = op[1]
    if crop:
        x0, y0, x1, y1 = crop
        img = img[y0:y1, x0:x1]
    return img


def main(src, out):
    os.makedirs(out, exist_ok=True)
    for name in os.listdir(src):
        if 'image' not in name:
            continue
        path = os.path.join(src, name)
        img = clean(path, CLEAN.get(name, [])) if name in CLEAN else cv2.imread(path)
        cv2.imwrite(os.path.join(out, os.path.splitext(name)[0] + '.png'), img)
        print('cleaned', name)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
