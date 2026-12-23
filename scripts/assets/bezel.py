# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.3.4", "pillow==11.3.0", "scipy==1.16.2"]
# ///
"""Derive the kit's phone frame from the app repo's iPhone 17 Pro bezel.

    uv run scripts/assets/bezel.py BEZEL.png OUT_DIR

BEZEL.png is DelirioApp's scripts/bezels/iphone-17-pro.png (1350x2760, screen cutout
1206x2622 at 72,69: DEVICE_SPECS in scripts/snapshot-gallery.py). Writes, to OUT_DIR:

  bezel-{540,1350}.webp           the bezel, its screen transparent
  bezel-sticker-{636,1590}.webp   the same, plus a white die-cut outline that follows the real
                                  silhouette (side buttons included) and the store frames' soft
                                  shadow, on a canvas PAD px larger on every side

The outline is baked rather than drawn with CSS, which would take a stack of drop-shadow()
filters on every phone, repainted whenever the phone moves. Prints the geometry the kit's
manifest records as JSON, after checking it against the art: a screen clipped to CUTOUT with
CLIP_RADIUS corners must cover the whole cutout and never show outside the phone's body.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SIZE = (1350, 2760)
CUTOUT = (72, 69, 1206, 2622)
CLIP_RADIUS = 145
# A black plate under the screen, a little larger than it, so rounding at small sizes shows
# black (the bezel's own colour) rather than a hairline of the page.
PLATE_GROW, PLATE_RADIUS = 16, 175

WIDTHS = (540, 1350)
PAD = 120
OUTLINE = 22
SHADOW_RGB = (24, 10, 60)
SHADOW_ALPHA, SHADOW_DROP, SHADOW_SIGMA = 0.34, 22, 27


def rounded(shape, x, y, w, h, r):
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]]
    dx = np.maximum(np.maximum(x + r - xx, xx - (x + w - 1 - r)), 0)
    dy = np.maximum(np.maximum(y + r - yy, yy - (y + h - 1 - r)), 0)
    return (xx >= x) & (xx < x + w) & (yy >= y) & (yy < y + h) & (dx * dx + dy * dy <= r * r)


def screen_hole(alpha):
    """Every not-fully-opaque pixel connected to the middle of the screen: the cutout and its soft rim."""
    x, y, w, h = CUTOUT
    labels, _ = ndimage.label(alpha < 255)
    return labels == labels[y + h // 2, x + w // 2]


def check_geometry(alpha, hole):
    x, y, w, h = CUTOUT
    for grow, radius in ((0, CLIP_RADIUS), (PLATE_GROW, PLATE_RADIUS)):
        plate = rounded(alpha.shape, x - grow, y - grow, w + 2 * grow, h + 2 * grow, radius)
        if (hole & ~plate).any() or (plate & ~hole & (alpha < 250)).any():
            sys.exit(f"the screen clip (grow {grow}, radius {radius}) no longer fits this bezel")


def sticker(rgba, hole):
    pad = ((PAD, PAD), (PAD, PAD))
    art = np.pad(rgba, pad + ((0, 0),)).astype(np.float64) / 255
    hole = np.pad(hole, pad)
    art_a = art[..., 3]
    body = (art_a > 16 / 255) | hole
    die = np.clip(OUTLINE + 0.5 - ndimage.distance_transform_edt(~body), 0, 1)
    die = ndimage.gaussian_filter(die, 0.5)
    shadow = ndimage.gaussian_filter(ndimage.shift(die, (SHADOW_DROP, 0), order=1), SHADOW_SIGMA) * SHADOW_ALPHA

    a = die + shadow * (1 - die)
    safe = np.where(a > 0, a, 1)
    rgb = (die[..., None] + np.array(SHADOW_RGB) / 255 * (shadow * (1 - die))[..., None]) / safe[..., None]
    out_a = art_a + a * (1 - art_a)
    safe = np.where(out_a > 0, out_a, 1)
    out = np.dstack([(art[..., :3] * art_a[..., None] + rgb * (a * (1 - art_a))[..., None]) / safe[..., None], out_a])
    out[hole] = art[hole]  # nothing of the outline or shadow shows through the screen
    edge = max(out_a[0].max(), out_a[-1].max(), out_a[:, 0].max(), out_a[:, -1].max())
    if edge > 2 / 255:
        sys.exit(f"PAD too small: the shadow reaches the edge at alpha {edge * 255:.1f}/255")
    return np.clip(np.round(out * 255), 0, 255).astype(np.uint8)


def write(rgba, width, out):
    image = Image.fromarray(rgba).convert("RGBa")
    if image.width != width:
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / "bezel.png"
        image.convert("RGBA").save(png)
        subprocess.run(["cwebp", "-quiet", "-q", "82", "-m", "6", "-sharp_yuv", "-alpha_q", "100", "-alpha_filter", "best",
                        str(png), "-o", str(out)], check=True)


def main():
    source, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    rgba = np.asarray(Image.open(source).convert("RGBA"))
    if rgba.shape[1::-1] != SIZE:
        sys.exit(f"expected a {SIZE} bezel")
    hole = screen_hole(rgba[..., 3])
    check_geometry(rgba[..., 3], hole)
    die_cut = sticker(rgba, hole)
    for width in WIDTHS:
        write(rgba, width, out_dir / f"bezel-{width}.webp")
        wide = round(width * die_cut.shape[1] / SIZE[0])
        write(die_cut, wide, out_dir / f"bezel-sticker-{wide}.webp")
    print(json.dumps({"size": SIZE, "cutout": CUTOUT, "clipRadius": CLIP_RADIUS,
                      "plate": [PLATE_GROW, PLATE_RADIUS], "pad": PAD}))


if __name__ == "__main__":
    main()
