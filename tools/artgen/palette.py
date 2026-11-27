"""Colour helpers and the shared Vraja palette."""
import colorsys

INK = "#4a2c2a"
INK_SOFT = "#5a3a30"


def hex2rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def rgb2hex(r, g, b):
    c = lambda v: max(0, min(255, int(round(v * 255))))
    return "#%02x%02x%02x" % (c(r), c(g), c(b))


def is_slot(h):
    return isinstance(h, str) and h.lower().startswith("#ff00a")


def mix(a, b, t):
    if is_slot(a) or is_slot(b):
        return a if t < 0.5 else b
    A, B = hex2rgb(a), hex2rgb(b)
    return rgb2hex(*[x + (y - x) * t for x, y in zip(A, B)])


def shade(h, k=0.78, sat=1.12, hue=-0.025):
    """Cel-shade tone: darker, a touch more saturated, hue nudged toward red/violet."""
    if is_slot(h):  # palette-slot placeholder: the next (even) slot is its shade
        d = int(h[-1], 16)
        return h[:-1] + ("%x" % (d + 1 if d % 2 == 1 else d))
    r, g, b = hex2rgb(h)
    H, S, V = colorsys.rgb_to_hsv(r, g, b)
    # shift hue toward violet-red (h ~ 0.9)
    H = (H + hue) % 1.0
    S = min(1.0, S * sat + 0.04)
    V = V * k
    return rgb2hex(*colorsys.hsv_to_rgb(H, S, V))


def light(h, k=0.35):
    if is_slot(h):
        return h
    return mix(h, "#fff8e8", k)


def dark(h, k=0.5):
    return mix(h, INK, k)


# Skin tones (base, shade)
SKIN = {
    "krsna": ("#5a7cc2", "#4464a8"),
    "moon": ("#f7ead9", "#e3c7b3"),       # Balarama: milk-white
    "fair": ("#f6d9bd", "#e2b08f"),
    "wheat": ("#ebc49a", "#d29e74"),
    "warm": ("#dcae82", "#bf8a62"),
    "tan": ("#c99467", "#a8724d"),
    "brown": ("#a87350", "#87573a"),
    "dark": ("#7d5139", "#5f3a28"),
    "gold": ("#f1c46a", "#d49a3c"),       # Brahma
    "demon": ("#5b4a6e", "#433452"),
    "demon_green": ("#55704f", "#3f5639"),
    "ash": ("#8a8fa0", "#6c7184"),
}

GOLD = "#d9a441"
GOLD_SH = "#a87330"
GOLD_HI = "#fff0b0"
GOLD_INK = "#8a5a1e"
PEARL = "#fbf4ea"
RUBY = "#d8304a"
EMERALD = "#2f9a6a"
SAPPHIRE = "#3256b8"

YELLOW_SILK = "#f2c14e"
SAFFRON = "#f29a2e"
VERMILION = "#e0482f"
LOTUS_PINK = "#f08aa6"
PEACOCK = "#1f8fa0"
LEAF = "#4f9a45"
TURMERIC = "#f2b61b"
INDIGO = "#3c4fa0"
WHITE_CLOTH = "#f6f0e2"
