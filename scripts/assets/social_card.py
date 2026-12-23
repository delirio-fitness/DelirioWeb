# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow==11.3.0", "numpy==2.3.2", "scipy==1.16.1"]
# ///
"""The default Open Graph / Twitter card, 1200x630, in the App Store page's look.

    uv run scripts/assets/social_card.py MASTERS FONT.ttf public/og-image.png

MASTERS is a directory holding these catalog masters under their catalog file names
(`delirio-assets fetch <id> --to MASTERS`, no --lock):

    coach-reed_full-body-pose-1_v3.png   coach-iris_full-body-pose-1_v3.png
    logo-brand_wordmark_white_v2.png

FONT is Poppins ExtraBold (SIL OFL 1.1, Google Fonts), the closest open face to the store
lettering, which was drawn by an image model and is not a font. Everything is composed
here from catalog art: violet ground #6A3CCD, white headline with the last word in the
store yellow #FFD640, the coaches as die-cut stickers made by coach_art.py, exactly as
store frame 1 uses the same two poses.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import coach_art  # noqa: E402

W, H = 1200, 630
VIOLET = (106, 60, 205)
YELLOW = (255, 214, 64)
WHITE = (255, 255, 255)
TRACKING = -0.035  # em; the store lettering is set tight


def figure(path: str, height: int) -> Image.Image:
    rgba = np.asarray(Image.open(path).convert("RGBA"))
    ys, xs = np.nonzero(rgba[..., 3] > 8)
    m = 130  # master px of room for the outline and shadow
    box = (xs.min() - m, ys.min() - m, xs.max() - xs.min() + 2 * m, ys.max() - ys.min() + 2 * m + 120)
    img = coach_art.resize(coach_art.crop_box(coach_art.defringe(rgba), box), height)
    img = coach_art.sticker(img, outline=0.009, close=None, shadow=0.34, offset=0.009, blur=0.011, bleed_bottom=False)
    return Image.fromarray(np.clip(np.round(img * 255), 0, 255).astype(np.uint8))


def draw_tracked(d: ImageDraw.ImageDraw, xy, text: str, font: ImageFont.FreeTypeFont, fill, tracking: float) -> float:
    x, y = xy
    size = font.size
    for i, ch in enumerate(text):
        d.text((x, y), ch, font=font, fill=fill)
        nxt = text[i + 1] if i + 1 < len(text) else ""
        # advance including the pair's kerning, then the tracking
        adv = font.getlength(ch + nxt) - font.getlength(nxt) if nxt else font.getlength(ch)
        x += adv + tracking * size
    return x


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("masters")
    p.add_argument("font")
    p.add_argument("out")
    a = p.parse_args()

    card = Image.new("RGBA", (W, H), VIOLET + (255,))

    # Coaches on the right, Reed then Iris with her thumbs-up over his arm, as in store
    # frame 1. They run off the bottom edge so their faces stay large in a small preview.
    reed = figure(os.path.join(a.masters, "coach-reed_full-body-pose-1_v3.png"), 800)
    iris = figure(os.path.join(a.masters, "coach-iris_full-body-pose-1_v3.png"), 770)
    card.alpha_composite(reed, (604, 8))
    card.alpha_composite(iris, (604 + reed.width - 120, 30))

    d = ImageDraw.Draw(card)
    wordmark = Image.open(os.path.join(a.masters, "logo-brand_wordmark_white_v2.png")).convert("RGBA")
    wm_h = 44
    wordmark = wordmark.convert("RGBa").resize((round(wordmark.width * wm_h / wordmark.height), wm_h), Image.LANCZOS).convert("RGBA")
    card.alpha_composite(wordmark, (72, 72))

    font = ImageFont.truetype(a.font, 112)
    lines = [("Training", WHITE), ("alone is", WHITE), ("over.", YELLOW)]
    y = 168
    for text, colour in lines:
        draw_tracked(d, (66, y), text, font, colour + (255,), TRACKING)
        y += 118

    card.convert("RGB").save(a.out, optimize=True)
    print(a.out, os.path.getsize(a.out), "bytes")


if __name__ == "__main__":
    main()
