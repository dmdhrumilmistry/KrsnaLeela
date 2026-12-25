// Krsna Leela - shared machinery for the minigames: the overlay stage (vignette,
// title, HUD chips, intro card, countdown, result flourish), particles, input,
// a pause-aware frame loop, tweens and sound helpers.
// The games' own type (the main HUD loads only EB Garamond): Yatra One for
// titles and numbers, Cormorant Garamond for text. Only the subsets a page
// uses are downloaded.
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/yatra-one/400.css';
import './games.css';
import { icon, installIcons } from './icons.js';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a);
export const randi = (n) => Math.floor(Math.random() * n);
export const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = randi(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
export const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};
export const isAction = (e) => e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'KeyE';
export const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
export const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

const ORN = `<svg class="kg-orn" viewBox="0 0 180 12"><path d="M4 6h62M114 6h62" stroke="#ffcf6a" stroke-width="1.2" opacity=".7"/><circle cx="70" cy="6" r="1.8" fill="#ffcf6a"/><circle cx="110" cy="6" r="1.8" fill="#ffcf6a"/><path d="M90 0c4 3 6 4 10 6-4 2-6 3-10 6-4-3-6-4-10-6 4-2 6-3 10-6z" fill="#ffcf6a"/></svg>`;

// ------------------------------------------------------------------ particles

const PETAL_COLS = ['#ffb3cc', '#f58bb0', '#ffd27a', '#ffb347', '#ff8a5a', '#fff1c8'];
const SPARK_COLS = ['#fff6c8', '#ffe08a', '#ffc25a', '#ffd9a0'];

export class Particles {
  constructor(canvas, stage) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.stage = stage; this.list = []; this.running = false;
    this.resize();
  }
  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = this.c.getBoundingClientRect();
    this.w = r.width || window.innerWidth; this.h = r.height || window.innerHeight; this.dpr = dpr;
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
  }
  /** kind: petal | spark | ring | leaf | drop | ember */
  burst(x, y, { kind = 'spark', count = 16, speed = 260, colors, size = 1, up = 0, spread = Math.PI * 2, dir = -Math.PI / 2, life = 1 } = {}) {
    if (kind === 'ring') {
      this.list.push({ kind, x, y, r: 10 * size, vr: speed * 1.2, a: 1, life: 0.6 * life, t: 0, col: (colors && colors[0]) || '#ffe08a' });
    } else {
      const cols = colors || (kind === 'petal' ? PETAL_COLS : kind === 'leaf' ? ['#8fd46a', '#5aa64a', '#c6e88a'] : kind === 'drop' ? ['#cfefff', '#9fd8f0', '#ffffff'] : SPARK_COLS);
      for (let i = 0; i < count; i++) {
        const a = dir + (Math.random() - 0.5) * spread;
        const s = speed * (0.35 + Math.random() * 0.75);
        this.list.push({
          kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, t: 0, life: (0.7 + Math.random() * 0.6) * life,
          rot: Math.random() * 6.3, vrot: (Math.random() - 0.5) * 10, sz: (kind === 'spark' || kind === 'ember' ? 2 + Math.random() * 3 : 6 + Math.random() * 6) * size,
          col: cols[randi(cols.length)], sway: Math.random() * 6.3,
        });
      }
    }
    this.kick();
  }
  /** Gentle shower of petals from the top edge. */
  rain(count = 40, dur = 1.6) {
    for (let i = 0; i < count; i++) {
      const delay = Math.random() * dur;
      this.list.push({ kind: 'petal', x: Math.random() * this.w, y: -20 - Math.random() * 60, vx: rand(-30, 30), vy: rand(60, 140), t: -delay, life: 3.2,
        rot: Math.random() * 6.3, vrot: rand(-3, 3), sz: rand(7, 13), col: PETAL_COLS[randi(PETAL_COLS.length)], sway: Math.random() * 6.3, slow: true });
    }
    this.kick();
  }
  kick() {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    const step = (now) => {
      if (this.stage.dead) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      this.update(dt);
      if (this.list.length) requestAnimationFrame(step);
      else { this.running = false; this.g.clearRect(0, 0, this.c.width, this.c.height); }
    };
    requestAnimationFrame(step);
  }
  update(dt) {
    const g = this.g;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    const keep = [];
    for (const p of this.list) {
      p.t += dt;
      if (p.t < 0) { keep.push(p); continue; }
      if (p.t > p.life) continue;
      keep.push(p);
      const k = p.t / p.life;
      if (p.kind === 'ring') {
        p.r += p.vr * dt; p.vr *= 0.92;
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = p.col; g.globalAlpha = (1 - k) * 0.9; g.lineWidth = 4 * (1 - k) + 1;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.stroke();
        continue;
      }
      if (p.kind === 'petal' || p.kind === 'leaf') {
        if (p.slow) { p.vx += Math.sin(p.t * 2 + p.sway) * 30 * dt; }
        else { p.vx *= 0.97; p.vy = p.vy * 0.97 + 260 * dt; }
        p.x += p.vx * dt + Math.sin(p.t * 3 + p.sway) * 0.6; p.y += p.vy * dt; p.rot += p.vrot * dt;
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = Math.min(1, (1 - k) * 2.2);
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.abs(Math.cos(p.t * 3 + p.sway)) * 0.7 + 0.3);
        g.fillStyle = p.col; g.beginPath();
        g.moveTo(0, -p.sz); g.quadraticCurveTo(p.sz * 0.7, 0, 0, p.sz); g.quadraticCurveTo(-p.sz * 0.7, 0, 0, -p.sz); g.fill();
        g.restore();
        continue;
      }
      // spark / ember / drop
      p.vx *= 0.94; p.vy = p.vy * 0.94 + (p.kind === 'drop' ? 500 : p.kind === 'ember' ? -60 : 120) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1 - k;
      const r = p.sz * (1 - k * 0.5);
      const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3);
      grd.addColorStop(0, p.col); grd.addColorStop(0.3, p.col); grd.addColorStop(1, 'rgba(255,180,60,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(p.x, p.y, r * 3, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    this.list = keep;
  }
}

// ------------------------------------------------------------------ the stage

export class Stage {
  /**
   * @param ctx  the director's minigame context
   * @param opts { title, hint, icon, world (bool: 3D game, no veil, input passes through) }
   */
  constructor(ctx, opts = {}) {
    this.ctx = ctx;
    this.opts = opts;
    this.dead = false;
    this._offs = [];
    this._loops = new Set();
    installIcons();
    const layer = ctx.layer || document.body;
    this.root = el('div', 'kg' + (opts.world ? ' kg-world' : ''));
    this.root.innerHTML = `
      <div class="kg-veil"></div>
      <div class="kg-play"></div>
      <div class="kg-hud"></div>
      <div class="kg-head"><div class="t"></div>${ORN}<div class="h"></div></div>
      <div class="kg-say"></div>
      <canvas class="kg-fx"></canvas>`;
    layer.appendChild(this.root);
    this.play = this.root.querySelector('.kg-play');
    this.hud = this.root.querySelector('.kg-hud');
    this.head = this.root.querySelector('.kg-head');
    this.sayEl = this.root.querySelector('.kg-say');
    this.title = this.t(opts.title || '');
    this.hint = this.t(opts.hint || '');
    this.head.querySelector('.t').textContent = this.title;
    this.head.querySelector('.h').textContent = this.hint;
    if (!this.title) this.head.style.display = 'none';
    this.fx = new Particles(this.root.querySelector('.kg-fx'), this);
    this.on(window, 'resize', () => { this.fx.resize(); this.onResize?.(); });
    // keyboard, captured first so the world does not react while a game is open
    this._keyFns = []; this._keyUpFns = [];
    // (while the game is paused, presses go to the pause menu instead; releases still count)
    this.on(window, 'keydown', (e) => {
      if (this.dead || this.paused()) return;
      for (const f of this._keyFns) if (f(e)) { e.preventDefault(); e.stopPropagation(); return; }
    }, true);
    this.on(window, 'keyup', (e) => {
      if (this.dead) return;
      for (const f of this._keyUpFns) if (f(e)) { e.preventDefault(); e.stopPropagation(); return; }
    }, true);
    this._pollPad();
    if (!opts.world) this.on(this.root, 'contextmenu', (e) => e.preventDefault());
    // A pause button for the overlay games (the HUD's own is hidden under them;
    // Esc and the gamepad's Start still work as everywhere).
    const pauseFn = ctx.pause || ctx.leela?.ui?.onPause;
    if (!opts.world && typeof pauseFn === 'function') {
      const pb = el('button', 'kg-pausebtn', '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>');
      pb.setAttribute('aria-label', 'Pause');
      this.on(pb, 'pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!this.paused()) { try { pauseFn.call(ctx.leela?.ui); } catch { /* ignore */ } } });
      this.root.appendChild(pb);
      this.root.classList.add('has-pause');
    }
    requestAnimationFrame(() => this.root.classList.add('on'));
  }

  t(s) { s = s == null ? '' : String(s); try { return this.ctx.t ? this.ctx.t(s) : s; } catch { return s; } }
  get touch() { return !!this.ctx.touch || (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches); }

  sfx(name, vol, pitch) { try { this.ctx.sfx?.(name, vol, pitch); } catch { /* ignore */ } }
  music(name) { try { this.ctx.music?.(name); } catch { /* ignore */ } }

  on(target, type, fn, opts) { target.addEventListener(type, fn, opts); this._offs.push(() => target.removeEventListener(type, fn, opts)); }
  keyDown(fn) { this._keyFns.push(fn); }
  keyUp(fn) { this._keyUpFns.push(fn); }
  /** Pointer handlers on an element (default: the whole stage). Gives client coordinates. */
  pointer(fns, target = this.root) {
    if (fns.down) this.on(target, 'pointerdown', (e) => { if (!this.dead && !this.paused()) fns.down(e); });
    if (fns.move) this.on(window, 'pointermove', (e) => { if (!this.dead) fns.move(e); });
    if (fns.up) { this.on(window, 'pointerup', (e) => { if (!this.dead) fns.up(e); }); this.on(window, 'pointercancel', (e) => { if (!this.dead) fns.up(e); }); }
  }

  paused() { try { return !!this.ctx.paused?.(); } catch { return false; } }

  /**
   * A standard gamepad drives the same key handlers: A = Space, X = E (use),
   * d-pad / left stick / shoulders = arrows. In the world games the pad already
   * walks the player, so only X (use) is bridged there.
   */
  _pollPad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const world = !!this.opts.world;
    const BTN = world ? { 2: 'KeyE' } : { 0: 'Space', 2: 'KeyE', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight', 4: 'ArrowLeft', 5: 'ArrowRight', 6: 'ArrowLeft', 7: 'ArrowRight' };
    const down = new Set();
    const fake = (code) => ({ code, key: code === 'Space' ? ' ' : code.startsWith('Key') ? code.slice(3).toLowerCase() : code, repeat: false, gamepad: true, target: document.body, preventDefault() {}, stopPropagation() {} });
    const send = (code, on) => {
      if (on === down.has(code)) return;
      if (on) { if (this.paused()) return; down.add(code); for (const f of this._keyFns) if (f(fake(code))) break; }
      else { down.delete(code); for (const f of this._keyUpFns) if (f(fake(code))) break; }
    };
    const step = () => {
      if (this.dead) return;
      let pads = [];
      try { pads = navigator.getGamepads() || []; } catch { /* none */ }
      const want = new Set();
      for (const p of pads) {
        if (!p || !p.connected) continue;
        this._pad = true;
        for (const [i, code] of Object.entries(BTN)) { const b = p.buttons[i]; if (b && (b.pressed || b.value > 0.5)) want.add(code); }
        if (!world) {
          const x = p.axes[0] || 0, y = p.axes[1] || 0;
          const was = (c) => down.has(c);
          if (x < (was('ArrowLeft') ? -0.35 : -0.6)) want.add('ArrowLeft');
          if (x > (was('ArrowRight') ? 0.35 : 0.6)) want.add('ArrowRight');
          if (y < (was('ArrowUp') ? -0.35 : -0.6)) want.add('ArrowUp');
          if (y > (was('ArrowDown') ? 0.35 : 0.6)) want.add('ArrowDown');
        }
      }
      for (const c of [...down]) if (!want.has(c)) send(c, false);
      for (const c of want) send(c, true);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  /** Is a gamepad in use (for the key hints)? */
  get pad() { if (this._pad) return true; try { return [...(navigator.getGamepads?.() || [])].some((p) => p && p.connected); } catch { return false; } }

  /** Frame loop: fn(dt, t) each frame; return false to stop. Pause-aware. Resolves when stopped. */
  loop(fn) {
    return new Promise((resolve) => {
      let last = performance.now(), t = 0;
      const h = { stop: () => { this._loops.delete(h); resolve(); } };
      this._loops.add(h);
      const step = (now) => {
        if (this.dead || !this._loops.has(h)) { resolve(); return; }
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        if (!this.paused()) {
          t += dt;
          if (fn(dt, t) === false) { h.stop(); return; }
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  wait(sec) { let left = sec; return this.loop((dt) => { left -= dt; return left > 0; }); }
  tween(dur, fn, e = ease.outCubic) { let t = 0; fn(0); return this.loop((dt) => { t += dt; const k = Math.min(1, t / dur); fn(e(k)); return k < 1; }); }

  /** Floating feedback text at client coordinates. */
  pop(text, x, y, cls = '') {
    const r = this.root.getBoundingClientRect();
    const p = el('div', 'kg-pop ' + cls); p.textContent = this.t(text);
    p.style.left = (x - r.left) + 'px'; p.style.top = (y - r.top) + 'px';
    this.root.appendChild(p);
    setTimeout(() => p.remove(), 950);
  }
  say(text, cls = '', dur = 1.6) {
    const s = this.sayEl; s.className = 'kg-say ' + cls; s.textContent = this.t(text); s.style.opacity = 1;
    clearTimeout(this._sayT);
    if (dur > 0) this._sayT = setTimeout(() => { s.style.opacity = 0; }, dur * 1000);
  }
  chip(side, iconName, text = '') {
    const c = el('div', 'kg-chip ' + side, `${iconName ? `<span class="i">${icon(iconName)}</span>` : ''}<span class="v"></span>`);
    const v = c.querySelector('.v'); v.textContent = text;
    this.hud.appendChild(c);
    this.root.classList.add('has-chips');
    return { el: c, set: (s) => { v.textContent = s; }, bump: () => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } };
  }
  timer() {
    const b = el('div', 'kg-timer', '<i></i>'); this.root.appendChild(b);
    const i = b.querySelector('i');
    return { set: (f) => { i.style.transform = `scaleX(${clamp(f, 0, 1)})`; }, el: b };
  }
  /** Center of an element in client coordinates. */
  center(e) { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  size() { const r = this.root.getBoundingClientRect(); return { w: r.width || window.innerWidth, h: r.height || window.innerHeight, left: r.left, top: r.top }; }

  /** Intro card; resolves on tap / click / key. how: { desk: html, touch: html } */
  intro({ how = {}, go } = {}) {
    if (this.ctx.skipIntro) { this.root.classList.add('playing'); return Promise.resolve(); }
    const touch = this.touch;
    const line = touch ? how.touch : how.desk;
    const card = el('div', 'kg-card');
    card.innerHTML = `<div class="box">
      <div class="kg-medal">${icon(this.opts.icon || 'lotus')}</div>
      <h2></h2><p></p>
      ${line ? `<div class="kg-keys">${line}</div>` : ''}
      <button class="kg-go">${go || (touch ? 'Tap to begin' : 'Begin')}</button>
      ${touch && !this.pad ? '' : `<div class="kg-keys" style="margin-top:10px;opacity:.7"><span>or press ${touch ? '' : '<kbd>Space</kbd>'}${this.pad ? `${touch ? '' : ' / '}<kbd>A</kbd>` : ''}</span></div>`}
    </div>`;
    card.querySelector('h2').textContent = this.title || 'Play';
    card.querySelector('p').textContent = this.hint;
    this.root.appendChild(card);
    this.sfx('ui_open', 0.5);
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done || this.dead) return;
        done = true;
        this.sfx('ui_click', 0.6);
        card.classList.add('out');
        this.root.classList.add('playing');
        setTimeout(() => { card.remove(); resolve(); }, 300);
      };
      const armed = performance.now();
      this.on(card, 'pointerdown', (e) => { if (performance.now() - armed > 250) { e.preventDefault(); finish(); } });
      this.keyDown((e) => {
        if (done || e.repeat || performance.now() - armed < 250) return false;
        if (['Escape', 'Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return false;
        finish(); return true;
      });
    });
  }

  /** 3-2-1-Go. beat: seconds per count. onBeat(i) called on each count. */
  async countdown({ beat = 0.6, onBeat, words = ['3', '2', '1', 'Go!'] } = {}) {
    const c = el('div', 'kg-count'); this.root.appendChild(c);
    for (let i = 0; i < words.length; i++) {
      c.textContent = words[i];
      c.classList.remove('beat'); void c.offsetWidth; c.classList.add('beat');
      if (onBeat) onBeat(i); else this.sfx(i < words.length - 1 ? 'kartal' : 'chime', 0.5);
      await this.wait(beat);
    }
    c.remove();
  }

  /**
   * Result flourish. rating 1..3 lotuses (from score), title text, sub line.
   * Resolves after a moment or on tap.
   */
  async result({ won = true, score = won ? 1 : 0, title, sub = '', iconName } = {}) {
    if (this.dead) return;
    const rating = score >= 0.8 ? 3 : score >= 0.5 ? 2 : 1;
    const words = title || (score >= 0.8 ? 'Wonderful!' : won ? 'Well done!' : 'Good try!');
    this.root.classList.remove('playing');
    const card = el('div', 'kg-card');
    card.innerHTML = `<div class="box">
      <div class="kg-medal">${icon(iconName || this.opts.icon || 'lotus')}</div>
      <h2></h2>
      <div class="kg-rating">${[0, 1, 2].map(() => `<i>${icon('lotus')}</i>`).join('')}</div>
      <p class="sub"></p>
      <div class="tap">${this.touch ? 'Tap to continue' : 'Click or press Space'}${this.pad ? ' (or A)' : ''}</div>
    </div>`;
    card.querySelector('h2').textContent = this.t(words);
    card.querySelector('.sub').textContent = this.t(sub);
    if (!sub) card.querySelector('.sub').remove();
    this.root.appendChild(card);
    this.sfx(won ? 'success' : 'chime', 0.8);
    const box = card.querySelector('.box');
    const lots = card.querySelectorAll('.kg-rating i');
    await this.wait(0.25);
    const m = this.center(card.querySelector('.kg-medal'));
    this.fx.burst(m.x, m.y, { kind: 'ring', speed: 300 });
    this.fx.burst(m.x, m.y, { kind: won ? 'petal' : 'spark', count: won ? 36 : 14, speed: 420, up: 120 });
    if (won) this.fx.rain(score >= 0.8 ? 60 : 30, 1.4);
    for (let i = 0; i < rating; i++) {
      await this.wait(0.22);
      lots[i]?.classList.add('on');
      const p = this.center(lots[i]);
      this.fx.burst(p.x, p.y, { kind: 'spark', count: 10, speed: 200 });
      this.sfx('sparkle', 0.4, 0.9 + i * 0.15);
    }
    await new Promise((resolve) => {
      let done = false;
      const fin = () => { if (done) return; done = true; resolve(); };
      const t0 = performance.now();
      this.on(box, 'pointerdown', () => { if (performance.now() - t0 > 500) fin(); });
      this.keyDown((e) => { if (!e.repeat && isAction(e) && performance.now() - t0 > 500) { fin(); return true; } return false; });
      this.wait(this.ctx.fastResult ? 0.4 : 2.6).then(fin);
    });
    card.classList.add('out');
    await this.wait(0.3);
  }

  /** Publish internal state for automated tests (only when ctx.debug). */
  expose(obj) { if (this.ctx.debug) window.__kg = obj; }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    for (const f of this._offs) { try { f(); } catch { /* ignore */ } }
    this._offs = [];
    this._loops.clear();
    clearTimeout(this._sayT);
    this.root.remove();
    if (this.ctx.debug && window.__kg) window.__kg = null;
  }
}

/** Run a game body with a Stage and always clean up. */
export async function withStage(ctx, opts, body) {
  const S = new Stage(ctx, opts);
  try { return await body(S); }
  finally { S.destroy(); }
}

// ------------------------------------------------------------------ sound

let actx = null;
/** A small bansuri-like voice for melodic games (echo). Routed to ctx.audioOut when given. */
export function flute(ctx, freq, dur = 0.55, vol = 0.32) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = ctx.audioContext || actx || (actx = new AC());
    if (ac.state === 'suspended') ac.resume();
    const out = ctx.audioOut || ac.destination;
    const t = ac.currentTime + 0.01;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol * 0.85, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.35);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = freq * 4; lp.Q.value = 0.4;
    g.connect(lp); lp.connect(out);
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(freq * 0.985, t); o.frequency.linearRampToValueAtTime(freq, t + 0.08);
    const o2 = ac.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq * 2;
    const g2 = ac.createGain(); g2.gain.value = 0.12;
    const vib = ac.createOscillator(); vib.frequency.value = 5.2;
    const vg = ac.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(freq * 0.012, t + 0.3);
    vib.connect(vg); vg.connect(o.frequency);
    o.connect(g); o2.connect(g2); g2.connect(g);
    // breath
    const len = Math.floor(ac.sampleRate * 0.25);
    const buf = ac.createBuffer(1, len, ac.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const n = ac.createBufferSource(); n.buffer = buf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq * 2.5; bp.Q.value = 2;
    const ng = ac.createGain(); ng.gain.value = vol * 0.25;
    n.connect(bp); bp.connect(ng); ng.connect(out);
    const end = t + dur + 0.4;
    [o, o2, vib].forEach((x) => { x.start(t); x.stop(end); });
    n.start(t);
  } catch { /* no audio */ }
}

export { icon };
