"""Builds the machine-room assets from the artist's layered art.

    python3 scripts/arcade-assets.py desktop   # "Desktop ver/" -> public/images/home/desktop/
    python3 scripts/arcade-assets.py mobile    # "mobile ver/" + machines_home.PNG -> public/images/home/

Run from the repo root. Needs numpy, Pillow and scikit-image. Each scene is a full image plus
one transparent layer per cabinet on the same canvas (see SCENES). Output: the background
image, one cutout per layer, and on stdout the JSON with each layer's cutout box and click
outline in output pixels: paste those into DESKTOP_SCENE / MOBILE_SCENE in
src/components/arcade/machines.ts (cabinets in the same back-to-front order).
"""

import json
import sys

import numpy as np
from PIL import Image, ImageFilter
from skimage import measure

# Layers are listed back to front: later ones are drawn over earlier ones.
SCENES = {
    "desktop": {
        "full": "Desktop ver/FullBackground.PNG",
        "layers": [
            ("Desktop ver/IMG_0859.PNG", "schedule"),
            ("Desktop ver/IMG_0857.PNG", "sponsors"),
            ("Desktop ver/IMG_0860.PNG", "tracks"),  # includes the character
            ("Desktop ver/IMG_0858.PNG", "faq"),
            ("Desktop ver/IMG_0861.PNG", "about"),
            ("Desktop ver/IMG_0862.PNG", "apply"),  # the sign only; its posts are in the background
        ],
        "sign": "Desktop ver/IMG_0862.PNG",
        "width": 2400,
        "rows": None,
        "image": "public/images/home/desktop/room.webp",
        "cutouts": "public/images/home/desktop",
    },
    "mobile": {
        "full": "machines_home.PNG",
        "layers": [
            ("mobile ver/IMG_0838.PNG", "tracks"),
            ("mobile ver/IMG_0837.PNG", "schedule"),
            ("mobile ver/IMG_0840.PNG", "about"),  # includes the character
            ("mobile ver/IMG_0835.PNG", "team"),
            ("mobile ver/IMG_0836.PNG", "sponsors"),  # in front of About
            ("mobile ver/IMG_0841.PNG", "faq"),  # includes the character
        ],
        "sign": None,
        "width": 2732,
        # the canvas has empty space at the top and bottom; the page uses these rows
        "rows": (100, 2045),
        "image": "public/images/home/machines.webp",
        "cutouts": "public/images/home/cabinets",
    },
}
BG = np.array([0, 0, 67])  # the art's background colour


def erase_sign(base, sign_alpha):
    """Removes the Apply sign and its posts, repainting the wall trim behind the posts."""
    grown = np.asarray(Image.fromarray(((sign_alpha > 0) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
    base[grown] = BG
    # The posts stand on the wall trim (a straight slanted band) to the right of the sign.
    x0, x1, y0, y1 = 2600, 3500, 600, 950
    region = base[y0:y1, x0:x1].astype(int)
    not_bg = np.abs(region - BG).sum(2) > 30
    xs = np.arange(x1 - x0)
    first = np.array([np.argmax(not_bg[:, x]) if not_bg[:, x].any() else -1 for x in xs])
    ok = first > 0
    for _ in range(5):  # fit the trim's top edge, dropping the post columns
        m, c = np.polyfit(xs[ok], first[ok], 1)
        ok = ok & (np.abs(first - (m * xs + c)) < 4)
    post = np.convolve(np.abs(first - (m * xs + c)) >= 4, np.ones(9), "same") > 0
    out = base[y0:y1, x0:x1].copy()
    for x in np.where(post)[0]:
        src = x
        while src > 0 and post[src]:
            src -= 1
        dy = int(round(m * (x - src)))
        col = np.roll(base[y0:y1, x0 + src].copy(), dy, axis=0)
        if dy > 0:
            col[:dy] = BG
        limit = int(m * x + c) + 55  # only the trim, not the cabinet below it
        out[:limit, x] = col[:limit]
    base[y0:y1, x0:x1] = out
    return base


def main(scene_name):
    cfg = SCENES[scene_name]
    orig = np.asarray(Image.open(cfg["full"]).convert("RGB")).copy()
    w0, h0 = orig.shape[1], orig.shape[0]
    s = cfg["width"] / w0
    full_size = (cfg["width"], round(h0 * s))
    r0, r1 = cfg["rows"] or (0, h0)
    top = round(r0 * s)  # output rows start here
    crop_rows = (0, top, full_size[0], round(r1 * s))

    base = orig.copy()
    if cfg["sign"]:
        base = erase_sign(base, np.asarray(Image.open(cfg["sign"]))[..., 3])
    Image.fromarray(base).resize(full_size, Image.LANCZOS).crop(crop_rows).save(cfg["image"], quality=82, method=6)

    result = {"size": [crop_rows[2], crop_rows[3] - top]}
    for file, name in cfg["layers"]:
        im = Image.open(file)
        if name == "apply":
            # the sign plus its posts: every pixel the erase changed, from the original art
            changed = (np.abs(orig.astype(int) - base.astype(int)).sum(2) > 0) * 255
            alpha = np.maximum(np.asarray(im)[..., 3], changed).astype(np.uint8)
            im = Image.fromarray(np.dstack([orig, alpha]), "RGBA")
        x1, y1, x2, y2 = im.getchannel("A").getbbox()
        box = [int(x1 * s), int(y1 * s), int(np.ceil(x2 * s)), int(np.ceil(y2 * s))]
        im.resize(full_size, Image.LANCZOS).crop(box).save(f"{cfg['cutouts']}/{name}.webp", quality=85, method=6)

        # Click outline: the layer's silhouette, grown a little and simplified
        q = 4
        mask = np.asarray(im.getchannel("A").resize((full_size[0] // q, full_size[1] // q), Image.BILINEAR)) > 100
        mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
        contour = max(measure.find_contours(np.pad(mask, 1).astype(float), 0.5), key=len) - 1
        poly = measure.approximate_polygon(contour, tolerance=2.0)[:-1]
        result[name] = {
            "cutout": [box[0], box[1] - top, box[2], box[3] - top],
            "outline": [[int(round(x * q)), int(round(y * q)) - top] for y, x in poly],
        }
    print(json.dumps(result))


if __name__ == "__main__":
    main(sys.argv[1])
