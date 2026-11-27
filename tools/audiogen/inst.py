"""Instrument synthesis. All functions return mono float arrays at dsp.SR."""
import numpy as np
import dsp as D

SW = {'S': 1.0, 'r': 16 / 15, 'R': 9 / 8, 'g': 6 / 5, 'G': 5 / 4, 'm': 4 / 3,
      'M': 45 / 32, 'P': 3 / 2, 'd': 8 / 5, 'D': 5 / 3, 'n': 9 / 5, 'N': 15 / 8}
SA = 146.83  # D3 ; unmarked melodic swaras sit one octave above (D4)


def swar_freq(tok, sa=SA):
    f = sa * 2 * SW[tok[0]]
    for ch in tok[1:]:
        f *= 2 if ch == "'" else 0.5
    return f


def parse(s, bpm, sa=SA):
    """Phrase DSL: 'G:2 ~R:1 -:1 S\':0.5'. ~ = meend into note, _ = slur."""
    spb = 60.0 / bpm
    t = 0.0
    out = []
    for tok in s.split():
        flags = ''
        while tok[0] in '~_':
            flags += tok[0]
            tok = tok[1:]
        nm, bt = tok.split(':')
        d = float(bt) * spb
        out.append(dict(t0=t, dur=d, f=None if nm == '-' else swar_freq(nm, sa),
                        meend='~' in flags, slur='_' in flags))
        t += d
    return out


# =========================================================== plucked strings
def pluck(f, dur, bright=0.5, decay=2.5, inharm=0.0, jawari=0.0, pos=0.15, seed=0, nh=40):
    sr = D.SR
    n = int(dur * sr)
    t = np.arange(n) / sr
    H = max(1, min(nh, int(0.45 * sr / f)))
    h = np.arange(1, H + 1)
    slope = 2.0 - 1.5 * bright
    a = h ** (-slope) * np.abs(np.sin(np.pi * h * pos) + 0.08)
    if jawari > 0:
        a = a * (1 + 3.0 * jawari * np.exp(-0.5 * ((h - 9) / 4.5) ** 2))
    fh = f * h * np.sqrt(1 + inharm * h * h)
    tau = decay / (1 + (1.2 - bright) * 0.3 * (h - 1) ** 0.9)
    r = D.rng(seed)
    ph = r.uniform(0, 2 * np.pi, H)
    y = np.zeros(n)
    for i in range(H):
        ni = min(n, int(tau[i] * 9.5 * sr))
        ti = t[:ni]
        env = np.exp(-ti / tau[i])
        if jawari > 0 and i >= 1:
            env = env * ((1 - jawari * 0.8) + jawari * 0.8 * (1 - np.exp(-ti / (0.05 + 0.02 * i))))
            env = env * (1 + 0.28 * jawari * np.sin(2 * np.pi * r.uniform(0.4, 2.2) * ti + r.uniform(0, 6.28)))
        y[:ni] += a[i] * env * np.sin(2 * np.pi * fh[i] * ti + ph[i])
    # pick noise
    k = int(0.012 * sr)
    nz = D.noise(k, seed + 5) * np.exp(-np.arange(k) / (0.003 * sr))
    y[:k] += 0.06 * D.highpass(nz, 1500) * (0.3 + bright)
    y *= np.minimum(t / 0.0015, 1.0)
    y *= np.minimum((dur - t) / 0.05, 1.0)
    return y / (np.sum(a) * 0.6)


def tanpura_string(f, dur=7.0, seed=0):
    return pluck(f, dur, bright=0.8, decay=5.5, jawari=0.9, pos=0.3, seed=seed, nh=34)


def santoor(f, dur=2.4, seed=0):
    a = pluck(f, dur, bright=0.85, decay=1.7, inharm=0.00008, pos=0.13, seed=seed, nh=26)
    b = pluck(f * 1.0021, dur, bright=0.85, decay=1.5, inharm=0.00008, pos=0.13, seed=seed + 9, nh=26)
    return (a + b) * 0.6


def vina(f, dur=2.6, seed=0):
    return pluck(f, dur, bright=0.55, decay=2.6, jawari=0.35, pos=0.2, seed=seed, nh=28)


def sitar_pluck(f, dur=2.0, seed=0):
    return pluck(f, dur, bright=0.7, decay=1.8, jawari=0.6, pos=0.17, seed=seed, nh=30)


# ======================================================= bansuri / reed lead
def lead(notes, timbre='flute', vib_depth=14.0, vib_rate=5.2, breath=0.1, gain=1.0,
         att=0.07, rel=0.22, vib_delay=0.4, tail=0.5, seed=0):
    sr = D.SR
    voiced = [x for x in notes if x['f']]
    end = max(x['t0'] + x['dur'] for x in notes)
    n = int((end + tail) * sr)
    t = np.arange(n) / sr
    # --- pitch contour (log2 Hz) with meend glides
    kt, kv = [], []
    prev = None
    for x in voiced:
        lf = np.log2(x['f'])
        contiguous = prev is not None and abs(x['t0'] - (prev['t0'] + prev['dur'])) < 1e-6
        x['cont'] = contiguous
        if prev is None:
            if x['meend']:
                kt += [0.0, x['t0'], x['t0'] + min(0.3, 0.9 * x['dur'])]
                kv += [lf - 160 / 1200, lf - 160 / 1200, lf]
            else:
                kt += [0.0]
                kv += [lf]
        else:
            if contiguous and x['meend']:
                g, fr = min(max(0.14, 0.6 * prev['dur']), 0.5), np.log2(prev['f'])
            elif contiguous:
                g, fr = 0.03, np.log2(prev['f'])
            elif x['meend']:
                g, fr = min(0.3, 0.9 * x['dur']), lf - 160 / 1200
            else:
                g, fr = 0.02, lf
            g = min(g, 0.9 * x['dur'])
            kt += [x['t0'], x['t0'] + g]
            kv += [fr, lf]
        prev = x
    logf = D.ma(np.interp(t, kt, kv), int(0.02 * sr))
    # --- note index / onset times
    starts = np.array([x['t0'] for x in voiced])
    idx = np.clip(np.searchsorted(starts, t, 'right') - 1, 0, len(starts) - 1)
    rel_t = np.maximum(t - starts[idx], 0)
    # --- gate envelope
    gate = np.zeros(n)
    chiff = np.zeros(n)
    for i, x in enumerate(voiced):
        i0 = int(x['t0'] * sr)
        i1 = int((x['t0'] + x['dur']) * sr)
        m = i1 - i0
        if m < 4:
            continue
        seg = (0.88 + 0.12 * np.sin(np.pi * np.linspace(0, 1, m))) * np.ones(m)
        cont_prev = x['cont'] and (x['meend'] or x['slur'])
        nx = voiced[i + 1] if i + 1 < len(voiced) else None
        nx_adj = nx is not None and abs(nx['t0'] - (x['t0'] + x['dur'])) < 1e-6
        nx_cont = nx_adj and (nx['meend'] or nx['slur'])
        if not cont_prev:
            a = int((0.035 if x['cont'] else att) * sr)
            a = max(2, min(a, m // 2))
            dip = 0.5 if x['cont'] else 0.0
            seg[:a] *= dip + (1 - dip) * D.smooth(np.arange(a) / a)
            c = min(int(0.15 * sr), n - i0)
            chiff[i0:i0 + c] += np.exp(-np.arange(c) / (0.04 * sr)) * (0.5 if x['cont'] else 1.0)
        if nx_adj and not nx_cont:
            b = min(int(0.03 * sr), m // 2)
            seg[-b:] *= np.linspace(1, 0.5, b)
        elif not nx_adj:
            r = int(rel * sr)
            seg = np.concatenate([seg, seg[-1] * 0.5 * (1 + np.cos(np.pi * np.arange(r) / r))])
        e = min(n, i0 + len(seg))
        gate[i0:e] = np.maximum(gate[i0:e], seg[:e - i0])
    # --- vibrato
    depth = vib_depth * D.smooth((rel_t - vib_delay) / 0.5)
    rate = vib_rate * (1 + 0.04 * np.sin(2 * np.pi * 0.37 * t))
    vph = D.phase(rate)
    cents = depth * np.sin(vph)
    f = 2.0 ** (logf + cents / 1200.0)
    gate = gate * (1 + 0.08 * depth / max(vib_depth, 1e-6) * np.sin(vph + 1.0))
    th = D.phase(f)
    nyq = 0.45 * sr
    y = np.zeros(n)
    if timbre in ('flute', 'flute_soft'):
        w = [1, 0.30, 0.14, 0.06, 0.03, 0.015, 0.008]
        if timbre == 'flute_soft':
            w = [1, 0.18, 0.07, 0.03, 0.012]
        for h, wh in enumerate(w, 1):
            amp = wh * gate ** (0.7 * (h - 1))
            y += amp * np.sin(h * th) * (f * h < nyq)
        y /= 1.6
        nz = D.bandpass(D.noise(n, seed + 1), 1200, 5500)
        nz /= nz.std() * 4
        y += nz * breath * (0.55 * gate + 1.4 * chiff) * (1 + 0.5 * np.sin(th))
        y += 0.03 * np.sin(0.5 * th) * gate  # chest bloom
    elif timbre == 'harm':  # harmonium: reedy, steady, no vibrato
        for cents, wt in ((-5, 0.7), (0, 1.0), (5, 0.7)):
            thd = th * 2 ** (cents / 1200)
            for h in range(1, 13):
                amp = h ** -0.85 * (1.25 if h % 2 else 0.8)
                y += wt * amp * np.sin(h * thd) * (f * h < nyq) / 3
        y = D.lowpass(y, 3200, 2) / 2.2
    else:  # 'reed' shehnai-like
        H = 16
        for det, wt in ((1.0, 0.6), (1.0028, 0.5)):
            thd = th * det
            for h in range(1, H + 1):
                amp = h ** -0.95 * (1 + 2.6 * np.exp(-((h * f - 1700) / 800) ** 2))
                amp = amp * gate ** (0.5 * (h - 1) ** 0.5)
                y += wt * amp * np.sin(h * thd) * (f * h < nyq)
        y /= 3.2
        nz = D.bandpass(D.noise(n, seed + 1), 1500, 6000)
        nz /= nz.std() * 4
        y += nz * breath * 0.7 * (0.5 * gate + chiff)
    return y * gate * gain * 0.55


# =============================================================== harmonium
def harmonium(freqs, dur, vel=1.0, att=0.07, rel=0.35, seed=0):
    sr = D.SR
    n = int((dur + rel) * sr)
    t = np.arange(n) / sr
    env = np.minimum(t / att, 1.0) ** 1.5
    env = np.minimum(env, np.clip((dur + rel - t) / rel, 0, 1))
    trem = 1 + 0.04 * np.sin(2 * np.pi * 4.3 * t + seed)
    y = np.zeros(n)
    for fq in freqs:
        for cents in (-4.5, 0.0, 4.0):
            f = fq * 2 ** (cents / 1200)
            th = 2 * np.pi * f * t + D.rng(seed + int(fq)).uniform(0, 6.28)
            for h in range(1, 11):
                if f * h > 0.45 * sr:
                    break
                wgt = h ** -0.85 * (1.25 if h % 2 else 0.8)
                y += wgt * np.sin(h * th) / 3
    y *= env * trem * vel / (len(freqs) ** 0.6 * 4.0)
    return D.lowpass(y, 3200, 2)


# ================================================================ percussion
def _click(n, seed, lo=1200, hi=6000, tau=0.002, amp=0.3):
    sr = D.SR
    k = int(0.02 * sr)
    z = D.noise(k, seed) * np.exp(-np.arange(k) / (tau * sr))
    z = D.bandpass(z, lo, hi, 1)
    out = np.zeros(n)
    z = z * np.minimum(np.arange(k) / 8.0, 1.0)  # 8-sample fade-in avoids a hard first-sample step
    out[:min(k, n)] = amp * z[:min(k, n)] / (np.abs(z).max() + 1e-9)
    return out


def _partials(f0, ratios, amps, taus, dur, bend=0.0, seed=0):
    sr = D.SR
    n = int(dur * sr)
    t = np.arange(n) / sr
    y = np.zeros(n)
    for r, a, tau in zip(ratios, amps, taus):
        f = f0 * r
        if f > 0.45 * sr:
            continue
        fm = f * (1 + bend * np.exp(-t / 0.02))
        y += a * np.sin(D.phase(fm)) * np.exp(-t / tau)
    return y


def bayan(pitch=92.0, dur=0.45, tau=0.14, bend=0.7, vel=1.0, seed=0):
    sr = D.SR
    n = int(dur * sr)
    t = np.arange(n) / sr
    f = pitch * (1 + bend * np.exp(-t / 0.045))
    y = np.sin(D.phase(f)) * np.exp(-t / tau) + 0.25 * np.sin(2 * D.phase(f)) * np.exp(-t / (tau * 0.5))
    y += _click(n, seed, 150, 1500, 0.004, 0.25)
    return y * vel * 0.8


def stroke(name, f0=150.0, vel=1.0, seed=0):
    """Tabla / mridanga / dholak syllables. f0 = dayan tuning."""
    sr = D.SR
    base = f0
    if name == 'ge':
        y = bayan(0.6 * base, 0.4, 0.13, 0.5, vel, seed)
    elif name == 'ka':
        n = int(0.09 * sr)
        t = np.arange(n) / sr
        y = D.bandpass(D.noise(n, seed), 250, 1800, 1) * np.exp(-t / 0.018) * 0.9
        y += 0.5 * np.sin(2 * np.pi * 0.9 * base * t) * np.exp(-t / 0.02)
        y *= vel
    elif name in ('na', 'ta'):
        y = _partials(base, [1, 2, 3, 4, 5, 6], [0.12, 0.9, 0.7, 0.5, 0.32, 0.2],
                      [0.1, 0.30, 0.24, 0.17, 0.12, 0.09], 0.5, 0.03)
        y = y + _click(len(y), seed, 1500, 7000, 0.0015, 0.35)
        y *= 0.45 * vel
    elif name == 'ti':
        y = _partials(base, [2, 3, 4, 5], [0.9, 0.7, 0.5, 0.3], [0.05, 0.04, 0.03, 0.025], 0.2, 0.03)
        y = y + _click(len(y), seed, 1500, 7000, 0.0012, 0.3)
        y *= 0.4 * vel
    elif name == 'tin':
        y = _partials(2 * base, [1, 2, 3, 4], [1.0, 0.45, 0.25, 0.12], [0.45, 0.30, 0.20, 0.12], 0.8, 0.02)
        y = y + _click(len(y), seed, 2000, 8000, 0.0012, 0.25)
        y *= 0.38 * vel
    elif name == 'dha':
        a = stroke('na', f0, 1.0, seed)
        b = stroke('ge', f0, 1.0, seed + 1)
        y = np.zeros(max(len(a), len(b)))
        y[:len(a)] += a * 0.9
        y[:len(b)] += b
        y *= vel
    elif name == 'dhin':
        a = stroke('tin', f0, 1.0, seed)
        b = stroke('ge', f0, 1.0, seed + 1)
        y = np.zeros(max(len(a), len(b)))
        y[:len(a)] += a
        y[:len(b)] += b
        y *= vel
    elif name == 'dhum':
        y = bayan(0.55 * base, 0.8, 0.30, 0.9, vel, seed) * 1.1
    elif name == 'thom':  # open dayan, mridanga-like
        y = _partials(base * 0.75, [1, 2, 3], [1.0, 0.6, 0.3], [0.35, 0.25, 0.15], 0.6, 0.05)
        y = y + _click(len(y), seed, 800, 4000, 0.003, 0.4)
        y *= 0.45 * vel
    else:
        raise ValueError(name)
    return y


def nagada(vel=1.0, f=105.0, seed=0):
    sr = D.SR
    dur = 0.5
    y = _partials(f, [1, 1.59, 2.14, 2.65], [1.0, 0.5, 0.3, 0.2], [0.28, 0.2, 0.14, 0.1], dur, 0.45)
    y += _click(len(y), seed, 800, 5000, 0.004, 0.7)
    n = len(y)
    t = np.arange(n) / sr
    y += 0.25 * D.bandpass(D.noise(n, seed + 2), 300, 1200, 1) * np.exp(-t / 0.05)
    return y * vel * 0.7


def kartal(vel=1.0, seed=0, bright=1.0):
    sr = D.SR
    n = int(0.18 * sr)
    t = np.arange(n) / sr
    r = D.rng(seed)
    y = D.bandpass(D.noise(n, seed), 2200, 7500, 1) * np.exp(-t / 0.010)
    y += 0.5 * D.bandpass(D.noise(n, seed + 3), 600, 2000, 1) * np.exp(-t / 0.006)
    for fr in (2100, 3400, 4700):
        fr *= r.uniform(0.96, 1.04) * bright
        if fr < 0.45 * sr:
            y += 0.18 * np.sin(2 * np.pi * fr * t) * np.exp(-t / 0.035)
    return y * vel * 0.8 / (np.abs(y).max() + 1e-9) * 0.7


def manjira(vel=1.0, ring=0.6, seed=0):
    sr = D.SR
    dur = ring + 0.3
    n = int(dur * sr)
    t = np.arange(n) / sr
    r = D.rng(seed)
    y = np.zeros(n)
    for rr, a in zip([1, 2.35, 3.41, 4.63, 5.9, 7.2], [1, .6, .5, .35, .25, .15]):
        f = 1700 * rr * r.uniform(0.995, 1.005)
        if f > 0.45 * sr:
            continue
        for d in (0.0, 3.1):
            y += a * 0.5 * np.sin(2 * np.pi * (f + d) * t) * np.exp(-t / (ring * 0.5 / (1 + 0.12 * rr)))
    y += _click(n, seed, 2500, 9000, 0.0015, 0.5)
    y *= np.minimum((dur - t) / 0.1, 1)
    return y * vel * 0.25


def bell(f, dur=4.0, vel=1.0, tau=3.0, seed=0):
    sr = D.SR
    n = int(dur * sr)
    t = np.arange(n) / sr
    ratios = [0.5, 1, 1.183, 1.506, 2.0, 2.514, 2.662, 3.011, 4.166, 5.433]
    amps = [0.5, 1, 0.7, 0.55, 0.5, 0.35, 0.3, 0.2, 0.14, 0.09]
    y = np.zeros(n)
    r = D.rng(seed)
    for i, (rr, a) in enumerate(zip(ratios, amps)):
        fq = f * rr
        if fq > 0.45 * sr:
            continue
        tau_i = tau / (1 + 0.28 * i)
        for d in (0.0, 0.6 + 0.2 * i):
            y += a * 0.5 * np.sin(2 * np.pi * (fq + d) * t + r.uniform(0, 6.28)) * np.exp(-t / tau_i)
    y += _click(n, seed, 1500, 8000, 0.002, 0.4)
    y *= np.minimum(t / 0.001, 1) * np.minimum((dur - t) / 0.3, 1)
    return y * vel * 0.35


def conch(dur=2.5, f=233.0, vel=1.0, swell=0.7, seed=0):
    sr = D.SR
    n = int((dur + 0.5) * sr)
    t = np.arange(n) / sr
    env = D.smooth(t / swell) ** 1.3 * np.clip((dur + 0.5 - t) / 0.55, 0, 1)
    env = np.minimum(env, 1.0)
    fc = f * (0.94 + 0.06 * D.smooth(t / 0.35)) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))
    y = np.zeros(n)
    for det in (1.0, 1.0035):
        th = D.phase(fc * det)
        for h in range(1, 21):
            if fc[0] * h > 0.45 * sr:
                break
            amp = h ** -1.1 * (0.4 + 1.8 * env ** (0.6 * h ** 0.5)) * (1.4 if 3 <= h <= 7 else 1.0)
            y += amp * np.sin(h * th + h * 0.3)
    nz = D.bandpass(D.noise(n, seed), 500, 3000)
    y = y / 6 + 0.04 * nz / nz.std() * env
    y *= env * (1 + 0.06 * np.sin(2 * np.pi * 6.5 * t))
    return D.lowpass(y, 4500, 2) * vel * 0.8


def drone_pad(f, dur, vel=1.0, seed=0, loop=False):
    """Low, slightly beating string-pad drone. loop=True snaps every partial to
    an integer number of cycles over `dur` so it wraps seamlessly."""
    sr = D.SR
    n = int(round(dur * sr))
    t = np.arange(n) / sr
    snap = (lambda p: round(p * dur) / dur) if loop else (lambda p: p)
    y = np.zeros(n)
    for det in (-1.1, 0.0, 1.3):
        for h in range(1, 9):
            y += h ** -1.3 * np.sin(2 * np.pi * snap(h * (f + det * f / 150)) * t + det * h)
    y *= 0.75 + 0.25 * np.sin(2 * np.pi * snap(0.11) * t + seed)
    if not loop:
        y *= np.minimum(t / 1.0, 1)
    return y * vel / 6


def cowbell(f=780.0, vel=1.0, dur=0.7, seed=0):
    """Hollow metal/wood clank of a cow bell."""
    sr = D.SR
    n = int(dur * sr)
    t = np.arange(n) / sr
    y = np.zeros(n)
    r = D.rng(seed)
    for rr, a, tau in ((1.0, 1.0, 0.22), (2.04, 0.7, 0.14), (3.31, 0.5, 0.08), (5.12, 0.3, 0.04), (0.5, 0.35, 0.3)):
        fq = f * rr * r.uniform(0.997, 1.003)
        if fq < 0.45 * sr:
            y += a * np.sin(2 * np.pi * fq * t) * np.exp(-t / tau)
    y += _click(n, seed, 900, 5000, 0.002, 0.6)
    y *= np.minimum((dur - t) / 0.1, 1)
    return y * vel * 0.4


# ================================================================== nature
def bird_tweet(f0=4200, f1=3200, dur=0.11, seed=0):
    sr = D.SR
    n = int(dur * sr)
    t = np.arange(n) / sr
    f = f0 + (f1 - f0) * (t / dur) ** 0.8
    f = f * (1 + 0.02 * np.sin(2 * np.pi * 40 * t))
    env = np.sin(np.pi * np.minimum(t / dur, 1)) ** 1.5
    return (np.sin(D.phase(f)) + 0.25 * np.sin(2 * D.phase(f))) * env * 0.5


def bird_trill(f=3600, dur=0.45, rate=26, seed=0):
    sr = D.SR
    n = int(dur * sr)
    t = np.arange(n) / sr
    fm = f * (1 + 0.18 * np.sin(2 * np.pi * rate * t))
    env = np.sin(np.pi * t / dur) ** 1.2
    return np.sin(D.phase(fm)) * env * 0.4


def koel(f=780, seed=0):
    """Koel-like rising whistle pair 'ku-oo'."""
    sr = D.SR
    parts = []
    for fa, fb, d in ((f * 0.8, f * 1.0, 0.28), (f * 1.05, f * 1.45, 0.55)):
        n = int(d * sr)
        t = np.arange(n) / sr
        fr = fa + (fb - fa) * (t / d) ** 1.5
        env = D.smooth(t / 0.06) * D.smooth((d - t) / 0.1)
        parts.append((np.sin(D.phase(fr)) + 0.15 * np.sin(2 * D.phase(fr))) * env * 0.5)
        parts.append(np.zeros(int(0.06 * sr)))
    return np.concatenate(parts)
