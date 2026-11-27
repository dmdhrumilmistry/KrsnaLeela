#!/usr/bin/env python3
"""Krsna Leela offline audio generator.

    python3 tools/audiogen/build.py            # everything
    python3 tools/audiogen/build.py music      # only music
    python3 tools/audiogen/build.py sfx        # only sfx
    python3 tools/audiogen/build.py title kirtan ui_click   # selected names

Needs: python3, numpy, ffmpeg (libvorbis).  Output: assets/audio/{music,sfx}/*.ogg
and assets/audio/manifest.json.  Everything is deterministic (fixed seeds).
"""
import json
import os
import subprocess
import sys
import time
from multiprocessing import Pool

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np  # noqa: E402
import dsp as D  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'audio')
MUSIC_SR = 44100
SFX_SR = 22050
MUSIC_Q = 3
SFX_Q = 4
TARGET_LUFS = -14.0

# wet (reverb return) level per track, and IR flavour
WET = dict(vraja_morning=1.0, vraja_day=0.8, vraja_evening=1.1, forest=1.2, danger=1.0, battle=0.7,
           rasa=0.8, kirtan=0.7, flute_call=1.5, separation=1.4, mathura=0.9, dvaraka=1.2, story=0.8,
           title=1.1, victory=1.0)
BPM = dict(vraja_morning=72, vraja_day=96, vraja_evening=60, forest=80, danger=100, battle=120, rasa=88,
           kirtan=92, flute_call=60, separation=56, mathura=90, dvaraka=60, story=64, title=72, victory=96)


def encode(path, audio, sr, q):
    audio = np.asarray(audio, dtype=np.float32)
    ch = 1 if audio.ndim == 1 else audio.shape[1]
    os.makedirs(os.path.dirname(path), exist_ok=True)
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', str(ch), '-i', '-',
           '-c:a', 'libvorbis', '-q:a', str(q), path]
    subprocess.run(cmd, input=audio.tobytes(), check=True)


def render_music(name):
    import music
    t0 = time.time()
    D.set_sr(MUSIC_SR)
    song = music.TRACKS[name]()
    if song.ir == 'room':
        ir = D.make_ir(1.4, 1.1, 0.7, 1.8, 0.006, seed=5)
    else:
        ir = D.make_ir(3.2, 2.4, 1.3, 3.6, 0.018, seed=11)
    mix = song.m.render(ir, WET[name])
    out = D.master(mix, TARGET_LUFS, -2.0, circ=song.loop, sr=MUSIC_SR)
    if not song.loop:
        n = len(out)
        fade = int(0.6 * MUSIC_SR)
        out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
        out[:64] *= np.linspace(0, 1, 64)[:, None]
    encode(os.path.join(OUT, 'music', name + '.ogg'), out, MUSIC_SR, MUSIC_Q)
    tot = sum(song.energy.values()) + 1e-12
    mixinfo = {k: round(10 * np.log10(v / tot + 1e-12), 1) for k, v in song.energy.items()}
    return name, dict(dur=len(out) / MUSIC_SR, lufs=D.lufs(out, MUSIC_SR), peak=float(np.abs(out).max()),
                      secs=time.time() - t0, stems=mixinfo)


def render_sfx(name):
    import sfx
    D.set_sr(SFX_SR)
    fn, peak = sfx.SFX[name]
    loop = name in sfx.LOOPS
    x = np.asarray(fn(), dtype=np.float64)
    x = x - x.mean() if loop else x
    x = D.highpass(x, 25, 2, circ=loop)
    if not loop:
        a = 4
        x[:a] *= np.linspace(0, 1, a)
        f = min(int(0.03 * SFX_SR), len(x) // 4)
        x[-f:] *= np.linspace(1, 0, f)
    x = D.peak_norm(x, peak)
    encode(os.path.join(OUT, 'sfx', name + '.ogg'), x, SFX_SR, SFX_Q)
    return name, dict(dur=len(x) / SFX_SR, peak=float(np.abs(x).max()), loop=loop)


def _m(n):
    return render_music(n)


def _s(n):
    return render_sfx(n)


def main():
    import music
    import sfx
    args = sys.argv[1:]
    all_m, all_s = list(music.TRACKS), list(sfx.SFX)
    if not args or args == ['all']:
        mn, sn = all_m, all_s
    else:
        mn = all_m if 'music' in args else [a for a in args if a in all_m]
        sn = all_s if 'sfx' in args else [a for a in args if a in all_s]
    with Pool(min(4, os.cpu_count() or 1)) as p:
        for name, info in p.imap_unordered(_m, mn):
            print(f"music {name:15s} {info['dur']:6.1f}s  LUFS {info['lufs']:6.1f}  peak {info['peak']:.3f}  "
                  f"({info['secs']:.0f}s)  stems(dB) {info['stems']}", flush=True)
        for name, info in p.imap_unordered(_s, sn):
            print(f"sfx   {name:15s} {info['dur']:5.2f}s  peak {info['peak']:.3f}{'  loop' if info['loop'] else ''}",
                  flush=True)
    # manifest (always complete, regardless of which subset was rendered)
    man = {'music': {}, 'sfx': {}}
    for n in all_m:
        man['music'][n] = {'loop': n != 'victory', 'bpm': BPM[n], 'beats_per_bar': 8, 'first_beat_sec': 0.0}
    for n in all_s:
        man['sfx'][n] = {'loop': True} if n in sfx.LOOPS else {}
    with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
        json.dump(man, f, indent=2)
    tot = 0
    for d in ('music', 'sfx'):
        for fn in os.listdir(os.path.join(OUT, d)):
            tot += os.path.getsize(os.path.join(OUT, d, fn))
    print(f"total size {tot / 1e6:.2f} MB")


if __name__ == '__main__':
    main()
