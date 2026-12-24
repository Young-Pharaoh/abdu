# Converts personal/me.png (not in Git) to the two character grids in src/data/portrait.json.
# The background outline is specific to that photo. From frontend/:
#   uv run --no-project --with numpy --with opencv-python-headless python tools/make_portrait.py
import json
import pathlib

import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
COLS = 76
CHAR_ASPECT = 0.6  # JetBrains Mono advance width / line height at line-height 1
X0, Y0, X1, Y1 = 130, 0, 670, 610
RAMP = " .,:;~+=ox*#%@"

img = cv2.imread(str(ROOT / "personal/me.png"))
h, w = img.shape[:2]

# Seed GrabCut with a rough head-and-shoulders outline.
mask = np.full((h, w), cv2.GC_BGD, np.uint8)
loose = np.array([[225, 150], [250, 70], [330, 5], [450, 0], [520, 60], [545, 200], [565, 230], [550, 330],
                  [525, 400], [530, 455], [640, 520], [760, 580], [800, 660], [800, 804], [0, 804], [0, 640],
                  [60, 560], [180, 490], [285, 455], [285, 370], [235, 330], [230, 240]])
sure = np.array([[265, 150], [300, 75], [400, 45], [490, 80], [515, 200], [520, 330], [490, 400], [500, 470],
                 [620, 545], [720, 600], [760, 804], [40, 804], [70, 620], [180, 525], [300, 475], [310, 400],
                 [275, 330], [262, 230]])
cv2.fillPoly(mask, [loose], cv2.GC_PR_FGD)
cv2.fillPoly(mask, [sure], cv2.GC_FGD)
cv2.grabCut(img, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 1.0, 0.0).astype(np.float32)

gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
gray = cv2.createCLAHE(clipLimit=1.3, tileGridSize=(3, 3)).apply(gray).astype(np.float32) / 255
gray = np.clip(gray + 0.8 * (gray - cv2.GaussianBlur(gray, (0, 0), 5)), 0, 1)

rows = round(COLS * CHAR_ASPECT * (Y1 - Y0) / (X1 - X0))
size = (COLS, rows)
lum = cv2.resize(gray[Y0:Y1, X0:X1], size, interpolation=cv2.INTER_AREA)
cov = cv2.resize(fg[Y0:Y1, X0:X1], size, interpolation=cv2.INTER_AREA)

inside = lum[cov > 0.5]
lo, hi = np.percentile(inside, [3, 97])
lum = np.clip((lum - lo) / (hi - lo), 0, 1)


def grid(ink):
    out = []
    for r in range(rows):
        line = ""
        for c in range(COLS):
            line += " " if cov[r, c] < 0.45 else RAMP[int(round(ink[r, c] * (len(RAMP) - 1)))]
        out.append(line)
    return out


# Dark theme: light is ink, with a floor so hair and shirt keep a silhouette. Light theme: shadow is ink.
dark = grid(0.09 + 0.91 * lum ** 1.1)
light = grid(0.06 + 0.94 * (1 - lum) ** 1.15)
(ROOT / "frontend/src/data/portrait.json").write_text(json.dumps({"dark": dark, "light": light}, indent=0) + "\n")
