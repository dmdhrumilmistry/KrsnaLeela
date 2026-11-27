"""Sound effects (mono, rendered at the SFX sample rate set in build.py)."""
import numpy as np
import dsp as D
import inst as I

LOOPS = {'water_loop': 8.0, 'rain_loop': 10.0, 'wind_loop': 10.0, 'fire_loop': 10.0,
         'birds_loop': 12.0, 'night_loop': 12.0}


def T(d):
    return np.arange(int(round(d * D.SR))) / D.SR


def env(t, a, tau):
    return np.minimum(t / a, 1.0) * np.exp(-t / tau)


def small_verb(x, rt=0.7, wet=0.25, tail=0.5):
    x = np.concatenate([x, np.zeros(int(tail * D.SR))])
    ir, _ = D.make_ir(rt * 1.2, rt, rt * 0.6, rt * 1.3, 0.006, seed=3)
    w = D.convolve(x, ir, False)
    return x + wet * w


def chime_note(f, dur=0.9, tau=0.5, bright=1.0, det=1.5):
    t = T(dur)
    y = np.zeros_like(t)
    for i, (r, a) in enumerate(((1, 1.0), (2.0, 0.35), (2.76, 0.22), (4.07, 0.12), (5.4, 0.07))):
        if f * r > 0.45 * D.SR:
            continue
        a = a * (1 if i == 0 else bright)
        y += a * 0.5 * (np.sin(2 * np.pi * f * r * t) + np.sin(2 * np.pi * (f * r + det * r) * t)) * np.exp(-t / (tau / (1 + 0.6 * i)))
    return y * np.minimum(t / 0.001, 1)


def place(buf, sig, t0):
    D.put(buf, int(round(t0 * D.SR)), sig, loop=False)


def formant_voice(f0, forms, n_harm=40, tilt=1.3):
    n = len(f0)
    th = D.phase(f0)
    y = np.zeros(n)
    for h in range(1, n_harm + 1):
        fh = f0 * h
        a = np.full(n, 0.015)
        for F, bw, g in forms:
            a = a + g * np.exp(-0.5 * ((fh - F) / bw) ** 2)
        y += a * h ** -tilt * np.sin(h * th) * (fh < 0.45 * D.SR)
    return y


def keyf(t, pts):
    return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])


# ================================================================== UI
def ui_click():
    t = T(0.08)
    y = 0.8 * np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.009)
    y += 0.4 * D.bandpass(D.noise(len(t), 1), 1000, 4500, 1) * np.exp(-t / 0.004)
    return y


def ui_hover():
    t = T(0.06)
    return np.sin(2 * np.pi * 2800 * t) * env(t, 0.003, 0.012)


def ui_page():
    n = int(0.38 * D.SR)
    t = np.arange(n) / D.SR
    z = D.highpass(D.noise(n, 4), 1500, 2)
    rustle = 0.5 + 0.5 * D.lowpass(D.noise(n, 5), 90, 2) / 0.05
    rustle = np.clip(rustle, 0.2, 1.5)
    e = np.sin(np.pi * np.clip(t / 0.34, 0, 1)) ** 1.6
    y = z * e * rustle * 0.5
    r = D.rng(6)
    for _ in range(4):
        k = int(r.uniform(0.02, 0.32) * D.SR)
        c = D.highpass(D.noise(60, int(k)), 2500, 1) * np.exp(-np.arange(60) / 8)
        y[k:k + 60] += c * 1.5
    return y


def ui_open():
    y = np.zeros(int(0.7 * D.SR))
    place(y, chime_note(587.3, 0.5, 0.25, 0.6), 0.0)
    place(y, chime_note(880.0, 0.6, 0.3, 0.6), 0.07)
    return y


def ui_close():
    y = np.zeros(int(0.6 * D.SR))
    place(y, chime_note(880.0, 0.4, 0.18, 0.5), 0.0)
    place(y, chime_note(587.3, 0.5, 0.22, 0.5), 0.07)
    return y


def choice():
    return small_verb(chime_note(880.0, 0.9, 0.35, 0.8), 0.5, 0.2, 0.3)


def affinity_up():
    y = np.zeros(int(1.2 * D.SR))
    place(y, chime_note(880.0, 0.9, 0.4, 1.4), 0.0)
    place(y, chime_note(1318.5, 1.1, 0.5, 1.6), 0.11)
    t = T(1.2)
    y += 0.05 * D.highpass(D.noise(len(t), 3), 5000) * env(t, 0.01, 0.3)
    return small_verb(y, 0.6, 0.2, 0.2)


def chime():
    return small_verb(I.bell(1100.0, 1.3, 1.0, 0.6, seed=2), 0.5, 0.2, 0.2)


def temple_bell():
    return small_verb(I.bell(392.0, 2.4, 1.0, 1.1, seed=5), 0.9, 0.2, 0.2)


def conch():
    return small_verb(I.conch(2.0, 233.0, 1.0, 0.6), 0.5, 0.15, 0.05)[:int(2.6 * D.SR)]


# ============================================================== animals
def cow_moo():
    d = 1.9
    t = T(d)
    n = len(t)
    f0 = keyf(t, [(0, 98), (0.3, 118), (0.7, 128), (1.2, 124), (d, 86)])
    f0 = f0 * (1 + 0.012 * D.lowpass(D.noise(n, 11), 8, 1) / 0.02) * (1 + 0.007 * np.sin(2 * np.pi * 4.1 * t))
    F1 = keyf(t, [(0, 280), (0.25, 380), (0.6, 520), (1.3, 430), (d, 320)])
    F2 = keyf(t, [(0, 1000), (0.25, 900), (0.6, 950), (1.3, 800), (d, 700)])
    forms = [(F1, 110, 1.0), (F2, 160, 0.5), (2400.0, 250, 0.15)]
    y = formant_voice(f0, forms, 45, 1.1) + 0.45 * formant_voice(f0 * 0.5, forms, 45, 1.1)
    e = D.smooth(t / 0.18) * np.clip((d - t) / 0.55, 0, 1) * (0.85 + 0.15 * np.sin(np.pi * t / d))
    y *= e * (1 + 0.12 * np.sin(2 * np.pi * 3.2 * t))
    nz = D.bandpass(D.noise(n, 12), 300, 1800)
    y += 0.02 * nz / nz.std() * e
    return D.lowpass(y, 3500, 2)


def calf_moo():
    d = 0.95
    t = T(d)
    n = len(t)
    f0 = keyf(t, [(0, 230), (0.15, 300), (0.5, 345), (d, 255)])
    f0 = f0 * (1 + 0.02 * np.sin(2 * np.pi * 7 * t) * D.smooth(t / 0.3)) * (1 + 0.01 * D.lowpass(D.noise(n, 13), 10, 1) / 0.03)
    F1 = keyf(t, [(0, 300), (0.2, 650), (0.5, 760), (d, 560)])
    F2 = keyf(t, [(0, 1100), (0.2, 1300), (0.5, 1450), (d, 1200)])
    y = formant_voice(f0, [(F1, 130, 1.0), (F2, 200, 0.6), (2700.0, 300, 0.2)], 28, 1.0)
    e = D.smooth(t / 0.07) * np.clip((d - t) / 0.3, 0, 1)
    y *= e * (1 + 0.25 * np.sin(2 * np.pi * 7 * t))
    return D.lowpass(y, 4000, 2)


def cow_bell():
    y = np.zeros(int(0.95 * D.SR))
    place(y, I.cowbell(760.0, 1.0, 0.8, 1), 0.0)
    place(y, I.cowbell(830.0, 0.55, 0.6, 2), 0.17)
    return small_verb(y, 0.35, 0.12, 0.1)


def peacock():
    def call(d=0.75):
        t = T(d)
        n = len(t)
        f0 = keyf(t, [(0, 640), (0.22, 950), (0.34, 980), (0.5, 1010), (d, 760)])
        f0 = f0 * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
        F1 = keyf(t, [(0, 650), (0.3, 850), (d, 700)])
        y = formant_voice(f0, [(F1, 200, 1.0), (1800.0, 300, 0.8), (3000.0, 400, 0.3)], 20, 0.8)
        e = D.smooth(t / 0.04) * np.clip((d - t) / 0.2, 0, 1)
        return y * e * (1 + 0.3 * np.sin(2 * np.pi * 48 * t) * D.smooth((t - 0.3) / 0.1))
    y = np.zeros(int(1.45 * D.SR))
    place(y, call(), 0.0)
    place(y, call() * 0.8, 0.62)
    return small_verb(y, 0.6, 0.18, 0.1)[:int(1.5 * D.SR)]


def laugh_child():
    """Playful flute giggle (staccato rising trill) - safer than formant 'ha-ha'."""
    freqs = [880, 988, 1109, 1175, 1109, 1319, 1480, 1319]
    y = np.zeros(int(1.0 * D.SR))
    for i, f in enumerate(freqs):
        d = 0.085
        t = T(d)
        ff = f * (1 + 0.025 * (1 - t / d))
        th = D.phase(ff)
        s = (np.sin(th) + 0.18 * np.sin(2 * th) + 0.05 * np.sin(3 * th)) * np.sin(np.pi * t / d) ** 1.2
        nz = D.bandpass(D.noise(len(t), 20 + i), 2000, 6000) * 0.05 * np.sin(np.pi * t / d)
        place(y, s + nz, 0.02 + i * 0.095 - (0.004 * i * i / 8))
    return small_verb(y, 0.4, 0.12, 0.15)


def gasp():
    d = 0.5
    n = int(d * D.SR)
    t = np.arange(n) / D.SR
    z = D.noise(n, 31)
    fc = 700 + 1300 * D.smooth(t / 0.35)
    y = D.tv_bandpass(z, fc, 0.7)
    y += 0.5 * D.bandpass(D.noise(n, 32), 2500, 4500) * D.smooth(t / 0.3)
    e = D.smooth(t / 0.17) * np.clip((d - t) / 0.2, 0, 1)
    return y * e


def heartbeat():
    d = 0.85
    t = T(d)
    y = np.zeros(len(t))

    def thump(t0, a):
        tt_ = T(0.25)
        f = 62 + 50 * np.exp(-tt_ / 0.03)
        s = (np.sin(D.phase(f)) + 0.75 * np.sin(2 * D.phase(f)) + 0.3 * np.sin(3 * D.phase(f))) * env(tt_, 0.004, 0.055)
        s += 0.15 * D.bandpass(D.noise(len(tt_), 3), 80, 400, 1) * np.exp(-tt_ / 0.02)
        place(y, s * a, t0)
    thump(0.0, 1.0)
    thump(0.22, 0.65)
    return y


# ================================================================ steps
def step_grass():
    n = int(0.2 * D.SR)
    t = np.arange(n) / D.SR
    y = D.bandpass(D.noise(n, 41), 1500, 6000, 1) * D.smooth(t / 0.025) * np.exp(-t / 0.05) * 0.5
    y += D.bandpass(D.noise(n, 42), 200, 900, 1) * env(t, 0.01, 0.04) * 0.7
    return y


def step_dirt():
    n = int(0.22 * D.SR)
    t = np.arange(n) / D.SR
    y = np.sin(D.phase(90 * np.exp(-t / 0.06) + 50)) * env(t, 0.003, 0.05) * 0.9
    y += D.bandpass(D.noise(n, 43), 300, 2200, 1) * env(t, 0.003, 0.05) * 0.5
    r = D.rng(44)
    for _ in range(5):
        k = int(r.uniform(0.005, 0.12) * D.SR)
        y[k:k + 40] += D.highpass(D.noise(40, k), 2000, 1) * np.exp(-np.arange(40) / 8) * r.uniform(0.15, 0.4)
    return y


def splash():
    d = 1.0
    n = int(d * D.SR)
    t = np.arange(n) / D.SR
    y = D.bandpass(D.noise(n, 51), 600, 7500, 1) * env(t, 0.006, 0.17) * 0.8
    y += np.sin(2 * np.pi * 110 * t) * env(t, 0.004, 0.05) * 0.5
    r = D.rng(52)
    for k in range(11):
        t0 = r.uniform(0.03, 0.55)
        f = r.uniform(400, 1500)
        tb = T(r.uniform(0.04, 0.09))
        s = np.sin(D.phase(f * (1 + 0.7 * tb / tb[-1]))) * np.abs(np.sin(np.pi * tb / tb[-1])) ** 1.5
        place(y, s * r.uniform(0.1, 0.35) * np.exp(-t0 / 0.4), t0)
    return y


def pot_break():
    d = 1.2
    n = int(d * D.SR)
    t = np.arange(n) / D.SR
    y = np.sin(D.phase(300 * np.exp(-t / 0.04) + 170)) * env(t, 0.002, 0.035) * 0.8
    y += D.bandpass(D.noise(n, 61), 400, 3500, 1) * env(t, 0.001, 0.05) * 0.8
    r = D.rng(62)
    for _ in range(70):
        t0 = float(r.exponential(0.22))
        if t0 > 1.0:
            continue
        f = r.uniform(1500, 4800)
        tb = T(r.uniform(0.008, 0.03))
        s = np.sin(2 * np.pi * f * tb) * np.exp(-tb / (r.uniform(0.004, 0.012)))
        place(y, s * r.uniform(0.2, 0.7) * np.exp(-t0 / 0.5), 0.01 + t0)
    return y


def butter_squelch():
    d = 0.6
    t = T(d)
    n = len(t)
    f0 = keyf(t, [(0, 190), (0.12, 100), (0.28, 70), (0.4, 120), (d, 100)])
    F1 = keyf(t, [(0, 300), (0.15, 850), (0.3, 500), (d, 300)])
    F2 = keyf(t, [(0, 800), (0.15, 1800), (0.3, 1100), (d, 700)])
    y = formant_voice(f0, [(F1, 180, 1.0), (F2, 260, 0.7)], 35, 0.9)
    e = D.smooth(t / 0.01) * np.exp(-t / 0.25) * (t < 0.34) + 0.0
    y = y * e
    sq = D.bandpass(D.noise(n, 71), 300, 3000, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * t)) * np.exp(-t / 0.12) * (t < 0.3)
    y += 0.25 * sq / (sq.std() + 1e-9) * 0.2
    b = T(0.08)
    blip = np.sin(D.phase(260 + 400 * b / b[-1])) * np.sin(np.pi * b / b[-1]) * 0.35
    place(y, blip, 0.38)
    return y


# ============================================================== magic/misc
def sparkle():
    d = 1.6
    y = np.zeros(int(d * D.SR))
    r = D.rng(81)
    notes = [swar for swar in (1, 9 / 8, 5 / 4, 3 / 2, 5 / 3)]
    for k in range(22):
        t0 = 0.02 + k * 0.045 + r.uniform(0, 0.03)
        f = 1174.7 * float(r.choice(notes)) * float(r.choice([1, 1, 2]))
        while f > 4200:
            f /= 2
        s = chime_note(f, 0.7, 0.18, 0.5, 1.0) * r.uniform(0.3, 0.8)
        place(y, s, t0)
    t = T(d)
    for f in (587.3, 880.0, 1174.7):
        y += 0.1 * np.sin(2 * np.pi * f * t) * (1 + 0.3 * np.sin(2 * np.pi * 6 * t)) * D.smooth(t / 0.15) * np.clip((d - t) / 0.7, 0, 1)
    return small_verb(y, 0.8, 0.25, 0.05)[:int(1.6 * D.SR)]


def drum_dha():
    return I.stroke('dha', 150.0, 1.0, 1)


def drum_na():
    return I.stroke('na', 150.0, 1.0, 2)


def drum_tin():
    return I.stroke('tin', 150.0, 1.0, 3)


def kartal():
    return I.kartal(1.0, 4)


def miss():
    d = 0.3
    n = int(d * D.SR)
    t = np.arange(n) / D.SR
    y = np.sin(D.phase(105 + 110 * np.exp(-t / 0.04))) * env(t, 0.002, 0.07)
    y += D.lowpass(D.noise(n, 91), 900, 2) * env(t, 0.001, 0.035) * 1.2
    return D.lowpass(y, 1100, 2)


def success():
    y = np.zeros(int(1.4 * D.SR))
    for k, f in enumerate((587.3, 734.1, 881.0, 1174.7)):
        place(y, I.santoor(f, 1.0, seed=k + 1) * 0.8, 0.0 + k * 0.1)
    place(y, chime_note(1174.7, 1.0, 0.5, 1.0), 0.3)
    return small_verb(y, 0.5, 0.2, 0.0)[:int(1.4 * D.SR)]


def whoosh():
    d = 0.65
    n = int(d * D.SR)
    t = np.arange(n) / D.SR
    fc = 350 * 2 ** (3.1 * np.sin(np.pi * np.clip(t / d, 0, 1) ** 0.9))
    y = D.tv_bandpass(D.noise(n, 95), fc, 0.65)
    return y * np.sin(np.pi * t / d) ** 1.4


def thunder():
    d = 3.0
    n = int(d * D.SR)
    t = np.arange(n) / D.SR
    r = D.rng(101)
    crack = D.bandpass(D.noise(n, 102), 250, 3000) * np.exp(-t / 0.05) * (t < 0.4)
    crack += D.bandpass(D.noise(n, 103), 100, 900) * np.exp(-t / 0.15) * 1.2
    e = np.zeros(n)
    for _ in range(6):
        t0 = r.uniform(0.05, 1.5)
        a = r.uniform(0.4, 1.0)
        m = t > t0
        e[m] += a * (1 - np.exp(-(t[m] - t0) / 0.12)) * np.exp(-(t[m] - t0) / r.uniform(0.5, 0.9))
    roll = D.lowpass(D.noise(n, 104), 170, 2)
    roll = roll / roll.std() * e
    mid = D.bandpass(D.noise(n, 105), 110, 700, 1)
    mid = mid / mid.std() * D.ma(e, 800) * 0.4
    y = 0.22 * crack / (crack.std() + 1e-9) * np.exp(-t / 0.2) + roll + mid
    return y * np.clip((d - t) / 1.0, 0, 1)


def rumble():
    d = 3.0
    n = int(d * D.SR)
    t = np.arange(n) / D.SR
    e = D.smooth(t / 1.4) ** 1.2 * D.smooth((d - t) / 1.3)
    z = D.bandpass(D.noise(n, 111), 25, 160, 2)
    z = z / z.std()
    y = z * e
    y += 0.5 * np.sin(2 * np.pi * 42 * t + 2 * np.sin(2 * np.pi * 1.3 * t)) * e
    y += 0.35 * np.sin(2 * np.pi * 63 * t) * e * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    g = D.bandpass(D.noise(n, 112), 150, 500, 1)
    y += 0.25 * g / g.std() * e * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t + 3 * np.sin(2 * np.pi * 0.7 * t))) ** 2
    r = D.rng(113)
    for _ in range(25):
        k = int(r.uniform(0.3, 2.6) * D.SR)
        y[k:k + 150] += D.bandpass(D.noise(150, k), 100, 800, 1) * np.exp(-np.arange(150) / 30) * r.uniform(0.1, 0.5) * e[k]
    return y


# ============================================================== loops
def water_loop():
    n = int(8 * D.SR)
    low = D.pnoise(n, lambda f: ((f > 80) & (f < 900)) / np.sqrt(f + 50), 201)
    mid = D.pnoise(n, lambda f: ((f > 500) & (f < 3000)) / (1 + f / 800), 202)
    hiss = D.pnoise(n, lambda f: ((f > 2000) & (f < 9500)) / (1 + f / 4000), 203)
    y = 0.5 * low * (0.6 + 0.4 * D.pmod(n, 204, 2, 9)) + 0.35 * mid * (0.4 + 0.6 * D.pmod(n, 205, 15, 60, 6)) \
        + 0.25 * hiss * D.pmod(n, 206, 30, 120, 6)
    r = D.rng(207)
    for _ in range(90):
        f = r.uniform(400, 1500)
        tb = T(r.uniform(0.03, 0.08))
        s = np.sin(D.phase(f * (1 + 0.6 * tb / tb[-1]))) * np.abs(np.sin(np.pi * tb / tb[-1])) ** 1.5
        D.put(y, int(r.uniform(0, n)), s * r.uniform(0.1, 0.4))
    return y


def rain_loop():
    n = int(10 * D.SR)
    hiss = D.pnoise(n, lambda f: ((f > 700) & (f < 10000)) * (1 / (1 + (f / 5000) ** 2)), 211)
    patter = D.pnoise(n, lambda f: ((f > 150) & (f < 900)) / np.sqrt(f + 1), 212)
    y = 0.8 * hiss * (0.85 + 0.15 * D.pmod(n, 213, 50, 300, 8)) + 0.2 * patter * (0.6 + 0.4 * D.pmod(n, 214, 20, 90, 6))
    r = D.rng(215)
    for _ in range(500):
        f = r.uniform(2000, 6000)
        tb = T(0.03)
        s = np.sin(2 * np.pi * f * tb) * np.exp(-tb / r.uniform(0.003, 0.009))
        D.put(y, int(r.uniform(0, n)), s * r.exponential(0.25))
    return y


def wind_loop():
    n = int(10 * D.SR)
    low = D.pnoise(n, lambda f: ((f > 70) & (f < 1100)) / (f + 80), 221)
    gust = 0.2 + 0.8 * D.pmod(n, 222, 1, 4, 3) ** 1.5
    y = low * gust
    w = D.pnoise(n, lambda f: ((f > 250) & (f < 2200)) * 1.0, 223)
    m = D.pmod(n, 224, 1, 3, 3)
    fc = 600 + 450 * m
    wh = D.tv_bandpass(w, fc, 0.14, circ=True)
    y += 0.9 * wh / (wh.std() + 1e-9) * gust ** 2 * 0.5
    return y


def fire_loop():
    n = int(10 * D.SR)
    low = D.pnoise(n, lambda f: ((f > 40) & (f < 450)) / np.sqrt(f + 20), 231)
    hiss = D.pnoise(n, lambda f: ((f > 2500) & (f < 9000)) * 1.0, 232)
    y = 0.5 * low * (0.6 + 0.4 * D.pmod(n, 233, 5, 40, 5)) + 0.08 * hiss * D.pmod(n, 234, 20, 100, 6) ** 2
    r = D.rng(235)
    for i in range(130):
        L = int(r.uniform(0.003, 0.02) * D.SR)
        c = D.bandpass(D.noise(L, i + 500), 900, 5000, 1) * np.exp(-np.arange(L) / (L / 4))
        D.put(y, int(r.uniform(0, n)), c / (np.abs(c).max() + 1e-9) * r.lognormal(-1.3, 0.7))
    for i in range(5):
        L = int(0.05 * D.SR)
        c = D.bandpass(D.noise(L, i + 900), 300, 3000, 1) * np.exp(-np.arange(L) / (L / 6))
        D.put(y, int((i * 2 + r.uniform(0, 1.5)) * D.SR), c / np.abs(c).max() * 1.4)
    return y


def birds_loop():
    n = int(12 * D.SR)
    y = np.zeros(n)
    r = D.rng(241)
    for k in range(16):
        t0 = (k * 0.75 + r.uniform(0, 0.6)) * D.SR
        kind = r.choice(['tweet', 'tweet', 'trill', 'koel'])
        if kind == 'tweet':
            f = r.uniform(3200, 5200)
            s = np.concatenate([I.bird_tweet(f, f * 0.75, 0.1), np.zeros(int(0.05 * D.SR)), I.bird_tweet(f * 1.05, f * 0.8, 0.09)])
            if r.random() < 0.5:
                s = np.concatenate([s, np.zeros(int(0.08 * D.SR)), I.bird_tweet(f * 0.95, f * 0.7, 0.1)])
        elif kind == 'trill':
            s = I.bird_trill(r.uniform(3000, 4200), 0.45, 24)
        else:
            s = I.koel(700)
        D.put(y, int(t0), s * r.uniform(0.25, 0.5))
    return y


def night_loop():
    n = int(12 * D.SR)
    bed = D.pnoise(n, lambda f: ((f > 1500) & (f < 6000)) * 1.0, 251) * 0.012
    y = bed
    r = D.rng(252)
    for fc, per, amp in ((4300, 0.48, 0.3), (4800, 0.6, 0.25), (4000, 0.4, 0.2), (5200, 0.75, 0.22)):
        pulse = np.zeros(int(0.2 * D.SR))
        tt_ = T(0.022)
        for p in range(4):
            s = (np.sin(2 * np.pi * fc * tt_) + 0.2 * np.sin(2 * np.pi * 2 * fc * tt_)) * np.sin(np.pi * tt_ / tt_[-1]) ** 2
            place(pulse, s, p * 0.035)
        off = r.uniform(0, per)
        k = 0
        while off + k * per < 12:
            D.put(y, int((off + k * per) * D.SR), pulse * amp * (0.85 + 0.15 * np.sin(k * 0.7)))
            k += 1
    low = D.pnoise(n, lambda f: ((f > 60) & (f < 300)) / (f + 50), 253) * 0.01
    return y + low


SFX = {
    'ui_click': (ui_click, -9), 'ui_hover': (ui_hover, -18), 'ui_page': (ui_page, -9),
    'ui_open': (ui_open, -8), 'ui_close': (ui_close, -9), 'choice': (choice, -7),
    'affinity_up': (affinity_up, -5), 'chime': (chime, -6), 'temple_bell': (temple_bell, -4),
    'conch': (conch, -4), 'cow_moo': (cow_moo, -4), 'calf_moo': (calf_moo, -5),
    'cow_bell': (cow_bell, -6), 'step_grass': (step_grass, -11), 'step_dirt': (step_dirt, -9),
    'splash': (splash, -5), 'water_loop': (water_loop, -14), 'rain_loop': (rain_loop, -14),
    'wind_loop': (wind_loop, -14), 'fire_loop': (fire_loop, -13), 'birds_loop': (birds_loop, -14),
    'night_loop': (night_loop, -16), 'thunder': (thunder, -3), 'rumble': (rumble, -4),
    'whoosh': (whoosh, -8), 'pot_break': (pot_break, -4), 'butter_squelch': (butter_squelch, -7),
    'sparkle': (sparkle, -7), 'peacock': (peacock, -5), 'drum_dha': (drum_dha, -3),
    'drum_na': (drum_na, -4), 'drum_tin': (drum_tin, -4), 'kartal': (kartal, -5),
    'miss': (miss, -8), 'success': (success, -5), 'laugh_child': (laugh_child, -6),
    'gasp': (gasp, -9), 'heartbeat': (heartbeat, -6),
}
