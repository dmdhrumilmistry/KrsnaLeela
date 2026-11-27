#!/usr/bin/env python3
"""Numeric listen-check substitute: levels, loop seams, rhythm-pulse alignment.
    python3 tools/audiogen/verify.py [names...]"""
import json
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dsp as D  # noqa: E402

OUT = os.path.abspath(os.path.join(HERE, '..', '..', 'assets', 'audio'))
RHYTHM = ['vraja_day', 'danger', 'battle', 'rasa', 'kirtan', 'mathura']


def decode(path, sr, ch):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ar', str(sr), '-ac', str(ch), '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    return x.reshape(-1, ch)


def pulse(x, sr, bpm):
    """Onset-envelope check: high-passed (>1.2 kHz) smoothed envelope; for each beat compare the
    peak in the 30 ms after the beat to the mean in the 30 ms before it."""
    D.set_sr(sr)
    m = D.highpass(x.mean(axis=1), 1200, 2, circ=True)
    env = np.convolve(np.abs(m), np.ones(int(0.002 * sr)) / int(0.002 * sr), 'same')
    spb = 60.0 / bpm
    nb = int(len(x) / sr / spb)
    w, pre = int(0.03 * sr), int(0.03 * sr)

    def score(off, shift=0.0):
        r = []
        for k in range(nb):
            i = int(round((k * spb + off + shift) * sr))
            if i - pre < 0 or i + w > len(env):
                continue
            r.append(env[i:i + w].max() / (env[i - pre:i - int(0.005 * sr)].mean() + 1e-9))
        return np.array(r)
    best = None
    for off in np.arange(-0.06, 0.0601, 0.002):
        sc = np.median(score(off))
        if best is None or sc > best[1]:
            best = (off, sc)
    on0 = score(0.0)
    offb = score(0.0, spb / 2)
    return best[0], np.median(on0), np.median(offb), float(np.mean(on0 > 1.8))


def main():
    man = json.load(open(os.path.join(OUT, 'manifest.json')))
    names = sys.argv[1:]
    print('== MUSIC')
    for n, meta in man['music'].items():
        if names and n not in names:
            continue
        x = decode(os.path.join(OUT, 'music', n + '.ogg'), 44100, 2)
        sr = 44100
        pk = 20 * np.log10(np.abs(x).max())
        line = f"{n:15s} {len(x) / sr:6.2f}s peak {pk:5.1f} dBFS LUFS~{D.lufs(x, sr):6.1f}"
        if meta['loop']:
            w = int(0.05 * sr)
            rs, re = np.sqrt(np.mean(x[:w] ** 2)), np.sqrt(np.mean(x[-w:] ** 2))
            jump = np.abs(x[0] - x[-1]).max()
            typ = np.abs(np.diff(x, axis=0)).mean()
            line += f" | seam rms start/end {20 * np.log10(rs + 1e-9):5.1f}/{20 * np.log10(re + 1e-9):5.1f} dB, jump/typ-step {jump / typ:4.1f}"
        print(line)
        if n in RHYTHM:
            off, on0, offb, hit = pulse(x, sr, meta['bpm'])
            print(f"     pulse @{meta['bpm']} bpm, first_beat 0.0: best grid offset {off * 1000:+4.0f} ms | median onset ratio "
                  f"on-grid {on0:4.1f}x vs half-beat {offb:4.1f}x | beats with clear onset {hit * 100:3.0f}%")
    print('== SFX')
    for n, meta in man['sfx'].items():
        if names and n not in names:
            continue
        x = decode(os.path.join(OUT, 'sfx', n + '.ogg'), 22050, 1)
        pk = 20 * np.log10(np.abs(x).max() + 1e-12)
        rms = 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
        e = np.abs(x[:, 0])
        env = np.convolve(e, np.ones(220) / 220, 'same')
        tail = len(x) / 22050 - np.argmax(np.where(env > env.max() * 0.03)[0][-1:] if False else 0)
        line = f"{n:15s} {len(x) / 22050:5.2f}s peak {pk:5.1f} rms {rms:6.1f}"
        idx = np.where(env > env.max() * 0.03)[0]
        if len(idx):
            line += f" audible_until {idx[-1] / 22050:4.2f}s"
        if meta.get('loop'):
            jump = np.abs(x[0] - x[-1]).max()
            typ = np.abs(np.diff(x[:, 0])).mean()
            line += f" | seam jump/typ-step {jump / typ:4.1f}"
        if not np.isfinite(x).all():
            line += ' NaN!'
        print(line)


if __name__ == '__main__':
    main()
