"""Compositions. Every track is a function returning a Song (loop-wrapped mix)."""
import numpy as np
import dsp as D
import inst as I
from inst import SA, swar_freq

_cache = {}


def cached(key, fn):
    if key not in _cache:
        _cache[key] = fn()
    return _cache[key]


class Song:
    def __init__(self, name, bpm, bars, loop=True, bpb=8, dur=None, ir='hall'):
        self.name, self.bpm, self.bars, self.bpb, self.loop = name, bpm, bars, bpb, loop
        self.spb = 60.0 / bpm
        self.dur = dur if dur else bars * bpb * self.spb
        self.m = D.Mix(self.dur, loop)
        self.ir = ir
        self.energy = {}

    # ---- low level
    def put(self, sig, beat, pan=0.0, send=0.3, gain=1.0, tag='x'):
        self.m.add(sig, beat * self.spb, pan, send, gain)
        self.energy[tag] = self.energy.get(tag, 0.0) + float(np.sum((sig * gain) ** 2))

    def at(self, sec, sig, pan=0.0, send=0.3, gain=1.0, tag='x'):
        self.put(sig, sec / self.spb, pan, send, gain, tag)

    # ---- instruments
    def phrase(self, beat, s, timbre='flute', pan=0.1, send=0.5, gain=1.0, octave=1.0,
               echoes=(), tag='lead', **kw):
        notes = I.parse(s, self.bpm, SA * octave)
        y = I.lead(notes, timbre, gain=1.0, seed=int(beat * 7), **kw)
        self.put(y, beat, pan, send, gain, tag)
        for dly, g, p in echoes:
            self.put(y, beat + dly / self.spb, p, send, gain * g, tag)

    def plucks(self, beat, s, kind='vina', pan=0.0, send=0.4, gain=1.0, octave=1.0, tag='pluck', dur=2.4):
        fn = dict(vina=I.vina, santoor=I.santoor, sitar=I.sitar_pluck)[kind]
        for i, x in enumerate(I.parse(s, self.bpm, SA * octave)):
            if not x['f']:
                continue
            y = cached((kind, round(x['f'], 2), dur), lambda: fn(x['f'], dur, seed=int(x['f'])))
            self.put(y, beat + x['t0'] / self.spb, pan, send, gain * (0.85 + 0.15 * ((i * 7) % 3) / 2), tag)

    def tanpura(self, bar0=0, nbars=None, first='P', gain=0.5, send=0.3):
        nbars = nbars if nbars is not None else self.bars - bar0
        strings = [SA * 0.75 if first == 'P' else SA * 2 / 3, SA, SA, SA * 0.5]
        pans = [-0.35, 0.3, -0.12, 0.38]
        for b in range(nbars):
            for k in range(4):
                f = strings[k]
                y = cached(('tp', round(f, 2), k % 2), lambda: I.tanpura_string(f, 7.5, seed=k % 2 + int(f)))
                self.put(y, (bar0 + b) * self.bpb + k * self.bpb / 4, pans[k], send, gain * 0.7, 'tanpura')

    def drum(self, name, beat, vel=1.0, f0=150.0, pan=0.0, send=0.18, gain=1.0, tag='drum'):
        y = cached(('dr', name, f0), lambda: I.stroke(name, f0, 1.0, seed=len(name) + int(f0)))
        self.put(y, beat, pan, send, gain * vel, tag)

    def kartal(self, beat, vel=1.0, pan=0.0, send=0.12, gain=1.0):
        v = int(vel * 10) % 3
        y = cached(('kt', v), lambda: I.kartal(1.0, seed=v + 1))
        self.put(y, beat, pan, send, gain * vel * 2.6, 'kartal')

    def manjira(self, beat, vel=1.0, ring=0.6, pan=0.0, send=0.3, gain=1.0):
        y = cached(('mj', ring), lambda: I.manjira(1.0, ring, seed=2))
        self.put(y, beat, pan, send, gain * vel * 2.0, 'manjira')

    def nagada(self, beat, vel=1.0, f=105.0, pan=0.0, send=0.25, gain=1.0):
        y = cached(('ng', f), lambda: I.nagada(1.0, f, seed=int(f)))
        self.put(y, beat, pan, send, gain * vel, 'nagada')

    def bell(self, beat, f=293.66, vel=1.0, tau=3.0, dur=5.0, pan=0.0, send=0.5, gain=1.0):
        y = cached(('bl', round(f, 1), tau, dur), lambda: I.bell(f, dur, 1.0, tau, seed=int(f)))
        self.put(y, beat, pan, send, gain * vel, 'bell')

    def cowbell(self, beat, f=780.0, vel=1.0, pan=0.0, send=0.4, gain=1.0):
        y = cached(('cb', round(f)), lambda: I.cowbell(f, 1.0, 0.8, seed=int(f)))
        self.put(y, beat, pan, send, gain * vel, 'cowbell')

    def conch(self, beat, dur=2.5, f=220.0, vel=1.0, pan=0.0, send=0.5, gain=1.0):
        y = cached(('cn', dur, f), lambda: I.conch(dur, f, 1.0, 0.7))
        self.put(y, beat, pan, send, gain * vel, 'conch')

    def harm(self, beat, notes, dur_beats, vel=1.0, pan=0.0, send=0.4, gain=1.0):
        fr = [SA * n for n in notes]
        y = I.harmonium(fr, dur_beats * self.spb, 1.0, seed=int(beat))
        self.put(y, beat, pan, send, gain * vel, 'harm')

    def bird(self, beat, kind='tweet', f=4200, pan=0.0, gain=0.4, send=0.3):
        if kind == 'tweet':
            y = np.concatenate([I.bird_tweet(f, f * 0.75, 0.1), np.zeros(int(0.05 * D.SR)),
                                I.bird_tweet(f * 1.05, f * 0.8, 0.09)])
        elif kind == 'trill':
            y = I.bird_trill(f * 0.85, 0.45, 24)
        else:
            y = I.koel(f)
        self.put(y, beat, pan, send, gain, 'birds')


def sw(*names):
    """Chord helper: ratio multipliers (relative to SA*N)."""
    return [I.SW[n[0]] * (2 if "'" in n else 1) * (0.5 if ',' in n else 1) for n in names]


# ====================================================================== tracks
def vraja_morning():
    s = Song('vraja_morning', 72, 8)
    s.tanpura(0, 8, 'P', gain=0.6)
    for b in range(64):
        s.kartal(b, 0.42 if b % 2 == 0 else 0.22, pan=-0.3 if b % 2 else 0.3, gain=0.5)
    for b in (0, 16, 32, 48):
        s.manjira(b, 0.5, 0.7, pan=0.2, gain=0.5)
    s.bell(0, 587.3, 0.5, 3.0, pan=-0.2)
    s.bell(32, 587.3, 0.4, 3.0, pan=0.2)
    for b, k, pn in ((1.5, 'tweet', -.6), (3.2, 'tweet', .5), (5.0, 'trill', -.3), (36.0, 'tweet', .6), (38.5, 'tweet', -.5)):
        s.bird(b, k, 4300 + 200 * (b % 3), pn, 0.3)
    s.harm(8, sw('S', 'P', 'S\''), 40, 0.25, send=0.6)
    P = ["G:2 R:1 G:1 P:2 G:1 R:1",
         "~D:3 P:1 G:2 ~R:1 S:1",
         "D,:1 S:1 R:2 G:1 R:1 S:1 D,:1",
         "P:1 D:1 S':2 ~D:1 P:1 G:2",
         "~R':2 S':1 D:1 P:2 ~G:1 R:1",
         "G:1 P:1 D:2 P:1 G:1 R:1 G:1",
         "~R:2 S:2 D,:2 -:2"]
    for i, p in enumerate(P):
        s.phrase(8 + 8 * i, p, 'flute', 0.1, 0.5, 1.0, vib_depth=12, breath=0.1)
    return s


def vraja_day():
    s = Song('vraja_day', 96, 10)
    KEH = [('dha', 1.0), ('ge', 0.45), ('na', 0.8), ('ti', 0.5), ('na', 0.75), ('ka', 0.5), ('dhin', 0.8), ('na', 0.7)]
    for bar in range(10):
        for i, (nm, v) in enumerate(KEH):
            s.drum(nm, bar * 8 + i, v, 170.0, send=0.15, gain=0.9)
            if i in (1, 3, 5, 7):
                s.drum('ti', bar * 8 + i + 0.5, 0.35, 170.0, pan=0.2, send=0.1, gain=0.7)
            s.kartal(bar * 8 + i, 0.55 if i % 2 == 0 else 0.3, pan=-0.35, gain=0.7)
            s.kartal(bar * 8 + i + 0.5, 0.22, pan=-0.2, gain=0.6)
    s.tanpura(0, 10, 'P', gain=0.4)
    for bar in range(0, 10, 2):
        s.harm(bar * 8, sw('S', 'P', 'G'), 15.5, 0.35, send=0.5)
    P = ["S:0.5 R:0.5 G:1 R:1 S:1 R:1 G:0.5 m:0.5 P:2",
         "P:0.5 D:0.5 P:1 m:1 G:1 R:1 G:0.5 R:0.5 S:2",
         "G:0.5 m:0.5 P:0.5 D:0.5 n:1 D:1 P:1 -:0.5 D:0.5 P:0.5 m:0.5 G:1",
         "S':1 n:0.5 D:0.5 P:1 D:1 m:1 P:0.5 G:0.5 R:2"]
    P5 = "~P:2 ~G:1 R:1 S:2 -:2"
    order = [P[0], P[1], P[2], P[3], P[0], P[2], P[3], P[1], P5]
    for i, p in enumerate(order):
        s.phrase(8 + 8 * i, p, 'flute', 0.15, 0.4, 0.95, vib_depth=9, breath=0.12)
    # playful answer plucks on beat 6-8 of odd bars
    for bar in (2, 4, 6, 8):
        s.plucks(bar * 8 + 6, "G:0.5 R:0.5 S:1", 'santoor', -0.3, 0.3, 0.5, octave=2.0, dur=1.6)
    return s


def vraja_evening():
    s = Song('vraja_evening', 60, 6)
    s.tanpura(0, 6, 'P', gain=0.6)
    s.bell(0, 440, 0.55, 4.5, dur=7.0, pan=-0.15)
    s.bell(24, 440, 0.45, 4.5, dur=7.0, pan=0.15)
    r = D.rng(5)
    for k in range(19):
        b = 2.0 + k * 2.4 + r.uniform(-0.6, 0.6)
        s.cowbell(b, float(r.choice([640, 700, 760, 820])), float(r.uniform(0.12, 0.35)), float(r.uniform(-.8, .8)), 0.45, 0.8)
    P = ["N,:1 R:1 G:2 M:1 G:1 R:1 G:1",
         "~P:2 M:1 G:1 ~R:2 S:1 N,:1",
         "~D:2 P:1 M:1 G:2 M:1 G:1",
         "N:2 D:1 P:1 ~M:2 G:1 R:1",
         "S':3 N:1 D:1 P:1 M:1 G:1"]
    for i, p in enumerate(P):
        s.phrase(8 + 8 * i, p, 'flute', 0.05, 0.6, 1.0, vib_depth=15, vib_rate=5.0, breath=0.12)
    s.harm(16, sw('S', 'P', 'S\''), 28, 0.28, send=0.6)
    return s


def forest():
    s = Song('forest', 80, 8)
    s.tanpura(0, 8, 'P', gain=0.4)
    r = D.rng(21)
    scale = ["S", "R", "G", "P", "D", "S'", "R'", "G'"]
    for k in range(11):
        b0 = 3 + k * 5.6 + r.uniform(-1, 1)
        n = int(r.integers(3, 6))
        idx = int(r.integers(0, 4))
        t = 0.0
        for j in range(n):
            tok = scale[(idx + j * int(r.choice([1, 2]))) % len(scale)]
            f = swar_freq(tok) * (2 if j % 2 == 0 else 1) * 1.0
            y = cached(('fs', round(f, 1)), lambda: I.santoor(f, 2.2, seed=int(f)))
            s.put(y, b0 + t, float(r.uniform(-0.7, 0.7)), 0.6, 0.45, 'santoor')
            t += float(r.uniform(0.25, 0.7))
    s.phrase(6, "~G:2 R:1 S:1 ~D,:3", 'flute_soft', 0.2, 0.7, 1.0, vib_depth=10, breath=0.14)
    s.phrase(24, "P:1 G:1 ~R:3 S:2", 'flute_soft', -0.2, 0.7, 1.0, vib_depth=10, breath=0.14)
    s.phrase(42, "~D:2 P:1 G:1 ~R:2 S:3", 'flute_soft', 0.25, 0.7, 1.0, vib_depth=10, breath=0.14)
    s.phrase(56, "G:1 ~P:2 D:1 ~S':3", 'flute_soft', -0.25, 0.7, 0.9, vib_depth=10, breath=0.14)
    for b, k, p in ((1, 'koel', -.7), (30, 'koel', .7), (11, 'tweet', .6), (14, 'tweet', -.4), (18.5, 'trill', .5),
                    (33, 'tweet', -.7), (36, 'trill', .3), (47, 'tweet', .7), (52, 'tweet', -.5), (60.5, 'trill', -.6)):
        s.bird(b, k, 700 if k == 'koel' else float(r.uniform(3600, 5200)), p, 0.35 if k != 'koel' else 0.3, 0.45)
    s.bell(0, 880, 0.15, 3.0, pan=0.3)
    return s


def danger():
    s = Song('danger', 100, 10)
    n = s.m.n
    L = s.dur
    for f, v in ((SA / 2, 0.8), (SA * 0.75, 0.6), (SA / 4 * 1.0, 0.35)):
        y = I.drone_pad(f, L, v, loop=True)
        s.at(0, y, 0.0, 0.2, 1.0, 'drone')
    # slow-moving dissonant string pad: komal Re over Sa
    s.harm(32, [2 * 16 / 15, 2 * 1.0], 15, 0.2, send=0.7)
    s.harm(48, [2 * 16 / 15, 2 * 4 / 3], 15, 0.2, send=0.7)
    # rumbles
    for b in (0, 24, 48, 72):
        z = D.bandpass(D.noise(int(5.5 * D.SR), b + 3), 28, 190, 2)
        t = np.arange(len(z)) / D.SR
        z *= D.smooth(t / 2.5) * D.smooth((5.5 - t) / 2.0)
        z = z / z.std() * 0.3
        s.at(b * s.spb, z, 0.0, 0.2, 0.7, 'rumble')
    for bar in range(10):
        pat = [('dha', 1.15), ('ge', 0.5), ('na', 0.85), ('ge', 0.6), ('dha', 1.0), ('ge', 0.5), ('na', 0.8), ('ge', 0.75)]
        for i, (nm, v) in enumerate(pat):
            s.drum(nm, bar * 8 + i, v, 120.0, pan=0.0, send=0.3, gain=1.0)
        s.drum('ge', bar * 8 + 7.5, 0.5, 120.0, send=0.3)
        s.drum('thom', bar * 8 + 3.5, 0.5, 120.0, pan=0.3, send=0.3)
        s.nagada(bar * 8, 1.0, 62.0, send=0.3, gain=0.9)
        s.nagada(bar * 8 + 4, 0.8, 62.0, send=0.3, gain=0.9)
        if bar >= 2:
            for i in range(16):
                s.kartal(bar * 8 + i * 0.5, 0.18 if i % 2 else 0.28, pan=0.35, gain=0.6)
    M = ["S,:1 r,:1 S,:2 -:1 r,:1 G,:1 r,:1",
         "m,:1 G,:1 r,:2 -:1 S,:1 r,:1 S,:1"]
    for bar in range(2, 10):
        m = M[bar % 2] if bar < 6 else "r:2 S:1 r:1 -:1 d,:1 P,:1 d,:1"
        s.phrase(bar * 8, m, 'reed', -0.1, 0.5, 0.65, octave=1.0, vib_depth=22, breath=0.15)
    s.conch(0, 2.5, 146.8 * 1.5, 0.55, send=0.6)
    return s


def battle():
    s = Song('battle', 120, 12)
    for bar in range(12):
        B = bar * 8
        pat = [('dha', 1.15), ('na', 0.7), ('dha', 0.8), ('na', 0.6), ('dha', 1.0), ('na', 0.7), ('ge', 0.85), ('ti', 0.6)]
        for i, (nm, v) in enumerate(pat):
            s.drum(nm, B + i, v, 170.0, send=0.18, gain=1.0)
        s.drum('ge', B + 3.5, 0.6, 170.0)
        s.drum('na', B + 6.5, 0.5, 170.0, pan=0.2)
        s.drum('ti', B + 7.5, 0.5, 170.0, pan=-0.2)
        s.nagada(B, 1.0, 85.0, gain=0.9)
        s.nagada(B + 4, 0.9, 85.0, gain=0.9)
        s.nagada(B + 2, 0.45, 110.0, gain=0.8)
        s.nagada(B + 6, 0.5, 110.0, gain=0.8)
        if bar % 4 == 3:
            for k in range(8):
                s.drum('na', B + 6 + k * 0.25, 0.35 + 0.08 * k, 170.0, pan=0.0)
        for i in range(16):
            s.kartal(B + i * 0.5, 0.55 if i % 2 == 0 else 0.32, pan=0.3 if i % 2 else -0.3, gain=0.6)
        # driving bass plucks
        for i in range(8):
            f = SA / 2 * (1.5 if i in (3, 7) else 1.0)
            y = cached(('bs', f), lambda: I.vina(f, 1.0, seed=3))
            s.put(y, B + i, 0, 0.1, 0.9 if i % 4 == 0 else 0.6, 'bass')
            if i % 2 == 1:
                s.put(y, B + i + 0.5, 0, 0.1, 0.4, 'bass')
    s.conch(0, 2.5, 220.0, 0.7)
    s.conch(48, 2.5, 220.0, 0.7)
    s.conch(80, 2.5, 220.0, 0.7)
    H = ["S:1 S:0.5 R:0.5 G:1 m:1 P:2 m:0.5 G:0.5 R:1",
         "P:1 P:0.5 D:0.5 P:1 m:1 G:1 R:0.5 G:0.5 m:1 G:1",
         "S':1 n:0.5 D:0.5 P:2 m:0.5 P:0.5 D:0.5 P:0.5 m:1 G:1",
         "S':2 ~R':1 S':1 n:1 D:1 P:2"]
    order = [H[0], H[1], H[0], H[1], H[2], H[3], H[2], H[3], H[0]]
    for i, p in enumerate(order):
        s.phrase(16 + 8 * i, p, 'flute', 0.1, 0.35, 1.0, vib_depth=8, breath=0.16, att=0.03)
        if i >= 4:
            s.phrase(16 + 8 * i, p, 'reed', -0.25, 0.3, 0.45, octave=0.5, vib_depth=6, breath=0.1, att=0.03)
    s.phrase(88, "S':2 P:1 m:1 G:1 R:1 S:2", 'flute', 0.1, 0.4, 1.0, vib_depth=8, att=0.03)
    return s


def rasa():
    s = Song('rasa', 88, 10)
    KEH = [('dha', 1.15), ('ge', 0.5), ('na', 0.85), ('ti', 0.5), ('na', 0.8), ('ka', 0.5), ('dhin', 0.85), ('na', 0.7)]
    for bar in range(10):
        B = bar * 8
        for i, (nm, v) in enumerate(KEH):
            s.drum(nm, B + i, v, 175.0, send=0.18, gain=1.0)
            s.kartal(B + i, 0.7 if i % 2 == 0 else 0.42, pan=-0.35 if i % 2 else 0.35, gain=0.75)
            s.kartal(B + i + 0.5, 0.25, pan=0.0, gain=0.6)
            if i in (3, 7):
                s.drum('ti', B + i + 0.5, 0.4, 175.0, pan=0.3)
        s.manjira(B, 0.8, 0.9, pan=0.25, gain=0.7)
        s.manjira(B + 4, 0.4, 0.4, pan=-0.25, gain=0.6)
    s.tanpura(0, 10, 'P', gain=0.4)
    chords = [('S', 'P', 'G'), ('S', 'P', "S'"), ('S', 'm', 'D'), ('S', 'P', 'G')]
    for bar in range(10):
        c = chords[bar % 4]
        s.harm(bar * 8, [x * 1 for x in sw(*c)], 7.8, 0.4, pan=0.0, send=0.5)
    P = ["G:1.5 m:0.5 P:1 D:1 P:1.5 m:0.5 G:1 R:1",
         "P:1.5 D:0.5 S':1 R':1 S':1.5 n:0.5 D:1 P:1",
         "D:1.5 P:0.5 m:1 G:1 R:1.5 G:0.5 S:2",
         "G:0.5 m:0.5 P:1 D:1 n:1 S':1.5 n:0.5 D:1 P:1",
         "~P:2 m:1 G:1 R:1 G:1 S:2"]
    order = [P[0], P[1], P[2], P[3], P[0], P[1], P[3], P[2], P[4]]
    for i, p in enumerate(order):
        s.phrase(8 + 8 * i, p, 'flute', 0.1, 0.4, 1.0, vib_depth=9, breath=0.12, att=0.04)
    for bar in (2, 4, 6):
        s.plucks(bar * 8 + 4, "P:0.5 D:0.5 S':1 D:1 P:1", 'santoor', -0.35, 0.3, 0.45, octave=2.0, dur=1.6)
    return s


def kirtan():
    s = Song('kirtan', 92, 10)
    KEH = [('dha', 1.15), ('ge', 0.5), ('na', 0.85), ('ti', 0.55), ('na', 0.8), ('ka', 0.5), ('dhin', 0.9), ('na', 0.75)]
    for bar in range(10):
        B = bar * 8
        for i, (nm, v) in enumerate(KEH):
            s.drum(nm, B + i, v, 160.0, send=0.2, gain=1.0)
            s.kartal(B + i, 0.75 if i % 2 == 0 else 0.5, pan=-0.3 if i % 2 else 0.3, gain=0.85)
            s.kartal(B + i + 0.5, 0.35, pan=0.0, gain=0.7)
        s.drum('ge', B + 3.5, 0.5, 160.0)
        s.drum('ge', B + 7.5, 0.55, 160.0)
        s.manjira(B, 0.7, 0.5, pan=0.3, gain=0.5)
    # drone chord
    for bar in range(0, 10, 2):
        s.harm(bar * 8, sw('S', 'P'), 15.6, 0.3, send=0.4, gain=1.0)
    C = [("G:1 G:0.5 P:0.5 D:1 P:1", "G:1 R:0.5 G:0.5 R:1 S:1"),
         ("P:1 P:0.5 D:0.5 S':1 D:1", "P:1 m:0.5 P:0.5 G:1 R:1"),
         ("S':1 S':0.5 R':0.5 G':1 R':1", "S':1 D:0.5 P:0.5 G:1 S:1")]
    plan = [0, 0, 1, 1, 2, 2, 0, 1, 2, 0]
    for bar in range(1, 10):
        c, r = C[plan[bar]]
        B = bar * 8
        s.phrase(B, c, 'harm', -0.2, 0.3, 1.0, vib_depth=0, att=0.03)
        s.phrase(B + 4, r, 'harm', 0.2, 0.3, 0.8, octave=2.0, vib_depth=0, att=0.03)
        s.phrase(B + 4, r, 'flute', 0.3, 0.35, 0.8, octave=1.0, vib_depth=7, att=0.03)
    # bar 0: pickup call
    s.phrase(0, "S:1 S:0.5 R:0.5 G:1 R:1 G:1 P:1 G:1 R:1", 'harm', -0.2, 0.3, 0.8, vib_depth=0, att=0.03)
    return s


def flute_call():
    s = Song('flute_call', 60, 6)
    s.tanpura(0, 6, 'P', gain=0.3, send=0.5)
    ph = [(1, "~G:2 ~R:1 ~S:2 ~N,:1.5 ~R:1.5"),
          (10, "~G:1.5 ~M:1.5 ~G:1 ~P:3 ~M:1 ~G:1 ~R:1"),
          (22, "~D:2 ~P:1 ~M:1 ~G:2 ~M:1 ~G:1 ~R:2 ~S:2"),
          (36, "~M:1 ~P:1 ~D:1.5 ~N:1.5 ~S':3 ~N:1 ~D:1 ~P:1")]
    for b, p in ph:
        s.phrase(b, p, 'flute', 0.0, 0.9, 1.0, vib_depth=18, vib_rate=5.0, breath=0.14, att=0.12, rel=0.5,
                 echoes=((0.8, 0.28, -0.6), (1.6, 0.14, 0.6)))
    return s


def separation():
    s = Song('separation', 56, 6)
    s.tanpura(0, 6, 'P', gain=0.4, send=0.5)
    ph = [(1, "~g:2 ~r:2 ~S:3 ~n,:2"),
          (11, "m:1 ~g:2 ~m:2 ~P:3 ~d:2 ~P:2"),
          (24, "~d:3 ~P:1 ~m:2 ~g:2 ~r:2 ~S:4"),
          (39, "~g:1.5 ~m:1.5 ~P:2 ~g:1.5 ~r:1.5")]
    for b, p in ph:
        s.phrase(b, p, 'flute', 0.0, 0.8, 1.0, vib_depth=24, vib_rate=4.8, breath=0.2, att=0.15, rel=0.6,
                 echoes=((1.2, 0.2, -0.5),))
    s.harm(24, [1.0, 1.5], 22, 0.15, send=0.8)
    return s


def mathura():
    s = Song('mathura', 90, 10)
    for bar in range(10):
        B = bar * 8
        pat = [(105, 1.0), (140, 0.5), (105, 0.65), (140, 0.5), (105, 0.9), (140, 0.5), (105, 0.65), (140, 0.5)]
        for i, (f, v) in enumerate(pat):
            s.nagada(B + i, v * (1.0 if f < 120 else 1.7), f, pan=-0.2 if f > 120 else 0.2, send=0.3, gain=1.0)
        for k in range(4):
            s.nagada(B + 7 + k * 0.25, 0.35 + 0.1 * k, 140, send=0.3)
        s.nagada(B + 3.5, 0.3, 140)
        s.manjira(B, 0.9, 1.0, pan=0.3, gain=0.7)
        s.manjira(B + 4, 0.5, 0.4, pan=-0.3, gain=0.5)
        for i in range(8):
            s.kartal(B + i, 0.7 if i % 2 == 0 else 0.5, pan=0.4, gain=0.8)
    y = I.drone_pad(SA / 2, s.dur, 1.0, loop=True)
    s.at(0, y, 0, 0.2, 0.8, 'drone')
    y = I.drone_pad(SA * 0.75, s.dur, 1.0, loop=True)
    s.at(0, y, 0, 0.2, 0.5, 'drone')
    for bar in range(10):
        c = [('S', 'P', "S'"), ('S', 'm', "S'"), ('S', 'P', "G'"), ('S', 'P', "S'")][bar % 4]
        s.harm(bar * 8, sw(*c), 7.8, 0.45, send=0.5)
    M = ["S:2 R:1 G:1 P:2 G:1 R:1",
         "G:1 m:1 P:2 D:1 P:1 m:1 G:1",
         "P:1 D:1 N:1 S':2 N:1 D:1 P:1",
         "S':2 N:1 D:1 P:1 m:1 G:1 R:1",
         "G:1 R:1 S:2 ~N,:1 ~D,:1 S:2"]
    order = [M[0], M[1], M[2], M[3], M[0], M[1], M[2], M[3], M[4]]
    s.phrase(0, "S:1 P:1 S':2 -:1 P:1 S':2", 'reed', 0.0, 0.4, 0.9, vib_depth=12, att=0.03)
    for i, p in enumerate(order):
        s.phrase(8 + 8 * i, p, 'reed', 0.0, 0.4, 0.9, vib_depth=14, vib_rate=5.5, att=0.05, breath=0.1)
    s.conch(0, 2.5, 220.0, 0.4, send=0.6)
    return s


def dvaraka():
    s = Song('dvaraka', 60, 6)
    s.tanpura(0, 6, 'P', gain=0.5, send=0.5)
    n = s.m.n
    # ocean wash: periodic noise, swells with integer cycles per loop
    sr = D.SR
    low = D.pnoise(n, lambda f: 1 / np.sqrt(f + 30) * (f > 40) * (f < 1200), 31)
    hi = D.pnoise(n, lambda f: (f > 1500) * (f < 7000) * 1.0 / (1 + f / 3000), 32)
    t = np.arange(n) / n
    sw1 = 0.5 + 0.5 * np.sin(2 * np.pi * 5 * t + 0.4)
    sw2 = 0.5 + 0.5 * np.sin(2 * np.pi * 5 * t + 1.1)
    wash = low * (0.25 + 0.75 * sw1 ** 1.5) * 0.12 + hi * (sw2 ** 3) * 0.05
    s.m.L += wash
    s.m.R += np.roll(wash, int(0.07 * sr))
    s.energy['ocean'] = float(np.sum(wash ** 2)) * 2
    s.bell(0, 330, 0.3, 4.0, dur=7.0, pan=-0.2)
    s.bell(24, 330, 0.25, 4.0, dur=7.0, pan=0.2)
    arps = [["S", "G", "P", "N", "S'", "N", "P", "G"],
            ["R", "M", "D", "S'", "R'", "S'", "D", "M"],
            ["S", "G", "P", "N", "S'", "N", "P", "G"],
            ["N,", "R", "G", "D", "N", "D", "G", "R"]]
    for bar in range(6):
        for h in range(2):
            a = arps[(2 * bar + h) % 4]
            for j, tok in enumerate(a):
                f = swar_freq(tok) * (1 if bar % 2 == 0 else 1)
                y = cached(('ds', round(f, 1)), lambda: I.santoor(f, 2.4, seed=int(f)))
                s.put(y, bar * 8 + h * 4 + j * 0.5, -0.5 + 0.14 * j, 0.55, 0.38 + 0.1 * (j % 4 == 0), 'santoor')
    P = ["S:2 G:1 ~P:2 ~M:1 G:1 ~R:1",
         "G:1 P:1 N:2 ~S':2 N:1 D:1",
         "~M:2 G:1 R:1 ~S:3 -:1",
         "P:1 M:1 G:2 ~M:1 ~P:2 ~G:1"]
    for i, p in enumerate(P):
        s.plucks(8 + 12 * i % 40, p, 'vina', 0.2, 0.6, 0.9, dur=2.8, octave=1.0)
    s.harm(0, [1.0, 1.5, 2.0], 44, 0.18, send=0.8)
    return s


def story():
    s = Song('story', 64, 6, ir='room')
    s.tanpura(0, 6, 'P', gain=0.7, send=0.25)
    ph = [(2, "S:1 R:1 g:2 m:1 g:1 R:2"),
          (12, "m:1 P:2 g:1 m:1 R:1 S:2"),
          (22, "P:1 n:1 D:1 P:1 m:2 g:1 R:1"),
          (32, "S:2 R:1 g:1 R:1 S:1 n,:2"),
          (40, "g:1 m:1 P:2 m:1 g:1 S:2")]
    for b, p in ph:
        s.plucks(b, p, 'sitar', 0.1, 0.35, 0.85, dur=2.4)
    for b in (0, 24):
        s.bell(b, 587.3, 0.12, 2.5, pan=0.3, send=0.4)
    return s


def title():
    s = Song('title', 72, 10)
    s.tanpura(0, 10, 'P', gain=0.55, send=0.4)
    s.bell(0, 587.3, 0.45, 4.0, dur=7.0, pan=-0.2)
    s.bell(72, 587.3, 0.45, 4.0, dur=7.0, pan=0.2)
    P = ["~G:2 R:1 G:1 ~M:2 G:1 R:1",
         "~P:3 M:1 G:2 ~R:1 S:1",
         "~G:2 M:1 P:1 ~D:2 P:1 M:1",
         "~G:2 M:1 G:1 ~R:2 S:1 N,:1",
         "~D:2 P:1 D:1 ~N:2 D:1 N:1",
         "~S':4 N:1 D:1 ~P:2",
         "~M:2 P:1 D:1 ~N:2 S':1 R':1",
         "~G':3 R':1 S':1 N:1 ~D:2",
         "~P:2 M:1 G:1 ~R:2 ~S:2"]
    for i, p in enumerate(P):
        B = 8 + 8 * i
        s.phrase(B, p, 'flute', 0.0, 0.6, 1.0, vib_depth=15, vib_rate=5.2, breath=0.11, att=0.1, rel=0.35)
        if i >= 4:
            s.phrase(B, p, 'flute_soft', 0.0, 0.7, 0.3, octave=0.5, vib_depth=10, att=0.12, echoes=((0.5, 0.5, 0.0),))
    # santoor arps from bar 3
    arp = ["S", "G", "P", "G", "M", "D", "P", "M"]
    for bar in range(3, 10):
        for j in range(16):
            tok = (arp if bar % 2 else ["S", "R", "G", "M", "P", "M", "G", "R"])[j % 8]
            f = swar_freq(tok) * (1 if j % 8 < 4 else 2) * 0.5 * 2
            y = cached(('ts', round(f, 1)), lambda: I.santoor(f, 2.2, seed=int(f)))
            s.put(y, bar * 8 + j * 0.5, -0.4 + 0.05 * (j % 16), 0.55, 0.2 if j % 2 else 0.3, 'santoor')
    for bar in range(4, 10):
        c = [('S', 'P', 'G'), ('S', 'P', 'M'), ('S', 'D', 'G'), ('S', 'P', "S'")][bar % 4]
        s.harm(bar * 8, sw(*c), 7.9, 0.3, send=0.6)
    for bar in range(5, 10):
        B = bar * 8
        for i, (nm, v) in enumerate([('ge', .8), ('ti', .3), ('na', .5), ('ti', .3), ('thom', .6), ('ti', .3), ('na', .5), ('ti', .3)]):
            s.drum(nm, B + i, v, 150.0, send=0.3, gain=0.7)
        for i in range(8):
            s.kartal(B + i, 0.3 if i % 2 == 0 else 0.18, pan=0.3, gain=0.6)
    return s


def victory():
    s = Song('victory', 96, 0, loop=False, dur=7.0)
    s.at(0.0, I.conch(2.0, 220.0, 1.0, 0.5), 0.0, 0.5, 0.9, 'conch')
    s.at(0.0, I.bell(293.66, 4.5, 1.0, 2.5, seed=4), -0.1, 0.5, 0.7, 'bell')
    notes = "S:0.25 R:0.25 G:0.25 P:0.25 D:0.25 S':0.25 R':0.25 G':0.25 P':0.5 G':0.25 R':0.25 ~S':2.5"
    y = I.lead(I.parse(notes, 96, SA), 'flute', vib_depth=14, breath=0.08, att=0.03, seed=3)
    s.at(1.4, y, 0.1, 0.5, 1.0, 'lead')
    for k, tok in enumerate(["S'", "P", "G'", "S"]):
        f = swar_freq(tok)
        s.at(3.5 + k * 0.05, I.santoor(f * (2 if k < 3 else 1), 2.5, seed=k), -0.3 + 0.2 * k, 0.5, 0.6, 'santoor')
    s.at(3.5, I.harmonium([SA * 2, SA * 3, SA * 5], 2.2, 1.0), 0.0, 0.5, 0.6, 'harm')
    s.at(3.5, I.bell(587.3, 3.2, 1.0, 2.0, seed=9), 0.15, 0.5, 0.6, 'bell')
    for k, tm in enumerate((1.4, 1.55, 1.7)):
        s.at(tm, I.bell(1174.6, 1.5, 1.0, 0.8, seed=k), 0.3, 0.5, 0.25, 'bell')
    return s


TRACKS = dict(vraja_morning=vraja_morning, vraja_day=vraja_day, vraja_evening=vraja_evening, forest=forest,
              danger=danger, battle=battle, rasa=rasa, kirtan=kirtan, flute_call=flute_call,
              separation=separation, mathura=mathura, dvaraka=dvaraka, story=story, title=title,
              victory=victory)
