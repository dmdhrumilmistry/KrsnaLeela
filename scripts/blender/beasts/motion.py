"""Small helpers for keyed motion."""

import numpy as np

PI = np.pi


def ease(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def curve(t, keys, shape=ease):
    """A value through (time, value) keys, eased between them. Values may be
    numbers or arrays."""
    ts = [k[0] for k in keys]
    if t <= ts[0]:
        return np.asarray(keys[0][1], float)
    if t >= ts[-1]:
        return np.asarray(keys[-1][1], float)
    i = int(np.searchsorted(ts, t, side='right') - 1)
    a, b = keys[i], keys[i + 1]
    u = shape((t - a[0]) / max(b[0] - a[0], 1e-9))
    return np.asarray(a[1], float) * (1 - u) + np.asarray(b[1], float) * u


def pulse(t, t0, dur):
    """0 outside [t0, t0+dur], a smooth hump inside."""
    x = (t - t0) / dur
    return float(np.sin(np.clip(x, 0, 1) * PI) ** 2) if 0 <= x <= 1 else 0.0


def wave(t, period, phase=0.0):
    return float(np.sin(2 * PI * t / period + phase))
