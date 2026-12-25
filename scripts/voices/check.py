"""Listens to recordings for the ear we do not have: how high each voice is
(median pitch), how fast it talks, and whether a speech recogniser
(faster-whisper, MIT) hears the words that were meant.

    python scripts/voices/check.py FILE.wav|mp3 ... [--text "expected words"]
    python scripts/voices/check.py --sample 120      # a random sample of the made lines
    python scripts/voices/check.py --voices          # one line of each voice

Needs: pip install faster-whisper soundfile scipy numpy.
"""
import argparse
import json
import random
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]


def load(path, sr=16000):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, '<f4').copy()


def pitch(a, sr=16000):
    """Median F0 of the voiced frames (autocorrelation), in Hz."""
    f0 = []
    n = int(0.04 * sr)
    for i in range(0, len(a) - n, n // 2):
        x = a[i:i + n] - a[i:i + n].mean()
        if np.sqrt(np.mean(x ** 2)) < 0.02:
            continue
        r = np.correlate(x, x, 'full')[n - 1:]
        lo, hi = int(sr / 450), int(sr / 60)
        k = lo + int(np.argmax(r[lo:hi]))
        if r[k] > 0.45 * r[0]:
            f0.append(sr / k)
    return float(np.median(f0)) if f0 else 0.0


NORM = {'krishna': ['krishna', 'krsna', 'christina', 'krishnan'], 'yashoda': ['yashoda', 'yeshoda', 'yasoda', 'jashoda'], 'balarama': ['balarama', 'balram', 'balaram', 'balarama']}


def words(t):
    t = t.lower()
    t = (t.replace('ṛ', 'ri').replace('ś', 'sh').replace('ṣ', 'sh').replace('ā', 'a').replace('ī', 'i').replace('ū', 'u')
         .replace('ṇ', 'n').replace('ṭ', 't').replace('ḍ', 'd').replace('ṁ', 'n').replace('ṃ', 'm').replace('ñ', 'n').replace('ṅ', 'n').replace('ḥ', 'h'))
    return re.findall(r"[a-z']+", t)


def wer(ref, hyp):
    r, h = words(ref), words(hyp)
    d = np.arange(len(h) + 1)
    for i in range(1, len(r) + 1):
        prev, d[0] = d.copy(), i
        for j in range(1, len(h) + 1):
            d[j] = min(prev[j] + 1, d[j - 1] + 1, prev[j - 1] + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('files', nargs='*')
    ap.add_argument('--text', default='')
    ap.add_argument('--sample', type=int, default=0)
    ap.add_argument('--voices', action='store_true')
    ap.add_argument('--model', default='base.en')
    ap.add_argument('--seed', type=int, default=1)
    args = ap.parse_args()
    from faster_whisper import WhisperModel
    m = WhisperModel(args.model, device='cpu', compute_type='int8', cpu_threads=2)
    jobs = [(f, args.text, '') for f in args.files]
    if args.sample or args.voices:
        lines = json.loads((ROOT / 'scripts/voices/lines.json').read_text())
        _ix = json.loads((ROOT / 'public/voices/index.json').read_text())
        have = set(_ix.get('clips', _ix) if isinstance(_ix, dict) and 'clips' in _ix else _ix)
        lines = [l for l in lines if l['id'] in have]
        random.seed(args.seed)
        if args.voices:
            by = {}
            for l in lines:
                if len(l['text']) > 40:
                    by.setdefault(l['voice'], l)
            pick = list(by.values())
        else:
            pick = random.sample(lines, min(args.sample, len(lines)))
        jobs = [(ROOT / 'public/voices' / f"{l['id']}.mp3", l['text'], l['voice']) for l in pick]
    tot, n, bad = 0.0, 0, []
    for f, ref, voice in jobs:
        a = load(f)
        segs, _ = m.transcribe(a, language='en', beam_size=1)
        hyp = ' '.join(s.text for s in segs).strip()
        dur = len(a) / 16000
        line = f'{Path(f).stem:16} {voice:16} {dur:5.1f}s {pitch(a):5.0f}Hz {len(words(ref)) / dur * 60 if ref else 0:4.0f}wpm'
        if ref:
            e = wer(ref, hyp)
            tot += e
            n += 1
            line += f' wer {e:.2f}'
            if e > 0.25:
                bad.append((e, voice, ref, hyp))
        print(line, '|', hyp[:120], flush=True)
    if n:
        print(f'mean wer {tot / n:.3f} over {n}')
        for e, v, r, h in sorted(bad, reverse=True)[:30]:
            print(f'  {e:.2f} {v}: {r}\n        heard: {h}')


if __name__ == '__main__':
    sys.exit(main())
