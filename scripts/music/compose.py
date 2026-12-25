"""The score of Krsna Leela, composed and played by the computer: long, gently
evolving pieces in rāgas of the hour and the mood, that loop without a seam.

    python scripts/music/compose.py [name ...] [--out public/audio/music] [--preview DIR]

Each piece has an ālāp over the tanpura (the flute or esraj alone, slow, in
the rāga's phrases), then the gat: a theme (A) the tabla takes up, its return
with the santoor answering, the antarā (B) climbing to the upper Sa, a
santoor interlude, a moment of stillness (only the drone and a few notes),
the themes again and a tihāī, and the drone alone, which leads back into the
ālāp. Everything sits on the beat grid of the manifest (bpm), so the rhythm
games stay in time, and the loop length is a whole number of bars.

Writes <name>.ogg (Vorbis, stereo, ~96 kbps, about -18 LUFS) and updates
public/audio/manifest.json (bpm, beats per bar, length). Needs numpy, scipy,
ffmpeg with libvorbis.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import synth as S  # noqa: E402
from synth import SR, add, pan  # noqa: E402
from ragas import RAGAS, TALA, FILLS, Melody, realize, parse, freq  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]


class Score:
    """A dry bus and a reverb send, with room past the end for tails (wrapped round to the start)."""

    def __init__(self, length, tail=10.0):
        self.L = length
        self.N = int((length + tail) * SR)
        self.dry = np.zeros((2, self.N), np.float32)
        self.wet = np.zeros((2, self.N), np.float32)

    def put(self, x, t, p=0.0, g=1.0, send=0.2):
        if t >= self.L or x is None:
            return
        st = pan(x, p, g)
        add(self.dry, st, t * SR)
        if send:
            add(self.wet, st * send, t * SR)

    def finish(self, hall, wet=1.0, loop=True):
        w = S.reverb(self.wet, hall, 1.0)[:, :self.N] - self.wet
        mix = self.dry + w * wet
        n = int(self.L * SR)
        if loop:
            tail = mix[:, n:]
            mix = mix[:, :n].copy()
            mix[:, :tail.shape[1]] += tail[:, :n]
            return mix
        return mix


# ---------------------------------------------------------------- the players

def lead(sc, phrases, inst, p=0.0, g=0.5, send=0.25, bright=1.0):
    fn = {'bansuri': S.bansuri, 'esraj': S.esraj, 'shehnai': S.shehnai}[inst]
    for t0, notes in phrases:
        if t0 < sc.L:
            sc.put(fn(notes, bright), t0, p, g, send)


def santoor_notes(sc, phrases, p=0.3, g=0.28, send=0.2, octave=0, tremolo=True, key=0):
    """The santoor plays a line: a strike for each note; a long note shimmers in tremolo."""
    for t0, notes in phrases:
        for n in notes:
            f = n['f'] * 2 ** octave
            t = t0 + n['t']
            if tremolo and n['d'] > 0.8:
                tremolo_roll(sc, f, t, n['d'] * 0.9, n['v'] * 0.8, p, g, send)
            else:
                sc.put(S.santoor_note(f, n['v'], key=key), t, p, g, send)


def tremolo_roll(sc, f, t, dur, vel, p, g, send, rate=13.0):
    k = 0
    n = max(2, int(dur * rate))
    for i in range(n):
        x = i / max(1, n - 1)
        v = vel * (0.45 + 0.4 * np.sin(np.pi * x)) * (0.85 if i % 2 else 1.0)
        sc.put(S.santoor_note(f, v, key=k % 3), t + i / rate + S.RNG.normal(0, 0.004), p + (0.08 if i % 2 else -0.08), g, send)
        k += 1


def swarmandal(sc, raga, sa, t, up=True, span=2, gap=0.032, vel=0.35, p=-0.45, g=0.5):
    notes = []
    for o in range(-1, span - 1 + 1):
        for sw in raga.notes:
            notes.append(freq(sa, sw, o))
    notes = sorted(set(notes))
    if not up:
        notes = notes[::-1]
    for i, f in enumerate(notes):
        sc.put(S.harp_note(f, vel * (0.7 + 0.3 * np.sin(np.pi * i / len(notes))), key=i % 3), t + i * gap, p + 0.5 * i / len(notes), g, 0.45)


def drums(sc, sa, tala, bpm, t0, bars, kit='tabla', vel=0.8, p=0.1, g=0.42, fills=True, tihai=False, send=0.12, light=False):
    beat = 60 / bpm
    theka, bpb = TALA[tala]
    for b in range(bars):
        if fills and b % 4 == 3 and FILLS.get(tala):
            pat = FILLS[tala][int(S.RNG.integers(1, len(FILLS[tala])))] if len(FILLS[tala]) > 1 else theka
        else:
            pat = theka
        if tihai and b == bars - 1:
            put_tihai(sc, sa, bpb, beat, t0 + b * bpb * beat, kit, vel, p, g, send)
            continue
        for i, bol in enumerate(pat.split()):
            if light and i % 2 == 1 and bol not in ('dha', 'dhin', 'dhi'):
                continue
            accent = 1.0 if i == 0 else 0.82 if i % 4 == 0 else 0.7
            # Doubled bols (te te) fall on half beats.
            t = t0 + (b * bpb + i) * beat + S.RNG.normal(0, 0.006)
            x = S.drum_bol(bol, sa, kit, vel * accent * S.RNG.uniform(0.88, 1.0))
            sc.put(x, t, p, g, send)
    return t0 + bars * bpb * beat


def put_tihai(sc, sa, bpb, beat, t, kit, vel, p, g, send):
    """Three times a little phrase (in half beats), its last stroke landing on the next sam."""
    halves = 2 * bpb
    ph = ['dha', 'te', 'te', 'dha'] if halves >= 14 else ['dha', 'te', 'dha']
    k = len(ph)
    gap = max(0, min(2, (halves + 1 - 3 * k) // 2))
    start = halves - (3 * k + 2 * gap - 1)
    for r in range(3):
        for j, bol in enumerate(ph):
            at = t + (start + r * (k + gap) + j) * beat / 2
            sc.put(S.drum_bol(bol, sa, kit, vel * (1.0 if j in (0, k - 1) else 0.72)), at, p, g, send)


def cymbals(sc, bpm, t0, bars, bpb, kind='manjira', vel=0.25, p=-0.3, g=0.3):
    beat = 60 / bpm
    for b in range(bars):
        for i in range(bpb):
            t = t0 + (b * bpb + i) * beat + S.RNG.normal(0, 0.005)
            if kind == 'manjira':
                if i % (bpb // 2 if bpb % 2 == 0 else bpb) == 0:
                    sc.put(S.cymbal('manjira', vel), t, p, g, 0.2)
                else:
                    sc.put(S.cymbal('chak', vel * 0.5, key=i % 2), t, p, g, 0.1)
            else:
                sc.put(S.cymbal('kartal', vel * (1.0 if i % 2 == 0 else 0.7), key=i % 3), t, p, g, 0.1)
                if i % 2 == 1:
                    sc.put(S.cymbal('kartal', vel * 0.5, key=(i + 1) % 3), t + beat / 2, p, g, 0.1)


def drone_chords(sc, sa, t0, t1, chord='SP', vol=0.12, p=-0.15, send=0.3):
    fs = [freq(sa / 2, c, 0) for c in chord]
    seg = 12.0
    t = t0
    while t < t1:
        d = min(seg + 2, t1 - t + 1.5)
        sc.put(S.harmonium(fs, d, vol), t, p, 1.0, send)
        t += seg


# ---------------------------------------------------------------- the form

def piece(spec):
    name = spec['name']
    S.seed(spec.get('seed', hash(name) % 10000))
    rng = np.random.default_rng(spec.get('seed', abs(hash(name)) % 10000))
    raga = RAGAS[spec['raga']]
    sa, bpm, tala = spec['sa'], spec['bpm'], spec['tala']
    bpb = TALA[tala][1]
    beat = 60 / bpm
    bar = bpb * beat
    mel = Melody(raga, rng)
    inst = spec.get('lead', 'bansuri')
    second = spec.get('second', None)
    kit = spec.get('kit', 'tabla')
    dv = spec.get('drums', 0.75)
    # The form, in bars.
    alap = spec.get('alap', 4)
    form = spec.get('form') or [('alap', alap), ('intro', 1), ('A', 4), ('A2', 4), ('B', 4), ('A', 4), ('inter', 4), ('still', 3), ('A2', 4), ('B2', 4), ('A', 4), ('outro', 3)]
    # The themes, written once and varied each time they come; their blocks are as long as they are.
    themeA = spec.get('A') and parse_bars(spec['A']) or mel.theme(4, bpb, 0, 1, start=('S', 0))
    themeB = spec.get('B') and parse_bars(spec['B']) or mel.theme(4, bpb, 1, 1, start=('P', 0))
    blen = {'A': int(round(sum(d for *_, d, _ in themeA) / bpb)), 'B': int(round(sum(d for *_, d, _ in themeB) / bpb))}
    form = [(sec, blen[sec[0]] if sec[0] in 'AB' else n) for sec, n in form]
    last_drum = max((i for i, (sec, _) in enumerate(form) if sec[0] in 'AB' or sec == 'inter'), default=-1)
    total_bars = sum(n for _, n in form)
    L = total_bars * bar
    sc = Score(L)
    # Tanpura all through: a whole number of its cycles in the loop.
    cyc = L / max(1, round(L / spec.get('cycle', 5.6)))
    S.tanpura(sc.dry, 0, L - 0.5, sa / 2, first=spec.get('tanpura', 'P'), vol=spec.get('tanpura_vol', 0.2), cycle=cyc)
    S.tanpura(sc.wet, 0, L - 0.5, sa / 2, first=spec.get('tanpura', 'P'), vol=spec.get('tanpura_vol', 0.2) * 0.25, cycle=cyc)
    t = 0.0
    lp, sp = spec.get('lead_pan', 0.05), spec.get('santoor_pan', 0.35)
    lg = spec.get('lead_gain', 0.5)
    for si, (sec, n) in enumerate(form):
        t_end = t + n * bar
        tihai = dv and spec.get('tihai', True) and si == last_drum
        if sec == 'alap':
            # Slow phrases, breathing, low and middle; the swarmandal opens the space.
            swarmandal(sc, raga, sa, t + 0.2, up=True, vel=0.28)
            toks = []
            while sum(d for *_, d, _ in toks) < n * bpb - 2:
                if rng.random() < 0.5:
                    ph = mel.pakad(0)
                    toks += [(sw, o, d * 2, fl) for sw, o, d, fl in ph]
                else:
                    ph = mel.phrase(('S', 0), -1, 0, length=int(rng.integers(3, 6)))
                    toks += [(sw, o, float(rng.choice([1, 2, 2, 3])), '~' if rng.random() < 0.3 else '') for sw, o in ph[:-1]] + [(ph[-1][0], ph[-1][1], 4.0, '')]
                toks.append(('_', 0, float(rng.choice([2, 3, 4])), ''))
            toks = fit(toks, n * bpb)
            phr = realize(toks, sa, t + bar * 0.25, beat, rng, raga, ornament=1.0, vel=0.62)
            lead(sc, phr, spec.get('alap_lead', inst), lp, lg, 0.32)
            if spec.get('alap_santoor', True):
                tremolo_roll(sc, sa, t + n * bar * 0.55, 2.2, 0.35, sp, 0.22, 0.3)
        elif sec == 'intro':
            if dv:
                drums(sc, sa, tala, bpm, t, n, kit, dv * 0.85, fills=False)
            if spec.get('ostinato', True):
                ostinato(sc, raga, sa, t, n, bpm, bpb, sp, spec.get('ost_gain', 0.16))
        elif sec in ('A', 'A2', 'B', 'B2'):
            th = themeA if sec[0] == 'A' else themeB
            if sec.endswith('2'):
                th = vary(th, rng, raga)
            phr = realize(th, sa, t, beat, rng, raga, ornament=0.8 if sec.endswith('2') else 0.5, vel=0.78)
            lead(sc, phr, inst if not (sec == 'B2' and second) else second, lp, lg, 0.25)
            if sec == 'A2' or (sec == 'B2' and not second):
                santoor_notes(sc, realize(th, sa, t, beat, rng, raga, 0.0, vel=0.55), sp, 0.2, octave=1 if sec == 'A2' else 0, tremolo=False)
            answers(sc, phr, sa, sp, 0.22)
            if dv:
                drums(sc, sa, tala, bpm, t, n, kit, dv, fills=True, tihai=tihai)
            if spec.get('cymbals'):
                cymbals(sc, bpm, t, n, bpb, spec['cymbals'], spec.get('cym_vol', 0.22))
            if spec.get('ostinato', True) and sec[0] == 'B':
                ostinato(sc, raga, sa, t, n, bpm, bpb, sp, spec.get('ost_gain', 0.16) * 0.7)
            if spec.get('harmonium', 0):
                drone_chords(sc, sa, t, t_end, 'SP' if sec[0] == 'A' else spec.get('chordB', 'Sm'), spec['harmonium'])
        elif sec == 'inter':
            # The santoor's turn: quicker runs in the rāga (tāns), the drums lighter.
            toks = []
            while sum(d for *_, d, _ in toks) < n * bpb - 1:
                ph = mel.phrase((rng.choice(['S', 'P']), 0), 0, 1, length=int(rng.integers(5, 10)), shape=rng.choice(['up', 'down', 'arch']))
                toks += [(sw, o, 0.5, '') for sw, o in ph[:-1]] + [(ph[-1][0], ph[-1][1], 1.5, '')]
                toks.append(('_', 0, 0.5, ''))
            santoor_notes(sc, realize(fit(toks, n * bpb), sa, t, beat, rng, raga, 0.0, vel=0.7), -sp, 0.3, tremolo=True)
            if dv:
                drums(sc, sa, tala, bpm, t, n, kit, dv * 0.8, fills=True, light=True, tihai=tihai)
            if spec.get('cymbals'):
                cymbals(sc, bpm, t, n, bpb, spec['cymbals'], spec.get('cym_vol', 0.22) * 0.7)
        elif sec == 'still':
            # A breath: the drums rest; a few long notes over the drone.
            ph = mel.phrase(('P', 0), -1, 0, length=3, shape='down')
            toks = [(sw, o, bpb * 0.5, '~') for sw, o in ph[:-1]] + [(ph[-1][0], ph[-1][1], bpb * 1.0, '')]
            toks.append(('_', 0, bpb, ''))
            phr = realize(fit(toks, n * bpb), sa, t + beat, beat, rng, raga, 1.0, vel=0.55)
            lead(sc, phr, second or inst, -lp, lg * 0.9, 0.35)
            swarmandal(sc, raga, sa, t + (n - 0.6) * bar, up=False, vel=0.22)
            if spec.get('harmonium', 0):
                drone_chords(sc, sa, t, t_end, 'SP', spec['harmonium'] * 0.8)
        elif sec == 'outro':
            # The last phrase comes home to Sa; then the drone alone leads back to the beginning.
            toks = [('G' if 'G' in raga.notes else 'R', 0, 1.0, ''), ('R' if 'R' in raga.notes else 'S', 0, 1.0, '~'), ('S', 0, bpb * 1.5, '')]
            toks = fit(toks + [('_', 0, 1, '')], n * bpb)
            lead(sc, realize(toks, sa, t, beat, rng, raga, 1.0, vel=0.5), inst, lp, lg * 0.85, 0.35)
            sc.put(S.bell(sa * 2, 0.12, key=1), t + bpb * beat * 1.5, 0.5, 0.3, 0.6) if spec.get('bells') else None
        t = t_end
    if spec.get('bells'):
        sc.put(S.bell(sa * 1.0, 0.18, key=0), 0.05, -0.5, 0.35, 0.7)
    if spec.get('conch'):
        sc.put(S.conch(sa * 0.8, vel=0.5), 0.3, 0.2, 0.35, 0.6)
    hall = S.hall_ir(spec.get('hall', 3.2), spec.get('decay', 2.6), spec.get('damp', 4800))
    return sc.finish(hall, spec.get('wet', 1.0)), dict(bpm=bpm, beats_per_bar=bpb, first_beat_sec=0.0, loop=True, length=round(L, 3))


def parse_bars(text):
    return [(sw, o, d, fl) for sw, o, d, fl in parse(text)]


def fit(toks, beats):
    acc, out = 0.0, []
    for tk in toks:
        if acc >= beats:
            break
        d = min(tk[2], beats - acc)
        out.append((tk[0], tk[1], d, tk[3]))
        acc += d
    if acc < beats:
        out.append(('_', 0, beats - acc, ''))
    return out


def vary(theme, rng, raga):
    """The theme again, not quite the same: a held note split, a note lifted an octave, an ornament."""
    out = []
    for sw, o, d, fl in theme:
        if sw != '_' and d >= 2 and rng.random() < 0.35:
            out += [(sw, o, d / 2, fl), (sw, o, d / 4, ''), (raga.step(sw, o, True)[0], raga.step(sw, o, True)[1], d / 4, '^')]
        elif sw != '_' and d <= 1 and rng.random() < 0.12:
            out.append((sw, o, d, fl + '^'))
        else:
            out.append((sw, o, d, fl))
    return out


def answers(sc, phrases, sa, p, g):
    """After the lead's longer phrases, the santoor answers softly with their last notes, an octave up."""
    for t0, notes in phrases:
        if len(notes) < 3:
            continue
        last = notes[-1]
        tail_t = t0 + last['t'] + min(last['d'], 1.2)
        for k, n in enumerate(notes[-3:]):
            sc.put(S.santoor_note(n['f'] * 2, 0.35 * (1 - 0.15 * k), key=k), tail_t + k * 0.22, p, g, 0.3)


def ostinato(sc, raga, sa, t0, bars, bpm, bpb, p, g):
    """A soft santoor pulse on Sa and Pa (or Ma), like a jhālā, to carry the gat."""
    beat = 60 / bpm
    fifth = 'P' if 'P' in raga.notes else 'm'
    pat = [('S', 0), (fifth, -1), ('S', 0), ('S', 1)]
    for b in range(bars):
        for i in range(bpb):
            sw, o = pat[i % 4]
            sc.put(S.santoor_note(freq(sa, sw, o), 0.4 if i % bpb == 0 else 0.28, key=i % 3), t0 + (b * bpb + i) * beat + S.RNG.normal(0, 0.004), p, g, 0.25)


# ---------------------------------------------------------------- pieces with their own shape

def victory():
    S.seed(5)
    sa = 293.66
    L = 15.0
    sc = Score(L, tail=6)
    sc.put(S.conch(sa * 0.75, 2.4, 0.8), 0.0, 0.0, 0.5, 0.5)
    for i, f in enumerate((sa, sa * 1.5, sa * 2)):
        sc.put(S.bell(f, 0.5, key=i), 0.3 + i * 0.35, -0.5 + i * 0.5, 0.4, 0.6)
    # A roll on the drums and a rising phrase in Durga.
    for i in range(16):
        sc.put(S.drum_bol('te' if i % 2 else 'na', sa, 'tabla', 0.4 + i * 0.03), 2.2 + i * 0.07, 0.1, 0.4, 0.1)
    sc.put(S.drum_bol('dha', sa, 'tabla', 1.0), 3.35, 0.1, 0.5, 0.15)
    rng = np.random.default_rng(3)
    toks = parse("S.5 R.5 m.5 P.5 D1 S'1 | D.5 P.5 m.5 P.5 D2 S'4")
    phr = realize(toks, sa, 3.35, 0.36, rng, RAGAS['durga'], 0.6, vel=0.85)
    lead(sc, phr, 'shehnai', 0.1, 0.45, 0.3)
    santoor_notes(sc, realize(toks, sa, 3.35, 0.36, rng, RAGAS['durga'], 0.0, vel=0.6), 0.4, 0.25, octave=0)
    swarmandal(sc, RAGAS['durga'], sa, 7.6, up=True, vel=0.4)
    sc.put(S.harmonium([sa / 2, sa * 3 / 4, sa], 6.5, 0.22), 7.4, 0, 1, 0.4)
    for i in range(3):
        sc.put(S.drum_bol('dha', sa, 'tabla', 0.9), 7.4 + i * 0.36, 0.1, 0.45, 0.15)
    sc.put(S.cymbal('manjira', 0.5), 7.4, -0.3, 0.4, 0.3)
    hall = S.hall_ir(3.4, 2.8, 5000)
    out = sc.finish(hall, 1.0, loop=False)
    n = out.shape[1]
    f = int(1.5 * SR)
    out[:, -f:] *= np.linspace(1, 0, f) ** 2
    return out, dict(bpm=100, beats_per_bar=8, first_beat_sec=0.0, loop=False, length=round(n / SR, 3))


def danger():
    """Unease, not terror: a low drone, the bayan's slow pulse, the esraj low and searching in Marwa."""
    S.seed(11)
    rng = np.random.default_rng(11)
    raga, sa, bpm = RAGAS['marwa'], 246.94, 100
    beat, bpb = 60 / bpm, 8
    bars = 20
    L = bars * bpb * beat
    sc = Score(L)
    cyc = L / round(L / 6.0)
    S.tanpura(sc.dry, 0, L - 0.5, sa / 2, first='N', vol=0.2, cycle=cyc, bright=0.8)
    S.tanpura(sc.wet, 0, L - 0.5, sa / 2, first='N', vol=0.06, cycle=cyc, bright=0.8)
    mel = Melody(raga, rng)
    for b in range(bars):
        t = b * bpb * beat
        quiet = b in (8, 9, 10)
        for i in range(bpb):
            if i in (0, 3) and not quiet:
                sc.put(S.drum_bol('ge', sa * 0.8, 'tabla', 0.75 if i == 0 else 0.5), t + i * beat + rng.normal(0, 0.005), 0.0, 0.55, 0.15)
            elif i in (5, 6) and b % 2 and not quiet:
                sc.put(S.drum_bol('ke', sa, 'tabla', 0.35), t + i * beat, 0.1, 0.45, 0.1)
            if b >= 12 and i % 2 == 1 and not quiet:
                sc.put(S.drum_bol('ti', sa, 'tabla', 0.22), t + i * beat, 0.25, 0.4, 0.1)
        if b % 4 == 0:
            sc.put(S.harmonium([sa / 4, sa / 4 * 15 / 8], bpb * beat * 4 + 1, 0.12, bright=0.6), t, -0.2, 1, 0.35)  # Sa and a sharp Ni: unrest
    # The esraj: long searching phrases in the low octave, with silences.
    toks = []
    while sum(d for *_, d, _ in toks) < bars * bpb - 8:
        ph = mel.phrase(('S', 0), -1, 0, length=int(rng.integers(3, 6)), shape=rng.choice(['up', 'arch', 'down']))
        toks += [(sw, o, float(rng.choice([2, 3, 4])), '~' if rng.random() < 0.5 else '') for sw, o in ph[:-1]] + [(ph[-1][0], ph[-1][1], 6.0, '*')]
        toks.append(('_', 0, float(rng.choice([4, 6, 8])), ''))
    toks = fit([('_', 0, 4.0, '')] + toks, bars * bpb - 6)
    lead(sc, realize(toks, sa, 0, beat, rng, raga, 1.0, octave=-1, vel=0.7), 'esraj', -0.1, 0.62, 0.35)
    for b in (3, 11, 17):
        swarmandal(sc, raga, sa / 2, b * bpb * beat, up=False, gap=0.05, vel=0.2)
    hall = S.hall_ir(3.6, 3.0, 3000)
    return sc.finish(hall, 1.1), dict(bpm=bpm, beats_per_bar=bpb, first_beat_sec=0.0, loop=True, length=round(L, 3))


def kirtan():
    """Call and response: the flute and harmonium call, all the reeds answer; mṛdaṅga and karatālas."""
    S.seed(17)
    rng = np.random.default_rng(17)
    raga, sa, bpm, tala = RAGAS['kafi'], 261.63, 92, 'bhajani'
    beat, bpb = 60 / bpm, 8
    bar = bpb * beat
    calls = ["S R g m P2 m g | R2 g R S4", "m P D n D2 P m | g R g m P4", "P n S' n D2 P m | g m P m g R S2", "S R g R S2 n, S | R g m g R2 S2"]
    form = ['in', 'C0', 'C0', 'C1', 'C1', 'C2', 'C2', 'C3', 'C3', 'still', 'C0', 'C0', 'C1', 'C1', 'C2', 'C2', 'out']
    L = len(form) * 2 * bar
    sc = Score(L)
    cyc = L / round(L / 5.6)
    S.tanpura(sc.dry, 0, L - 0.5, sa / 2, vol=0.15, cycle=cyc)
    t = 0.0
    answer = True
    for k, sec in enumerate(form):
        if sec in ('in', 'out', 'still'):
            answer = True
            if sec != 'still':
                drums(sc, sa, tala, bpm, t, 2, 'mridanga', 0.7, fills=False)
                cymbals(sc, bpm, t, 2, bpb, 'kartal', 0.18)
            else:
                swarmandal(sc, raga, sa, t + 0.5, True, vel=0.3)
                sc.put(S.harmonium([sa / 2, sa * 3 / 4], 2 * bar + 1, 0.14), t, -0.2, 1, 0.35)
            if sec == 'out':
                lead(sc, realize(parse("g2 R2 S4 _8"), sa, t, beat, rng, raga, 1.0, vel=0.5), 'bansuri', 0.05, 0.4, 0.3)
        else:
            th = parse(calls[int(sec[1])])
            answer = not answer
            if not answer:
                # The call: the flute, the harmonium beneath it.
                ph = realize(th, sa, t, beat, rng, raga, 0.7, vel=0.8)
                lead(sc, ph, 'bansuri', 0.1, 0.5, 0.25)
                harmonium_line(sc, realize(th, sa, t, beat, rng, raga, 0.0, vel=0.7), 0.18, -0.25)
            else:
                # The answer: everyone, reeds an octave apart, the esraj singing it too.
                harmonium_line(sc, realize(th, sa, t, beat, rng, raga, 0.0, octave=0, vel=0.8), 0.24, -0.3)
                harmonium_line(sc, realize(th, sa, t, beat, rng, raga, 0.0, octave=-1, vel=0.8), 0.16, 0.3)
                lead(sc, realize(th, sa, t, beat, rng, raga, 0.5, vel=0.7), 'esraj', 0.35, 0.42, 0.3)
            drums(sc, sa, tala, bpm, t, 2, 'mridanga', 0.85 if answer else 0.7, fills=answer)
            cymbals(sc, bpm, t, 2, bpb, 'kartal', 0.25 if answer else 0.18)
        t += 2 * bar
    put_tihai(sc, sa, bpb, beat, t - 3 * bar, 'mridanga', 0.9, 0.1, 0.42, 0.12)
    hall = S.hall_ir(2.8, 2.2, 5000)
    return sc.finish(hall, 0.9), dict(bpm=bpm, beats_per_bar=bpb, first_beat_sec=0.0, loop=True, length=round(L, 3))


def harmonium_line(sc, phrases, g, p):
    for t0, notes in phrases:
        for n in notes:
            sc.put(S.harmonium([n['f'] / 2], n['d'] + 0.08, 1.0, bright=0.9, swell=0.15), t0 + n['t'], p, g, 0.25)


# ---------------------------------------------------------------- the pieces

# The title: Kṛṣṇa's flute by the Yamunā, Pahāḍī, the game's own melody.
TITLE_A = ("~G2 P D2 P | G R S D,2 S | R G P D2 P | ~G4 _2 |"
           " G P D S'2 D | P G R ~G2 R | S R S D,2 P, | D, S3 _2")
TITLE_B = ("P D S'2 S' R' | ~G'2 R' S'2 D | P D S' D P G | ~P4 _2 |"
           " G P D S'2 R' | S' D P ~G2 R | S R G P D P | ~G2 R S2 _1")
FLUTE_A = ("N, S G m G3 | P M P G m G2 | G m P N S'3 | ~N2 D P3 _1 |"
           " S' N D P M P G | m G R S3 _1 | N, S G m P N S' | S'5 _2")

SPECS = {
    'title': dict(raga='pahadi', sa=293.66, bpm=70, tala='dadra', A=TITLE_A, B=TITLE_B, drums=0.5, alap=4, harmonium=0.08, bells=False, seed=108,
                  form=[('alap', 4), ('intro', 1), ('A', 8), ('A2', 8), ('B', 8), ('still', 3), ('A', 8), ('outro', 2)], second='esraj'),
    'vraja_morning': dict(raga='deshkar', sa=277.18, bpm=72, tala='keherwa', drums=0.55, alap=3, bells=True, seed=21,
                          form=[('alap', 3), ('intro', 1), ('A', 4), ('A2', 4), ('B', 4), ('A', 4), ('inter', 2), ('still', 2), ('B2', 4), ('A', 4), ('outro', 2)]),
    'vraja_day': dict(raga='desh', sa=311.13, bpm=96, tala='keherwa', drums=0.8, cymbals='manjira', cym_vol=0.16, seed=33,
                      form=[('alap', 1), ('intro', 1), ('A', 4), ('A2', 4), ('B', 4), ('A', 4), ('inter', 4), ('still', 2), ('A2', 4), ('B2', 4), ('A', 4), ('outro', 2)]),
    'vraja_evening': dict(raga='yaman', sa=261.63, bpm=60, tala='rupak', drums=0.45, harmonium=0.09, second='esraj', seed=45,
                          form=[('alap', 4), ('intro', 1), ('A', 4), ('A2', 4), ('B', 4), ('A', 4), ('still', 2), ('B2', 4), ('A', 4), ('outro', 2)]),
    'forest': dict(raga='brindavani', sa=293.66, bpm=80, tala='dadra', drums=0.6, seed=57,
                   form=[('alap', 3), ('intro', 1), ('A', 4), ('A2', 4), ('B', 4), ('A', 4), ('inter', 4), ('still', 2), ('B2', 4), ('A2', 4), ('outro', 2)]),
    'battle': dict(raga='kirwani', sa=220.0, bpm=120, tala='teentaal', drums=0.95, kit='mridanga', lead='shehnai', second='esraj', conch=True, seed=69,
                   ostinato=True, ost_gain=0.12, tanpura_vol=0.16, hall=2.4, decay=1.8,
                   form=[('alap', 1), ('intro', 1), ('A', 2), ('A2', 2), ('B', 2), ('inter', 2), ('A', 2), ('B2', 2), ('still', 1), ('A2', 2), ('outro', 1)]),
    'rasa': dict(raga='khamaj', sa=293.66, bpm=88, tala='dadra', drums=0.8, kit='dholak', cymbals='manjira', cym_vol=0.2, seed=81,
                 form=[('alap', 2), ('intro', 1), ('A', 4), ('A2', 4), ('B', 4), ('A', 4), ('inter', 4), ('still', 2), ('A2', 4), ('B2', 4), ('A', 4), ('outro', 2)]),
    'flute_call': dict(raga='bihag', sa=311.13, bpm=60, tala='rupak', A=FLUTE_A, drums=0.0, alap=6, ostinato=False, seed=93,
                       form=[('alap', 5), ('A', 8), ('still', 2), ('B', 4), ('A2', 8), ('outro', 2)]),
    'separation': dict(raga='shivranjani', sa=261.63, bpm=56, tala='rupak', drums=0.0, lead='esraj', second='bansuri', harmonium=0.08, ostinato=False, seed=105,
                       alap_lead='bansuri', form=[('alap', 4), ('A', 4), ('A2', 4), ('still', 2), ('B', 4), ('A', 4), ('still', 2), ('B2', 4), ('outro', 2)]),
    'mathura': dict(raga='durga', sa=277.18, bpm=90, tala='teentaal', drums=0.75, lead='shehnai', bells=True, harmonium=0.07, seed=117,
                    form=[('alap', 1), ('intro', 1), ('A', 2), ('A2', 2), ('B', 2), ('A', 2), ('inter', 2), ('still', 1), ('B2', 2), ('A', 2), ('outro', 1)]),
    'dvaraka': dict(raga='hamsadhwani', sa=246.94, bpm=60, tala='keherwa', drums=0.5, kit='mridanga', harmonium=0.08, bells=True, conch=True, seed=129,
                    form=[('alap', 3), ('intro', 1), ('A', 4), ('A2', 4), ('B', 4), ('A', 4), ('still', 2), ('B2', 4), ('A', 4), ('outro', 2)]),
    'story': dict(raga='bageshree', sa=233.08, bpm=64, tala='rupak', drums=0.0, lead='esraj', second='bansuri', ostinato=False, harmonium=0.06, tanpura_vol=0.17, seed=141,
                  form=[('alap', 3), ('A', 4), ('A2', 4), ('still', 2), ('B', 4), ('A', 4), ('inter', 2), ('B2', 4), ('outro', 2)]),
}
SPECIAL = {'victory': victory, 'danger': danger, 'kirtan': kirtan}


def render(name):
    if name in SPECIAL:
        return SPECIAL[name]()
    spec = dict(SPECS[name], name=name)
    return piece(spec)


def loudness(wav):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(wav), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    txt = p.stderr
    i = txt.rfind('Integrated loudness')
    lufs = float(txt[i:].split('I:')[1].split('LUFS')[0])
    j = txt.rfind('True peak')
    peak = float(txt[j:].split('Peak:')[1].split('dBFS')[0]) if j >= 0 else 0.0
    return lufs, peak


def write(name, audio, out_dir, target=-18.0, preview=None):
    import soundfile as sf
    tmp = Path('/tmp') / f'kl_music_{name}.wav'
    a = audio / (np.abs(audio).max() + 1e-9) * 0.5
    sf.write(str(tmp), a.T, SR, subtype='FLOAT')
    lufs, _ = loudness(tmp)
    g = 10 ** ((target - lufs) / 20)
    a = S.soft_limit(a * g, 0.9)
    sf.write(str(tmp), a.T, SR, subtype='FLOAT')
    lufs2, peak = loudness(tmp)
    out = Path(out_dir) / f'{name}.ogg'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp), '-c:a', 'libvorbis', '-q:a', '2', str(out)], check=True)
    if preview:
        Path(preview).mkdir(parents=True, exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp), '-lavfi', 'showspectrumpic=s=1200x500:legend=1', str(Path(preview) / f'{name}_spec.png')], check=False)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp), '-filter_complex', 'showwavespic=s=1200x240:split_channels=1', '-frames:v', '1', str(Path(preview) / f'{name}_wave.png')], check=False)
    tmp.unlink(missing_ok=True)
    return lufs2, peak, out.stat().st_size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--out', default=str(ROOT / 'public/audio/music'))
    ap.add_argument('--preview', default='')
    ap.add_argument('--no-manifest', action='store_true')
    args = ap.parse_args()
    names = args.names or list(SPECS) + list(SPECIAL)
    man_p = ROOT / 'public/audio/manifest.json'
    man = json.loads(man_p.read_text())
    for name in names:
        audio, info = render(name)
        lufs, peak, size = write(name, audio, args.out, preview=args.preview or None)
        print(f'{name:14} {info["length"]:6.1f}s  {lufs:6.1f} LUFS  peak {peak:5.1f} dBTP  {size / 1e6:5.2f} MB', flush=True)
        man['music'][name] = info
        if not args.no_manifest:
            man_p.write_text(json.dumps(man, indent=2) + '\n')


if __name__ == '__main__':
    main()
