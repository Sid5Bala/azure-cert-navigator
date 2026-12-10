"""Generate the app icons: a card being placed on a dashed slot, on blueprint paper.
Usage: python scripts/make-icons.py"""
import os

from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "icons")
PAPER = (15, 35, 88, 255)
GRID = (160, 190, 255, 30)
LINE = (207, 224, 255, 255)
CARD = (255, 253, 247, 255)
MARKER = (255, 210, 63, 255)
SHADOW = (5, 12, 35, 110)


def dashed_slot(d, box, radius, width, dash, gap):
    x0, y0, x1, y1 = box
    # Corners
    for cx, cy, start in ((x0, y0, 180), (x1 - 2 * radius, y0, 270), (x1 - 2 * radius, y1 - 2 * radius, 0), (x0, y1 - 2 * radius, 90)):
        d.arc((cx, cy, cx + 2 * radius, cy + 2 * radius), start, start + 90, fill=LINE, width=width)
    # Straight edges, dashed
    def run(a, b, fixed, horizontal):
        pos = a
        while pos < b:
            end = min(pos + dash, b)
            if horizontal:
                d.line((pos, fixed, end, fixed), fill=LINE, width=width)
            else:
                d.line((fixed, pos, fixed, end), fill=LINE, width=width)
            pos += dash + gap

    half = width // 2
    run(x0 + radius, x1 - radius, y0 + half, True)
    run(x0 + radius, x1 - radius, y1 - half, True)
    run(y0 + radius, y1 - radius, x0 + half, False)
    run(y0 + radius, y1 - radius, x1 - half, False)


def draw_icon(size, full_bleed):
    s = size * 4  # supersample
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if full_bleed:
        d.rectangle((0, 0, s, s), fill=PAPER)
    else:
        d.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * 0.22), fill=PAPER)

    grid = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    step = s // 8
    for i in range(1, 8):
        gd.line((i * step, 0, i * step, s), fill=GRID, width=max(2, s // 256))
        gd.line((0, i * step, s, i * step), fill=GRID, width=max(2, s // 256))
    mask = img.split()[3]
    img = Image.composite(Image.alpha_composite(img, grid), img, mask)
    d = ImageDraw.Draw(img)

    k = 0.74 if full_bleed else 1.0  # keep artwork inside the maskable safe zone
    c = s / 2
    side = s * 0.40 * k
    off = s * 0.11 * k
    # Slot: lower left
    sx0, sy0 = c - side / 2 - off, c - side / 2 + off
    dashed_slot(d, (sx0, sy0, sx0 + side, sy0 + side), int(side * 0.18), max(4, int(s * 0.022 * k)), int(side * 0.16), int(side * 0.11))
    # Card: upper right, with a soft shadow
    cx0, cy0 = c - side / 2 + off, c - side / 2 - off
    shadow = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((cx0, cy0 + side * 0.07, cx0 + side, cy0 + side * 1.07), radius=int(side * 0.18), fill=SHADOW)
    img = Image.alpha_composite(img, shadow)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((cx0, cy0, cx0 + side, cy0 + side), radius=int(side * 0.18), fill=CARD)
    # Marker band along the top of the card
    band = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(band).rounded_rectangle((cx0, cy0, cx0 + side, cy0 + side), radius=int(side * 0.18), fill=MARKER)
    band_mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(band_mask).rectangle((cx0, cy0, cx0 + side, cy0 + side * 0.2), fill=255)
    img = Image.composite(band, img, Image.composite(band.split()[3], Image.new("L", (s, s), 0), band_mask))
    d = ImageDraw.Draw(img)
    # A tick on the card
    t = side
    d.line((cx0 + t * 0.28, cy0 + t * 0.60, cx0 + t * 0.44, cy0 + t * 0.75, cx0 + t * 0.74, cy0 + t * 0.42), fill=(24, 138, 90, 255), width=max(6, int(t * 0.09)), joint="curve")

    return img.resize((size, size), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    draw_icon(192, False).save(os.path.join(OUT, "icon-192.png"))
    draw_icon(512, False).save(os.path.join(OUT, "icon-512.png"))
    draw_icon(512, True).save(os.path.join(OUT, "maskable-512.png"))
    draw_icon(180, True).convert("RGB").save(os.path.join(OUT, "apple-touch-icon.png"))
    print("icons written to", os.path.abspath(OUT))


if __name__ == "__main__":
    main()
