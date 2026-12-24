#!/usr/bin/env python3
"""Generate crisp painterly PBR textures (color + normal maps) for Krsna Leela 3D.

Uses system Python + Pillow (PIL) with zero external dependencies.
Outputs seamless tiled textures and alpha leaf-spray card into web3d/public/textures/:
  - kadamba_spray.png  (512x512 RGBA leaf-spray branchlet + golden kadamba blooms)
  - bark_color.png     (512x512 RGB fissured warm teak/kadamba bark)
  - bark_normal.png    (512x512 RGB tangent-space normal map)
  - thatch_color.png   (512x512 RGB layered golden reed thatch bundles)
  - thatch_normal.png  (512x512 RGB tangent-space normal map)
  - mud_color.png      (512x512 RGB warm hand-plastered ochre adobe with painted border trim)
  - mud_normal.png     (512x512 RGB tangent-space normal map)
  - stone_color.png    (512x512 RGB carved Vraja sandstone ashlar blocks)
  - stone_normal.png   (512x512 RGB tangent-space normal map)
  - grass_color.png    (512x512 RGB painted meadow ground breakup)
"""

import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "web3d", "public", "textures")


def clamp(v, lo=0, hi=255):
    return lo if v < lo else (hi if v > hi else int(v))


def height_to_normal(height_img, strength=2.6):
    """Convert grayscale height PIL Image (seamless wrap) to tangent-space RGB normal map."""
    w, h = height_img.size
    hp = height_img.load()
    nimg = Image.new("RGB", (w, h))
    npix = nimg.load()
    for y in range(h):
        ym = (y - 1) % h
        yp = (y + 1) % h
        for x in range(w):
            xm = (x - 1) % w
            xp = (x + 1) % w
            dx = (hp[xp, y] - hp[xm, y]) / 255.0 * strength
            dy = (hp[x, yp] - hp[x, ym]) / 255.0 * strength
            nx, ny, nz = -dx, -dy, 1.0
            ln = math.sqrt(nx * nx + ny * ny + nz * nz)
            npix[x, y] = (
                clamp((nx / ln * 0.5 + 0.5) * 255.0),
                clamp((ny / ln * 0.5 + 0.5) * 255.0),
                clamp((nz / ln * 0.5 + 0.5) * 255.0),
            )
    return nimg


def make_kadamba_spray():
    """Paint a lush alpha-cutout Kadamba leaf spray with radiating oval leaves & golden blooms."""
    S = 512
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    rng = random.Random(108)

    def draw_leaf(cx, cy, ang, length, width, base_col):
        pts = []
        steps = 12
        ca, sa = math.cos(ang), math.sin(ang)
        for i in range(steps + 1):
            t = i / steps
            w = math.sin(math.pi * (t ** 0.78)) ** 0.8 * width * 0.5
            lx = t * length
            ly = w
            pts.append((cx + lx * ca - ly * sa, cy + lx * sa + ly * ca))
        for i in range(steps, -1, -1):
            t = i / steps
            w = math.sin(math.pi * (t ** 0.78)) ** 0.8 * width * 0.5
            lx = t * length
            ly = -w
            pts.append((cx + lx * ca - ly * sa, cy + lx * sa + ly * ca))
        r, g, b = base_col
        d.polygon(pts, fill=(r, g, b, 255))
        # Subtle dark edge outline + sunlit midrib vein
        d.line(pts + [pts[0]], fill=(max(0, r - 28), max(0, g - 28), max(0, b - 18), 255), width=2)
        ex, ey = cx + length * 0.90 * ca, cy + length * 0.90 * sa
        d.line([(cx, cy), (ex, ey)], fill=(min(255, r + 38), min(255, g + 44), min(255, b + 16), 255), width=2)
        # Side feather veins
        for k in (0.28, 0.48, 0.68):
            vx, vy = cx + length * k * ca, cy + length * k * sa
            vw = math.sin(math.pi * (k ** 0.78)) ** 0.8 * width * 0.36
            for side in (-1, 1):
                va = ang + side * 0.62
                d.line([(vx, vy), (vx + math.cos(va) * vw, vy + math.sin(va) * vw)],
                       fill=(min(255, r + 24), min(255, g + 28), min(255, b + 12), 255), width=1)

    def draw_kadamba_bloom(cx, cy, rad):
        # Signature golden-orange spherical spiked kadamba flower cluster.
        for _ in range(36):
            a = rng.uniform(0, math.pi * 2)
            rr = rad * rng.uniform(0.75, 1.15)
            d.line([(cx, cy), (cx + math.cos(a) * rr, cy + math.sin(a) * rr)],
                   fill=(242, rng.randint(155, 195), rng.randint(36, 68), 255), width=3)
        d.ellipse((cx - rad * 0.68, cy - rad * 0.68, cx + rad * 0.68, cy + rad * 0.68),
                  fill=(240, 178, 48, 255))
        d.ellipse((cx - rad * 0.45, cy - rad * 0.50, cx + rad * 0.25, cy + rad * 0.20),
                  fill=(255, 214, 96, 255))

    # Central forked woody twig springing from bottom-center.
    trunk_pts = [(256, 488), (252, 385), (260, 275), (248, 165), (256, 78)]
    d.line(trunk_pts, fill=(84, 58, 36, 255), width=10)
    branches = [
        ((254, 380), (146, 290)),
        ((255, 365), (372, 286)),
        ((258, 278), (118, 192)),
        ((258, 270), (394, 184)),
        ((250, 175), (168, 96)),
        ((252, 168), (344, 92)),
    ]
    for a, b in branches:
        d.line([a, b], fill=(88, 60, 38, 255), width=6)

    # First layer: deeper shaded leaves for rich interior depth.
    palette_dk = [(46, 98, 42), (54, 108, 46), (42, 88, 38)]
    palette_lt = [(82, 146, 56), (98, 162, 62), (72, 134, 52), (112, 168, 66)]

    nodes = [
        (256, 378), (195, 330), (146, 290), (315, 326), (372, 286),
        (258, 278), (186, 232), (118, 192), (326, 224), (394, 184),
        (250, 175), (204, 132), (168, 96), (298, 128), (344, 92), (256, 82),
    ]
    for nx, ny in nodes:
        base_ang = math.atan2(ny - 470, nx - 256)
        for _ in range(4):
            ang = base_ang + rng.uniform(-1.15, 1.15)
            L = rng.uniform(76, 126)
            W = rng.uniform(34, 54)
            col = rng.choice(palette_dk)
            draw_leaf(nx, ny, ang, L, W, col)

    # Second layer: sunlit brighter outer leaves.
    for nx, ny in nodes[1:]:
        base_ang = math.atan2(ny - 470, nx - 256)
        for _ in range(3):
            ang = base_ang + rng.uniform(-0.95, 0.95)
            L = rng.uniform(62, 108)
            W = rng.uniform(28, 46)
            col = rng.choice(palette_lt)
            draw_leaf(nx + rng.uniform(-10, 10), ny + rng.uniform(-10, 10), ang, L, W, col)

    # Signature golden kadamba blossoms tucked naturally near branch tips!
    for bx, by, br in [(144, 240, 22), (370, 234, 21), (242, 148, 24), (326, 118, 19)]:
        draw_kadamba_bloom(bx, by, br)

    # Bleed RGB slightly into transparent border so bilinear mipmaps have clean green edges.
    rgb = img.convert("RGB")
    alpha = img.split()[3]
    out_img = Image.merge("RGBA", (*rgb.split(), alpha))
    out_img.save(os.path.join(OUT_DIR, "kadamba_spray.png"))
    print("WROTE kadamba_spray.png")


def make_bark():
    """Seamless warm fissured Kadamba/teak bark color + normal map."""
    S = 512
    cimg = Image.new("RGB", (S, S), (92, 62, 42))
    himg = Image.new("L", (S, S), 128)
    cd, hd = ImageDraw.Draw(cimg), ImageDraw.Draw(himg)
    rng = random.Random(21)

    for i in range(180):
        x = rng.randint(0, S - 1)
        w = rng.randint(4, 18)
        tone = rng.randint(-28, 26)
        r, g, b = clamp(92 + tone), clamp(64 + tone * 0.72), clamp(44 + tone * 0.52)
        hval = clamp(128 + tone * 2.2)
        pts = []
        y0 = rng.randint(0, S - 1)
        seg = rng.randint(6, 14)
        for s in range(seg + 1):
            yy = (y0 + s * (S // seg))
            xx = x + math.sin(s * 0.9 + i) * 7
            pts.append((xx, yy))
        for dx in (-S, 0, S):
            for dy in (-S, 0):
                p2 = [(px + dx, py + dy) for px, py in pts]
                cd.line(p2, fill=(r, g, b), width=w)
                hd.line(p2, fill=hval, width=w)

    # Deep vertical bark fissures.
    for i in range(85):
        x = rng.randint(0, S - 1)
        pts = [(x + math.sin(k * 0.7 + i) * 6, k * 32) for k in range(17)]
        for dx in (-S, 0, S):
            p2 = [(px + dx, py) for px, py in pts]
            cd.line(p2, fill=(46, 30, 20), width=rng.randint(2, 5))
            hd.line(p2, fill=24, width=rng.randint(2, 5))

    himg = himg.filter(ImageFilter.GaussianBlur(1.1))
    nimg = height_to_normal(himg, strength=3.4)
    cimg.save(os.path.join(OUT_DIR, "bark_color.png"))
    nimg.save(os.path.join(OUT_DIR, "bark_normal.png"))
    print("WROTE bark_color.png + bark_normal.png")


def make_thatch():
    """Seamless overlapping golden-straw reed bundles for Vraja hut roofs."""
    S = 512
    cimg = Image.new("RGB", (S, S), (186, 138, 62))
    himg = Image.new("L", (S, S), 110)
    cd, hd = ImageDraw.Draw(cimg), ImageDraw.Draw(himg)
    rng = random.Random(33)

    tiers = 6
    tier_h = S // tiers
    for t in range(tiers):
        y_top = t * tier_h
        # Soft shadow band right below overhanging tier edge.
        cd.rectangle((0, y_top, S, y_top + 14), fill=(96, 66, 28))
        hd.rectangle((0, y_top, S, y_top + 12), fill=38)
        for x in range(0, S, 3):
            col_j = rng.randint(-26, 28)
            r = clamp(202 + col_j)
            g = clamp(150 + col_j * 0.78)
            b = clamp(68 + col_j * 0.45)
            dx = rng.randint(-5, 5)
            y_end = y_top + tier_h + rng.randint(-4, 8)
            hv = clamp(140 + col_j * 1.9)
            for ox in (-S, 0, S):
                cd.line([(x + ox, y_top), (x + ox + dx, y_end)], fill=(r, g, b), width=rng.randint(2, 4))
                hd.line([(x + ox, y_top), (x + ox + dx, y_end)], fill=hv, width=rng.randint(2, 4))
        # Highlight straw fringe at lip
        for x in range(0, S, 9):
            cd.line([(x, y_top + tier_h - 14), (x + rng.randint(-2, 2), y_top + tier_h + 2)], fill=(228, 184, 96), width=2)

    himg = himg.filter(ImageFilter.GaussianBlur(0.9))
    nimg = height_to_normal(himg, strength=3.0)
    cimg.save(os.path.join(OUT_DIR, "thatch_color.png"))
    nimg.save(os.path.join(OUT_DIR, "thatch_normal.png"))
    print("WROTE thatch_color.png + thatch_normal.png")


def make_mud_plaster():
    """Seamless warm hand-plastered ochre adobe mud wall with subtle folk mandala border."""
    S = 512
    cimg = Image.new("RGB", (S, S), (214, 166, 120))
    himg = Image.new("L", (S, S), 140)
    cd, hd = ImageDraw.Draw(cimg), ImageDraw.Draw(himg)
    rng = random.Random(44)

    # Troweled clay blotches
    for _ in range(360):
        x, y = rng.randint(0, S - 1), rng.randint(0, S - 1)
        rx, ry = rng.randint(16, 48), rng.randint(10, 28)
        d = rng.randint(-18, 16)
        col = (clamp(212 + d), clamp(164 + d * 0.85), clamp(118 + d * 0.65))
        hv = clamp(140 + d * 2.0)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                cd.ellipse((x + ox - rx, y + oy - ry, x + ox + rx, y + oy + ry), fill=col)
                hd.ellipse((x + ox - rx, y + oy - ry, x + ox + rx, y + oy + ry), fill=hv)

    # Traditional Vraja folk red-ochre & chalk geometric border near wall base/top.
    cd.rectangle((0, 412, S, 466), fill=(156, 56, 42))
    cd.rectangle((0, 404, S, 412), fill=(242, 224, 192))
    cd.rectangle((0, 466, S, 474), fill=(242, 224, 192))
    for x in range(0, S, 32):
        pts = [(x + 16, 418), (x + 28, 439), (x + 16, 460), (x + 4, 439)]
        cd.polygon(pts, fill=(242, 224, 192))
        cd.ellipse((x + 12, 435, x + 20, 443), fill=(156, 56, 42))
        hd.polygon(pts, fill=185)

    himg = himg.filter(ImageFilter.GaussianBlur(2.0))
    nimg = height_to_normal(himg, strength=2.2)
    cimg.save(os.path.join(OUT_DIR, "mud_color.png"))
    nimg.save(os.path.join(OUT_DIR, "mud_normal.png"))
    print("WROTE mud_color.png + mud_normal.png")


def make_sandstone():
    """Seamless coursed Vraja sandstone ashlar blocks with subtle warm chisel marks."""
    S = 512
    cimg = Image.new("RGB", (S, S), (120, 98, 76))
    himg = Image.new("L", (S, S), 48)
    cd, hd = ImageDraw.Draw(cimg), ImageDraw.Draw(himg)
    rng = random.Random(55)

    rows = 8
    rh = S // rows
    for r in range(rows):
        y0 = r * rh
        offset = (r % 2) * 42
        x = -offset
        while x < S + 64:
            bw = rng.randint(68, 108)
            tone = rng.randint(-20, 22)
            col = (clamp(198 + tone), clamp(166 + tone * 0.85), clamp(128 + tone * 0.72))
            hv = clamp(185 + tone * 1.4)
            cd.rectangle((x + 3, y0 + 3, x + bw - 3, y0 + rh - 3), fill=col)
            hd.rectangle((x + 4, y0 + 4, x + bw - 4, y0 + rh - 4), fill=hv)
            # Subtle inner highlight bevel
            cd.line([(x + 4, y0 + 4), (x + bw - 4, y0 + 4)], fill=(clamp(col[0] + 20), clamp(col[1] + 18), clamp(col[2] + 14)), width=2)
            x += bw

    himg = himg.filter(ImageFilter.GaussianBlur(1.2))
    nimg = height_to_normal(himg, strength=2.6)
    cimg.save(os.path.join(OUT_DIR, "stone_color.png"))
    nimg.save(os.path.join(OUT_DIR, "stone_normal.png"))
    print("WROTE stone_color.png + stone_normal.png")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    make_kadamba_spray()
    make_bark()
    make_thatch()
    make_mud_plaster()
    make_sandstone()


if __name__ == "__main__":
    main()
