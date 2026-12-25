// The base class of every story script: the ninety chapters, the interludes
// between them and the vignettes of village life. A script overrides play()
// and reads top to bottom (see docs/ARCHITECTURE.md, "The story API"). Every
// method keeps its GDScript name and arguments; awaitable ones return Promises.

import * as THREE from 'three';
import { Game } from './state.js';

export { Game };

/** V(x, y, z): a THREE.Vector3. */
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** C(r, g, b, a = 1): a colour {r, g, b, a}; also takes a hex string. */
export function C(r = 1, g = 1, b = 1, a = 1) {
  if (typeof r === 'string') { const c = new THREE.Color(r); return { r: c.r, g: c.g, b: c.b, a: 1 }; }
  return { r, g, b, a };
}

const EASE = {
  linear: (t) => t,
  sine: { in: (t) => 1 - Math.cos((t * Math.PI) / 2), out: (t) => Math.sin((t * Math.PI) / 2), in_out: (t) => -(Math.cos(Math.PI * t) - 1) / 2 },
  quad: { in: (t) => t * t, out: (t) => 1 - (1 - t) * (1 - t), in_out: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2) },
  cubic: { in: (t) => t ** 3, out: (t) => 1 - (1 - t) ** 3, in_out: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) },
  back: { in: (t) => 2.70158 * t ** 3 - 1.70158 * t * t, out: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2, in_out: (t) => (t < 0.5 ? (2 * t) ** 2 * (3.59491 * 2 * t - 2.59491) / 2 : ((2 * t - 2) ** 2 * (3.59491 * (t * 2 - 2) + 2.59491) + 2) / 2) },
};

/** A small version of Godot's Tween: tween_property steps in sequence, parallel() joins the last. */
class Tween {
  constructor(stage) {
    this.stage = stage;
    this.steps = [];
    this.trans = 'linear';
    this.ease = 'in_out';
    this.finished = new Promise((res) => { this._done = res; });
    queueMicrotask(() => this.run());
  }
  set_trans(t) { this.trans = t; return this; }
  set_ease(e) { this.ease = e; return this; }
  set_parallel() { this.allParallel = true; return this; }
  parallel() { this.joinNext = true; return this; }
  tween_property(obj, prop, to, dur) {
    const step = { obj, prop, to, dur: Math.max(0, dur), trans: this.trans, ease: this.ease };
    if ((this.joinNext || this.allParallel) && this.steps.length) this.steps[this.steps.length - 1].push(step);
    else this.steps.push([step]);
    this.joinNext = false;
    return this;
  }
  tween_interval(dur) { this.steps.push([{ dur, wait: true }]); return this; }
  tween_callback(fn) { this.steps.push([{ dur: 0, call: fn }]); return this; }
  kill() { this.killed = true; this._done(); }
  async run() {
    for (const group of this.steps) {
      if (this.killed) return;
      await Promise.all(group.map((s) => this.one(s)));
    }
    this._done();
  }
  one(s) {
    if (s.call) { s.call(); return Promise.resolve(); }
    if (s.wait) return this.stage.tween(s.dur, () => {});
    const [name, axis] = s.prop.split(':');
    const get = () => (name === 'global_position' ? s.obj.global_position : s.obj[name]);
    const from = get();
    const f = typeof EASE[s.trans] === 'function' ? EASE[s.trans] : EASE[s.trans]?.[s.ease] ?? EASE.sine.in_out;
    const set = (v) => {
      if (name === 'global_position') { s.obj.root ? s.obj.root.position.copy(v) : (s.obj.global_position = v); }
      else if (s.obj[name]?.copy && v?.isVector3) s.obj[name].copy(v);
      else s.obj[name] = v;
    };
    if (axis) {
      const a0 = from[axis];
      return this.stage.tween(s.dur, (k) => {
        const cur = get(); cur[axis] = a0 + (s.to - a0) * f(k);
        set(cur);
      });
    }
    if (from?.isVector3) { const a = from.clone(); return this.stage.tween(s.dur, (k) => set(a.clone().lerp(s.to, f(k)))); }
    if (typeof from === 'number') return this.stage.tween(s.dur, (k) => set(from + (s.to - from) * f(k)));
    set(s.to);
    return Promise.resolve();
  }
}

export class Leela {
  constructor() {
    this.director = null;
    this.stage = null;
    this.ui = null;
    this.player = null;
    this.krsna = null;
    this.chapter = 0;
    this.cast = {};
  }

  setup(d) {
    this.director = d;
    this.stage = d.stage;
    this.ui = d.hud;
  }

  /** Override in subclasses. */
  async play() {}

  /** Run the script to completion (called by the director). */
  async run() {
    await this.play();
    this.ui.hideDialogue();
    this.ui.setObjective('');
    this.director.control(false);
  }

  get d() { return this.director; }

  // ======================================================================== scene & cast

  /** Cut to a place. opts: time, mood, music, ambience [], vision, poison, seed. */
  async scene(loc, opts = {}) {
    this.ui.hideDialogue();
    await this.d.cutTo(loc, opts);
    for (const k of Object.keys(this.cast)) delete this.cast[k];
    this.player = null;
    this.krsna = null;
  }

  /** Spawn a character. opts: face, state, expr, scale, glow, name, speed. */
  actor(id, at, opts = {}) {
    const o = { ...opts };
    const faceOpt = o.face;
    delete o.face;
    const f = this.stage.spawn(id, at, o);
    if (opts.name) f.display_name = opts.name;
    if (faceOpt !== undefined && faceOpt !== null) this.face(f, faceOpt);
    if (opts.expr) f.set_expr(opts.expr);
    if (opts.glow) f.set_glow(true);
    this.cast[id] = f;
    if (id.startsWith('krsna') && !this.krsna) this.krsna = f;
    return f;
  }

  /** The player's avatar (gopa or gopī as chosen). */
  me(at, opts = {}) {
    this.player = this.actor(Game.player_rig(), at, opts);
    this.player.display_name = Game.player_name();
    // Never inside someone else: step aside until there is room.
    const p = this.player.global_position;
    for (let i = 0; i < 8 && this.stage.actors.some((f) => f !== this.player && f.info?.kind === 'person' && f.root.position.distanceTo(p) < 0.75); i++) {
      const a = (i * 2.4) + (this.stage.place?.yaw ?? 0);
      p.x += Math.cos(a) * 0.8; p.z += Math.sin(a) * 0.8;
    }
    if (p.distanceTo(this.player.global_position) > 0.01) this.player.teleport(p);
    this.player.isPlayer = true;
    this.d.setPlayer(this.player);
    return this.player;
  }

  remove(f) { if (f && !f.freed) this.stage.removeFigure(f); }

  async vanish(f, dur = 0.8) {
    if (!f || f.freed) return;
    await f.fade(0, this.fast() ? 0.01 : dur);
    this.stage.removeFigure(f);
  }

  async appear(f, dur = 0.8) {
    if (!f || f.freed) return;
    f.set_alpha(0);
    await f.fade(1, this.fast() ? 0.01 : dur);
  }

  // ======================================================================== words

  _speaker(who) {
    if (who && typeof who === 'object') {
      if (who.freed) return ['', '', null];
      return [who.display_name, who.rig_id, who];
    }
    if (typeof who === 'string') {
      if (this.cast[who]) return [this.cast[who].display_name, who, this.cast[who]];
      if (who === 'me' || who === 'player') return [Game.player_name(), Game.player_rig(), this.player];
      if (who === '') return ['', '', null];
      return [this.d?.displayName?.(who) ?? who, who, null];
    }
    return ['', '', null];
  }

  /** A spoken line. expr: smile happy sad worried surprised angry calm mischief bliss cry. opts: wait, name. */
  async say(who, text, expr = '', opts = {}) {
    const [name, rig, fig] = this._speaker(who);
    if (expr && fig) fig.set_expr(expr);
    const t = this._fmt(text);
    const h = this._voice('say', rig, opts.name ?? name, text);
    this.d.speaking(fig, t, expr, false, h);
    await this._voiced(h, t, opts, (o) => this.ui.say(opts.name ?? name, t, { ...opts, expr, ...o }));
    this.d.spoke(fig, expr);
  }

  me_say(text, expr = '') { return this.say('me', text, expr); }

  async think(text) {
    this.d.speaking(this.player, '', 'calm', true);
    const t = this._fmt(text), h = this._voice('think', Game.player_rig(), Game.player_name(), text);
    await this._voiced(h, t, {}, (o) => this.ui.say(Game.player_name(), t, { style: 'thought', ...o }));
    this.d.spoke(this.player);
  }

  async narrate(text) {
    this.d.narrating();
    const t = this._fmt(text), h = this._voice('narrate', '', '', text);
    await this._voiced(h, t, {}, (o) => this.ui.say('', t, { style: 'narrate', ...o }));
  }

  async caption(text, dur = 2.5) {
    this.ui.hideDialogue();
    this.d.narrating();
    const h = this._voice('caption', '', '', text);
    await this.ui.caption(this._fmt(text), this.fast() ? 0.01 : Math.max(dur, h ? h.len + 0.4 : 0));
    this._hush(h);
  }

  // ---- Voices (src/audio/voice.js; this small hook belongs to the audio side).
  /** Start the recording of a line, if it has one: a handle, or null. */
  _voice(kind, rig, name, raw) {
    const V = this.d?.audio?.voice;
    if (!V || this.fast()) return null;
    return V.play(V.find(kind, rig, name, raw, Game.is_gopi()));
  }
  /** The line is over: its voice too, if it still sounds. */
  _hush(h) { if (h && !h.over) this.d?.audio?.voice?.stop(); }
  /**
   * Show a line while its voice speaks. When the dialogue goes on by itself
   * (autoplay, or the setting) it waits for the voice to finish and a breath
   * more; a click to go on stops the voice. Without a voice, as before.
   */
  async _voiced(h, t, opts, show) {
    if (!h) return show({});
    const auto = opts.wait === undefined && (Game.autoplay || Game.settings.auto);
    const p = show(auto ? { wait: 0 } : {});
    const w = this.ui.waiting;
    if (auto && w) {
      h.done.then(async () => {
        // A voice that never came: the time it takes to read, as before.
        await this.wait(h.lost ? (Game.autoplay ? 1.2 + t.length / 30 : 1.8 + t.length / 22) : 0.6);
        if (this.ui.waiting === w) { this.ui.finishTyping?.(); w(); }
      });
    }
    await p;
    this._hush(h);
  }

  _fmt(t) {
    return String(t ?? '')
      .replaceAll('{name}', Game.player_name()).replaceAll('{sakha}', Game.g('sakhā', 'sakhī'))
      .replaceAll('{friend}', 'friend').replaceAll('{boy}', Game.g('boy', 'girl'))
      .replaceAll('{son}', Game.g('son', 'daughter')).replaceAll('{he}', Game.g('he', 'she'))
      .replaceAll('{his}', Game.g('his', 'her')).replaceAll('{him}', Game.g('him', 'her'))
      .replace(/[\u2013\u2014]/g, '-');
  }

  /**
   * Ask the player. Options: strings or {text, aff, prema, cost, give, flag,
   * reply, reply_expr}. Effects are applied; returns the chosen index.
   */
  async ask(who, question, options, opts = {}) {
    const [name, , fig] = this._speaker(who);
    if (question && name) await this.say(who, question, opts.expr ?? '');
    this.d.asking(fig);
    const hq = question && !name ? this._voice('narrate', '', '', question) : null;
    const idx = await this.ui.choose(question && !name ? this._fmt(question) : '', options.map((o) => (typeof o === 'string' ? { text: this._fmt(o) } : { ...o, text: this._fmt(o.text) })));
    this._hush(hq);
    const o = options[idx];
    if (o && typeof o === 'object') {
      for (const [k, n] of Object.entries(o.cost ?? {})) Game.add_item(k, -n);
      for (const [k, n] of Object.entries(o.give ?? {})) Game.add_item(k, n);
      for (const [k, n] of Object.entries(o.aff ?? {})) Game.add_affinity(k, n);
      if (o.prema) Game.add_prema(o.prema);
      if (o.flag) Game.set_flag(o.flag, true);
      this.d.chose(fig, o);
      if (o.reply && name) await this.say(who, o.reply, o.reply_expr ?? '');
    } else this.d.chose(fig, null);
    return idx;
  }

  /** A gentle quiz: right gives prema and delight, wrong a funny correction. */
  async quiz(who, question, options, correct, right_line = '', wrong_line = '') {
    await this.say(who, question, 'mischief');
    const labels = options.map((o) => (typeof o === 'string' ? o : o.text ?? ''));
    this.d.asking(this._speaker(who)[2]);
    const idx = await this.ui.choose('', labels.map((t) => ({ text: this._fmt(t) })));
    const ok = idx === correct;
    const fig = this._speaker(who)[2];
    if (ok) {
      this.sfx('success', 0.8);
      fig?.emote('love');
      Game.add_prema(1);
      await this.say(who, right_line || 'Yes! You were really listening!', 'happy');
    } else {
      this.sfx('miss', 0.5);
      await this.say(who, wrong_line || `Ha! No - it was "${labels[correct]}".`, 'mischief');
    }
    return ok;
  }

  // ======================================================================== movement, poses, camera

  async walk(f, to, run = false) {
    if (!f || f.freed) return;
    if (this.fast()) { f.teleport(this.stage.resolve(to)); await this.frame(); return; }
    await f.walk_to(to, run);
  }

  go(f, to, run = false) {
    if (!f || f.freed) return;
    if (this.fast()) f.teleport(this.stage.resolve(to));
    else f.walk_to(to, run);
  }

  async walk_all(pairs, run = false) {
    // A shot of one who spoke would be left looking at the place they walk from:
    // frame the way they go instead, from where they are to where they will be.
    if (!this.fast() && this.d.shot?.kind && !this.d.controlOn) {
      const pts = [];
      for (const [f, to] of pairs) if (f && !f.freed) pts.push(f.root.position.clone(), this.stage.resolve(to));
      if (pts.length) {
        const mid = pts.reduce((a, p) => a.add(p), pts[0].clone().multiplyScalar(0)).divideScalar(pts.length);
        const spread = Math.max(...pts.map((p) => Math.hypot(p.x - mid.x, p.z - mid.z)));
        this.d.frame(mid, Math.min(14, Math.max(5.5, spread * 1.7 + 3.5)), 0.9);
      }
    }
    for (const [f, to] of pairs) this.go(f, to, run);
    await Promise.all(pairs.map(([f]) => (f && !f.freed && f.moving ? new Promise((res) => f.waiters.push(res)) : null)));
  }

  pose(f, state) { if (f && !f.freed) f.state = state; }
  expr(f, e) { if (f && !f.freed) f.set_expr(e); }

  /** Face a target (mark, Figure, Vector3) or a direction (1 right, -1 left). */
  face(f, target) {
    if (!f || f.freed) return;
    if (typeof target === 'number') f.face(target);
    else f.face_toward(this.stage.resolve(target));
  }

  emote(f, kind) { if (f && !f.freed) f.emote(kind); }

  wait(sec) {
    if (this.fast()) sec = Math.min(sec, 0.02);
    // Time does not pass while the game is paused.
    const paused = () => !!this.d?.env?.isPaused?.();
    return new Promise((r) => {
      let left = sec * 1000, last = performance.now();
      const step = () => {
        const now = performance.now();
        if (!paused()) left -= now - last;
        last = now;
        if (left <= 0) r(); else setTimeout(step, Math.min(left, 100));
      };
      setTimeout(step, Math.min(left, 100));
    });
  }
  frame() { return new Promise((r) => requestAnimationFrame(() => r())); }

  /** Frame a mark / figure / point from `dist` metres. */
  async cam(at, dist = 8, dur = 1) {
    if (this.fast()) dur = 0.01;
    await this.d.frame(at, dist, dur);
  }
  follow(f, dist = 9.5) { this.d.follow(f, dist); }
  shake(amount = 0.3) { this.d.shake(amount); }
  flash(col = null) { this.d.flash(col); }
  mood(name, dur = 1.2) { this.d.setMood(name, dur); }
  async time(t, dur = 2) { await this.d.setTime(t, this.fast() ? 0 : dur); }
  music(name) { this.d.audio?.music(name); }
  sfx(name, vol = 1) { this.d.audio?.sfx(name, vol); }
  ambience(name, on = true) { this.d.audio?.ambience(name, on); }

  /** Effects: dust sparkle petals leaves rain fireflies fire smoke splash light whirlwind hearts notes butter glow stars. */
  fx(kind, at = null, opts = {}) { return this.stage.fx(kind, at, opts); }
  stop(h) { this.stage.stop_fx(h); }

  /** A demon's end in this telling: a light rises out of him and enters Kṛṣṇa. */
  async liberate(demon, into = null) {
    if (!demon || demon.freed) return;
    const target = into ?? this.krsna;
    this.sfx('conch', 0.8);
    this.flash(C(1, 0.95, 0.8));
    demon.flash(C(1, 1, 0.9), 1.2);
    this.d.liberating(demon, target);
    const from = demon.head_position();
    const l = this.fx('light', from, { from, to: target && !target.freed ? target.head_position() : from.clone().add(V(0, 5, 0)), time: 1.4 });
    await this.wait(1.5);
    if (target && !target.freed) {
      this.fx('sparkle', target.head_position(), { amount: 40 });
      target.emote('star');
      target.flash(C(1, 0.95, 0.7), 1.0);
    }
    this.stop(l);
    await this.vanish(demon, 1.2);
  }

  async blackout(dur = 0.8) { this.ui.hideDialogue(); await this.ui.fadeOut(this.fast() ? 0.01 : dur); }
  async unblack(dur = 0.8) { await this.ui.fadeIn(this.fast() ? 0.01 : dur); }

  flower_rain(dur = 5) { return this.fx('petals', this.d.camPoint(), { duration: dur, width: 16, amount: 70 }); }

  create_tween() { return new Tween(this.stage); }

  // ======================================================================== play

  /**
   * Let the player walk about until they use one of `spots`:
   * { id: { at, label, icon, radius } }. Returns the id chosen. opts: keep, start.
   */
  async explore(objective, spots, opts = {}) {
    this.ui.hideDialogue();
    if (!this.player) this.me(opts.start ?? 'center');
    const S = {};
    for (const [k, v] of Object.entries(spots ?? {})) S[k] = { ...v, label: this._fmt(v?.label ?? '') };
    return this.d.explore(this._fmt(objective), S, opts);
  }

  async explore_all(objective, spots, on_visit) {
    const left = { ...spots };
    while (Object.keys(left).length) {
      const id = await this.explore(`${objective} (${Object.keys(left).length} left)`, left);
      delete left[id];
      await on_visit(id);
    }
  }

  /** Run a minigame (src/games). Returns { score, won, ... }. */
  async play_game(name, params = {}) {
    this.ui.hideDialogue();
    return this.d.playGame(name, params, this);
  }

  // ======================================================================== state

  affinity(key, n = 1) { Game.add_affinity(key, n); }
  prema(n = 1) { Game.add_prema(n); }
  item(key, n = 1) { Game.add_item(key, n); }
  keepsake(id) { Game.give_keepsake(id); }
  flag(name, def = false) { return Game.flag(name, def); }
  set_flag(name, v = true) { Game.set_flag(name, v); }
  has_keep(id) { return Game.keepsakes.includes(id); }

  /** A line in the player's journal, in their own voice. */
  remember(text) {
    Game.add_journal(this.chapter, this._fmt(text));
    this.ui.toast('book', 'Added to your journal');
  }

  gopi() { return Game.is_gopi(); }
  pname() { return Game.player_name(); }
  g(gopa, gopi) { return Game.g(gopa, gopi); }
  fast() { return Game.fast(); }

  // ======================================================================== chapter frame

  async open_card(line = '') {
    const info = (await this.d?.chapterInfo?.(this.chapter)) ?? {};
    this.ui.hideDialogue();
    this.ui.setTag(`10.${this.chapter}`);
    this.d.carding(true);
    const h = line ? this._voice('card', '', '', line) : null;
    await this.ui.card(`Śrīmad-Bhāgavatam · Canto 10 · Chapter ${this.chapter}`, info.title ?? '', info.place ?? '', this._fmt(line), 'Begin');
    this._hush(h);
    this.d.carding(false);
  }

  async close_card(extra = '') {
    const info = (await this.d?.chapterInfo?.(this.chapter)) ?? {};
    let body = info.summary ?? '';
    if (extra) body = this._fmt(extra) + '\n\n' + body;
    body += `\n\n[i]Read the chapter itself at vedabase.io - SB 10.${this.chapter}[/i]\nhttps://vedabase.io/en/library/sb/10/${this.chapter}/`;
    this.d.audio?.sfx('chapter_end', 0.7);
    this.d.carding(true);
    await this.ui.card(`Chapter ${this.chapter} complete`, info.title ?? '', '', body, 'Continue');
    this.d.carding(false);
  }
}

export default Leela;
