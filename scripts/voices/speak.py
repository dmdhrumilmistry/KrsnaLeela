"""Speaks the game's lines with Kokoro-82M (Apache-2.0), each in its character's
voice (scripts/voices/cast.py), and writes one small mp3 for each.

    node scripts/voices/lines.mjs                       # -> scripts/voices/lines.json
    python scripts/voices/speak.py make  [--jobs 4] [--only voice,...] [--limit N]
    python scripts/voices/speak.py encode               # re-encode every mp3 from the masters
    python scripts/voices/speak.py index                # write public/voices/index.json
    python scripts/voices/speak.py audition [voice ...] # one test sentence per voice -> --cache/audition

Resumable: a line whose master (FLAC, in --cache) exists is not spoken again,
and one whose mp3 exists is not encoded again. Lines no longer in the story
are removed from public/voices. Run it in the background:

    nohup python scripts/voices/speak.py make --jobs 4 > speak.log 2>&1 &

Needs: pip install kokoro-onnx soundfile scipy numpy; ffmpeg with librubberband
and libmp3lame; the model files kokoro-v1.0.onnx and voices-v1.0.bin
(github.com/thewh1teagle/kokoro-onnx releases, model-files-v1.0) in --model-dir.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
from pathlib import Path

import numpy as np
from scipy import signal

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cast import CAST, LEXICON, MOOD, MOOD_VOICE, PLAIN  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SR = 24000
OUT_SR = 22050
MP3 = ['-c:a', 'libmp3lame', '-abr', '1', '-b:a', '16k', '-ac', '1', '-ar', str(OUT_SR), '-write_xing', '0']

# ---------------------------------------------------------------- the names, as sounds

IPA = [('jñ', 'ɡj'), ('ai', 'ʌɪ'), ('au', 'ʌʊ'), ('kh', 'kʰ'), ('gh', 'ɡʰ'), ('ch', 'tʃʰ'), ('jh', 'dʒʰ'), ('ṭh', 'ʈʰ'), ('ḍh', 'ɖʰ'),
       ('th', 'tʰ'), ('dh', 'dʰ'), ('ph', 'pʰ'), ('bh', 'bʰ'), ('sh', 'ʃ'), ('ee', 'iː'), ('oo', 'uː'),
       ('ā', 'ɑː'), ('ī', 'iː'), ('ū', 'uː'), ('ṛ', 'ɹɪ'), ('ṝ', 'ɹiː'), ('ś', 'ʃ'), ('ṣ', 'ʂ'), ('ṭ', 'ʈ'), ('ḍ', 'ɖ'), ('ṇ', 'ɳ'),
       ('ṅ', 'ŋ'), ('ñ', 'n'), ('ṁs', 'ns'), ('ṃs', 'ns'), ('ṁh', 'nh'), ('ṃ', 'm'), ('ṁ', 'm'), ('ḥ', 'hə'), ('ḷ', 'l'),
       ('c', 'tʃ'), ('j', 'dʒ'), ('y', 'j'), ('r', 'ɹ'), ('g', 'ɡ'), ('e', 'eː'), ('o', 'oː'), ('i', 'ɪ'), ('u', 'ʊ'), ('a', 'ʌ'),
       ('v', 'ʋ'), ('w', 'ʋ')]
LONG = ('ɑː', 'iː', 'uː', 'eː', 'oː', 'ʌɪ', 'ʌʊ')
VOWEL = LONG + ('ɪ', 'ʊ', 'ʌ', 'ə')


def sanskrit(word):
    """A Sanskrit word in roman letters (with or without marks), as sounds."""
    w, out, i = word.lower(), [], 0
    while i < len(w):
        for a, b in IPA:
            if w.startswith(a, i):
                out.append(b)
                i += len(a)
                break
        else:
            out.append(w[i])
            i += 1
    # v after a consonant is a w-like glide (dvārakā, svāmī).
    for k in range(1, len(out)):
        if out[k] == 'ʋ' and out[k - 1] not in VOWEL:
            out[k] = 'ʋ'
    if out and out[-1] == 'ʌ':
        out[-1] = 'ə'
    if len(out) > 1 and out[-1] == 's' and out[-2] == 'ʌ':
        out[-2] = 'ə'
        out[-1] = 'z'
    v = [k for k, s in enumerate(out) if s in VOWEL]
    if len(v) > 1:
        # The weight falls on the last heavy syllable but the very last.
        def heavy(n):
            return out[v[n]] in LONG or v[n + 1] - v[n] > 2
        at = len(v) - 2
        if not heavy(at) and len(v) > 2:
            at = len(v) - 3
            if not heavy(at) and len(v) > 3:
                at = len(v) - 4
        out.insert(v[at], 'ˈ')
    return ''.join(out)


WORD = re.compile(r"[A-Za-zĀāĪīŪūṚṛṜṝḶḷṄṅÑñṬṭḌḍṆṇŚśṢṣṂṃṀṁḤḥ]+(?:[’'][sS]\b)?")


def name_sound(w):
    """The sound of a word if it is a name (lexicon, marks, or a known plain Sanskrit word); else None."""
    poss = ''
    m = re.match(r"(.*)[’']s$", w)
    if m:
        w, poss = m.group(1), 'z'
    k = w.lower()
    if k in LEXICON:
        return LEXICON[k] + poss
    if not w.isascii():
        return sanskrit(unicodedata.normalize('NFC', w)) + poss
    if k in PLAIN:
        return sanskrit(k) + poss
    return None


def sounds(K, text, lang):
    """The line as phonemes: English by the phonemizer, the names by the lexicon."""
    text = text.replace('\u2014', ', ').replace('\u2013', ', ').replace(' - ', ', ').replace('...', '…').replace('’', "'").replace('"', '')
    text = re.sub(r'\s*…\s*', '… ', text).strip()
    parts, last = [], 0
    for m in WORD.finditer(text):
        s = name_sound(m.group())
        if s is None:
            continue
        parts.append((text[last:m.start()], s))
        last = m.end()
    parts.append((text[last:], ''))
    out = ''
    for plain, name in parts:
        if plain.strip():
            head = re.match(r'^[\s,.;:!?…]*', plain).group()
            body = plain[len(head):]
            tail = re.search(r'[\s,.;:!?…]*$', body).group()
            core = body[:len(body) - len(tail)] if tail else body
            out += head.strip()
            if core.strip():
                out += (' ' if out and not out.endswith(' ') else '') + K.tokenizer.phonemize(core.strip(), lang).strip(' .')
            out += tail.strip() + ' '
        elif plain:
            out += ' '
        if name:
            out += ('' if not out or out.endswith(' ') else ' ') + name
    out = re.sub(r'\s+([,.;:!?…])', r'\1', out)
    return re.sub(r'\s+', ' ', out).strip()


# ---------------------------------------------------------------- the treatments

def _ir(seconds, decay, bright, seed, early=()):
    """A made room: early reflections, then a diffuse tail that darkens as it dies."""
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # Darken over time: blend a bright and a dark copy.
    b, a = signal.butter(1, min(0.99, bright / (SR / 2)))
    dark = signal.lfilter(b, a, noise)
    k = np.exp(-t / (seconds * 0.35))
    tail = (noise * k + dark * (1 - k)) * np.exp(-t * 6.9 / decay)
    tail[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    for d, g in early:
        i = int(d * SR)
        if i < n:
            tail[i] += g * 6
    tail /= np.sqrt(np.sum(tail ** 2)) + 1e-9
    return tail.astype(np.float32)


IRS = {}


def ir(kind):
    if kind not in IRS:
        IRS[kind] = {
            'room': lambda: _ir(0.7, 0.45, 5000, 1, ((0.011, 0.5), (0.019, 0.35), (0.027, 0.25))),
            'home': lambda: _ir(0.6, 0.35, 4500, 2, ((0.009, 0.5), (0.015, 0.4))),
            'forest': lambda: _ir(1.2, 0.9, 6000, 3, ((0.035, 0.18), (0.071, 0.12), (0.12, 0.08))),
            'hall': lambda: _ir(1.8, 1.4, 4500, 4, ((0.017, 0.4), (0.031, 0.3), (0.047, 0.2))),
            'heaven': lambda: _ir(3.2, 2.8, 9000, 5, ((0.03, 0.2), (0.06, 0.15))),
            'sky': lambda: _ir(4.0, 3.6, 7000, 6, ((0.08, 0.3), (0.16, 0.2), (0.24, 0.12))),
            'dark': lambda: _ir(2.6, 2.2, 1800, 7, ((0.021, 0.4), (0.043, 0.3))),
            'cave': lambda: _ir(2.4, 2.0, 2500, 8, ((0.013, 0.6), (0.029, 0.5), (0.05, 0.4))),
            'water': lambda: _ir(1.6, 1.3, 3500, 9, ((0.02, 0.3), (0.045, 0.2))),
        }[kind]()
    return IRS[kind]


def _verb(a, kind, wet, pre=0.0):
    w = signal.fftconvolve(a, ir(kind))[: len(a) + int(1.5 * SR)]
    out = np.zeros(len(w), np.float32)
    out[: len(a)] = a
    if pre:
        w = np.concatenate([np.zeros(int(pre * SR)), w])[: len(out)]
    return out + w * wet


def _shelf(a, f, gain_db, kind='high'):
    """A gentle shelf: add or take away a filtered copy."""
    b, c = signal.butter(2, f / (SR / 2), btype='highpass' if kind == 'high' else 'lowpass')
    part = signal.lfilter(b, c, a)
    return a + part * (10 ** (gain_db / 20) - 1)


def _lowpass(a, f):
    b, c = signal.butter(2, f / (SR / 2))
    return signal.lfilter(b, c, a)


def _chorus(a, depth=0.0025, rate=0.6, mix=0.35):
    n = np.arange(len(a))
    out = np.copy(a)
    for k, ph in enumerate((0.0, 2.1)):
        d = (0.012 + depth * (1 + np.sin(2 * np.pi * rate * (1 + 0.3 * k) * n / SR + ph))) * SR
        out += mix * np.interp(n - d, n, a, left=0)
    return out / (1 + mix)


def _octave_down(a):
    """The same words an octave lower (formants kept), for a demon's double."""
    return ffmpeg_filter(a, SR, 'rubberband=pitch=0.5:formant=preserved')


def treat(a, fx):
    """The space and colour a voice is heard in."""
    a = a.astype(np.float32)
    if fx == 'room':
        a = _verb(a, 'room', 0.10)
    elif fx == 'home':
        a = _verb(_shelf(a, 250, 1.0, 'low'), 'home', 0.09)
    elif fx == 'forest':
        a = _verb(_shelf(a, 4000, 1.5), 'forest', 0.08, 0.01)
    elif fx == 'elder':
        t = np.arange(len(a)) / SR
        a = a * (1 + 0.045 * np.sin(2 * np.pi * 5.3 * t))       # the gentle waver of age
        a = _shelf(_lowpass(a, 7000), 300, 2.0, 'low')            # warm
        a = np.tanh(a * 1.6) / 1.6                                # a little grain
        a = _verb(a, 'home', 0.10)
    elif fx == 'think':
        a = _shelf(_lowpass(a, 6000), 200, 1.5, 'low')
        a = _verb(_chorus(a, 0.0015, 0.4, 0.25), 'forest', 0.16, 0.02) * 0.85
    elif fx == 'shimmer':
        a = _shelf(a, 5000, 3.0)
        a = _verb(_chorus(a, 0.002, 0.5, 0.25), 'heaven', 0.16, 0.02)
    elif fx == 'heaven':
        a = _shelf(a, 5000, 2.0)
        a = _verb(_chorus(a, 0.0025, 0.35, 0.3), 'heaven', 0.22, 0.03)
    elif fx == 'sky':
        a = _shelf(a, 120, 2.0, 'low')
        a = _verb(_chorus(a, 0.003, 0.25, 0.3), 'sky', 0.30, 0.05)
    elif fx in ('dark', 'serpent'):
        low = _octave_down(a)
        n = min(len(a), len(low))
        a = a[:n] + 0.22 * low[:n]
        a = _shelf(_lowpass(a, 5500), 180, 3.0, 'low')
        if fx == 'serpent':
            # A hiss on the sibilants, and a slow slither.
            hi = _shelf(a, 5000, 6.0) - a
            a = _chorus(a + 0.5 * hi, 0.004, 0.18, 0.35)
        a = _verb(a, 'dark', 0.24, 0.02)
    elif fx == 'hall':
        a = _verb(a, 'hall', 0.12, 0.01)
    elif fx == 'cave':
        a = _verb(_shelf(a, 200, 2.0, 'low'), 'cave', 0.22, 0.01)
    elif fx == 'water':
        a = _verb(_chorus(a, 0.002, 0.3, 0.2), 'water', 0.16, 0.01)
    return a


# ---------------------------------------------------------------- speaking

def ffmpeg_filter(a, sr_in, af, sr_out=SR):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(int(sr_in)), '-ac', '1', '-i', '-', '-af', af,
                        '-ar', str(sr_out), '-f', 'f32le', '-'], input=a.astype('<f4').tobytes(), capture_output=True)
    if p.returncode:
        raise RuntimeError(p.stderr.decode()[:400])
    return np.frombuffer(p.stdout, '<f4').copy()


def trim(a, sr):
    e = np.abs(a) > 0.015 * max(np.abs(a).max(), 1e-4)
    if not e.any():
        return a
    i, j = int(np.argmax(e)), len(a) - int(np.argmax(e[::-1]))
    return a[max(0, i - int(0.03 * sr)):min(len(a), j + int(0.08 * sr))]


def level(a, target_db=-17.0):
    """Even loudness: the voiced parts to a set RMS, the peaks softly held."""
    loud = a[np.abs(a) > 0.02 * np.abs(a).max()]
    rms = np.sqrt(np.mean(loud ** 2)) if len(loud) else 1e-3
    g = 10 ** (target_db / 20) / max(rms, 1e-5)
    a = a * g
    return (np.tanh(a / 0.89) * 0.89).astype(np.float32)


class Speaker:
    def __init__(self, model_dir, threads=1):
        import onnxruntime as ort
        from kokoro_onnx import Kokoro
        so = ort.SessionOptions()
        so.intra_op_num_threads = threads
        so.inter_op_num_threads = 1
        sess = ort.InferenceSession(str(Path(model_dir) / 'kokoro-v1.0.onnx'), so, providers=['CPUExecutionProvider'])
        self.K = Kokoro.from_session(sess, str(Path(model_dir) / 'voices-v1.0.bin'))
        self.blends = {}

    def blend(self, mix):
        key = tuple(sorted(mix.items()))
        if key not in self.blends:
            self.blends[key] = sum(self.K.get_voice_style(v) * w for v, w in mix.items()).astype(np.float32)
        return self.blends[key]

    def say(self, voice, text, how=''):
        base = voice.split('~')[0]
        think = voice.endswith('~think')
        cast = MOOD_VOICE.get((base, how)) or CAST.get(base) or CAST['gopa_elder']
        mix, speed, body, pitch, fx, gain = cast
        ms, mt, loud = MOOD.get(how, (1, 0, 1))
        if think:
            ms, fx, loud = ms * 0.97, 'think', loud * 0.8
        tape = 2 ** (body / 12)
        ph = sounds(self.K, unicodedata.normalize('NFC', text), 'en-gb')
        # Playing the tape faster for a smaller body also hurries the words: speak slower by as much.
        a, sr = self.K.create(ph, voice=self.blend(mix), speed=float(np.clip(speed * ms / tape, 0.5, 2.0)), is_phonemes=True)
        a = trim(np.asarray(a, np.float32), sr)
        af = []
        p = pitch + mt
        if abs(p) > 0.05:
            af.append(f'rubberband=pitch={2 ** (p / 12):.5f}:formant=preserved:pitchq=quality')
        af.append('highpass=f=75')
        a = ffmpeg_filter(a, sr * tape, ','.join(af))
        a = level(a, -17.0 + 20 * np.log10(gain * loud))
        a = treat(a, fx)
        a = level(trim(a, SR) if fx not in ('sky', 'dark', 'heaven', 'serpent', 'cave') else a, -17.0 + 20 * np.log10(gain * loud))
        # Fade the tail of the space out.
        f = min(len(a), int(0.25 * SR))
        a[-f:] *= np.linspace(1, 0, f) ** 2
        return a, ph


def encode(master, mp3):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(master), '-af', 'lowpass=f=7500', *MP3, str(mp3)], check=True)


def duration(master):
    import soundfile as sf
    return round(sf.info(str(master)).duration, 2)


# ---------------------------------------------------------------- the jobs

W = {}


def _init(model_dir):
    W['s'] = Speaker(model_dir, 1)


def _one(job):
    import soundfile as sf
    l, cache, dest = job
    master = Path(cache) / f"{l['id']}.flac"
    mp3 = Path(dest) / f"{l['id']}.mp3"
    t = time.time()
    try:
        if not master.exists():
            a, ph = W['s'].say(l['voice'], l['text'], l.get('how', ''))
            tmp = master.with_suffix('.tmp.flac')
            sf.write(str(tmp), a, SR, subtype='PCM_16')
            tmp.rename(master)
            (Path(cache) / f"{l['id']}.ph").write_text(ph)
        if not mp3.exists():
            encode(master, mp3)
        return l['id'], duration(master), time.time() - t, None
    except Exception as e:  # noqa: BLE001
        return l['id'], 0, time.time() - t, repr(e)[:300]


def write_index(lines, dest, cache, order_file=None):
    """public/voices/index.json: { clips: { id: seconds }, ch: { chapter: [ids in the order said] } }."""
    idx = {}
    for l in lines:
        m = Path(cache) / f"{l['id']}.flac"
        if (Path(dest) / f"{l['id']}.mp3").exists() and m.exists():
            idx[l['id']] = duration(m)
    order = {}
    of = Path(order_file) if order_file else ROOT / 'scripts/voices/lines.order.json'
    if of.exists():
        order = {n: [i for i in ids if i in idx] for n, ids in json.loads(of.read_text()).items()}
    tmp = Path(dest) / 'index.json.tmp'
    tmp.write_text(json.dumps({'clips': idx, 'ch': order}, separators=(',', ':')))
    tmp.rename(Path(dest) / 'index.json')
    return idx


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['make', 'encode', 'index', 'audition'])
    ap.add_argument('names', nargs='*')
    ap.add_argument('--lines', default=str(ROOT / 'scripts/voices/lines.json'))
    ap.add_argument('--dest', default=str(ROOT / 'public/voices'))
    ap.add_argument('--cache', default=os.environ.get('VOICE_CACHE', str(ROOT / 'scripts/voices/.cache')))
    ap.add_argument('--model-dir', default=os.environ.get('KOKORO_DIR', str(ROOT / 'scripts/voices/.model')))
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 2)))
    ap.add_argument('--only', default='')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--redo', action='store_true', help='speak the chosen lines again')
    args = ap.parse_args()
    dest, cache = Path(args.dest), Path(args.cache)
    dest.mkdir(parents=True, exist_ok=True)
    cache.mkdir(parents=True, exist_ok=True)

    if args.cmd == 'audition':
        s = Speaker(args.model_dir, 4)
        out = cache / 'audition'
        out.mkdir(exist_ok=True)
        import soundfile as sf
        sample = args.__dict__.get('text') or 'Come, sakhā! The cows are waiting by the Yamunā, and Mother Yaśodā has packed butter for Kṛṣṇa and Balarāma.'
        for v in (args.names or list(CAST)):
            a, ph = s.say(v, sample)
            sf.write(str(out / f'{v}.wav'), a, SR)
            print(v, round(len(a) / SR, 2), ph, flush=True)
        return

    lines = json.loads(Path(args.lines).read_text())
    if args.cmd == 'index':
        idx = write_index(lines, dest, cache)
        print(len(idx), 'of', len(lines), 'lines have a recording')
        return
    if args.cmd == 'encode':
        for i, l in enumerate(lines):
            m = cache / f"{l['id']}.flac"
            if m.exists():
                encode(m, dest / f"{l['id']}.mp3")
            if i % 200 == 0:
                print(i, flush=True)
        write_index(lines, dest, cache)
        return

    # make: clear away recordings of lines that are no longer said
    want = {l['id'] for l in lines}
    for f in dest.glob('*.mp3'):
        if f.stem not in want:
            f.unlink()
    only = set(filter(None, args.only.split(',')))
    todo = [l for l in lines if (not only or l['voice'] in only or l['voice'].split('~')[0] in only or l['id'] in only)]
    if args.redo:
        for l in todo:
            for p in (cache / f"{l['id']}.flac", dest / f"{l['id']}.mp3"):
                p.unlink(missing_ok=True)
    todo = [l for l in todo if not ((cache / f"{l['id']}.flac").exists() and (dest / f"{l['id']}.mp3").exists())]
    if args.limit:
        todo = todo[: args.limit]
    print(f'{len(todo)} lines to speak ({len(lines)} in all), {args.jobs} jobs', flush=True)
    t0, done, secs = time.time(), 0, 0.0
    from multiprocessing import Pool
    with Pool(args.jobs, initializer=_init, initargs=(args.model_dir,)) as pool:
        for lid, dur, took, err in pool.imap_unordered(_one, [(l, str(cache), str(dest)) for l in todo], chunksize=2):
            done += 1
            secs += dur
            if err:
                print('ERROR', lid, err, flush=True)
            if done % 25 == 0 or done == len(todo):
                el = time.time() - t0
                print(f'{done}/{len(todo)} {secs / 60:.1f} min of speech in {el / 60:.1f} min, eta {(len(todo) - done) * el / done / 60:.0f} min', flush=True)
            if done % 300 == 0:
                write_index(lines, dest, cache)
    idx = write_index(lines, dest, cache)
    print('done:', len(idx), 'of', len(lines), 'lines have a recording', flush=True)


if __name__ == '__main__':
    main()
