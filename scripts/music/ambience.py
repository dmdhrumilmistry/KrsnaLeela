"""The sounds of Vraja's places, synthesized as seamless loops (numpy):

    birds_loop    morning and day: bulbuls, sparrows, doves, a koel, now and then a peacock
    water_loop    the Yamunā lapping at the bank, little plips and the low wash
    wind_loop     wind in the leaves, gusting and settling
    night_loop    crickets, frogs by the water, a far owl
    rain_loop     soft monsoon rain on leaves, drips
    fire_loop     a wood fire: crackle, hiss and the low breath of the flames
    cicada_loop   the hot noon: cicadas swelling and fading
    village_loop  far cow bells, cows lowing, a calf, doves on the roofs

    python scripts/music/ambience.py [name ...] [--out public/audio/sfx]

Each loop wraps its own tail round to its start, so it repeats without a seam.
"""
import argparse
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import synth as S  # noqa: E402
from synth import SR, lowpass, highpass, bandpass  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]


class Loop:
    def __init__(self, sec, tail=6.0):
        self.L = int(sec * SR)
        self.T = int(tail * SR)
        self.ev = np.zeros((2, self.L + self.T))
        self.bed = np.zeros((2, self.L + self.T))
        self.verb = np.zeros((2, self.L + self.T))

    def event(self, x, t, p=0.0, g=1.0, dist=0.0):
        """A sound at time t (s), panned, at a distance (0 near .. 1 far: quieter, darker, more room)."""
        if dist > 0:
            x = lowpass(x, 9000 * (1 - dist) + 1500)
        st = S.pan(x, p, g * (1 - 0.6 * dist))
        S.add(self.ev, st, t * SR)
        S.add(self.verb, st * (0.15 + 0.6 * dist), t * SR)

    def bed_add(self, x, p=0.0, g=1.0):
        if x.ndim == 1:
            x = S.pan(x, p, g)
        n = min(x.shape[1], self.bed.shape[1])
        self.bed[:, :n] += x[:, :n] * (1 if x.ndim == 2 else 1)

    def finish(self, ir_sec=1.6, wet=0.6):
        ir = S.hall_ir(ir_sec, ir_sec * 0.8, 6000, seed_=11, pre=0.01)
        w = S.reverb(self.verb, ir, 1.0) - self.verb
        ev = self.ev + w * wet
        L, T = self.L, self.T
        out = ev[:, :L].copy()
        out[:, :T] += ev[:, L:L + T]
        # The beds are continuous: crossfade their end into their start.
        bed = self.bed
        x = np.linspace(0, 1, T)
        b = bed[:, :L].copy()
        b[:, :T] = bed[:, :T] * np.sqrt(x) + bed[:, L:L + T] * np.sqrt(1 - x)
        return out + b


def noise(n, rng):
    return rng.standard_normal(n)


def slow(n, rng, rate=0.3, lo=0.0, hi=1.0):
    """A slowly wandering value (0..1 mapped to lo..hi)."""
    k = max(4, int(n / SR * rate * 4))
    pts = rng.uniform(0, 1, k + 1)
    v = np.interp(np.linspace(0, k, n), np.arange(k + 1), pts)
    v = lowpass(v, max(0.05, rate))
    v = (v - v.min()) / (np.ptp(v) + 1e-9)
    return lo + (hi - lo) * v


# ---------------------------------------------------------------- birds

def tone(freqs, amps, sr=SR):
    """A pure-ish whistle along a frequency path."""
    ph = 2 * np.pi * np.cumsum(freqs) / sr
    return amps * (np.sin(ph) + 0.12 * np.sin(2 * ph))


def chirp(rng):
    d = rng.uniform(0.04, 0.12)
    t = S.t_axis(d)
    f0, f1 = rng.uniform(3500, 6500), rng.uniform(2500, 7000)
    f = f0 + (f1 - f0) * (t / d) ** rng.uniform(0.5, 2)
    return tone(f, np.sin(np.pi * t / d) ** 2)


def bulbul(rng):
    """A short liquid phrase of four to seven notes."""
    out = []
    base = rng.uniform(1600, 2600)
    for _ in range(int(rng.integers(4, 8))):
        d = rng.uniform(0.07, 0.16)
        t = S.t_axis(d)
        a, b = base * rng.uniform(0.8, 1.35), base * rng.uniform(0.8, 1.4)
        f = a + (b - a) * np.sin(np.pi * t / d / 2) + 60 * np.sin(2 * np.pi * 28 * t)
        out.append(tone(f, np.sin(np.pi * t / d) ** 1.5))
        out.append(np.zeros(int(rng.uniform(0.01, 0.05) * SR)))
    return np.concatenate(out)


def sparrow(rng):
    out = []
    for _ in range(int(rng.integers(3, 9))):
        out.append(chirp(rng) * rng.uniform(0.5, 1))
        out.append(np.zeros(int(rng.uniform(0.03, 0.12) * SR)))
    return np.concatenate(out)


def dove(rng):
    """Coo-cooo-coo, soft and low."""
    out = []
    pat = [(0.18, 1.0), (0.42, 1.0), (0.2, 0.9)] if rng.random() < 0.6 else [(0.25, 1.0), (0.5, 0.95)]
    f0 = rng.uniform(430, 560)
    for d, g in pat:
        t = S.t_axis(d)
        f = f0 * (1 + 0.08 * np.sin(np.pi * t / d)) * (1 - 0.06 * t / d)
        out.append(tone(f, g * np.sin(np.pi * t / d) ** 1.2) + 0.25 * tone(f * 2, np.sin(np.pi * t / d) ** 2))
        out.append(np.zeros(int(0.12 * SR)))
    return lowpass(np.concatenate(out), 2500)


def koel(rng):
    """Ku-OO, ku-OO, rising and quickening."""
    out = []
    n = int(rng.integers(3, 6))
    f0 = rng.uniform(650, 800)
    for i in range(n):
        g = 0.5 + 0.5 * i / max(1, n - 1)
        for d, a, b in ((0.13, 0.9, 1.0), (0.32, 1.15, 1.35)):
            t = S.t_axis(d)
            f = f0 * (1 + 0.03 * i) * (a + (b - a) * (t / d) ** 0.6)
            out.append(tone(f, g * np.sin(np.pi * t / d) ** 1.4))
        out.append(np.zeros(int(rng.uniform(0.35, 0.55) * SR)))
    return np.concatenate(out)


def peacock(rng):
    """The peacock's call: a loud, nasal, falling 'may-awe'."""
    out = []
    for i in range(int(rng.integers(2, 4))):
        d = rng.uniform(0.35, 0.5)
        t = S.t_axis(d)
        f = 980 * (1 - 0.25 * (t / d) ** 1.5) * (1 + 0.01 * np.sin(2 * np.pi * 30 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum((1 / k) * np.sin(k * ph) for k in range(1, 9))
        x = bandpass(x, 600, 4000) * np.sin(np.pi * t / d) ** 0.7
        out.append(x)
        out.append(np.zeros(int(0.5 * SR)))
    return np.concatenate(out) * 0.6


def birds(sec=56, seed=1, dawn=False):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    # A soft far chorus underneath: many faint chirps.
    for _ in range(int(sec * 6)):
        lp.event(chirp(rng), rng.uniform(0, sec), rng.uniform(-1, 1), rng.uniform(0.02, 0.06), dist=rng.uniform(0.6, 0.95))
    # Leaves breathing.
    lp.bed_add(np.vstack([bandpass(noise(n, rng), 800, 5000) * slow(n, rng, 0.15, 0.003, 0.012) for _ in range(2)]))
    t = 0.0
    while t < sec:
        k = rng.random()
        p = rng.uniform(-0.9, 0.9)
        d = rng.uniform(0.0, 0.7)
        if k < 0.35:
            x, g = bulbul(rng), 0.2
        elif k < 0.6:
            x, g = sparrow(rng), 0.14
        elif k < 0.78:
            x, g = dove(rng), 0.22
        elif k < 0.93:
            x, g = koel(rng), 0.13
        else:
            x, g, d = peacock(rng), 0.16, rng.uniform(0.5, 0.8)
        lp.event(x, t, p, g, dist=d)
        t += rng.exponential(2.2 if not dawn else 1.3)
    return lp.finish(1.4, 0.5)


# ---------------------------------------------------------------- water

def bubble(rng):
    d = rng.uniform(0.02, 0.07)
    t = S.t_axis(d)
    f0 = rng.uniform(500, 2200)
    f = f0 * (1 + 0.5 * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.35))


def water(sec=48, seed=2):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    for c, p in ((0, -0.6), (1, 0.6)):
        nz = noise(n, rng)
        wash = lowpass(nz, 500) * slow(n, rng, 0.2, 0.15, 0.45)
        lap = bandpass(noise(n, rng), 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(slow(n, rng, 0.1, 0.18, 0.4)) / SR)) ** 3 * 0.25
        lp.bed_add(S.pan((wash + lap) * 0.11, p))
    for _ in range(int(sec * 9)):
        lp.event(bubble(rng), rng.uniform(0, sec), rng.uniform(-0.8, 0.8), rng.uniform(0.01, 0.05), dist=rng.uniform(0.1, 0.6))
    return lp.finish(0.8, 0.3)


# ---------------------------------------------------------------- wind

def wind(sec=50, seed=3):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    gust = slow(n, rng, 0.12, 0.2, 1.0) ** 1.6
    for c, p in ((0, -0.5), (1, 0.5)):
        leaves = bandpass(noise(n, rng), 1200, 7000) * (gust * 0.8 + 0.2 * slow(n, rng, 0.8, 0.5, 1)) * 0.05
        low = lowpass(noise(n, rng), 300) * gust * 0.12
        lp.bed_add(S.pan(leaves + low, p))
    return lp.finish()


# ---------------------------------------------------------------- night

def cricket(rng, sec):
    f = rng.uniform(3800, 5200)
    rate = rng.uniform(2.0, 4.0)       # chirps a second
    pulses = int(rng.integers(3, 5))
    t = S.t_axis(sec)
    ph = (t * rate) % 1.0
    pulse = ((ph * pulses * 2.6) % 1.0 < 0.5) & (ph < pulses / (pulses * 2.6))
    env = lowpass(pulse.astype(float), 250)
    return np.sin(2 * np.pi * f * t) * env


def frog(rng):
    out = []
    f0 = rng.uniform(180, 320)
    for _ in range(int(rng.integers(2, 6))):
        d = rng.uniform(0.08, 0.16)
        t = S.t_axis(d)
        ph = 2 * np.pi * f0 * t
        x = sum((1 / k) * np.sin(k * ph) for k in range(1, 10)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * t)))
        x = bandpass(x, 300, 1800) * np.sin(np.pi * t / d)
        out.append(x)
        out.append(np.zeros(int(rng.uniform(0.08, 0.2) * SR)))
    return np.concatenate(out)


def owl(rng):
    out = []
    for d, f in ((0.35, 390), (0.12, 0), (0.6, 380)):
        t = S.t_axis(d)
        out.append(np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / d) ** 1.5 if f else np.zeros(len(t)))
    return lowpass(np.concatenate(out), 1200)


def night(sec=52, seed=4):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    # Crickets: their song is periodic, so made over the whole loop and wrapped.
    for _ in range(7):
        x = cricket(rng, n / SR) * slow(n, rng, 0.05, 0.4, 1.0)
        lp.bed_add(S.pan(x * rng.uniform(0.006, 0.02), rng.uniform(-0.9, 0.9)))
    lp.bed_add(np.vstack([lowpass(noise(n, rng), 400) * 0.01 for _ in range(2)]))
    t = 0.0
    while t < sec:
        lp.event(frog(rng), t, rng.uniform(-0.8, 0.8), rng.uniform(0.04, 0.09), dist=rng.uniform(0.3, 0.8))
        t += rng.exponential(2.6)
    for tt in rng.uniform(4, sec - 4, 2):
        lp.event(owl(rng), tt, rng.uniform(-0.7, 0.7), 0.06, dist=0.85)
    return lp.finish(1.8, 0.5)


# ---------------------------------------------------------------- rain

def rain(sec=46, seed=5, heavy=False):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    for c, p in ((0, -0.7), (1, 0.7)):
        hiss = bandpass(noise(n, rng), 600, 9000) * slow(n, rng, 0.1, 0.7, 1.0) * (0.06 if heavy else 0.035)
        body = lowpass(noise(n, rng), 700) * 0.03
        lp.bed_add(S.pan(hiss + body, p))
    # Drops on leaves near by.
    for _ in range(int(sec * (60 if heavy else 30))):
        d = 0.03
        t = S.t_axis(d)
        f = rng.uniform(1500, 5000)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) + bandpass(noise(len(t), rng), 2000, 8000) * np.exp(-t / 0.003) * 0.5
        lp.event(x, rng.uniform(0, sec), rng.uniform(-1, 1), rng.uniform(0.005, 0.03), dist=rng.uniform(0, 0.6))
    return lp.finish(1.0, 0.4)


# ---------------------------------------------------------------- fire

def fire(sec=44, seed=6):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    breath = lowpass(noise(n, rng), 180) * slow(n, rng, 0.4, 0.4, 1.0) * 0.18
    hiss = bandpass(noise(n, rng), 2000, 8000) * slow(n, rng, 0.3, 0.2, 1.0) * 0.012
    lp.bed_add(S.pan(breath + hiss, -0.1))
    lp.bed_add(S.pan(lowpass(noise(n, rng), 180) * 0.1 + bandpass(noise(n, rng), 2000, 8000) * 0.01, 0.2))
    t = 0.0
    while t < sec:
        # A crackle: a few sharp clicks close together.
        for k in range(int(rng.integers(1, 5))):
            d = 0.012
            tt = S.t_axis(d)
            x = bandpass(noise(len(tt), rng), rng.uniform(1500, 3000), 9000) * np.exp(-tt / rng.uniform(0.0008, 0.003))
            lp.event(x, t + k * rng.uniform(0.005, 0.03), rng.uniform(-0.4, 0.4), rng.uniform(0.08, 0.35), dist=rng.uniform(0, 0.3))
        if rng.random() < 0.08:
            # A pop of sap.
            tt = S.t_axis(0.05)
            lp.event(np.sin(2 * np.pi * rng.uniform(300, 700) * tt) * np.exp(-tt / 0.01) + noise(len(tt), rng) * np.exp(-tt / 0.004) * 0.5, t, rng.uniform(-0.3, 0.3), 0.3)
        t += rng.exponential(0.16)
    return lp.finish(0.6, 0.2)


# ---------------------------------------------------------------- noon

def cicada_loop(sec=50, seed=7):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    t = np.arange(n) / SR
    for _ in range(5):
        f = rng.uniform(5200, 7400)
        am = rng.uniform(90, 180)
        # Each swells and fades over many seconds, on a cycle that fits the loop.
        cyc = sec / int(rng.integers(2, 5))
        sw = np.clip(np.sin(2 * np.pi * (t / cyc) + rng.uniform(0, 6)), 0, None) ** 1.5
        x = np.sin(2 * np.pi * f * t + 2.0 * np.sin(2 * np.pi * am * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * am * t)) * sw
        lp.bed_add(S.pan(bandpass(x, 3000, 11000) * rng.uniform(0.006, 0.014), rng.uniform(-0.9, 0.9)))
    lp.bed_add(np.vstack([bandpass(noise(n, rng), 800, 4000) * 0.003 for _ in range(2)]))
    return lp.finish()


# ---------------------------------------------------------------- the village

def moo(rng, calf=False):
    d = rng.uniform(1.0, 1.8) if not calf else rng.uniform(0.5, 0.8)
    t = S.t_axis(d)
    f0 = (rng.uniform(110, 150) if not calf else rng.uniform(220, 300))
    f = f0 * (1 + 0.25 * np.sin(np.pi * (t / d) ** 0.8)) * (1 + 0.01 * np.sin(2 * np.pi * 5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum((1 / k ** 0.8) * np.sin(k * ph) for k in range(1, 16))
    # The mouth opening: a formant moving up and down.
    fc = 500 + 500 * np.sin(np.pi * t / d)
    x = lowpass(x, 1800) * (0.5 + 0.5 * np.sin(np.pi * t / d))
    x += bandpass(noise(len(t), rng), 400, 1200) * np.sin(np.pi * t / d) * 0.1
    env = np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3)
    del fc
    return x * env * 0.5


def cowbell(rng):
    d = 0.9
    t = S.t_axis(d)
    f = rng.uniform(900, 1500)
    x = sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t / dd) for r, g, dd in ((1, 1, 0.25), (2.4, 0.5, 0.12), (3.9, 0.3, 0.07), (5.6, 0.2, 0.05)))
    return x * np.minimum(1, t / 0.002) * 0.6


def village(sec=58, seed=8):
    rng = np.random.default_rng(seed)
    lp = Loop(sec)
    n = lp.L + lp.T
    lp.bed_add(np.vstack([bandpass(noise(n, rng), 300, 3000) * slow(n, rng, 0.1, 0.002, 0.006) for _ in range(2)]))
    # Bells on the cows as they graze: clusters of clinks.
    for _ in range(9):
        t0 = rng.uniform(0, sec)
        p, d = rng.uniform(-0.9, 0.9), rng.uniform(0.4, 0.9)
        for k in range(int(rng.integers(2, 7))):
            lp.event(cowbell(rng), t0 + k * rng.uniform(0.25, 0.7), p, 0.08, dist=d)
    for _ in range(3):
        lp.event(moo(rng), rng.uniform(2, sec - 2), rng.uniform(-0.8, 0.8), 0.22, dist=rng.uniform(0.55, 0.85))
    lp.event(moo(rng, calf=True), rng.uniform(2, sec - 2), rng.uniform(-0.8, 0.8), 0.15, dist=0.7)
    t = 0.0
    while t < sec:
        lp.event(dove(rng), t, rng.uniform(-0.9, 0.9), 0.1, dist=rng.uniform(0.4, 0.8))
        lp.event(sparrow(rng), t + rng.uniform(1, 3), rng.uniform(-0.9, 0.9), 0.06, dist=rng.uniform(0.3, 0.8))
        t += rng.exponential(5.0)
    return lp.finish(1.4, 0.5)


LOOPS = {
    'birds_loop': (birds, -26), 'water_loop': (water, -27), 'wind_loop': (wind, -30), 'night_loop': (night, -28),
    'rain_loop': (rain, -25), 'fire_loop': (fire, -27), 'cicada_loop': (cicada_loop, -31), 'village_loop': (village, -28),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--out', default=str(ROOT / 'public/audio/sfx'))
    args = ap.parse_args()
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from compose import loudness
    import soundfile as sf
    for name in args.names or list(LOOPS):
        fn, target = LOOPS[name]
        a = fn()
        tmp = Path('/tmp') / f'kl_amb_{name}.wav'
        a = a / (np.abs(a).max() + 1e-9) * 0.5
        sf.write(str(tmp), a.T, SR, subtype='FLOAT')
        lufs, _ = loudness(tmp)
        a = S.soft_limit(a * 10 ** ((target - lufs) / 20), 0.9)
        sf.write(str(tmp), a.T, SR, subtype='FLOAT')
        lufs2, peak = loudness(tmp)
        out = Path(args.out) / f'{name}.ogg'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp), '-c:a', 'libvorbis', '-q:a', '1', str(out)], check=True)
        tmp.unlink(missing_ok=True)
        print(f'{name:14} {a.shape[1] / SR:5.1f}s {lufs2:6.1f} LUFS peak {peak:5.1f}  {out.stat().st_size / 1e6:.2f} MB', flush=True)


if __name__ == '__main__':
    main()
