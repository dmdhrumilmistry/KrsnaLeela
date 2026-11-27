"""Core DSP helpers (numpy only). All filtering is zero-phase FFT filtering so
that loops can be processed circularly without seams."""
import numpy as np

SR = 44100


def set_sr(sr):
    global SR
    SR = int(sr)


def rng(seed):
    return np.random.default_rng(int(seed))


def tt(dur):
    return np.arange(int(round(dur * SR)), dtype=np.float64) / SR


def db(x):
    return 10.0 ** (x / 20.0)


def smooth(x):
    x = np.clip(x, 0.0, 1.0)
    return x * x * (3 - 2 * x)


def ma(x, w):
    """Uniform moving average, O(n), edge-padded."""
    w = max(1, int(w))
    if w == 1:
        return x
    pad = w // 2
    xp = np.concatenate([np.full(pad, x[0]), x, np.full(w - pad - 1, x[-1])])
    c = np.cumsum(np.concatenate([[0.0], xp]))
    return (c[w:] - c[:-w]) / w


# ---------------------------------------------------------------- filters
def spec(x, fn, circ=False):
    """Apply gain function fn(freqs) in the frequency domain."""
    n = len(x)
    N = n if circ else n + int(0.1 * SR)
    X = np.fft.rfft(x, N)
    f = np.fft.rfftfreq(N, 1.0 / SR)
    return np.fft.irfft(X * fn(f), N)[:n]


def _lp(f, fc, o):
    return 1.0 / np.sqrt(1.0 + (f / fc) ** (2 * o))


def _hp(f, fc, o):
    return 1.0 / np.sqrt(1.0 + (fc / (f + 1e-9)) ** (2 * o))


def lowpass(x, fc, o=2, circ=False):
    return spec(x, lambda f: _lp(f, fc, o), circ)


def highpass(x, fc, o=2, circ=False):
    return spec(x, lambda f: _hp(f, fc, o), circ)


def bandpass(x, lo, hi, o=2, circ=False):
    return spec(x, lambda f: _hp(f, lo, o) * _lp(f, hi, o), circ)


def peak_band(x, fc, q=8.0, circ=False):
    """Narrow resonant band around fc."""
    return spec(x, lambda f: np.exp(-0.5 * ((f - fc) / (fc / q)) ** 2), circ)


def tv_bandpass(x, fc, bw_oct=0.5, circ=False, frame=512, hop=128):
    """Time varying band-pass (STFT with gaussian masks in log-frequency)."""
    n = len(x)
    if circ:
        P = frame
        x = np.concatenate([x[-P:], x, x[:P]])
        fc = np.concatenate([fc[-P:], fc, fc[:P]])
    else:
        P = 0
        x = np.concatenate([np.zeros(frame), x, np.zeros(frame)])
        fc = np.concatenate([np.full(frame, fc[0]), fc, np.full(frame, fc[-1])])
    m = len(x)
    win = np.hanning(frame)
    fr = np.fft.rfftfreq(frame, 1.0 / SR)
    lf = np.log2(np.maximum(fr, 20.0))
    out = np.zeros(m + frame)
    for s in range(0, m - frame, hop):
        c = fc[s + frame // 2]
        mask = np.exp(-0.5 * ((lf - np.log2(c)) / bw_oct) ** 2)
        seg = np.fft.irfft(np.fft.rfft(x[s:s + frame] * win) * mask, frame)
        out[s:s + frame] += seg
    out *= 2.0 * hop / frame  # hann sums to frame/(2*hop)
    if circ:
        return out[P:P + n]
    return out[frame:frame + n]


# ---------------------------------------------------------------- noise
def noise(n, seed=0):
    return rng(seed).standard_normal(n)


def pnoise(n, shape, seed=0):
    """Perfectly periodic noise of length n with spectral magnitude shape(f)."""
    r = rng(seed)
    f = np.fft.rfftfreq(n, 1.0 / SR)
    mag = shape(f)
    X = mag * np.exp(1j * r.uniform(0, 2 * np.pi, len(f)))
    X[0] = 0
    x = np.fft.irfft(X, n)
    return x / (x.std() + 1e-12)


def pmod(n, seed, kmin, kmax, nterms=4):
    """Periodic 0..1 modulator made of integer cycles per loop."""
    r = rng(seed)
    t = np.arange(n) / n
    y = np.zeros(n)
    for _ in range(nterms):
        k = r.integers(kmin, kmax + 1)
        y += np.sin(2 * np.pi * k * t + r.uniform(0, 2 * np.pi)) / nterms
    y = (y - y.min()) / (y.max() - y.min() + 1e-12)
    return y


def phase(f):
    return 2 * np.pi * np.cumsum(f) / SR


# ---------------------------------------------------------------- mixing
def put(buf, i0, sig, loop=True):
    n = len(buf)
    m = len(sig)
    if loop:
        i0 %= n
        pos = 0
        while pos < m:
            k = min(n - i0, m - pos)
            buf[i0:i0 + k] += sig[pos:pos + k]
            pos += k
            i0 = (i0 + k) % n
    else:
        if i0 < 0:
            sig = sig[-i0:]
            i0 = 0
        k = min(len(sig), n - i0)
        if k > 0:
            buf[i0:i0 + k] += sig[:k]


class Mix:
    def __init__(self, dur, loop=True, n=None):
        self.n = int(n if n else round(dur * SR))
        self.loop = loop
        self.L = np.zeros(self.n)
        self.R = np.zeros(self.n)
        self.S = np.zeros(self.n)  # reverb send (mono)

    def add(self, sig, t0, pan=0.0, send=0.3, gain=1.0):
        i0 = int(round(t0 * SR))
        sig = np.asarray(sig, dtype=np.float64) * gain
        if sig.ndim == 1:
            gl = np.cos((pan + 1) * np.pi / 4)
            gr = np.sin((pan + 1) * np.pi / 4)
            l, r = sig * gl, sig * gr
        else:
            l, r = sig[:, 0], sig[:, 1]
        put(self.L, i0, l, self.loop)
        put(self.R, i0, r, self.loop)
        if send:
            put(self.S, i0, (l + r) * 0.5 * send, self.loop)

    def render(self, ir_pair, wet=1.0):
        irL, irR = ir_pair
        wl = convolve(self.S, irL, self.loop)
        wr = convolve(self.S, irR, self.loop)
        return np.stack([self.L + wet * wl, self.R + wet * wr], axis=1)


def convolve(x, ir, circ):
    n = len(x)
    if circ:
        ir = ir[:n]
        return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir, n), n)
    N = 1
    while N < n + len(ir):
        N *= 2
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:n]


def make_ir(rt_low=3.2, rt_mid=2.4, rt_high=1.3, length=3.6, pre=0.018, seed=11):
    """Synthetic stereo hall IR: band-wise decaying noise + early reflections."""
    n = int(length * SR)
    t = np.arange(n) / SR
    outs = []
    for ch in range(2):
        r = rng(seed * 7 + ch)
        w = r.standard_normal(n)
        lo = lowpass(w, 450, 2, circ=True)
        hi = highpass(w, 3200, 2, circ=True)
        mid = bandpass(w, 450, 3200, 2, circ=True)
        ir = (lo * np.exp(-6.9 * t / rt_low) + mid * np.exp(-6.9 * t / rt_mid)
              + hi * np.exp(-6.9 * t / rt_high))
        ir *= (1 - np.exp(-t / 0.025))
        # early reflections
        for _ in range(14):
            d = int(r.uniform(0.004, 0.075) * SR)
            ir[d] += r.choice([-1, 1]) * r.uniform(0.5, 1.5) * np.exp(-d / SR / 0.05) * ir.std() * 6
        p = int(pre * SR)
        ir = np.concatenate([np.zeros(p), ir])[:n]
        ir /= np.sqrt(np.sum(ir ** 2))
        outs.append(ir)
    return outs[0], outs[1]


# ---------------------------------------------------------------- mastering
def kweight(x, sr):
    n = x.shape[0]
    f = np.fft.rfftfreq(n, 1.0 / sr)
    hp = (f / 38.0) ** 2 / np.sqrt(1 + (f / 38.0) ** 4 + 1e-30)
    sh = 10 ** ((4.0 / 20) * (f ** 2 / (f ** 2 + 1500.0 ** 2)))
    w = hp * sh
    w[0] = 0
    return w


def lufs(x, sr):
    if x.ndim == 1:
        x = x[:, None]
    w = kweight(x, sr)
    ms = 0.0
    for c in range(x.shape[1]):
        y = np.fft.irfft(np.fft.rfft(x[:, c]) * w, x.shape[0])
        ms += np.mean(y ** 2)
    return -0.691 + 10 * np.log10(ms + 1e-20)


def soft_limit(y, c, knee=0.55):
    a = np.abs(y)
    th = c * knee
    out = y.copy()
    o = a > th
    out[o] = np.sign(y[o]) * (th + (c - th) * np.tanh((a[o] - th) / (c - th)))
    return out


def master(x, target=-14.0, ceil_db=-1.0, circ=True, sr=None):
    sr = sr or SR
    x = x.copy()
    if x.ndim == 1:
        x = x[:, None]
    for c in range(x.shape[1]):
        x[:, c] = highpass(x[:, c], 28, 2, circ=circ)
    ceil = db(ceil_db)
    g = 10 ** ((target - lufs(x, sr)) / 20)
    y = x * g
    for _ in range(5):
        y = soft_limit(x * g, ceil)
        l = lufs(y, sr)
        if abs(l - target) < 0.3:
            break
        g *= 10 ** ((target - l) / 20 * 0.9)
        if g > 30:
            break
    y = soft_limit(x * g, ceil)
    return y


def peak_norm(x, peak_db=-3.0):
    return x * (db(peak_db) / (np.max(np.abs(x)) + 1e-12))
