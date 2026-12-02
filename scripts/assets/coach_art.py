# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow==11.3.0", "numpy==2.3.2", "scipy==1.16.1"]
# ///
"""Derive a web-sized WebP of a catalog coach master, plain or as a die-cut sticker.

    uv run scripts/assets/coach_art.py MASTER.png OUT.webp --box X,Y,W,H --height H [--sticker] [--bleed-bottom]

The exact invocation (with MASTER and OUT as placeholders) is what goes in
`delirio-assets pin ... --derived-by`, so a file can be re-derived when the master
moves on. Every step is deterministic:

1. Defringe. The catalog bodies were rendered on black and matted, so their
   antialiased edge pixels carry black in their colour (mean edge RGB is about
   30,20,12). Each pixel below alpha 250 takes the colour of the nearest pixel at or
   above it, and alpha >= 250 is set to 255 (the matte leaves interiors at 254).
   Alpha itself is untouched, so the silhouette is the master's.
2. Crop to --box, in master pixels. The box may run past the master's edges; the
   overflow is transparent. Kit files of one family share a box, so every pose sits
   at the same scale and on the same baseline, and the plain and sticker files of one
   pose have the same size and the figure in the same place.
3. Resize to --height with Lanczos on premultiplied alpha.
4. --sticker: a white outline grown from the silhouette by a true Euclidean distance
   (so fingers and hair strands get the full width, unlike a blur-and-threshold),
   smoothed by a morphological close (default: the same radius; --close widens it)
   so it reads as one die-cut shape, with pinholes filled, then a soft shadow under it in the store frames' colour, rgb(24,10,60) at
   34%, offset straight down. Outline, offset and blur are fractions of the output
   height, matched to the App Store frames (16px outline, 16px offset, 20px blur on a
   1800px figure). --bleed-bottom leaves the bottom edge open for crops that run off
   the bottom of the frame (the waist-up art), so they sit flush on an edge.
5. Encode with cwebp (lossy colour, lossless alpha).

The script refuses to write a sticker whose outline or shadow would be clipped by the
box, rather than shipping a flat edge.
"""
import argparse
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage

SHADOW_RGB = np.array([24, 10, 60], dtype=np.float64)


def defringe(rgba: np.ndarray) -> np.ndarray:
    a = rgba[..., 3]
    solid = a >= 250
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    out = rgba.copy()
    out[..., :3] = rgba[iy, ix, :3]
    out[..., 3] = np.where(solid, 255, a)
    return out


def crop_box(rgba: np.ndarray, box: tuple[int, int, int, int]) -> np.ndarray:
    x, y, w, h = box
    out = np.zeros((h, w, 4), dtype=rgba.dtype)
    H, W = rgba.shape[:2]
    sx0, sy0, sx1, sy1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if sx1 > sx0 and sy1 > sy0:
        out[sy0 - y:sy1 - y, sx0 - x:sx1 - x] = rgba[sy0:sy1, sx0:sx1]
    # The overflow is zero alpha; the resize is premultiplied, so its colour never counts.
    return out


def resize(rgba: np.ndarray, height: int) -> np.ndarray:
    h, w = rgba.shape[:2]
    width = round(w * height / h)
    im = Image.fromarray(rgba).convert("RGBa")
    im = im.resize((width, height), Image.LANCZOS).convert("RGBA")
    return np.asarray(im).astype(np.float64) / 255.0


def over(top_rgb, top_a, bot_rgb, bot_a):
    out_a = top_a + bot_a * (1 - top_a)
    safe = np.where(out_a > 0, out_a, 1)
    out_rgb = (top_rgb * top_a[..., None] + bot_rgb * (bot_a * (1 - top_a))[..., None]) / safe[..., None]
    return out_rgb, out_a


def sticker(img: np.ndarray, outline: float, close: float | None, shadow: float, offset: float, blur: float,
            bleed_bottom: bool) -> np.ndarray:
    h, w = img.shape[:2]
    r = outline * h
    c = r if close is None else close * h  # closing radius
    off = offset * h
    sigma = blur * h
    fig_a = img[..., 3]
    mask = fig_a > (16 / 255)
    # Work on a padded field so the close never meets the array edge; the bottom pad
    # repeats the last row when the crop bleeds, so that edge stays open.
    pad = int(np.ceil(r + c)) + 4
    mask = np.pad(mask, ((pad, 0), (pad, pad)))
    bottom = np.repeat(mask[-1:], pad, axis=0) if bleed_bottom else np.zeros((pad, mask.shape[1]), bool)
    mask = np.concatenate([mask, bottom], axis=0)
    d = ndimage.distance_transform_edt(~mask)
    grown = d <= (r + c)
    d2 = ndimage.distance_transform_edt(grown)
    # Pinholes the outline encloses (a hair strand against the neck) are filled, as a
    # die-cut would be; larger gaps (a hand on a hip) stay open.
    shape = d2 >= c
    holes, n = ndimage.label(ndimage.binary_fill_holes(shape) & ~shape)
    sizes = ndimage.sum_labels(np.ones_like(holes), holes, index=np.arange(1, n + 1))
    small = np.isin(holes, 1 + np.flatnonzero(sizes < (5 * r) ** 2))
    d2, small = d2[pad:pad + h, pad:pad + w], small[pad:pad + h, pad:pad + w]
    sil = np.clip(d2 - c + 0.5, 0, 1)
    small = ndimage.binary_dilation(small, iterations=2)  # cover the hole's own antialiased rim
    sil = ndimage.gaussian_filter(np.maximum(sil, small), 0.5)
    sil = np.maximum(sil, fig_a)

    sh = ndimage.shift(sil, (off, 0), order=1, mode="constant", cval=0)
    sh = ndimage.gaussian_filter(sh, sigma) * shadow

    rgb = np.broadcast_to(SHADOW_RGB / 255, img.shape[:2] + (3,))
    rgb, a = over(np.ones(img.shape[:2] + (3,)), sil, rgb, sh)
    rgb, a = over(img[..., :3], fig_a, rgb, a)

    edges = [a[0, :], a[:, 0], a[:, -1]] + ([] if bleed_bottom else [a[-1, :]])
    worst = max(float(e.max()) for e in edges)
    if worst > 2 / 255:
        sys.exit(f"box too small: sticker reaches the edge at alpha {worst * 255:.1f}/255; widen --box")
    return np.dstack([rgb, a])


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("master")
    p.add_argument("out")
    p.add_argument("--box", required=True, help="X,Y,W,H in master pixels")
    p.add_argument("--height", type=int, required=True, help="output height in pixels")
    p.add_argument("--sticker", action="store_true")
    p.add_argument("--bleed-bottom", action="store_true")
    p.add_argument("--outline", type=float, default=0.008, help="outline width / output height")
    p.add_argument("--close", type=float, default=None,
                   help="closing radius / output height (default: the outline width); larger fills wider gaps")
    p.add_argument("--shadow", type=float, default=0.34, help="shadow opacity, 0 for none")
    p.add_argument("--shadow-offset", type=float, default=0.008, help="shadow drop / output height")
    p.add_argument("--shadow-blur", type=float, default=0.01, help="shadow gaussian sigma / output height")
    p.add_argument("--quality", type=int, default=82, help="cwebp -q")
    args = p.parse_args()

    box = tuple(int(v) for v in args.box.split(","))
    if len(box) != 4:
        sys.exit("--box takes X,Y,W,H")

    rgba = np.asarray(Image.open(args.master).convert("RGBA"))
    img = resize(crop_box(defringe(rgba), box), args.height)
    if args.sticker:
        img = sticker(img, args.outline, args.close, args.shadow, args.shadow_offset, args.shadow_blur, args.bleed_bottom)

    out8 = np.clip(np.round(img * 255), 0, 255).astype(np.uint8)
    with tempfile.TemporaryDirectory() as tmp:
        png = os.path.join(tmp, "frame.png")
        Image.fromarray(out8).save(png)
        subprocess.run(
            ["cwebp", "-quiet", "-q", str(args.quality), "-m", "6", "-sharp_yuv",
             "-alpha_q", "100", "-alpha_filter", "best", png, "-o", args.out],
            check=True,
        )
    print(f"{args.out} {out8.shape[1]}x{out8.shape[0]} {os.path.getsize(args.out)} bytes")


if __name__ == "__main__":
    main()
