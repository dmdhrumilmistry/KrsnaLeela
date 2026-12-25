"""Rāgas and the grammar of their phrases.

A melody is written (or generated) in sargam:

    S r R g G m M P d D n N     the twelve swaras (lower case: komal; M: tīvra Ma)
    '  ,                        after a note: an octave up / down  (S'  D,)
    2  .5  1.5                  after that: its length in beats (default 1)
    ~                           before a note: meend, a slide into it
    ^                           before a note: kaṇ, a touch of the note above first
    *                           before a note: āndolan, a slow sway on it
    _2                          a rest of two beats
    |                           a bar line (ignored)

Each rāga has its ascent (āroha) and descent (avaroha), the phrases that are
its face (pakaḍ), the notes a phrase may rest on (nyāsa), and its swaying
notes. The generator walks only the rāga's own paths, ends phrases on its
resting notes, and keeps returning to its pakaḍ, so a melody sounds like the
rāga and not like random notes.
"""
import re

import numpy as np

RATIO = {'S': 1, 'r': 16 / 15, 'R': 9 / 8, 'g': 6 / 5, 'G': 5 / 4, 'm': 4 / 3, 'M': 45 / 32, 'P': 3 / 2, 'd': 8 / 5, 'D': 5 / 3, 'n': 9 / 5, 'N': 15 / 8}
ORDER = 'SrRgGmMPdDnN'
TOKEN = re.compile(r"([~^*]*)([SrRgGmMPdDnN_])([',]*)(\d*\.?\d*)")


def pitch_of(sw, octv):
    """Semitone-ish order key of a swara in an octave (for direction)."""
    return octv * 12 + ORDER.index(sw)


def freq(sa, sw, octv=0):
    return sa * RATIO[sw] * 2 ** octv


def parse(s):
    """Sargam text -> list of (swara or '_', octave, beats, flags)."""
    out = []
    for m in TOKEN.finditer(s.replace('|', ' ')):
        fl, sw, oc, du = m.groups()
        o = oc.count("'") - oc.count(',')
        out.append((sw, o, float(du) if du else 1.0, fl))
    return out


class Raga:
    def __init__(self, name, aroha, avaroha, pakad, nyas, andolan='', time='', mood=''):
        self.name = name
        self.up = parse(aroha)
        self.down = parse(avaroha)
        self.pakad = pakad
        self.nyas = set(nyas.split())
        self.andolan = set(andolan.split())
        self.time, self.mood = time, mood
        self.notes = sorted({sw for sw, *_ in self.up + self.down if sw != '_'}, key=ORDER.index)

    def _seq(self, seq):
        return [(sw, o) for sw, o, *_ in seq if sw != '_']

    def step(self, sw, o, up):
        """The next note up or down from (sw, o) along the rāga's own path."""
        seq = self._seq(self.up if up else self.down)
        key = pitch_of(sw, o)
        if up:
            # The first note of the ascent above where we are, the ascent repeated an octave up.
            cands = [(s, oo + k) for k in (-1, 0, 1) for s, oo in seq]
            cands = sorted({c for c in cands if pitch_of(*c) > key}, key=lambda c: pitch_of(*c))
        else:
            cands = [(s, oo + k) for k in (-1, 0, 1) for s, oo in seq]
            cands = sorted({c for c in cands if pitch_of(*c) < key}, key=lambda c: -pitch_of(*c))
        return cands[0] if cands else (sw, o)

    def nearest_nyas(self, sw, o):
        best, bd = ('S', 0), 99
        for k in (-1, 0, 1):
            for n in self.nyas:
                d = abs(pitch_of(n, o + k) - pitch_of(sw, o))
                if d < bd:
                    best, bd = (n, o + k), d
        return best


RAGAS = {
    # Morning: the pentatonic of dawn over Vraja (Deshkar): S R G P D, light and unclouded.
    'deshkar': Raga('deshkar', "S R G P D S'", "S' D P G R S", ["G P D P", "D P G P", "G P D S'2", "S' D P G2", "P G R S2"], 'S G P D', time='morning'),
    # Bhupali: the same five, settling on Ga and Dha, devotional.
    'bhupali': Raga('bhupali', "S R G P D S'", "S' D P G R S", ["G R S D, S R G2", "P G D P G2", "G P D S' D P G", "G R P G R S2"], 'G D S P', time='evening'),
    # Brindavani Sarang: the noon of Vṛndāvana's groves. S R m P N S' / S' n P m R S.
    'brindavani': Raga('brindavani', "S R m P N S'", "S' n P m R S", ["n, S R m R", "m P N S' n P", "R m P n P m R", "n P m R S2"], 'S R P', time='noon'),
    # Desh: playful and sweet; the cowherds at play.
    'desh': Raga('desh', "S R m P N S'", "S' n D P m G R G S", ["R m P N S'", "P n D P m G R", "R G R S2", "m P D m G R G S"], 'R P S', andolan='D', time='day'),
    # Khamaj: tender, lilting; the rāsa by moonlight.
    'khamaj': Raga('khamaj', "S G m P D N S'", "S' n D P m G R S", ["G m P D n D P", "m G R S", "G m G", "D n D P m G2", "S G m P G m G2"], 'G P S D', time='night'),
    # Yaman: the first lamps; serene and full of light (tīvra Ma).
    'yaman': Raga('yaman', "N, R G M D N S'", "S' N D P M G R S", ["N, R G R S", "P M G R G2", "N, R G M D N", "M D N S'2", "G M D P M G R S"], 'G N S P', time='evening'),
    # Bihag: a night of longing; Ni and Ga bright, Ma both ways.
    'bihag': Raga('bihag', "N, S G m P N S'", "S' N D P M P G m G R S", ["N, S G m G", "P M P G m G", "G m P N S'2", "S' N D P M P G m G2"], 'G P S N', time='night'),
    # Bhimpalasi: afternoon, yearning; komal Ga and Ni.
    'bhimpalasi': Raga('bhimpalasi', "n, S g m P n S'", "S' n D P m g R S", ["n, S m g P m g", "m P n S' n D P", "g m P m g R S", "m g R S2"], 'm S P', andolan='g', time='afternoon'),
    # Shivranjani: the ache of separation (S R g P D).
    'shivranjani': Raga('shivranjani', "S R g P D S'", "S' D P g R S", ["D, S R g2", "P g R S", "g P D S'", "S' D P g R2", "R g R S D,2"], 'S P g R', andolan='g', time='night'),
    # Bageshree: midnight, gentle and deep (S g m D n).
    'bageshree': Raga('bageshree', "n, S g m D n S'", "S' n D m g R S", ["S n, D, S", "m D n D m", "g m D m g", "m g R S2", "D n S' n D m"], 'm S D', andolan='g', time='night'),
    # Megh: the rain clouds gathering (S R m P n).
    'megh': Raga('megh', "S R m P n S'", "S' n P m R S", ["*R m R S", "n, S R2", "m P n P m R", "R m P n S'"], 'R P S', andolan='R', time='rain'),
    # Kafi: a folk kīrtana, everyone singing (komal Ga and Ni).
    'kafi': Raga('kafi', "S R g m P D n S'", "S' n D P m g R S", ["S R g m P", "P m g R S", "m P D n D P", "g R g m P2", "n D P m g R S2"], 'S P m', time='any'),
    # Durga: bright, auspicious, regal (S R m P D).
    'durga': Raga('durga', "S R m P D S'", "S' D P m R S", ["m P D S'", "D P m R", "R m P D m R S", "S' D P D m P2"], 'm D S', time='any'),
    # Hamsadhwani: festive and royal (S R G P N).
    'hamsadhwani': Raga('hamsadhwani', "S R G P N S'", "S' N P G R S", ["G P N S'", "N P G R", "R G P N R' S'", "P G R S2"], 'G N S', time='any'),
    # Marwa: dusk shadowed, uneasy; komal Re, tīvra Ma, no Pa.
    'marwa': Raga('marwa', "N, r G M D N D", "D M G r S", ["D, N, r S", "G M D M G r", "N, r G M G r", "r S2"], 'r D', andolan='r', time='dusk'),
    # Kirwani: the battle mode, grave and driven (komal Ga and Dha).
    'kirwani': Raga('kirwani', "S R g m P d N S'", "S' N d P m g R S", ["g m P d P", "d N S' N d P", "m g R S", "P d N S'2"], 'S P g', time='any'),
    # Pahadi: the hills' folk tune, most beloved for Kṛṣṇa's flute.
    'pahadi': Raga('pahadi', "S R G P D S'", "S' D P G m G R S", ["G P D P G", "S D, P, D, S", "G R S D, S", "P D S' D P G", "G m G R S2"], 'S G P D', time='any'),
}

# How the beats of each tāla fall (bols for the tabla, one per mātrā).
TALA = {
    'keherwa': ('dha ge na ti na ka dhi na', 8),
    'dadra': ('dha dhi na dha tu na', 6),
    'rupak': ('tin tin na dhi na dhi na', 7),
    'teentaal': ('dha dhin dhin dha dha dhin dhin dha dha tin tin ta ta dhin dhin dha', 16),
    'jhaptal': ('dhi na dhi dhi na ti na dhi dhi na', 10),
    'bhajani': ('dha - ge na dhi - na ka', 8),
}
FILLS = {
    'keherwa': ['dha ge na ti na ka dhi na', 'dha ge te te na ka dhi na', 'dha - dha ge na ti na ka', 'dha te te dha te te dha -'],
    'dadra': ['dha dhi na dha tu na', 'dha dhi na dha te te', 'dha - na dha tu na'],
    'rupak': ['tin tin na dhi na dhi na', 'tin te te dhi na dhi na'],
    'teentaal': ['dha dhin dhin dha dha dhin dhin dha dha tin tin ta ta dhin dhin dha', 'dha dhin dhin dha dha dhin dhin dha dha tin tin ta te te dhin dha'],
    'jhaptal': ['dhi na dhi dhi na ti na dhi dhi na'],
    'bhajani': ['dha - ge na dhi - na ka', 'dha ge na ge dhi - na ka', 'dha - ge na dhi na ka -'],
}


class Melody:
    """Writes melodies in a rāga: phrases that walk its paths and rest on its notes."""

    def __init__(self, raga, rng):
        self.r = raga
        self.rng = rng

    def phrase(self, start=('S', 0), lo=-1, hi=1, length=None, shape=None):
        """A phrase from `start`, within octaves lo..hi, ending on a resting note.
        Returns tokens [(sw, o)]."""
        rng, r = self.rng, self.r
        n = length or int(rng.integers(3, 8))
        shape = shape or rng.choice(['arch', 'down', 'up', 'turn', 'arch'])
        cur = start
        out = [cur]
        for i in range(n - 1):
            if shape == 'up':
                up = rng.random() < 0.8
            elif shape == 'down':
                up = rng.random() < 0.2
            elif shape == 'turn':
                up = i % 2 == 0
            else:
                up = i < n / 2
            nxt = r.step(*cur, up)
            if not (lo <= nxt[1] <= hi) or (nxt[1] == hi and pitch_of(*nxt) > pitch_of('S', hi)):
                nxt = r.step(*cur, not up)
            cur = nxt
            out.append(cur)
        # Rest on a nyāsa: walk to the nearest.
        tgt = r.nearest_nyas(*cur)
        guard = 0
        while cur != tgt and guard < 6:
            cur = r.step(*cur, pitch_of(*tgt) > pitch_of(*cur))
            out.append(cur)
            guard += 1
        return out

    def pakad(self, shift_octave=0):
        p = self.r.pakad[int(self.rng.integers(len(self.r.pakad)))]
        return [(sw, o + shift_octave, d, fl) for sw, o, d, fl in parse(p)]

    def rhythm(self, notes, beats_total=None, end_long=2.0):
        """Durations for a phrase: lively cells, the last note held."""
        cells = [[1, 1], [0.5, 0.5, 1], [1.5, 0.5], [1, 0.5, 0.5], [2], [0.5, 0.5, 0.5, 0.5]]
        durs = []
        while len(durs) < len(notes) - 1:
            durs += cells[int(self.rng.integers(len(cells)))]
        durs = durs[:len(notes) - 1] + [end_long]
        return durs

    def theme(self, bars, beats_per_bar, lo=0, hi=1, start=('S', 0), seed_pakad=True):
        """A theme of `bars` bars: phrases of its own, built round the pakaḍ. Tokens with beats."""
        total = bars * beats_per_bar
        toks = []
        cur = start
        k = 0
        while sum(d for *_, d, _ in toks) < total - 1:
            if seed_pakad and k % (2 if lo <= 0 else 3) == (0 if lo <= 0 else 1):
                toks += self.pakad(0)
            else:
                ph = self.phrase(cur, lo - 1, hi, shape=None)
                durs = self.rhythm(ph)
                toks += [(sw, o, d, '') for (sw, o), d in zip(ph, durs)]
            # A breath between phrases.
            toks.append(('_', 0, float(self.rng.choice([0.5, 1, 1, 2])), ''))
            cur = next(((sw, o) for sw, o, *_ in reversed(toks) if sw != '_'), start)
            k += 1
        # Fit to the bars exactly: trim or pad the last rest.
        acc, out = 0.0, []
        for t in toks:
            if acc >= total:
                break
            d = min(t[2], total - acc)
            out.append((t[0], t[1], d, t[3]))
            acc += d
        if acc < total:
            out.append(('_', 0, total - acc, ''))
        return out


def realize(tokens, sa, t0, beat, rng, raga=None, ornament=0.5, octave=0, vel=0.8, swing=0.0, human=0.012):
    """Tokens -> phrases of note dicts (absolute seconds), for bansuri() and kin.
    A rest ends a phrase (the player breathes)."""
    phrases, cur = [], []
    t = t0
    prev = None
    for sw, o, d, fl in tokens:
        dur = d * beat
        if sw == '_':
            if cur:
                phrases.append(cur)
                cur = []
            t += dur
            prev = None
            continue
        f = freq(sa, sw, o + octave)
        n = dict(t=t + rng.normal(0, human), d=dur, f=f, v=vel * rng.uniform(0.85, 1.0), glide=0.028, vib=0.7 if dur > 0.7 else 0.0)
        if '~' in fl or (prev and ornament and dur > 0.35 and abs(np_log2(f / prev)) > 0.1 and rng.random() < 0.35 * ornament):
            n['glide'] = min(0.32, dur * 0.45)
        if '^' in fl or (ornament and dur > 0.3 and rng.random() < 0.18 * ornament):
            n['kan'] = f * 2 ** (2 / 12)
        if '*' in fl or (raga and sw in raga.andolan and dur > 0.6):
            n['andolan'] = 1.0
        cur.append(n)
        prev = f
        t += dur
    if cur:
        phrases.append(cur)
    # Times relative to each phrase's start (contour wants that), kept with the start.
    out = []
    for ph in phrases:
        s = ph[0]['t']
        for n in ph:
            n['t'] = max(0.0, n['t'] - s)
        # Notes must not overlap after humanizing.
        for a, b in zip(ph, ph[1:]):
            if b['t'] < a['t'] + 0.04:
                b['t'] = a['t'] + 0.04
            a['d'] = b['t'] - a['t']
        out.append((s, ph))
    return out


def np_log2(x):
    return float(np.log2(x))
