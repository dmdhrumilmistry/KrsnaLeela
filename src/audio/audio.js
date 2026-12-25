// The sound of Vraja.
//   music     the score (public/audio/music/*.ogg), one piece at a time,
//             crossfaded, looping as public/audio/manifest.json says
//   sfx       recorded effects (public/audio/sfx/*.ogg) by the story's names
//   ambience  loops under everything: birds, water, wind, night, rain, fire
//   foley     synthesized in the browser at load (synth.js): footsteps on
//             earth and grass, splashes, landings, lowing, bells, wind rush
// Volumes come from the settings (state.js).

import { SOUNDS, SR } from './synth.js';

const BASE = import.meta.env.BASE_URL + 'audio/';

/** Work the synthesized sounds out in the background; resolves to { name: channels }. */
function synthesize() {
  const bank = {};
  const here = async () => {
    for (const [name, make] of Object.entries(SOUNDS)) if (!bank[name]) { bank[name] = make(); await new Promise((r) => setTimeout(r, 0)); }
    return bank;
  };
  return new Promise((resolve) => {
    try {
      const w = new Worker(new URL('./synth.worker.js', import.meta.url), { type: 'module' });
      w.onmessage = ({ data }) => { if (data.done) { w.terminate(); resolve(bank); } else bank[data.name] = data.ch; };
      w.onerror = () => { w.terminate(); resolve(here()); };
    } catch { resolve(here()); }
  });
}

const FOLEY = ['moo', 'bleat', 'peacock', 'bell', 'bellLow', 'conch', 'whip', 'thud', 'splash', 'step', 'stepSoft', 'scrape', 'chirp', 'koel', 'grunt', 'cry'];
// Story effect names that the synthesizer can stand in for until the files load.
const STAND_IN = { cow_moo: 'moo', calf_moo: 'bleat', temple_bell: 'bellLow', chime: 'bell', conch: 'conch', whoosh: 'whip', splash: 'splash', step_grass: 'stepSoft', step_dirt: 'step', peacock: 'peacock' };

// Names the story uses for sounds that are recorded under another name.
const ALIAS = { chapter_end: 'temple_bell', heart: 'affinity_up', love: 'affinity_up', surprise: 'gasp', pop: 'ui_hover', bell: 'cow_bell', drum: 'drum_dha', flute: 'chime', thud: 'rumble', laugh: 'laugh_child', moo: 'cow_moo' };

export class Audio {
  constructor(settings = {}) {
    this.ctx = null;
    this.settings = settings;
    this.bufs = new Map();     // url -> Promise<AudioBuffer>
    this.current = null;       // { name, src, gain }
    this.want = null;          // the piece asked for before the sound could start
    this.amb = new Map();      // name -> { src, gain, vol }
    this.ready = false;
    this.manifest = fetch(BASE + 'manifest.json').then((r) => r.json()).catch(() => ({ music: {} }));
    this.manifest.then((m) => { this.man = m; });
    this.bank = synthesize();
    this.duck = 1;
  }

  get on() { return (this.settings.sfx ?? 0.9) > 0.001; }
  get musicOn() { return (this.settings.music ?? 0.8) > 0.001; }

  /** Call from a touch, click or key: browsers allow no sound before one. */
  start() {
    if (this.ctx) return this.wake();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.ambBus = ctx.createGain();
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.ambBus.connect(this.master);
    // A shared hall for the effects.
    this.verb = ctx.createConvolver();
    const n = Math.floor(2.2 * ctx.sampleRate), hall = ctx.createBuffer(2, n, ctx.sampleRate);
    for (const c of [0, 1]) { const d = hall.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    this.verb.buffer = hall;
    const vg = ctx.createGain();
    vg.gain.value = 0.25;
    this.verb.connect(vg).connect(this.sfxBus);
    this.applyVolumes();
    this.bank.then((bank) => {
      const buf = (name) => {
        const ch = bank[name], b = ctx.createBuffer(ch.length, ch[0].length, SR);
        ch.forEach((d, i) => b.getChannelData(i).set(d));
        return b;
      };
      this.shots = Object.fromEntries(FOLEY.filter((k) => bank[k]).map((k) => [k, buf(k)]));
      // Wind, shaped live by speed.
      const w = ctx.createBufferSource();
      w.buffer = buf('noise');
      w.loop = true;
      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 400;
      this.windFilter.Q.value = 0.7;
      this.windGain = ctx.createGain();
      this.windGain.gain.value = 0;
      w.connect(this.windFilter).connect(this.windGain).connect(this.ambBus);
      w.start();
      this.ready = true;
      this.bank = null;
    });
    if (this.want != null) { const w = this.want; this.want = null; this.music(w); }
    for (const [name, a] of this.amb) if (!a.src) this.ambience(name, true, a.vol);
    this.wake();
    document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else this.wake(); });
    for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, () => this.wake(), { capture: true, passive: true });
  }

  wake() { if (this.ctx && this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => {}); }

  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, s = this.settings;
    this.musicBus.gain.setTargetAtTime((s.music ?? 0.8) * 0.75 * this.duck, t, 0.3);
    this.sfxBus.gain.setTargetAtTime((s.sfx ?? 0.9) * 1.1, t, 0.1);
    this.ambBus.gain.setTargetAtTime((s.sfx ?? 0.9) * 0.6, t, 0.3);
  }

  /** Music a little lower (dialogue), or back. */
  setDuck(k) { if (Math.abs(k - this.duck) > 0.01) { this.duck = k; this.applyVolumes(); } }

  load(url) {
    if (!this.bufs.has(url)) {
      this.bufs.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.arrayBuffer(); })
        .then((b) => new Promise((res, rej) => this.ctx.decodeAudioData(b, res, rej))).catch((e) => { console.warn('sound', url, e?.message ?? e); return null; }));
    }
    return this.bufs.get(url);
  }

  /** Play a piece of the score ('' or null: silence), crossfading. */
  async music(name, fade = 2.4) {
    name = name || '';
    if (!this.ctx) { this.want = name; return; }
    if (this.current?.name === name) return;
    const old = this.current;
    const t = this.ctx.currentTime;
    if (old) { old.gain.gain.cancelScheduledValues(t); old.gain.gain.setValueAtTime(old.gain.gain.value, t); old.gain.gain.linearRampToValueAtTime(0, t + fade); try { old.src.stop(t + fade + 0.1); } catch { /* */ } }
    this.current = name ? { name } : null;
    if (!name) return;
    const mine = this.current;
    const [buf, man] = await Promise.all([this.load(BASE + 'music/' + name + '.ogg'), this.manifest]);
    if (this.current !== mine || !buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = man?.music?.[name]?.loop ?? true;
    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(1, now + fade);
    src.connect(g).connect(this.musicBus);
    src.start();
    mine.src = src; mine.gain = g; mine.t0 = now; mine.len = buf.duration;
  }

  /** Tempo and loop of a piece, from the manifest (null if not known yet). */
  musicInfo(name) { return this.man?.music?.[name ?? this.current?.name] ?? null; }
  /** Seconds into the piece playing now (null when none). */
  musicTime() {
    const c = this.current;
    if (!c?.src || !this.ctx) return null;
    const t = this.ctx.currentTime - c.t0;
    return c.len ? t % c.len : t;
  }

  /** A recorded effect by its story name (falls back to the synthesized foley). */
  sfx(name, vol = 1, rate = 1) {
    if (!this.ctx || !name) return;
    name = ALIAS[name] ?? name;
    if (this.shots?.[name] && !STAND_IN[name] && !this.bufs.has(BASE + 'sfx/' + name + '.ogg')) { this.play(name, vol, rate); return; }
    const url = BASE + 'sfx/' + name + '.ogg';
    const p = this.load(url);
    let done = false;
    p.then((buf) => {
      done = true;
      if (!buf) { if (STAND_IN[name]) this.play(STAND_IN[name], vol, rate); return; }
      const s = this.ctx.createBufferSource();
      s.buffer = buf;
      s.playbackRate.value = rate;
      const g = this.ctx.createGain();
      g.gain.value = vol;
      s.connect(g).connect(this.sfxBus);
      const v = this.ctx.createGain();
      v.gain.value = 0.12;
      g.connect(v).connect(this.verb);
      s.start();
    });
    void done;
  }

  /** Warm the cache with effects that will be wanted soon. */
  preload(names) { if (this.ctx) for (const n of names) this.load(BASE + 'sfx/' + n + '.ogg'); }

  /** A loop under everything: on or off, faded. */
  async ambience(name, on = true, vol = 0.6) {
    const a = this.amb.get(name);
    if (!this.ctx) { if (on) this.amb.set(name, { vol }); else this.amb.delete(name); return; }
    const t = this.ctx.currentTime;
    if (!on) {
      if (a?.gain) { a.gain.gain.setTargetAtTime(0, t, 0.6); const s = a.src; setTimeout(() => { try { s.stop(); } catch { /* */ } }, 3500); }
      this.amb.delete(name);
      return;
    }
    if (a?.src) { a.gain.gain.setTargetAtTime(vol, t, 0.6); a.vol = vol; return; }
    const entry = { vol };
    this.amb.set(name, entry);
    const buf = await this.load(BASE + 'sfx/' + name + '.ogg');
    if (!buf || this.amb.get(name) !== entry) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.8);
    src.connect(g).connect(this.ambBus);
    src.start(0, Math.random() * buf.duration);
    entry.src = src; entry.gain = g;
  }

  stopAmbience() { for (const k of [...this.amb.keys()]) this.ambience(k, false); }

  /** A synthesized foley sound. */
  play(name, gain = 1, rate = 1) {
    if (!this.ready || !this.shots?.[name]) return;
    const s = this.ctx.createBufferSource();
    s.buffer = this.shots[name];
    s.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    s.connect(g).connect(this.sfxBus);
    const v = this.ctx.createGain();
    v.gain.value = 0.2;
    g.connect(v).connect(this.verb);
    s.start();
  }

  /** Every frame: the wind with speed, and birds by day out in the open. */
  mix(state) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const sp = Math.min(1, (state.speed ?? 0) / 12);
    this.windGain.gain.setTargetAtTime(0.015 + sp * sp * 0.25, t, 0.2);
    this.windFilter.frequency.setTargetAtTime(260 + sp * 1200, t, 0.2);
    if (t > (this.nextBird ?? 0)) {
      this.nextBird = t + 2 + Math.random() * 8;
      const k = (state.open ?? 1) * (1 - (state.night ?? 0));
      if (k > 0.2) this.play(Math.random() < 0.72 ? 'chirp' : 'koel', k * (0.04 + Math.random() * 0.1), 0.85 + Math.random() * 0.35);
    }
  }
}
