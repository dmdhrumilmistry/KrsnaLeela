// The director: runs the story scripts and stages them as film. It cuts
// between places, keeps the cast, frames every line with the film camera
// (over the shoulder, two-shots, close on Kṛṣṇa when He asks), sets the hour
// and the mood, gives the player control for exploring and the world
// minigames, runs the overlay minigames, and plays chapters, the days between
// them (interlude.js) and the vignettes.

import * as THREE from 'three';
import { Stage } from './stage.js';
import { Game } from './state.js';
import { chapterModule, vignetteModule, endingModule, chapterRaw, chapterInfo } from './catalog.js';
import { preload, displayName } from './figure.js';
import { PLACES, toWorld } from '../world/places.js';
import { shoot, open } from '../game/film.js';
import { ground } from '../core/ground.js';
import { clamp, damp, smoothstep } from '../core/math.js';

const gameMods = import.meta.glob('../games/index.js');
const loadGames = Object.values(gameMods)[0];

const TIMES = { dawn: 6.1, morning: 8.6, noon: 12.4, afternoon: 15.4, dusk: 18.25, evening: 19.1, night: 22, moonlit: 23.6 };
/** The old 0..1 day (stage.gd) or a name, as an hour. */
export function hourOf(t) {
  if (typeof t === 'string') return TIMES[t] ?? 10;
  if (typeof t === 'number') {
    const k = [[0, 5.6], [0.05, 6.1], [0.25, 8.6], [0.45, 12.4], [0.6, 15.4], [0.78, 18.25], [0.85, 19.1], [0.95, 22], [1, 23.6]];
    for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + ((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])) * (k[i][1] - k[i - 1][1]);
    return 23.6;
  }
  return 10;
}

// Moods: a tint in the lights, a lift in the shade, the colour's strength.
export const MOODS = {
  none: { grade: [1, 1, 1], lift: [0, 0, 0], sat: 1 },
  warm: { grade: [1.05, 1.0, 0.93], lift: [0.012, 0.004, 0], sat: 1.02 },
  teal: { grade: [0.9, 1.0, 1.04], lift: [0, 0.01, 0.014], sat: 0.88 },
  violet: { grade: [0.98, 0.9, 1.08], lift: [0.01, 0, 0.022], sat: 0.85 },
  crimson: { grade: [1.1, 0.88, 0.86], lift: [0.02, 0, 0], sat: 0.9 },
  gold: { grade: [1.1, 1.02, 0.84], lift: [0.018, 0.01, 0], sat: 1.08 },
  storm: { grade: [0.86, 0.92, 1.0], lift: [0, 0.004, 0.012], sat: 0.62 },
  sorrow: { grade: [0.92, 0.92, 0.98], lift: [0.004, 0.004, 0.012], sat: 0.55 },
  moon: { grade: [0.86, 0.94, 1.12], lift: [0, 0.006, 0.02], sat: 0.85 },
  fire: { grade: [1.14, 0.96, 0.8], lift: [0.02, 0.006, 0], sat: 1.05 },
};

const _v = new THREE.Vector3(), _w = new THREE.Vector3();

export class Director {
  /**
   * env: { scene, camera, cam (ChaseCam), hud, audio, input, motor, sfx (StoryFx),
   *        world, post, light: { setHour(h, rate) }, shell }
   */
  constructor(env) {
    this.env = env;
    this.hud = env.hud;
    this.audio = env.audio;
    this.cam = env.cam;
    this.motor = env.motor;
    this.stage = new Stage({ ...env, makeHill: (s) => this.makeHill(s) });
    this.player = null;
    this.controlOn = false;
    this.mood = { name: 'warm', from: MOODS.warm, to: MOODS.warm, t: 1, dur: 1 };
    this.vision = { v: 0, to: 0 };
    this.shot = null;      // the cinematic the camera holds
    this.base = null;      // the framing of the last cam() or scene
    this.lines = 0;
    this.spots = null;     // explore spots
    this.updaters = new Set();
    this.running = null;
    this.busy = false;
    this.flashV = 0;
  }

  // ======================================================================== places and cuts

  async cutTo(loc, opts = {}) {
    const H = this.hud;
    if (!H.black) await H.fadeOut(Game.fast() ? 0.01 : 0.5);
    this.control(false);
    this.stage.clear();
    this.player = null;
    this.audio?.stopAmbience();
    this.stage.setPlace(loc);
    const P = this.stage.place;
    this.env.world?.jump?.(P.origin);
    this.setTime(opts.time ?? 'morning', 0);
    this.setMood(opts.mood ?? 'warm', 0);
    this.vision.v = this.vision.to = opts.vision ? 1 : 0;
    this.env.world?.setWaterDark?.(opts.poison ?? 0);
    this.stage.waterDark = opts.poison ?? 0;
    if (opts.music) this.audio?.music(opts.music);
    const amb = opts.ambience ?? this.defaultAmbience(loc, opts);
    for (const a of amb) this.audio?.ambience(a, true);
    this.frameNow('camera', P.camera?.dist ?? 9);
    this.lines = 0;
    this.placeShown = loc;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await H.fadeIn(Game.fast() ? 0.01 : 0.8);
  }

  defaultAmbience(loc, opts) {
    const night = hourOf(opts.time ?? 'morning') > 20.5 || hourOf(opts.time ?? 'morning') < 5.5;
    if (['yamuna', 'kaliya', 'rasa'].includes(loc)) return ['water_loop', night ? 'night_loop' : 'birds_loop'];
    if (loc === 'dvaraka') return ['water_loop'];
    if (loc === 'firelight') return ['fire_loop', 'night_loop'];
    if (['prison', 'hall', 'cave', 'arena', 'heaven'].includes(loc)) return [];
    return [night ? 'night_loop' : 'birds_loop'];
  }

  // ======================================================================== light and colour

  setTime(t, dur = 2) {
    const h = hourOf(t);
    this.env.light.setHour(h, dur);
    return new Promise((r) => setTimeout(r, Game.fast() ? 0 : dur * 1000));
  }

  setMood(name, dur = 1.2) {
    const to = MOODS[name] ?? MOODS.none;
    const now = this.moodNow();
    this.mood = { name, from: now, to, t: 0, dur: Math.max(0.01, dur) };
  }
  moodNow() {
    const M = this.mood, k = smoothstep(0, 1, Math.min(1, M.t / M.dur));
    const mix = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
    return { grade: mix(M.from.grade, M.to.grade), lift: mix(M.from.lift, M.to.lift), sat: M.from.sat + (M.to.sat - M.from.sat) * k };
  }

  flash(col = null) {
    const u = this.env.post.composite.uniforms;
    u.uFlashColor.value.set(col?.r ?? 1, col?.g ?? 0.95, col?.b ?? 0.8);
    this.flashV = 0.9;
  }
  shake(a = 0.3) { this.cam.shake = Math.max(this.cam.shake, a * 2.4); this.env.input?.rumble?.(a, 120); }

  // ======================================================================== the camera

  camPoint() { return this.base?.look?.clone() ?? this.stage.cam_point; }

  /** The framing of `at` from `dist` metres, along the place's camera direction. */
  framing(at, dist) {
    const P = this.stage.place;
    const p = at && at.root ? at.global_position : this.stage.resolve(at);
    const pitch = P.camera?.pitch ?? 0.3, yaw = P.yaw + (this.drift ?? 0);
    let tall = at && at.root ? at.height_m() * 0.62 : 1.1;
    // A giant near what is framed (Kāliya, Aghāsura, Govardhana's lifter...) is kept in the frame.
    for (const f of this.stage.actors) {
      const h = f.height_m();
      if (h > 3 && f.visible !== false && f.root.position.distanceTo(p) < 18) { tall = Math.max(tall, h * 0.5); dist = Math.max(dist, h * 1.6); }
    }
    const look = p.clone().add(_v.set(0, tall, 0));
    const pos = look.clone().add(_w.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist));
    pos.y = Math.max(pos.y, ground.floor(pos.x, pos.z, pos.y + 2) + 0.6);
    const o = open(look, pos);
    if (o < 1) pos.sub(look).multiplyScalar(Math.max(0.3, o * 0.92)).add(look);
    return { pos, look, fov: 42, blur: 0.25, push: 0.12, rate: 3 };
  }

  frameNow(at, dist) {
    this.drift = 0;
    this.base = { at, dist, ...this.framing(at, dist), cut: true };
    this.useShot(this.base);
  }

  async frame(at, dist = 8, dur = 1) {
    const f = this.framing(at, dist);
    this.base = { at, dist, ...f, cut: dur <= 0.05, rate: dur <= 0.05 ? 9 : 3.2 / Math.max(0.3, dur) };
    if (!this.controlOn) this.useShot(this.base);
    if (dur > 0.05) await new Promise((r) => setTimeout(r, dur * 1000));
  }

  useShot(s) {
    if (this.controlOn) return;
    this.shot = { ...s, pos: s.pos.clone(), look: s.look.clone() };
    this.cam.cinematic = this.shot;
  }

  follow(f) { if (f && f === this.player) this.control(this.controlOn); }

  /** A shot of one who speaks, chosen by the film grammar. */
  speaking(fig, text, expr, thought = false) {
    for (const f of this.stage.actors) if (f !== fig && f.talking) f.listen(expr);
    if (fig && !fig.freed) fig.speak(text, expr);
    if (this.controlOn || !fig || fig.freed) return;
    if (Game.settings.reduce_motion && this.lines % 3) { this.lines++; return; }
    const other = this.listener(fig);
    const A = { head: fig.head_position(), size: Math.max(0.6, fig.height_m() / 1.6) };
    const B = other ? { head: other.head_position(), size: Math.max(0.6, other.height_m() / 1.6) } : { head: this.base.pos.clone().setY(A.head.y), size: 1 };
    const isK = fig.rig_id.startsWith('krsna');
    const s = shoot(A, B, { n: this.lines++, how: thought ? 'heart' : isK && /\?\s*$/.test(text) ? 'joy' : expr || '', side: this.side ??= 1 });
    s.rate = 6;
    s.cut = true;
    this.useShot(s);
  }
  spoke(fig) { if (fig && !fig.freed) fig.rest(); }

  /** Whom a speaker is talking to: the player, or Kṛṣṇa, or whoever is nearest. */
  listener(fig) {
    const near = (f) => f && f !== fig && !f.freed && f.root.position.distanceTo(fig.root.position) < 9;
    if (near(this.player)) return this.player;
    const k = this.stage.actors.find((f) => f.rig_id.startsWith('krsna'));
    if (near(k)) return k;
    let best = null, bd = 9;
    for (const f of this.stage.actors) { if (f === fig || f.info.kind !== 'person') continue; const d = f.root.position.distanceTo(fig.root.position); if (d < bd) { bd = d; best = f; } }
    return best;
  }

  narrating() {
    if (this.controlOn) return;
    // Back to the wide framing, drifting slowly round the place.
    this.drift = (this.drift ?? 0) + (Math.random() - 0.5) * 0.35;
    const f = this.framing(this.base?.at ?? 'camera', this.base?.dist ?? 9);
    this.useShot({ ...f, rate: 1.2, push: 0.18 });
  }

  /** Kṛṣṇa (or whoever asks) square to the camera, close. */
  asking(fig) {
    if (this.controlOn || !fig || fig.freed) return;
    const h = fig.head_position(), s = Math.max(0.6, fig.height_m() / 1.6);
    const toward = this.player && !this.player.freed ? this.player.head_position() : this.base.pos.clone();
    const f = _v.set(toward.x - h.x, 0, toward.z - h.z).normalize();
    const pos = h.clone().addScaledVector(f, 2.1 * s).add(_w.set(-f.z * 0.5 * s, -0.12 * s, f.x * 0.5 * s));
    this.useShot({ pos, look: h.clone().add(_w.set(0, -0.12 * s, 0)), fov: 36, blur: 0.9, push: 0.04, cut: true, rate: 5 });
  }
  chose(fig, o) {
    if (o && (o.prema || Object.keys(o.aff ?? {}).length)) {
      this.audio?.sfx('affinity_up', 0.5);
      if (fig && !fig.freed) fig.emote(o.prema ? 'love' : 'star');
    } else this.audio?.sfx('choice', 0.4);
  }
  carding(on) {
    this.carded = on;
    if (on && !this.controlOn && this.base) this.useShot({ ...this.framing(this.base.at, (this.base.dist ?? 9) * 1.6), rate: 0.6, push: 0.3, blur: 0.6 });
  }
  liberating(demon) {
    if (this.controlOn) return;
    const h = demon.head_position();
    const f = this.framing(demon, Math.max(7, demon.height_m() * 3));
    this.useShot({ ...f, look: h, rate: 2, push: 0.2 });
  }

  // ======================================================================== the player

  setPlayer(fig) { this.player = fig; }
  chapterInfo(n) { return chapterInfo(n); }
  displayName(id) { return displayName(id); }

  /** Give the player free movement (true) or take it back (false). */
  control(on) {
    const p = this.player;
    if (on && p && !p.freed) {
      const m = this.motor;
      m.tall = p.height_m();
      m.place(p.root.position.clone(), p.yaw);
      p.motor = m;
      p.stop();
      this.controlOn = true;
      this.cam.cinematic = null;
      // The camera starts from the side the scene was filmed from, so the cut
      // to the player's view keeps the screen direction.
      this.cam.yaw = (this.stage.place?.yaw ?? p.yaw + Math.PI) + (this.drift ?? 0);
      this.cam.pitch = 0.22;
      this.cam.cut = true;
      this.hud.film(false);
      this.hud.showHud(true);
    } else {
      const was = this.controlOn;
      if (p) p.motor = null;
      this.controlOn = false;
      // Back from roaming: frame where the player is now, not where the scene began.
      if (was && p && !p.freed) {
        const d = this.base && this.base.at !== p ? this.stage.resolve(this.base.at).distanceTo(p.root.position) : 0;
        if (d > 6 || !this.base) this.base = { at: p, dist: 7.5, ...this.framing(p, 7.5) };
      }
      if (this.base) this.useShot({ ...this.framing(this.base.at, this.base.dist), cut: false, rate: 2.5 });
      this.hud.setPrompt('');
    }
  }

  /** Walk about until one of `spots` is used. Returns its id. */
  async explore(objective, spots, opts = {}) {
    const H = this.hud;
    H.setObjective(objective);
    const list = Object.entries(spots).map(([id, s]) => {
      const at = s.at ?? id;
      const m = H.addMarker(s.label ?? '', s.icon === 'talk' ? 'talk' : s.icon ?? 'hand');
      return { id, at, label: s.label ?? '', icon: s.icon ?? 'hand', radius: s.radius ?? 1.8, marker: m };
    });
    const where = (s) => (s.at && s.at.root ? s.at.global_position : this.stage.resolve(s.at));
    for (const s of list) { s.pos = where(s); s.marker.pos.copy(s.pos).y += (s.at?.root ? s.at.height_m() + 0.5 : 1.6); }
    this.control(true);
    let picked;
    if (Game.autoplay) {
      const s = Game.demo ? list[Math.floor(Math.random() * list.length)] : list[0];
      if (Game.demo && this.player) { this.control(false); await this.player.walk_to(where(s)); }
      await new Promise((r) => setTimeout(r, Game.fast() ? 20 : 400));
      picked = s.id;
    } else {
      picked = await new Promise((res) => { this.spots = { list, res, where }; });
    }
    this.spots = null;
    this.control(false);
    H.setObjective('');
    H.setPrompt('');
    for (const s of list) if (!opts.keep || s.id === picked) s.marker.remove();
    return picked;
  }

  /** Every frame while exploring: who is near, and the prompt to use them. */
  tickExplore(input) {
    const S = this.spots, p = this.player;
    if (!S || !p) return;
    let best = null, bd = 1e9;
    for (const s of S.list) {
      s.pos = S.where(s);
      s.marker.pos.copy(s.pos).y += (s.at?.root ? s.at.height_m() + 0.5 : 1.6);
      const d = Math.hypot(s.pos.x - p.root.position.x, s.pos.z - p.root.position.z);
      if (d < s.radius + 0.8 && d < bd) { bd = d; best = s; }
    }
    const coarse = this.hud.coarse;
    this.hud.setPrompt(best ? `${coarse ? '' : '<kbd>F</kbd> '}${best.label}` : '', best?.icon === 'talk' ? 'talk' : 'hand');
    this.hud.onPromptTap = best ? () => this.use(best) : null;
    if (best && input.pressed.act) this.use(best);
  }
  use(s) {
    const S = this.spots;
    if (!S) return;
    this.audio?.sfx('ui_click', 0.5);
    if (s.at && s.at.root && this.player) { this.player.face_toward(s.at.global_position); s.at.face_toward(this.player.global_position); }
    S.res(s.id);
  }

  // ======================================================================== minigames

  async playGame(name, params, leela) {
    let GAMES = null, mods = null;
    try { mods = loadGames ? await loadGames() : null; GAMES = mods?.GAMES ?? null; } catch (e) { console.warn('games:', e); }
    const fn = GAMES?.[name];
    if (!fn) {
      console.warn('Missing minigame', name);
      return { score: 1, won: true };
    }
    const layer = document.createElement('div');
    layer.className = 'gamelayer';
    this.hud.root.appendChild(layer);
    const spawned = [];
    const markers = [];
    const ctx = {
      layer,
      touch: this.hud.coarse,
      autoplay: Game.autoplay,
      sfx: (n, v = 1, r = 1) => this.audio?.sfx(n, v, r),
      music: (n) => this.audio?.music(n),
      audioContext: this.audio?.ctx ?? undefined,
      audioOut: this.audio?.sfxBus ?? undefined,
      t: (s) => leela._fmt(s),
      paused: () => !!this.env.isPaused?.(),
      musicInfo: (n) => this.audio?.musicInfo?.(n),
      musicTime: () => this.audio?.musicTime?.(),
      fastResult: Game.fast(),
      skipIntro: Game.fast(),
      debug: false,
      leela,
      world: {
        get player() { return leela.player; },
        scene: this.env.scene,
        resolve: (at) => this.stage.resolve(at),
        spawn: (rig, at, opts = {}) => { const f = this.stage.spawn(rig, at, opts); spawned.push(f); return f; },
        remove: (f) => this.stage.removeFigure(f),
        control: (on) => { if (on && !leela.player) leela.me('center'); this.control(on); },
        objective: (t) => this.hud.setObjective(t),
        marker: (at, label = '', icon = 'go') => {
          const m = this.hud.addMarker(label, icon);
          const p = at && at.root ? at : null;
          m.follow = p;
          m.pos.copy(p ? p.global_position : this.stage.resolve(at)).y += 1.6;
          markers.push(m);
          return { remove: () => m.remove(), get pos() { return m.pos; } };
        },
        onUpdate: (fn) => { this.updaters.add(fn); return () => this.updaters.delete(fn); },
        heightAt: (x, z) => ground.floor(x, z),
        camera: this.env.camera,
        figuresNear: (pos, r) => this.stage.near(pos, r),
        shake: (a) => this.shake(a ?? 0.3),
        flash: (c) => this.flash(c),
        fx: (kind, at, opts) => this.stage.fx(kind, at, opts),
      },
    };
    this.hud.layer.classList.add('gaming');
    // Overlay games take the player's control and the touch pad; the world
    // games give control themselves. The score comes back after a game that
    // brought its own music.
    const overlay = !(mods?.WORLD_GAMES ?? ['gather', 'herd', 'dodge', 'sneak', 'seek']).includes(name);
    if (overlay && this.controlOn) this.control(false);
    this.overlayGame = overlay;
    const piece = this.audio?.current?.name ?? '';
    let r;
    try { r = await fn(ctx, params); }
    catch (e) { console.error('minigame', name, e); r = { score: 1, won: true }; }
    finally {
      layer.remove();
      for (const m of markers) m.remove();
      this.updaters.clear();
      this.hud.layer.classList.remove('gaming');
      this.overlayGame = false;
      if ((this.audio?.current?.name ?? '') !== piece) this.audio?.music(piece);
      if (this.controlOn) this.control(false);
      this.hud.setObjective('');
    }
    r = r ?? {};
    if (typeof r.score !== 'number') r.score = r.won === false ? 0 : 1;
    if (typeof r.won !== 'boolean') r.won = r.score >= 0.5;
    void spawned;
    return r;
  }

  // ======================================================================== Govardhana, to lift

  makeHill(stage) {
    // The world's own Govardhana, lent to the script and put back after.
    const H = this.env.world?.hill;
    if (H?.object) {
      const o = H.object;
      H.solid?.(false);
      return {
        position: o.position, scale: o.scale, bottom: H.under ?? 0, object: o,
        dispose: () => { o.position.copy(H.rest.position); o.quaternion.copy(H.rest.quaternion); o.scale.setScalar(H.rest.scale ?? 1); H.solid?.(true); },
      };
    }
    const P = PLACES.govardhana;
    const at = toWorld(P, P.marks.hill.x, 0, P.marks.hill.z - 6);
    const y = ground.floor(at.x, at.z);
    const g = new THREE.IcosahedronGeometry(1, 3);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), yy = p.getY(i), z = p.getZ(i);
      const n = 0.85 + 0.25 * Math.sin(x * 5.1 + z * 3.7) * Math.cos(z * 4.3 - yy * 2.1);
      p.setXYZ(i, x * n, Math.max(-0.25, yy) * n, z * n);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x7a6a50, roughness: 0.95, flatShading: true }));
    m.scale.set(14, 9, 10);
    m.position.set(at.x, y - 1, at.z);
    m.rotation.y = P.yaw;
    m.castShadow = m.receiveShadow = true;
    this.env.scene.add(m);
    m.bottom = -0.25;
    m.dispose = () => { this.env.scene.remove(m); g.dispose(); };
    void stage;
    return m;
  }

  /** After the camera has moved: never inside the lifted Govardhana (under it is where the story is). */
  constrainCamera(camera) {
    const m = this.stage.metas?.hill, H = this.env.world?.hill;
    if (!m || !H?.object || !H.rest) return;
    const o = H.object, lift = o.position.y - H.rest.position.y;
    if (lift < 1) return;
    const s = o.scale.y, reach = (H.base?.len ?? 300) * o.scale.x * 0.55 + 4;
    const d = Math.hypot(camera.position.x - o.position.x, camera.position.z - o.position.z);
    if (d > reach) return;
    const bottom = o.position.y + (H.under ?? 0) * s;
    const top = Math.max(bottom - 0.4, ground.floor(camera.position.x, camera.position.z) + 0.5);
    if (camera.position.y > top) {
      camera.position.y = top;
      camera.lookAt(this.cam.cinematic ? (this.cam._look ?? this.camPoint()) : _v.copy(this.motor.pos).setY(this.motor.pos.y + 1.2));
    }
  }

  // ======================================================================== running scripts

  /** Run one Leela instance to its end. */
  async runScript(L, chapter = 0) {
    L.setup(this);
    L.chapter = chapter;
    this.running = L;
    try { await L.run(); }
    catch (e) { console.error('story error', e); this.errors = (this.errors ?? 0) + 1; this.lastError = String(e?.stack ?? e); }
    this.running = null;
    this.hud.hideDialogue();
  }

  async runChapter(n) {
    const mod = await chapterModule(n);
    if (!mod) { console.warn('No chapter', n); return false; }
    this.hud.setTag(`10.${n}`);
    this.chapterRaw(n);
    const L = new mod.default();
    await this.runScript(L, n);
    return true;
  }

  /** Start loading the people a chapter calls for, while its title card shows. */
  async chapterRaw(n) {
    try {
      const src = await chapterRaw(n);
      if (!src) return;
      const ids = [...new Set([...src.matchAll(/actor\('([a-z_0-9]+)'/g)].map((m) => m[1]))];
      ids.push(Game.player_rig());
      preload(ids);
    } catch { /* optional */ }
  }

  async runVignette(name, base = null) {
    const mod = await vignetteModule(name);
    if (!mod) return false;
    const L = new mod.default();
    if (base) { L.cast = base.cast; L.player = base.player; L.krsna = base.krsna; }
    L.setup(this);
    L.chapter = base?.chapter ?? 0;
    try { await L.play(); } catch (e) { console.error('vignette error', name, e); this.errors = (this.errors ?? 0) + 1; this.lastError = String(e?.stack ?? e); }
    this.hud.hideDialogue();
    if (!Game.seen_vignettes.includes(name)) Game.seen_vignettes.push(name);
    return true;
  }

  async runEnding() {
    const mod = await endingModule();
    if (mod) await this.runScript(new mod.default(), 90);
  }

  // ======================================================================== every frame

  update(dt, input) {
    const M = this.mood;
    M.t += dt;
    const u = this.env.post.composite.uniforms, mood = this.moodNow();
    u.uGrade.value.set(...mood.grade);
    u.uLift.value.set(...mood.lift);
    u.uSat.value = mood.sat;
    this.vision.v = damp(this.vision.v, this.vision.to, 2, dt);
    u.uVision.value = this.vision.v;
    this.flashV = Math.max(0, this.flashV - dt * 1.4);
    u.uFlash.value = this.flashV;
    this.stage.update(dt, this.env.camera.position);
    if (this.controlOn) this.tickExplore(input);
    for (const fn of this.updaters) { try { fn(dt); } catch (e) { console.warn(e); } }
    // Letterbox while the camera is the director's, not the player's.
    this.hud.film(!this.controlOn && !!this.running && !this.carded);
  }
}

export { clamp };
