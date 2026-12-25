// The spoken word: every line of the story has its recording, made offline by
// scripts/voices (Kokoro-82M, each character cast in a voice of its own). A
// line's recording is found by the words it says (src/audio/casting.js), so
// the game needs no list of line numbers: whatever the story is about to show,
// the voice looks up. A line without a recording is simply shown.
//
//   index    public/voices/index.json: { clips: { id: seconds }, ch: { n: [ids in order] } },
//            fetched once, lazily, after the title (never delays it)
//   clips    public/voices/<id>.mp3, fetched as needed and a few lines ahead
//   playing  through the voice bus; while a voice sounds the music falls back
//            (ducking); pausing the game holds the voice; a click to go on
//            stops it; the speaker's mouth follows its loudness (level)

import { voiceFor, spoken, lineId } from './casting.js';
import { clock } from '../ui/hud.js';

const DIR = import.meta.env.BASE_URL + 'voices/';
const KEPT = 40;      // decoded clips kept at hand
const AHEAD = 4;      // clips fetched ahead of the one playing

export class Voice {
  constructor(settings) {
    this.settings = settings;
    this.index = null;       // { clips, ch }
    this.indexing = null;
    this.kept = new Map();   // id -> Promise<AudioBuffer|null>, oldest first
    this.now = null;         // the handle of the line sounding
    this.chapter = 0;
    this.missed = new Set();
    this.onChange = null;    // (speaking: bool) -> void, for the ducking
  }

  get on() { return this.settings.voice !== false && (this.settings.voice_vol ?? 1) > 0.001; }

  /** Called when the browser first allows sound. */
  open(ctx, out, hall) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.ear = ctx.createAnalyser();
    this.ear.fftSize = 512;
    this.wave = new Float32Array(this.ear.fftSize);
    this.out.connect(this.ear);
    this.out.connect(out);
    if (hall) { const air = ctx.createGain(); air.gain.value = 0.06; this.out.connect(air).connect(hall); }
    this.loadIndex();
  }

  /** The list of recordings (once; a missing list just means silence). */
  loadIndex() {
    this.indexing ??= fetch(DIR + 'index.json').then((r) => (r.ok ? r.json() : null)).then((i) => {
      this.index = i && i.clips ? i : i ? { clips: i, ch: {} } : { clips: {}, ch: {} };
      if (this.chapter) this.preloadChapter(this.chapter);
    }).catch(() => { this.index = { clips: {}, ch: {} }; });
    return this.indexing;
  }

  /** The recording of a line: { id, len } or null. kind: say think narrate caption card. */
  find(kind, rig, name, raw, gopi) {
    if (!this.index || raw == null) return null;
    const voice = voiceFor(kind, rig, name);
    const words = spoken(raw, voice.replace('~think', ''), gopi);
    const id = lineId(voice, words);
    const len = this.index.clips[id];
    if (len === undefined) { if (this.missed.size < 500) this.missed.add(`${voice}: ${words}`); return null; }
    return { id, len };
  }

  get(id) {
    let b = this.kept.get(id);
    if (b) { this.kept.delete(id); this.kept.set(id, b); return b; }
    b = fetch(DIR + id + '.mp3').then((r) => { if (!r.ok) throw new Error(id + ' ' + r.status); return r.arrayBuffer(); })
      .then((x) => new Promise((res, rej) => this.ctx.decodeAudioData(x, res, rej)))
      .catch((e) => { console.warn('voice', e?.message ?? e); this.kept.delete(id); return null; });
    this.kept.set(id, b);
    while (this.kept.size > KEPT) this.kept.delete(this.kept.keys().next().value);
    return b;
  }

  /** A chapter is about to begin: have its first lines at hand. */
  preloadChapter(n) {
    this.chapter = n;
    if (!this.ctx || !this.on || !this.index) return;
    for (const id of (this.index.ch?.[n] ?? []).slice(0, AHEAD + 2)) if (this.index.clips[id] !== undefined) this.get(id);
  }

  /** The lines likely to follow this one in the chapter. */
  ahead(id) {
    const list = this.index?.ch?.[this.chapter];
    if (!list) return;
    const i = list.indexOf(id);
    if (i >= 0) for (const next of list.slice(i + 1, i + 1 + AHEAD)) this.get(next);
  }

  /**
   * Say a line's recording. Returns a handle { len, at, level, began, over,
   * lost, done } (the acting layer follows len / at / level for the mouth),
   * or null when there is none or no sound. `done` resolves when it ends.
   */
  play(clip) {
    this.stop();
    if (!clip || !this.on || !this.ctx) return null;
    let end;
    const h = { id: clip.id, len: clip.len, at: 0, level: 0, began: null, over: false, lost: false, held: 0, done: new Promise((r) => { end = r; }) };
    h.end = () => { if (h.ended) return; h.ended = true; h.over = true; if (this.now === h) { this.now = null; this.onChange?.(false); } end(); };
    this.now = h;
    this.onChange?.(true);
    const t0 = performance.now();
    Promise.resolve(this.get(clip.id)).then((b) => {
      if (this.now !== h || h.over) return;
      if (!b) { h.lost = true; h.end(); return; }
      // Lost in a slow network: do not start a line long after it was shown.
      if (performance.now() - t0 > 8000) { h.lost = true; h.end(); return; }
      const s = (h.src = this.ctx.createBufferSource()), g = (h.gain = this.ctx.createGain());
      s.buffer = b;
      s.connect(g).connect(this.out);
      s.onended = () => { if (!h.held) h.end(); };
      const at = this.ctx.currentTime + 0.04;
      s.start(at);
      h.began = at;
      h.len = b.duration;
      this.tick();
    });
    this.ahead(clip.id);
    return h;
  }

  /** Stop the voice now (a click to go on, a cut, a menu). */
  stop() {
    const h = this.now;
    if (!h) return;
    if (h.src) {
      const t = this.ctx.currentTime;
      h.gain.gain.setTargetAtTime(0, t, 0.03);
      try { h.src.stop(t + 0.15); } catch { /* not started */ }
    }
    h.end();
  }

  /** The game is paused: the speaker holds the word. */
  hold(on) {
    const h = this.now;
    if (!h?.src || !this.ctx) return;
    if (on && !h.held) { h.held = this.ctx.currentTime; h.src.playbackRate.value = 0.0001; h.gain.gain.setTargetAtTime(0, h.held, 0.02); }
    else if (!on && h.held) { h.began += this.ctx.currentTime - h.held; h.held = 0; h.src.playbackRate.value = 1; h.gain.gain.setTargetAtTime(1, this.ctx.currentTime, 0.02); }
  }

  get speaking() { return !!this.now; }

  /** How loud the voice is now, 0..1 (for the mouth). */
  get level() { return this.now?.level ?? 0; }

  /** While a line sounds: its place, its loudness, and the pause. */
  tick() {
    if (this.ticking) return;
    this.ticking = true;
    const step = () => {
      const h = this.now;
      if (!h || !this.ctx) { this.ticking = false; return; }
      this.hold(clock.paused() || this.ctx.state !== 'running');
      if (h.began !== null && !h.held) {
        h.at = Math.max(0, this.ctx.currentTime - h.began);
        this.ear.getFloatTimeDomainData(this.wave);
        let e = 0;
        for (const x of this.wave) e += x * x;
        h.level = Math.min(1, Math.sqrt(e / this.wave.length) * 6);
        // A clip whose end event was lost (a suspended context) still ends.
        if (h.at > h.len + 0.5) h.end();
      } else if (h.held) h.level = 0;
      setTimeout(step, 33);
    };
    step();
  }

  setVolume(v) { if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); if (!this.on) this.stop(); }
}
