"""Builds the masks for the machine room's flicker (MachineRoom's screen glow and the desktop title).

    python3 scripts/arcade-flicker-masks.py

Run from the repo root, after scripts/arcade-assets.py (it reads the images that script writes)
and whenever a cabinet's `screen` rectangle in src/components/arcade/machines.ts changes. Needs
numpy, Pillow and scikit-image.

Output (white, shaped by alpha, used as CSS mask-image):
- screen-<id>.webp next to each scene's cutouts: the screen's face, the patch of the screen's
  colour found inside its `screen` rectangle and followed out to the drawn edge (a character
  standing in front isn't included), on the canvas of the cabinet's `cutout` box.
- desktop/title-mask.webp: the SASEHACKS letters of the desktop art plus their glow, cropped to
  the box printed on stdout (paste it into DESKTOP_SCENE.titleGlow).
"""

import json
import re

import numpy as np
from PIL import Image, ImageFilter
from skimage import measure

SCENES = {
    # scene const in machines.ts -> (image, mask folder)
    "MOBILE_SCENE": ("public/images/home/machines.webp", "public/images/home/cabinets"),
    "DESKTOP_SCENE": ("public/images/home/desktop/room.webp", "public/images/home/desktop"),
}
TITLE_SEARCH = (60, 180, 1300, 560)  # desktop art: the area the title is in (x1, y1, x2, y2)


def scene_cabinets(src, const):
    """{id: (screen, cutout)} rectangles [x1, y1, x2, y2] for the cabinets of one scene in machines.ts."""
    start = src.index(f"export const {const}")
    end = src.find("export const", start + 1)
    block = src[start : end if end != -1 else len(src)]
    nums = lambda t: [int(v) for v in t.split(",")]
    return {
        m[1]: (nums(m[2]), nums(m[3]))
        for m in re.finditer(r'id: "(\w+)",\s*screen: \[([\d,\s]+)\],(?:\s*//[^\n]*)?\s*cutout: \[([\d,\s]+)\]', block)
    }


def save_mask(alpha, path):
    a = Image.fromarray(alpha.astype(np.uint8))
    white = Image.new("L", a.size, 255)
    Image.merge("RGBA", (white, white, white, a)).save(path, lossless=True, method=6)


def screen_mask(rgb, inner):
    """The screen's face: the patch of the screen's main colour (sampled inside `inner`, the
    hand-measured screen rectangle) that covers most of `inner`, followed out to the screen's
    drawn edge, which can lie outside `inner`. Slightly softened at the edge."""
    ix1, iy1, ix2, iy2 = inner
    q = (rgb[iy1:iy2, ix1:ix2] // 24).reshape(-1, 3)
    colours, counts = np.unique(q, axis=0, return_counts=True)
    main = colours[np.argmax(counts)]
    same = np.abs(rgb.astype(int) // 24 - main).sum(2) <= 1
    labels = measure.label(same, connectivity=1)
    inside = labels[iy1:iy2, ix1:ix2]
    face = np.argmax(np.bincount(inside.ravel(), minlength=labels.max() + 1)[1:]) + 1
    m = Image.fromarray(((labels == face) * 255).astype(np.uint8))
    # close small holes (antialiased specks, scan noise) and cover the outline's inner edge
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(1)))


def title_mask(rgb):
    """The big cyan letters (not the smaller date line) plus a blurred halo for their glow."""
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    cyan = (g > 150) & (b > 150) & (r < 150)
    labels = measure.label(cyan, connectivity=2)
    sizes = np.bincount(labels.ravel())
    big = np.isin(labels, np.where(sizes > 3000)[0][1:]) if len(sizes) > 1 else cyan
    big &= labels > 0
    letters = Image.fromarray((big * 255).astype(np.uint8))
    halo = np.asarray(letters.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(14))).astype(float)
    return np.maximum(np.asarray(letters), np.minimum(255, halo * 1.6))


def main():
    src = open("src/components/arcade/machines.ts").read()
    for const, (image, folder) in SCENES.items():
        rgb = np.asarray(Image.open(image).convert("RGB"))
        for cid, (screen, (x1, y1, x2, y2)) in scene_cabinets(src, const).items():
            inner = [screen[0] - x1, screen[1] - y1, screen[2] - x1, screen[3] - y1]
            save_mask(screen_mask(rgb[y1:y2, x1:x2], inner), f"{folder}/screen-{cid}.webp")

    rgb = np.asarray(Image.open(SCENES["DESKTOP_SCENE"][0]).convert("RGB"))
    sx1, sy1, sx2, sy2 = TITLE_SEARCH
    alpha = title_mask(rgb[sy1:sy2, sx1:sx2])
    ys, xs = np.where(alpha > 4)
    bx1, by1, bx2, by2 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    save_mask(alpha[by1:by2, bx1:bx2], "public/images/home/desktop/title-mask.webp")
    print(json.dumps({"titleGlow": [int(sx1 + bx1), int(sy1 + by1), int(sx1 + bx2), int(sy1 + by2)]}))


if __name__ == "__main__":
    main()
