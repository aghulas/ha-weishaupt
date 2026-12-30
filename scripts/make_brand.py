#!/usr/bin/env python3
"""Draw the brand images of the integration (needs Pillow; development tool).

The Weishaupt wordmark, unaltered (weishaupt-wordmark.png, from the header of www.weishaupt.de), above an own symbol:
a house and its flame. The wordmark is a trademark of its owner and only says which heating systems the integration is
for. The app Weishaupt2MQTT carries a mark of the same family. Home Assistant (2026.3 and later) and HACS take the images
from custom_components/weishaupt/brand/.
"""
import re
from pathlib import Path

from PIL import Image, ImageDraw

BRAND = Path(__file__).resolve().parent.parent / "custom_components" / "weishaupt" / "brand"
WORDMARK = Path(__file__).resolve().parent / "weishaupt-wordmark.png"
YELLOW, RED, DARK = (246, 181, 60, 255), (200, 38, 30, 255), (35, 39, 43, 255)
WHITE, EDGE = (255, 255, 255, 255), (196, 200, 204, 255)
SCALE = 4  # drawn larger, then reduced: smooth edges
# the flame and its core, as cubic curves in a box of 100 x 100
OUTER = ("50 3 C57 22 83 36 83 62 C83 83 68 97 50 97 "
         "C32 97 17 83 17 62 C17 48 25 39 31 30 C33 41 37 46 43 46 C41 30 42 15 50 3")
INNER = "51 54 C57 63 65 69 65 79 C65 88 59 93 50 93 C41 93 35 88 35 79 C35 70 46 66 51 54"


def curve(path: str) -> list[tuple[float, float]]:
    """The points of a closed path of cubic curves."""
    n = [float(number) for number in re.findall(r"[\d.]+", path)]
    start, points = (n[0], n[1]), []
    for i in range(2, len(n), 6):
        a, b, end = n[i:i + 2], n[i + 2:i + 4], (n[i + 4], n[i + 5])
        for t in (step / 40 for step in range(40)):
            points.append(tuple((1 - t) ** 3 * start[j] + 3 * (1 - t) ** 2 * t * a[j] + 3 * (1 - t) * t * t * b[j]
                                + t ** 3 * end[j] for j in (0, 1)))
        start = end
    return points


def icon(size: int) -> Image.Image:
    s = size * SCALE
    image = Image.new("RGBA", (s, s), YELLOW)
    draw = ImageDraw.Draw(image)
    band = round(s * 0.33)  # the white band of the wordmark
    image.paste(WHITE, (0, 0, s, band))
    mark = Image.open(WORDMARK).convert("RGBA")
    mark = mark.resize((round(s * 0.9), round(mark.height * s * 0.9 / mark.width)), Image.LANCZOS)
    image.alpha_composite(mark, (round((s - mark.width) / 2), round(band * 0.55 - mark.height / 2)))
    unit, left, top = s * 0.48 / 100, s * 0.26, s * 0.42  # the symbol's box of 100 x 100 inside the tile

    def place(points):
        return [(left + x * unit, top + y * unit) for x, y in points]

    def line(points, width):
        placed, radius = place(points), width * unit / 2
        draw.line(placed, fill=DARK, width=round(width * unit), joint="curve")
        for x, y in placed:
            draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=DARK)

    line([(6, 50), (50, 8), (94, 50)], 10)
    line([(18, 44), (18, 93), (82, 93), (82, 44)], 10)
    for path, fill in ((OUTER, RED), (INNER, YELLOW)):
        draw.polygon(place([(50 + (x - 50) * 0.52, 34 + y * 0.52) for x, y in curve(path)]), fill=fill)
    draw.rounded_rectangle((0, 0, s - 1, s - 1), radius=s * 0.19, outline=EDGE, width=round(s * 0.012))
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, s - 1, s - 1), radius=s * 0.19, fill=255)
    tile = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    tile.paste(image, (0, 0), mask)
    return tile.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    BRAND.mkdir(exist_ok=True)
    for name, size in (("icon.png", 256), ("icon@2x.png", 512), ("logo.png", 256), ("logo@2x.png", 512)):
        icon(size).save(BRAND / name, optimize=True)
        print(name, size)
