// Keyboard + mouse, standard gamepad and touch, folded into one intent:
// a camera-relative move stick, a look delta and a few buttons. Button edges
// are latched so a tap between two physics ticks still counts once.

// Touch stick: px of travel for a full jog, the dead zone, how far past the
// ring (in stick lengths) is a run, and how far before the centre follows.
export const STICK = 46;
import { TOUCH, onGame } from './touch.js';

const STICK_DEAD = 0.12, RUN = 1.4, DRAG = 1.8;
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const BUTTONS = ['jump', 'swing', 'dive', 'sprint', 'act', 'size', 'face', 'pause', 'restart', 'walk', 'map', 'next', 'c1', 'c2', 'c3', 'c4', 'book'];

export class Input {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.move = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.zoom = 0;
    this.held = {};
    this.pressed = {};
    this.released = {};
    this.sources = {};
    for (const b of BUTTONS) { this.held[b] = false; this.pressed[b] = false; this.released[b] = false; this.sources[b] = new Set(); }
    this.keys = new Set();
    this.device = 'keys';
    this.locked = false;
    this.touch = { stick: null, look: null, buttons: new Map() };
    this.latches = new Map(); // touch buttons that stay on when tapped
    this.enabled = true;
    this.padEdge = new Set(); // gamepad buttons pressed this frame (for the dialogue)
    // Look settings, from the pause menu.
    this.sens = Number(localStorage.getItem('krsnaleela.sens')) || 1;
    this.invertY = localStorage.getItem('krsnaleela.invertY') === '1';
    this.listen(canvas, ui);
  }

  press(b, src) {
    const s = this.sources[b];
    if (s.size === 0) { this.held[b] = true; this.pressed[b] = true; }
    s.add(src);
  }

  release(b, src) {
    const s = this.sources[b];
    if (!s.has(src)) return;
    s.delete(src);
    if (s.size === 0) { this.held[b] = false; this.released[b] = true; }
  }

  /** Capture the mouse for camera look; call from a click handler. */
  lockMouse() {
    if (this.locked || TOUCH.on) return;
    try {
      const r = this.canvas.requestPointerLock?.();
      r?.catch?.(() => {});
    } catch { /* not allowed here: dragging still steers */ }
  }

  clearAll() {
    for (const b of BUTTONS) {
      if (this.held[b]) this.released[b] = true;
      this.held[b] = false;
      this.sources[b].clear();
    }
    this.keys.clear();
    // Thumbs too: a touch that was on screen when the app went to the background never ends.
    this.touch.stick = this.touch.look = null;
    for (const l of this.latches.values()) l.el.classList.remove('on');
  }

  listen(canvas) {
    const KEYMAP = {
      Space: 'jump', KeyE: 'swing', KeyQ: 'dive', ControlLeft: 'dive', ShiftLeft: 'sprint', ShiftRight: 'sprint',
      KeyF: 'act', KeyX: 'size', KeyT: 'face', Escape: 'pause', KeyP: 'pause', KeyR: 'restart', KeyC: 'walk', KeyM: 'map', Tab: 'map', KeyB: 'book', Enter: 'next', NumpadEnter: 'next', Digit1: 'c1', Digit2: 'c2', Digit3: 'c3', Digit4: 'c4',
    };
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.target && e.target.tagName === 'INPUT') return;
      this.device = 'keys';
      this.keys.add(e.code);
      const b = KEYMAP[e.code];
      if (b) { this.press(b, 'k' + e.code); if (e.code !== 'Escape') e.preventDefault(); }
      if (e.code === 'Tab') e.preventDefault();
    });
    addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      const b = KEYMAP[e.code];
      if (b) this.release(b, 'k' + e.code);
    });
    addEventListener('blur', () => this.clearAll());
    document.addEventListener('visibilitychange', () => document.hidden && this.clearAll());

    canvas.addEventListener('mousedown', (e) => {
      this.device = 'keys';
      if (!this.locked && e.button === 0 && this.enabled) {
        this.lockMouse();
        return;
      }
      if (e.button === 0) this.press('act', 'm0');
      if (e.button === 2) this.press('swing', 'm2');
    });
    addEventListener('mouseup', (e) => {
      if (e.button === 0) this.release('act', 'm0');
      if (e.button === 2) this.release('swing', 'm2');
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => {
      const was = this.locked;
      this.locked = document.pointerLockElement === canvas;
      this.skipMove = 2;
      // Esc while locked is eaten by the browser to release the mouse.
      if (was && !this.locked) this.onUnlock?.();
    });
    addEventListener('mousemove', (e) => {
      // Without pointer lock (refused, or in a frame that forbids it) a drag
      // with either button still steers the camera.
      if (!this.locked && !(this.enabled && e.buttons & 3 && e.target === canvas)) return;
      if (this.skipMove > 0) { this.skipMove--; return; }
      if (Math.abs(e.movementX) > 300 || Math.abs(e.movementY) > 300) return;
      this.look.x += e.movementX * 0.0026 * this.sens;
      this.look.y += e.movementY * 0.00225 * this.sens * (this.invertY ? -1 : 1);
    });
    canvas.addEventListener('wheel', (e) => { this.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });

    // Touch. Listened for on the whole window, not only the canvas, so that a
    // layer lying over the picture (a fading card, a caption's box, a hint)
    // cannot swallow the thumbs; touches on real controls are theirs.
    // (Window listeners must say passive: false, or the browser takes them as passive.)
    const opts = { passive: false };
    const mine = (e) => e.target === canvas || onGame(e.target);
    const on = (type, phase) => addEventListener(type, (e) => {
      if (phase === 'start' ? mine(e) : this.ownsTouch(e)) this.onTouch(e, phase);
    }, opts);
    on('touchstart', 'start');
    on('touchmove', 'move');
    on('touchend', 'end');
    on('touchcancel', 'end');
    addEventListener('gamepadconnected', () => { this.pad = true; });
  }

  /**
   * Touch buttons are DOM elements made by the HUD; they call this. latch: a
   * tap turns it on and it stays on (running, so that the right thumb is free
   * to look) until it is tapped again or the left thumb lets go of the stick.
   */
  bindTouchButton(el, button, latch = false) {
    const src = 't' + button;
    const set = (on) => { if (on) this.press(button, src); else this.release(button, src); el.classList.toggle('on', on); };
    if (latch) this.latches.set(button, { el, set });
    const down = (e) => {
      e.preventDefault();
      this.device = 'touch';
      navigator.vibrate?.(10);
      if (latch) set(!this.sources[button].has(src)); else set(true);
    };
    const up = (e) => { e.preventDefault(); if (!latch) set(false); };
    el.addEventListener('touchstart', down, { passive: false });
    el.addEventListener('touchend', up, { passive: false });
    el.addEventListener('touchcancel', up, { passive: false });
    el.addEventListener('mousedown', down);
    el.addEventListener('mouseup', up);
  }

  /** Is any finger of this touch event one the stick or the look pad holds? */
  ownsTouch(e) {
    const s = this.touch.stick, l = this.touch.look;
    for (const t of e.changedTouches) if ((s && s.id === t.identifier) || (l && l.id === t.identifier && !l.through)) return true;
    return false;
  }

  /** Let go of every latched touch button (the stick was let go of). */
  unlatch() {
    for (const [b, l] of this.latches) if (this.sources[b].has('t' + b)) l.set(false);
  }

  /**
   * A HUD element in the look pad (the minimap, the prompt): a tap on it still
   * works as a tap, and a drag that starts on it turns the view.
   */
  lookThrough(el) {
    el.addEventListener('touchstart', (e) => this.onTouch(e, 'start', true), { passive: true });
    el.addEventListener('touchmove', (e) => this.onTouch(e, 'move', true), { passive: false });
    el.addEventListener('touchend', (e) => this.onTouch(e, 'end', true), { passive: true });
    el.addEventListener('touchcancel', (e) => this.onTouch(e, 'end', true), { passive: true });
  }

  // The left thumb's stick floats: it is put down wherever the thumb lands in
  // the lower left. STICK px of travel is a full jog; pushed on past the ring
  // (RUN of it) the player runs, and only farther still does the stick's
  // centre follow the thumb. The right thumb drags to look, a little slower
  // when it moves slowly, for aiming, and quicker for a flick round.
  onTouch(e, phase, through = false) {
    if (!through || phase === 'move') e.preventDefault();
    this.device = 'touch';
    const W = innerWidth, H = innerHeight, R = STICK;
    for (const t of e.changedTouches) {
      if (phase === 'start') {
        if (!through && !this.touch.stick && t.clientX < W * 0.45 && t.clientY > H * 0.35) {
          this.touch.stick = { id: t.identifier, ox: t.clientX, oy: t.clientY, x: t.clientX, y: t.clientY, run: false };
        } else if (!this.touch.look) {
          this.touch.look = { id: t.identifier, x: t.clientX, y: t.clientY, t: e.timeStamp, through };
        }
      } else if (phase === 'move') {
        const s = this.touch.stick;
        if (s && s.id === t.identifier) {
          s.x = t.clientX; s.y = t.clientY;
          let dx = s.x - s.ox, dy = s.y - s.oy;
          const d = Math.hypot(dx, dy), far = R * DRAG;
          if (d > far) { s.ox += (dx / d) * (d - far); s.oy += (dy / d) * (d - far); dx = s.x - s.ox; dy = s.y - s.oy; }
          const k = Math.hypot(dx, dy) / R;
          s.run = s.run ? k > RUN - 0.2 : k > RUN;
        }
        const l = this.touch.look;
        if (l && l.id === t.identifier) {
          const dx = t.clientX - l.x, dy = t.clientY - l.y;
          const v = Math.hypot(dx, dy) / Math.max(4, e.timeStamp - l.t); // px a millisecond
          const gain = 0.75 + 0.5 * smooth(0.15, 1.6, v);
          this.look.x += dx * 0.0068 * gain * this.sens;
          this.look.y += dy * 0.0045 * gain * this.sens * (this.invertY ? -1 : 1);
          l.x = t.clientX; l.y = t.clientY; l.t = e.timeStamp;
        }
      } else {
        if (this.touch.stick && this.touch.stick.id === t.identifier) { this.touch.stick = null; this.unlatch(); }
        if (this.touch.look && this.touch.look.id === t.identifier) this.touch.look = null;
      }
    }
  }

  /** Called once per frame before simulation. */
  poll(dt) {
    let mx = 0, my = 0;
    const k = this.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) my += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) my -= 1;
    if (k.has('KeyD')) mx += 1;
    if (k.has('KeyA')) mx -= 1;
    if (k.has('ArrowLeft')) this.look.x -= 2.35 * dt;
    if (k.has('ArrowRight')) this.look.x += 2.35 * dt;
    const s = this.touch.stick;
    if (s) {
      // A small dead zone round the centre, then the whole range from a slow walk to a jog.
      const dx = (s.x - s.ox) / STICK, dy = (s.y - s.oy) / STICK, d = Math.hypot(dx, dy);
      if (d > STICK_DEAD) { const k = Math.min(1, (d - STICK_DEAD) / (1 - STICK_DEAD)) / d; mx = dx * k; my = -dy * k; }
      if (s.run) this.press('sprint', 'tstick'); else this.release('sprint', 'tstick');
    } else this.release('sprint', 'tstick');
    // Gamepad.
    this.padEdge = new Set();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p || p.mapping !== 'standard') continue;
      const dz = (x, y, d) => { const m = Math.hypot(x, y); if (m < d) return [0, 0]; const sc = (m - d) / (1 - d) / m; return [x * sc, y * sc]; };
      const [lx, ly] = dz(p.axes[0], p.axes[1], 0.16);
      const [rx, ry] = dz(p.axes[2], p.axes[3], 0.14);
      if (lx || ly) { mx = lx; my = -ly; this.device = 'pad'; }
      this.look.x += rx * 2.8 * dt * this.sens;
      this.look.y += ry * 1.6 * dt * this.sens * (this.invertY ? -1 : 1);
      const map = { 0: 'jump', 7: 'swing', 1: 'dive', 6: 'sprint', 2: 'act', 3: 'map', 11: 'face', 9: 'pause', 8: 'book' };
      for (const [i, b] of Object.entries(map)) {
        const v = p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4);
        if (v) { this.press(b, 'g' + i); this.device = 'pad'; } else this.release(b, 'g' + i);
      }
      // Button edges for the dialogue and the choices (A or X goes on, the pad's cross moves).
      const was = (this.padWas ??= []);
      for (const i of [0, 1, 2, 12, 13]) {
        const v = !!p.buttons[i]?.pressed;
        if (v && !was[i]) this.padEdge.add(i);
        was[i] = v;
      }
      if (p.buttons[4]?.pressed) this.zoom -= dt * 6;
      if (p.buttons[5]?.pressed) this.zoom += dt * 6;
      this.padRef = p;
    }
    const m = Math.hypot(mx, my);
    if (m > 1) { mx /= m; my /= m; }
    this.move.x = mx; this.move.y = my;
  }

  /** Clear edges after a physics tick consumed them. */
  consume() {
    for (const b of BUTTONS) { this.pressed[b] = false; this.released[b] = false; }
  }

  takeLook() {
    // hold: a thumb rests on the look pad, so the camera is not to swing round by itself.
    const l = { x: this.look.x, y: this.look.y, hold: !!this.touch.look };
    this.look.x = 0; this.look.y = 0;
    return l;
  }

  rumble(strength = 0.5, ms = 80) {
    const p = this.padRef;
    p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength * 0.6 }).catch?.(() => {});
    if (this.device === 'touch') navigator.vibrate?.(Math.min(30, ms / 4));
  }
}
