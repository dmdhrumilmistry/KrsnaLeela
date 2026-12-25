"""The instruments of Vraja, synthesized (numpy): tanpura, bansuri, esraj,
shehnai, santoor, swarmandal, harmonium, tabla, dholak, mridanga, manjira,
kartal, temple bells, conch; panning and a made hall to play them in.

Everything here is generated: no samples, no recordings.
"""
import numpy as np
from scipy import signal

SR = 44100
RNG = np.random.default_rng(7)


def seed(n):
    global RNG
    RNG = np.random.default_rng(n)


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def pan(mono, p, gain=1.0):
    """Constant-power pan: p in -1 (left) .. 1 (right). Returns (2, n)."""
    a = (p + 1) * np.pi / 4
    return np.vstack([mono * np.cos(a) * gain, mono * np.sin(a) * gain])


def add(buf, x, at):
    """Mix x (n,) or (2, n) into buf (2, N) at sample `at` (clipped at the end)."""
    i = int(at)
    if x.ndim == 1:
        x = np.vstack([x, x])
    if i >= buf.shape[1] or i + x.shape[1] <= 0:
        return
    j0 = max(0, -i)
    n = min(x.shape[1] - j0, buf.shape[1] - (i + j0))
    buf[:, i + j0:i + j0 + n] += x[:, j0:j0 + n]


def lowpass(x, f, order=2):
    b, a = signal.butter(order, min(0.99, f / (SR / 2)))
    return signal.lfilter(b, a, x, axis=-1)


def highpass(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'highpass')
    return signal.lfilter(b, a, x, axis=-1)


def bandpass(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(0.99, hi / (SR / 2))], 'bandpass')
    return signal.lfilter(b, a, x, axis=-1)


def env_adsr(n, a, d, s, r, sr=SR):
    a, d, r = int(a * sr), int(d * sr), int(r * sr)
    e = np.full(n, s, np.float64)
    a = min(a, n)
    e[:a] = np.linspace(0, 1, a, endpoint=False) if a else e[:a]
    if a < n:
        k = min(d, n - a)
        e[a:a + k] = np.linspace(1, s, k, endpoint=False)
    if r:
        r = min(r, n)
        e[n - r:] *= np.linspace(1, 0, r) ** 1.5
    return e


# ---------------------------------------------------------------- tanpura

_cache = {}


def tanpura_pluck(f0, sec=7.0, bright=1.0, key=0):
    """One string of the tanpura with its jawari: the bright buzz that blooms
    after the pluck and slides down through the harmonics."""
    k = ('tan', round(f0, 2), round(bright, 2), key)
    if k in _cache:
        return _cache[k]
    rng = np.random.default_rng(int(f0 * 10) + key)
    t = t_axis(sec)
    out = np.zeros_like(t)
    nh = int(min(110, 12000 / f0))     # the jawari's sizzle reaches high
    coarse = np.linspace(0, sec, 200)
    fc = 2600 * bright * np.exp(-coarse / 1.6) + 650          # the jawari's travelling formant
    for h in range(1, nh + 1):
        fh = f0 * h * (1 + 0.00008 * h * h) * (1 + rng.normal(0, 0.0002))
        base = h ** -0.75 * (1.0 if h < 40 else 0.6)
        w = 0.35 + 2.4 * np.exp(-(((fh - fc) / (380 + 40 * h)) ** 2))
        g = np.interp(t, coarse, w) * base
        dec = np.exp(-t / (5.5 / (1 + 0.035 * h)))
        ph = rng.uniform(0, 2 * np.pi)
        # Two nearly equal partials (the string's two planes of motion) beat slowly.
        out += g * dec * (np.sin(2 * np.pi * fh * t + ph) + 0.5 * np.sin(2 * np.pi * fh * (1.0004) * t + ph * 1.3))
    att = np.minimum(1, t / 0.004)
    out *= att
    out += highpass(rng.standard_normal(len(t)) * np.exp(-t / 0.01), 2000) * 0.02
    out /= np.abs(out).max() + 1e-9
    _cache[k] = out.astype(np.float32)
    return _cache[k]


def tanpura(buf, start, end, sa, first='P', vol=0.22, cycle=5.6, wide=0.5, bright=1.0):
    """The drone: four strings plucked in their cycle (Pa or Ma or Ni below, Sa, Sa, low Sa), all through."""
    lo = {'P': sa * 3 / 4, 'm': sa * 2 / 3, 'N': sa * 15 / 16, 'S': sa}[first]
    strings = [(lo, -wide, 0.0), (sa, wide * 0.4, 1.25), (sa, -wide * 0.4, 1.95), (sa / 2, wide, 2.75)]
    t = start
    n = 0
    while t < end:
        for f, p, off in strings:
            at = t + off + RNG.normal(0, 0.025)
            if at >= end + 6:
                continue
            x = tanpura_pluck(f, bright=bright, key=n % 3) * vol * RNG.uniform(0.85, 1.0)
            add(buf, pan(x, p), at * SR)
        t += cycle * RNG.uniform(0.97, 1.03)
        n += 1


# ---------------------------------------------------------------- melodic lines (flute, esraj, shehnai)

def contour(notes, sr=SR):
    """Pitch and loudness of a legato phrase, sample by sample.
    notes: list of dict(t, d, f, v, glide (s), kan (Hz or None), vib (0..1), andolan (0..1))
    t in seconds from the phrase start. Returns f0, amp arrays and the length."""
    end = notes[-1]['t'] + notes[-1]['d']
    n = int(end * sr) + 1
    f = np.zeros(n)
    a = np.zeros(n)
    tt = np.arange(n) / sr
    prev = None
    for k, nt in enumerate(notes):
        i0, i1 = int(nt['t'] * sr), min(n, int((nt['t'] + nt['d']) * sr) + 1)
        seg = tt[i0:i1] - nt['t']
        ff = np.full(len(seg), nt['f'])
        gl = nt.get('glide', 0.03)
        if prev is not None and gl > 0:
            # Meend: a smooth slide from the last note (in log pitch).
            m = seg < gl
            x = (seg[m] / gl)
            x = x * x * (3 - 2 * x)
            ff[m] = prev * (nt['f'] / prev) ** x
        if nt.get('kan'):
            m = seg < 0.055
            ff[m] = nt['kan']
        dur = nt['d']
        vib = nt.get('vib', 0.0)
        if vib and dur > 0.45:
            depth = vib * 0.012 * np.clip((seg - 0.3) / 0.6, 0, 1)
            ff *= 1 + depth * np.sin(2 * np.pi * 5.2 * seg + RNG.uniform(0, 6))
        if nt.get('andolan'):
            ff *= 1 + nt['andolan'] * 0.012 * np.sin(2 * np.pi * 1.4 * seg) * np.clip(seg / 0.4, 0, 1)
        f[i0:i1] = ff
        v = nt.get('v', 0.8)
        # Long notes swell a little and ease; a repeated note is re-tongued with a dip.
        sw = 1 + 0.12 * np.sin(np.pi * np.clip(seg / max(dur, 0.2), 0, 1)) if dur > 0.6 else np.ones(len(seg))
        aa = v * sw
        if prev is not None and abs(nt['f'] / prev - 1) < 0.01:
            aa *= 1 - 0.35 * np.exp(-seg / 0.03)
        a[i0:i1] = aa
        prev = nt['f']
    # Breath in and out of the phrase.
    att, rel = int(0.07 * sr), int(0.18 * sr)
    a[:att] *= np.linspace(0, 1, att) ** 1.3
    a[-rel:] *= np.linspace(1, 0, rel) ** 1.6
    a = lowpass(a, 18)
    f[f <= 0] = notes[0]['f']
    return f, np.clip(a, 0, None), n


def _additive(f, a, amps, body=None, jitter=0.0):
    ph = 2 * np.pi * np.cumsum(f) / SR
    if jitter:
        ph += lowpass(RNG.standard_normal(len(f)), 12) * jitter
    out = np.zeros(len(f))
    for h, g in enumerate(amps, 1):
        if g <= 0:
            continue
        fh = f * h
        w = g * (fh < SR * 0.45)
        if body is not None:
            w = w * body(fh)
        out += w * np.sin(h * ph)
    return out * a, ph


def bansuri(notes, bright=1.0):
    """A bamboo flute: a soft round tone, its breath, and the player's ornaments."""
    f, a, n = contour(notes)
    louder = 0.6 + 0.4 * a
    amps = [1.0, 0.32 * bright, 0.11 * bright, 0.05 * bright, 0.022 * bright, 0.01]
    tone, ph = _additive(f, a * louder, amps, jitter=0.02)
    # Breath: noise in a band round the tone, and a little hiss above.
    nz = RNG.standard_normal(n)
    band = lowpass(nz, 260) * np.sin(ph) * 0.9
    hiss = highpass(nz, 3000) * 0.32
    breath = (band + hiss) * a * (0.09 + 0.08 * np.exp(-np.arange(n) / SR / 0.25))
    out = tone + breath
    return out.astype(np.float32)


def esraj(notes, bright=1.0):
    """A bowed esraj: warm, singing, with its wooden body and the hair of the bow."""
    for nt in notes:
        nt.setdefault('vib', 0.8)
    f, a, n = contour(notes)
    amps = [1.0 / h ** 1.05 for h in range(1, 17)]

    def body(fh):
        return 0.5 + 0.9 * np.exp(-((fh - 480) / 220) ** 2) + 0.6 * np.exp(-((fh - 1500) / 500) ** 2) + 0.35 * np.exp(-((fh - 3100) / 700) ** 2)
    tone, ph = _additive(f, a, amps, body, jitter=0.01)
    bow = bandpass(RNG.standard_normal(n), 1500, 6000) * a * 0.03
    out = lowpass(tone, 5200 * bright) + bow
    return (out * 0.55).astype(np.float32)


def shehnai(notes, bright=1.0):
    """The shehnai of royal gates: a bright, nasal double reed."""
    for nt in notes:
        nt.setdefault('vib', 0.6)
    f, a, n = contour(notes)
    amps = [0.8, 1.0, 0.75, 0.55, 0.42, 0.3, 0.22, 0.15, 0.1, 0.07, 0.05, 0.03]

    def body(fh):
        return 0.4 + 1.1 * np.exp(-((fh - 1250) / 450) ** 2) + 0.5 * np.exp(-((fh - 2800) / 800) ** 2)
    tone, _ = _additive(f, a, amps, body, jitter=0.03)
    out = lowpass(tone, 6000 * bright) + highpass(RNG.standard_normal(n), 2500) * a * 0.02
    return (out * 0.38).astype(np.float32)


# ---------------------------------------------------------------- struck and plucked

def santoor_note(f0, vel=0.8, sec=3.0, key=0, ring=1.0):
    k = ('san', round(f0, 2), key, round(ring, 2))
    if k not in _cache:
        rng = np.random.default_rng(int(f0 * 7) + key)
        t = t_axis(sec)
        out = np.zeros_like(t)
        for c, det in enumerate((-2.5, 0.0, 2.8)):        # three strings to a course
            fc = f0 * 2 ** (det / 1200)
            for h in range(1, 11):
                fh = fc * h * np.sqrt(1 + 0.0003 * h * h)
                if fh > 15000:
                    break
                g = (1 / h) * (1.0 if h < 4 else 0.7)
                dec = np.exp(-t / (ring * 2.6 / (1 + 0.45 * (h - 1)) * (220 / max(f0, 110)) ** 0.25))
                out += g * dec * np.sin(2 * np.pi * fh * t + rng.uniform(0, 6.28))
        out *= np.minimum(1, t / 0.0015)
        hammer = highpass(rng.standard_normal(len(t)) * np.exp(-t / 0.004), 1500) * 0.25
        out = out / 3 + hammer
        out /= np.abs(out).max() + 1e-9
        _cache[k] = out.astype(np.float32)
    return _cache[k] * vel


def harp_note(f0, vel=0.6, sec=4.0, key=0):
    """A swarmandal string: plucked, bright, ringing long."""
    k = ('harp', round(f0, 2), key)
    if k not in _cache:
        rng = np.random.default_rng(int(f0 * 3) + key)
        t = t_axis(sec)
        out = np.zeros_like(t)
        for h in range(1, 9):
            fh = f0 * h * (1 + 0.0001 * h * h)
            out += (0.8 / h ** 1.2) * np.exp(-t / (3.2 / h ** 0.6)) * np.sin(2 * np.pi * fh * t + rng.uniform(0, 6.28))
        out *= np.minimum(1, t / 0.002)
        out /= np.abs(out).max() + 1e-9
        _cache[k] = out.astype(np.float32)
    return _cache[k] * vel


def harmonium(freqs, sec, vol=0.2, bright=1.0, swell=1.0):
    """Reeds of a harmonium holding a chord, with the breath of the bellows."""
    t = t_axis(sec)
    out = np.zeros_like(t)
    for f0 in freqs:
        for det in (0.0, 3.5):
            fc = f0 * 2 ** (det / 1200)
            ph = RNG.uniform(0, 6.28)
            for h in range(1, 24):
                fh = fc * h
                if fh > 5000 * bright:
                    break
                out += (1 / h ** 0.95) * np.sin(2 * np.pi * fh * t + ph * h)
    bellows = 1 + 0.06 * np.sin(2 * np.pi * 0.37 * t + RNG.uniform(0, 6)) + 0.03 * lowpass(RNG.standard_normal(len(t)), 2)
    e = env_adsr(len(t), 0.5 * swell, 0.3, 0.9, min(1.2, sec * 0.3))
    out = lowpass(out, 2600 * bright) * e * bellows
    out /= max(1.0, len(freqs) * 2.2)
    return (out * vol / 3).astype(np.float32)


# ---------------------------------------------------------------- drums

def _mode(t, f, decay, glide=0.0, gdur=0.08):
    if glide:
        ff = f * (1 + glide * np.exp(-t / gdur))
        ph = 2 * np.pi * np.cumsum(ff) / SR
    else:
        ph = 2 * np.pi * f * t
    return np.sin(ph) * np.exp(-t / decay)


def _click(t, f_lo, dec, rng):
    return highpass(rng.standard_normal(len(t)) * np.exp(-t / dec), f_lo)


def drum_stroke(kind, pitch, key=0):
    """A stroke of tabla (na ta tin tun te ge ke), dholak (dn dg dt) or mridanga (mt mm md)."""
    k = ('drum', kind, round(pitch, 1), key)
    if k in _cache:
        return _cache[k]
    rng = np.random.default_rng(hash(kind) % 1000 + key * 31 + int(pitch))
    t = t_axis(1.6)
    p = pitch * (1 + rng.normal(0, 0.004))
    if kind == 'na':      # dayan, rim: bright and ringing
        x = sum(g * _mode(t, p * h, d) for h, g, d in ((1, 1, 0.42), (2, 0.65, 0.3), (3, 0.45, 0.22), (4, 0.28, 0.16), (5, 0.16, 0.1)))
        x += _click(t, 2500, 0.003, rng) * 0.4
    elif kind == 'ta':    # dayan, sharper, shorter
        x = sum(g * _mode(t, p * h, d) for h, g, d in ((1, 0.8, 0.25), (2, 0.7, 0.18), (3, 0.5, 0.12), (4, 0.3, 0.08)))
        x += _click(t, 3000, 0.004, rng) * 0.6
    elif kind == 'tin':   # dayan, the middle damped
        x = sum(g * _mode(t, p * h, d) for h, g, d in ((1, 1, 0.22), (2, 0.4, 0.12), (3, 0.2, 0.08)))
        x += _click(t, 2000, 0.003, rng) * 0.25
    elif kind == 'tun':   # dayan, open: one long note
        x = _mode(t, p, 0.9) + 0.25 * _mode(t, p * 2, 0.4) + _click(t, 2000, 0.003, rng) * 0.2
    elif kind == 'te':    # closed: a flat slap
        x = bandpass(rng.standard_normal(len(t)), 900, 4000) * np.exp(-t / 0.025) * 1.2 + 0.3 * _mode(t, p * 1.5, 0.04)
    elif kind == 'ge':    # bayan, open, its pitch rising under the palm
        x = _mode(t, p, 0.55, glide=-0.18, gdur=0.18) + 0.3 * _mode(t, p * 2.02, 0.25) + lowpass(rng.standard_normal(len(t)) * np.exp(-t / 0.01), 600) * 0.4
    elif kind == 'ke':    # bayan, closed
        x = lowpass(rng.standard_normal(len(t)), 500) * np.exp(-t / 0.03) * 1.6 + 0.4 * _mode(t, p, 0.05)
    elif kind == 'dg':    # dholak bass: deep, with a glide
        x = _mode(t, p, 0.4, glide=0.35, gdur=0.05) + 0.25 * _mode(t, p * 2.1, 0.15) + lowpass(rng.standard_normal(len(t)) * np.exp(-t / 0.012), 800) * 0.5
    elif kind == 'dn':    # dholak treble: a bright slap
        x = 0.7 * _mode(t, p, 0.12) + 0.4 * _mode(t, p * 1.6, 0.08) + bandpass(rng.standard_normal(len(t)), 1200, 6000) * np.exp(-t / 0.02) * 0.9
    elif kind == 'dt':    # dholak rim tick
        x = bandpass(rng.standard_normal(len(t)), 2500, 8000) * np.exp(-t / 0.012) * 0.8 + 0.2 * _mode(t, p * 2, 0.03)
    elif kind == 'mm':    # mridanga bass head
        x = _mode(t, p, 0.6, glide=0.25, gdur=0.06) + 0.35 * _mode(t, p * 1.98, 0.3) + lowpass(rng.standard_normal(len(t)) * np.exp(-t / 0.015), 700) * 0.5
    elif kind == 'mt':    # mridanga treble: a ringing clay tone
        x = sum(g * _mode(t, p * h, d) for h, g, d in ((1, 1, 0.3), (2, 0.5, 0.2), (2.9, 0.35, 0.12), (4.1, 0.2, 0.08)))
        x += _click(t, 2500, 0.004, rng) * 0.5
    elif kind == 'md':    # mridanga both
        x = drum_stroke('mm', pitch / 3.2, key) + drum_stroke('mt', pitch, key)
        _cache[k] = x
        return x
    else:
        x = np.zeros_like(t)
    x = x * np.minimum(1, t / 0.0008)
    x /= np.abs(x).max() + 1e-9
    _cache[k] = x.astype(np.float32)
    return _cache[k]


# A bol is one or two strokes at once: (dayan, bayan).
TABLA = {
    'dha': ('na', 'ge'), 'dhin': ('tin', 'ge'), 'dhi': ('tin', 'ge'), 'na': ('na', None), 'ta': ('ta', None), 'tin': ('tin', None),
    'tu': ('tun', None), 'ti': ('te', None), 'te': ('te', None), 'ra': ('te', None), 'ki': ('ke', None), 'ka': (None, 'ke'),
    'ge': (None, 'ge'), 'ke': (None, 'ke'), 'ga': (None, 'ge'), 'tet': ('te', None), '-': (None, None),
}
DHOLAK = {'dha': ('dn', 'dg'), 'dhin': ('dn', 'dg'), 'dhi': ('dn', 'dg'), 'na': ('dn', None), 'ta': ('dt', None), 'tin': ('dn', None), 'ti': ('dt', None),
          'tu': ('dn', None), 'ge': (None, 'dg'), 'ga': (None, 'dg'), 'ka': ('dt', None), 'ke': ('dt', None), 'te': ('dt', None), 'ra': ('dt', None), 'ki': ('dt', None), '-': (None, None)}
MRIDANGA = {'dha': ('mt', 'mm'), 'dhin': ('mt', 'mm'), 'dhi': ('mt', 'mm'), 'na': ('mt', None), 'ta': ('mt', None), 'tin': ('mt', None), 'ti': ('mt', None),
            'tu': ('mt', None), 'ge': (None, 'mm'), 'ga': (None, 'mm'), 'ka': (None, 'mm'), 'ke': ('mt', None), 'te': ('mt', None), 'ra': ('mt', None), 'ki': ('mt', None), '-': (None, None)}


def drum_bol(bol, sa, kit='tabla', vel=1.0):
    kitmap = {'tabla': TABLA, 'dholak': DHOLAK, 'mridanga': MRIDANGA}[kit]
    hi, lo = kitmap.get(bol, (None, None))
    hp = {'tabla': sa * 2, 'dholak': sa * 2.6, 'mridanga': sa * 2}[kit]
    lp = {'tabla': sa * 0.62, 'dholak': sa * 0.5, 'mridanga': sa * 0.45}[kit]
    out = None
    key = int(RNG.integers(0, 3))
    for s, f, g in ((hi, hp, 0.8), (lo, lp, 1.0)):
        if s:
            x = drum_stroke(s, f if s not in ('te', 'ke', 'dt') else f, key) * g
            out = x.copy() if out is None else out + x
    if out is None:
        return None
    return out * vel


# ---------------------------------------------------------------- metal

def cymbal(kind='manjira', vel=1.0, key=0):
    """Manjira (a ringing ching), its closed chak, or a kartal's jingle."""
    k = ('cym', kind, key)
    if k not in _cache:
        rng = np.random.default_rng(91 + key + hash(kind) % 100)
        t = t_axis(2.0 if kind == 'manjira' else 0.6)
        if kind == 'manjira':
            x = sum((1 / (i + 1) ** 0.4) * np.exp(-t / (1.1 / (1 + 0.25 * i))) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6))
                    for i, f in enumerate([2730, 3170, 4120, 5320, 6430, 7880, 9140]))
            x += highpass(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.03) * 0.6
        elif kind == 'chak':
            x = highpass(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.02) + 0.3 * np.sin(2 * np.pi * 3400 * t) * np.exp(-t / 0.03)
        else:  # kartal: wood clap and little jingles
            x = bandpass(rng.standard_normal(len(t)), 800, 3000) * np.exp(-t / 0.012) * 1.2
            for j in range(5):
                d = j * 0.009 + rng.uniform(0, 0.004)
                tt = np.clip(t - d, 0, None)
                x += (t >= d) * sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.09) for f in (4200 + 300 * j, 6100 - 200 * j)) * 0.35
        x = x * np.minimum(1, t / 0.0005)
        x /= np.abs(x).max() + 1e-9
        _cache[k] = x.astype(np.float32)
    return _cache[k] * vel


def bell(f0=440.0, vel=1.0, sec=7.0, key=0):
    """A temple bell: its partials, hum to nominal, slowly beating."""
    k = ('bell', round(f0, 1), key)
    if k not in _cache:
        rng = np.random.default_rng(int(f0) + key)
        t = t_axis(sec)
        x = np.zeros_like(t)
        for r, g, d in ((0.5, 0.6, 6.0), (1.0, 1.0, 4.0), (1.19, 0.6, 3.0), (1.5, 0.45, 2.5), (2.0, 0.55, 2.0), (2.51, 0.3, 1.4), (2.66, 0.25, 1.2), (3.01, 0.2, 1.0), (4.17, 0.12, 0.6)):
            f = f0 * r
            x += g * np.exp(-t / d) * (np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + 0.4 * np.sin(2 * np.pi * f * 1.0015 * t))
        x += highpass(rng.standard_normal(len(t)) * np.exp(-t / 0.004), 2000) * 0.3
        x *= np.minimum(1, t / 0.001)
        x /= np.abs(x).max() + 1e-9
        _cache[k] = x.astype(np.float32)
    return _cache[k] * vel


def conch(f0=233.0, sec=2.6, vel=1.0):
    """The śaṅkha: a rising call, steady, then falling away."""
    t = t_axis(sec)
    rise = 1 - 0.18 * np.exp(-t / 0.12)
    fall = 1 - 0.06 * np.clip((t - (sec - 0.45)) / 0.45, 0, 1) ** 2
    f = f0 * rise * fall * (1 + 0.004 * np.sin(2 * np.pi * 4.5 * t))
    a = env_adsr(len(t), 0.18, 0.2, 0.85, 0.5)

    def body(fh):
        return 0.4 + 1.2 * np.exp(-((fh - 700) / 260) ** 2) + 0.5 * np.exp(-((fh - 1700) / 500) ** 2)
    x, _ = _additive(f, a, [1.0 / h ** 0.9 for h in range(1, 16)], body, jitter=0.02)
    x += highpass(RNG.standard_normal(len(t)), 1500) * a * 0.03
    return (x / (np.abs(x).max() + 1e-9) * vel).astype(np.float32)


# ---------------------------------------------------------------- the hall

def hall_ir(sec=3.2, decay=2.6, damp=4500, seed_=3, pre=0.018):
    """A stereo hall, made: early reflections then a dense tail that darkens."""
    rng = np.random.default_rng(seed_)
    n = int(sec * SR)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for c in range(2):
        nz = rng.standard_normal(n)
        dark = lowpass(nz, damp * 0.35)
        k = np.exp(-t / (sec * 0.3))
        tail = (lowpass(nz, damp) * k + dark * (1 - k)) * np.exp(-t * 6.9 / decay)
        tail *= np.clip((t - pre) / 0.03, 0, 1)
        for i in range(10):
            d = pre + rng.uniform(0.002, 0.07)
            j = int(d * SR)
            if j < n:
                tail[j] += rng.uniform(0.3, 0.9) * (1 if rng.random() < 0.5 else -1) * 0.5 * np.exp(-d * 8)
        out[c] = tail
    out /= np.sqrt(np.sum(out ** 2) / 2)
    return out.astype(np.float32)


def reverb(x, ir, wet):
    """x (2, n) through the hall; the dry is kept."""
    w = np.vstack([signal.fftconvolve(x[0], ir[0])[: x.shape[1]], signal.fftconvolve(x[1], ir[1])[: x.shape[1]]])
    return x + w * wet


def soft_limit(x, ceil=0.89):
    return np.tanh(x / ceil) * ceil
