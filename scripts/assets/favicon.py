# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow==11.3.0"]
# ///
"""The site favicon: a flat white Delirio D on the app icon's violet, built to read at 16-32 px.

    uv run scripts/assets/favicon.py svg MASTER.svg public/favicon.svg        # from logo-brand_primary_white_v2
    uv run scripts/assets/favicon.py png MASTER.png public/favicon-32.png --size 32   # from logo-brand_primary-raster_white_v2

The app icon (icon-brand_app-icon-light_v3) is a moulded 3D D that turns to mush below
about 48 px, so the favicon uses the flat catalog mark on the same ground, #6A3CCD, as a
rounded tile. The D is drawn larger than on the app icon (22/32 of the tile height rather
than 606/1024) because at 16 px every pixel of counter matters. The SVG copies the
catalog path verbatim and only positions it; the PNG fallbacks are the raster export of
the same mark, supersampled and reduced.
"""
import argparse
import re
import sys

from PIL import Image, ImageDraw

VIOLET = (106, 60, 205)
TILE = 32.0
RADIUS = 7.0  # of 32
MARK_H = 22.0  # of 32


def mark_box(mark_w: float, mark_h: float) -> tuple[float, float, float]:
    scale = MARK_H / mark_h
    w = mark_w * scale
    return (TILE - w) / 2, (TILE - MARK_H) / 2, scale


def build_svg(master: str, out: str) -> None:
    src = open(master).read()
    vb = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', src)
    paths = re.findall(r"<path\b[^>]*/>", src)
    if not vb or len(paths) != 1:
        sys.exit("expected one viewBox and one <path> in the catalog SVG")
    mw, mh = float(vb.group(1)), float(vb.group(2))
    x, y, s = mark_box(mw, mh)
    path = re.sub(r'fill="[^"]*"', 'fill="#fff"', paths[0])
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">'
        f'<rect width="32" height="32" rx="{RADIUS:g}" fill="#6A3CCD"/>'
        f'<g transform="translate({x:.4f} {y:.4f}) scale({s:.6f})">{path}</g>'
        f"</svg>\n"
    )
    open(out, "w").write(svg)


def build_png(master: str, out: str, size: int) -> None:
    ss = 16  # supersample
    big = size * ss
    tile = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    m = Image.new("L", (big, big), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, big - 1, big - 1), RADIUS / TILE * big, fill=255)
    tile.paste(Image.new("RGBA", (big, big), VIOLET + (255,)), (0, 0), m)
    mark = Image.open(master).convert("RGBA")
    x, y, s = mark_box(mark.width, mark.height)
    k = big / TILE
    mw, mh = round(mark.width * s * k), round(MARK_H * k)
    mark = mark.convert("RGBa").resize((mw, mh), Image.LANCZOS).convert("RGBA")
    tile.alpha_composite(mark, (round(x * k), round(y * k)))
    tile = tile.convert("RGBa").resize((size, size), Image.LANCZOS).convert("RGBA")
    tile.save(out, optimize=True)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("kind", choices=["svg", "png"])
    p.add_argument("master")
    p.add_argument("out")
    p.add_argument("--size", type=int, default=32)
    a = p.parse_args()
    if a.kind == "svg":
        build_svg(a.master, a.out)
    else:
        build_png(a.master, a.out, a.size)


if __name__ == "__main__":
    main()
