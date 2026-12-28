# Draws mainland Ecuador as a character grid in src/data/ecuador.json: real relief inside the real border.
# Border: Natural Earth (public domain). Elevation: Terrain Tiles on AWS Open Data. From frontend/:
#   uv run --no-project --with numpy --with opencv-python-headless python tools/make_map.py
import json
import math
import pathlib
import urllib.request

import cv2
import numpy as np

OUT = pathlib.Path(__file__).resolve().parents[1] / "src/data/ecuador.json"
BORDERS = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson"
TILES = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
COLS, ROWS, CHAR_ASPECT = 76, 52, 0.6
RAMP = " .,:;~+=ox*#%@"
QUITO = (-78.47, -0.18)
Z, X0, Y0, N = 7, 35, 63, 3


def fetch(url):
    with urllib.request.urlopen(url) as response:
        return response.read()


def pixel(lon, lat):
    scale = 256 * 2**Z
    lat = math.radians(lat)
    return ((lon + 180) / 360 * scale - X0 * 256, (1 - math.asinh(math.tan(lat)) / math.pi) / 2 * scale - Y0 * 256)


relief = np.vstack([np.hstack([
    cv2.imdecode(np.frombuffer(fetch(TILES.format(z=Z, x=X0 + x, y=Y0 + y)), np.uint8), cv2.IMREAD_COLOR).astype(np.float32)
    for x in range(N)]) for y in range(N)])
height = relief[..., 2] * 256 + relief[..., 1] + relief[..., 0] / 256 - 32768

country = next(f for f in json.loads(fetch(BORDERS))["features"] if f["properties"]["ADM0_A3"] == "ECU")
mainland = max((p[0] for p in country["geometry"]["coordinates"]), key=len)
outline = np.array([pixel(*point[:2]) for point in mainland], np.float32)
mask = np.zeros(height.shape, np.float32)
cv2.fillPoly(mask, [outline.round().astype(np.int32)], 1.0)

# Fit the country in the grid without stretching it.
(left, top), (right, bottom) = outline.min(0), outline.max(0)
cell = max((right - left) / (COLS - 2) / CHAR_ASPECT, (bottom - top) / (ROWS - 2))
ox, oy = (left + right) / 2 - COLS * CHAR_ASPECT * cell / 2, (top + bottom) / 2 - ROWS * cell / 2
grid = np.float32([[1 / (cell * CHAR_ASPECT), 0, -ox / (cell * CHAR_ASPECT)], [0, 1 / cell, -oy / cell]])
grid[:, 2] -= 0.5


def sample(image):
    soft = cv2.GaussianBlur(image, (0, 0), cell * 0.3)
    return cv2.warpAffine(soft, grid, (COLS, ROWS), flags=cv2.INTER_LINEAR)


dy, dx = np.gradient(cv2.GaussianBlur(height, (0, 0), 1.2))
light = np.clip((dx + dy) / 900, -1, 1)
cover, high, slope = sample(mask), np.clip(sample(height) / 4200, 0, 1), sample(light.astype(np.float32))
tone = np.clip(0.16 + 0.62 * high**0.8 + 1.5 * slope, 0.08, 1)
index = np.where(cover > 0.45, 1 + np.round(tone * 12), 0).astype(int)

qx, qy = pixel(*QUITO)
quito = [int((qx - ox) / (cell * CHAR_ASPECT)), int((qy - oy) / cell)]
rows = ["".join(RAMP[i] for i in row) for row in index]
OUT.write_text(json.dumps({"quito": quito, "rows": rows}, indent=0) + "\n")
print("\n".join(rows), quito)
