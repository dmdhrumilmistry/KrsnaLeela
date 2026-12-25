// What is drawn over the world while playing: the letterbox and fades, the
// dialogue box and the choices, title cards and captions, the objective, the
// prompt, toasts and the "+1" of a bond growing, world markers and emotes over
// heads, the minimap, the touch controls. Every story call that waits returns
// a Promise. (The shell screens, title, creator, book and settings, are in
// shell.js.)

import * as THREE from 'three';
import { icon } from './icons.js';
import { Game, AFFINITIES, ITEMS } from '../story/state.js';

export const h = (tag, cls = '', html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Story text: escaped, with [i] [b] [center] tags from the old scripts, and hyphens for dashes. */
export function rich(s) {
  return esc(String(s ?? '').replace(/[\u2013\u2014]/g, '-'))
    .replace(/\[i\]/g, '<i>').replace(/\[\/i\]/g, '</i>').replace(/\[b\]/g, '<b>').replace(/\[\/b\]/g, '</b>')
    .replace(/\[\/?(center|color[^\]]*|font_size[^\]]*|u|s)\]/g, '').replace(/\[url=([^\]]+)\]([^[]*)\[\/url\]/g, '<a href="$1" target="_blank" rel="noopener">$2</a>')
    .replace(/(https?:\/\/[^\s<]+)/g, (m, u, off, str) => (str.slice(Math.max(0, off - 6), off).includes('href=') ? m : `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\//, '')}</a>`));
}
/** Whether the game is paused: time on screen stands still while it is. (Set by main.js.) */
export const clock = { paused: () => false };
/** After `ms` of unpaused time, call fn. Returns a function that cancels it. */
export function after(ms, fn) {
  let left = ms, last = performance.now(), id = 0, gone = false;
  const step = () => {
    const now = performance.now();
    if (!clock.paused()) left -= now - last;
    last = now;
    if (gone) return;
    if (left <= 0) fn(); else id = setTimeout(step, Math.min(left, 100));
  };
  id = setTimeout(step, Math.min(left, 100));
  return () => { gone = true; clearTimeout(id); };
}
const sleep = (ms) => new Promise((r) => after(ms, r));
const _p = new THREE.Vector3();

// The fonts live in public/fonts; their address depends on where the game is served.
(() => {
  const B = import.meta.env.BASE_URL + 'fonts/';
  const st = document.createElement('style');
  st.textContent = `@font-face{font-family:'EB Garamond';src:url('${B}EBGaramond.ttf') format('truetype');font-weight:400 800;font-style:normal;font-display:swap}
@font-face{font-family:'EB Garamond';src:url('${B}EBGaramond-Italic.ttf') format('truetype');font-weight:400 800;font-style:italic;font-display:swap}
@font-face{font-family:'Tiro Devanagari Sanskrit';src:url('${B}TiroDevanagariSanskrit-Regular.ttf') format('truetype');font-display:swap}`;
  document.head.appendChild(st);
})();

export class Hud {
  constructor(root) {
    this.root = root;
    this.coarse = matchMedia('(pointer: coarse)').matches;
    this.layer = h('div', 'layer');
    root.appendChild(this.layer);
    this.bars = h('div', 'layer bars');
    this.layer.appendChild(this.bars);
    this.hud = h('div', 'hud off');
    this.layer.appendChild(this.hud);
    this.tag = h('div', 'tagline hide-film');
    this.objective = h('div', 'objective hide-film');
    this.hud.append(this.tag, this.objective);
    // Stats: prema and the three things carried.
    this.stats = h('div', 'stats hide-film');
    this.statEls = {};
    for (const k of ['prema', 'butter', 'flower', 'gunja']) {
      const s = h('div', 'stat', `<span class="i">${icon(k)}</span><span class="v">0</span>`);
      s.title = k === 'prema' ? 'Prema' : ITEMS[k].name;
      this.stats.appendChild(s);
      this.statEls[k] = s;
    }
    this.hud.appendChild(this.stats);
    this.btns = h('div', 'hudbtns hide-film');
    this.bookBtn = h('button', 'icon-btn', icon('book'));
    this.bookBtn.title = 'Leela Book (B)';
    this.pauseBtn = h('button', 'icon-btn', icon('pause'));
    this.pauseBtn.title = 'Pause (Esc)';
    this.btns.append(this.bookBtn, this.pauseBtn);
    this.hud.appendChild(this.btns);
    this.bookBtn.onclick = () => this.onBook?.();
    this.pauseBtn.onclick = () => this.onPause?.();
    // Minimap.
    this.mini = h('div', 'minimap hide-film');
    this.miniCanvas = h('canvas');
    this.miniCanvas.width = this.miniCanvas.height = 200;
    this.mini.appendChild(this.miniCanvas);
    this.hud.appendChild(this.mini);
    this.prompt = h('div', 'prompt');
    this.prompt.onclick = () => this.onPromptTap?.();
    this.hud.appendChild(this.prompt);
    this.markerLayer = h('div', 'layer hide-film');
    this.hud.appendChild(this.markerLayer);
    this.place = h('div', 'place', '<div class="s"></div><div class="n"></div>');
    this.layer.appendChild(this.place);
    // Story layers.
    this.emoteLayer = h('div', 'layer');
    this.layer.appendChild(this.emoteLayer);
    this.caption_ = h('div', 'caption');
    this.layer.appendChild(this.caption_);
    this.dlg = h('div', 'dialogue', `<div class="box"><div class="who"></div><div class="text"></div><div class="more">${icon('lotus')}</div></div>`);
    this.dlgWho = this.dlg.querySelector('.who');
    this.dlgText = this.dlg.querySelector('.text');
    this.layer.appendChild(this.dlg);
    this.choiceBox = h('div', 'choices');
    this.layer.appendChild(this.choiceBox);
    this.toasts = h('div', 'toasts');
    this.layer.appendChild(this.toasts);
    this.touch = h('div', 'touch');
    this.layer.appendChild(this.touch);
    this.fadeEl = h('div', 'fade');
    this.layer.appendChild(this.fadeEl);
    this.busyEl = h('div', 'busy', `<span class="lotus">${icon('lotus')}</span><span class="t"></span>`);
    this.layer.appendChild(this.busyEl);
    this.cardEl = null;
    this.waiting = null;   // resolver for the line on screen
    this.choosing = null;  // { resolve, opts, sel }
    this.typing = null;
    this.markers = new Map();
    this.emotes = [];
    this.gains = [];
    this.textSpeed = 1;

    // Advancing dialogue: a click on the box or the world, Space, Enter, F.
    this.dlg.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.advance(); });
    addEventListener('pointerdown', (e) => { if (this.waiting && e.target.tagName === 'CANVAS') this.advance(); });
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.choosing) {
        const n = Number(e.key);
        if (n >= 1 && n <= 9) { this.pickChoice(n - 1); e.preventDefault(); return; }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') { this.moveChoice(1); e.preventDefault(); }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') { this.moveChoice(-1); e.preventDefault(); }
        if (e.code === 'Enter' || e.code === 'Space') { this.pickChoice(this.choosing.sel); e.preventDefault(); }
        return;
      }
      if (this.waiting && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF' || e.code === 'NumpadEnter')) { this.advance(); e.preventDefault(); }
      if (this.cardEl && (e.code === 'Enter' || e.code === 'Space')) { this.cardEl.querySelector('.btn')?.click(); e.preventDefault(); }
    });
    Game.on((kind, key, delta) => {
      if (kind === 'affinity' || kind === 'item') this.refreshStats(key, delta);
      if (kind === 'keepsake') this.toast('star', `Keepsake: ${key}`);
    });
  }

  // ------------------------------------------------------------ frame
  showHud(on) { this.hud.classList.toggle('off', !on); if (on) this.refreshStats(); }
  film(on) { this.bars.classList.toggle('on', !!on); this.filming = !!on; }
  setTag(t) { this.tag.textContent = t ?? ''; }
  setObjective(t) {
    this.objective.classList.toggle('show', !!t);
    if (t) this.objective.innerHTML = rich(t);
  }
  setPrompt(html, ic = 'hand') {
    if (html === this.promptNow) return;
    this.promptNow = html;
    this.prompt.classList.toggle('show', !!html);
    if (html) this.prompt.innerHTML = `<span class="i">${icon(ic)}</span><span>${html}</span>`;
  }
  /** The name of a place, large, as one arrives. */
  showPlace(name, sub = '') {
    this.place.querySelector('.n').textContent = name;
    this.place.querySelector('.s').textContent = sub;
    this.place.classList.add('show');
    clearTimeout(this.placeT);
    this.placeT = setTimeout(() => this.place.classList.remove('show'), 3600);
  }

  fadeOut(dur = 0.6) { this.fadeEl.style.transitionDuration = dur + 's'; this.fadeEl.classList.add('on'); return sleep(Game.fast() ? 10 : dur * 1000); }
  fadeIn(dur = 0.8) { this.fadeEl.style.transitionDuration = dur + 's'; this.fadeEl.classList.remove('on'); return sleep(Game.fast() ? 10 : dur * 1000); }
  get black() { return this.fadeEl.classList.contains('on'); }

  refreshStats(key, delta) {
    for (const k of ['prema', 'butter', 'flower', 'gunja']) {
      const v = k === 'prema' ? Game.prema : Game.items[k] ?? 0;
      const el = this.statEls[k];
      el.querySelector('.v').textContent = v;
      el.style.display = k === 'gunja' && !v ? 'none' : '';
    }
    if (key && delta) {
      const el = this.statEls[key];
      if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
      this.gain(key, delta);
    }
  }

  /** "+1" floating up with the bond's icon, near the middle of the screen. */
  gain(key, delta) {
    const name = key === 'prema' ? 'Prema' : AFFINITIES[key]?.name ?? ITEMS[key]?.name ?? key;
    const e = h('div', 'gain' + (delta < 0 ? ' neg' : ''), `<span class="i">${icon(key)}</span>${delta > 0 ? '+' : ''}${delta} <small style="font-size:.7em;font-weight:500">${esc(name)}</small>`);
    const n = this.gains.filter((g) => g.isConnected).length;
    e.style.left = 50 + (n % 3 - 1) * 14 + '%';
    e.style.top = 40 - n * 5 + '%';
    this.layer.appendChild(e);
    this.gains.push(e);
    setTimeout(() => e.remove(), 2100);
  }

  toast(ic, text, dur = 2.8) {
    const e = h('div', 'toast', `<span class="i">${icon(ic)}</span><span>${rich(text)}</span>`);
    e.style.animationDuration = dur + 's';
    this.toasts.appendChild(e);
    setTimeout(() => e.remove(), dur * 1000 + 100);
  }

  /** A quiet note in the corner while something loads (null to clear). */
  busy(text) {
    this.busyEl.querySelector('.t').textContent = text ?? '';
    this.busyEl.classList.toggle('show', !!text);
  }

  // ------------------------------------------------------------ dialogue
  /**
   * A line on screen until it is read and dismissed. opts: style ('narrate',
   * 'thought'), wait (seconds: then it goes on by itself).
   */
  say(who, text, opts = {}) {
    this.closeChoices();
    const style = opts.style ?? (who ? '' : 'narrate');
    this.dlg.className = 'dialogue show ' + style;
    this.dlgWho.textContent = who ?? '';
    const html = rich(text);
    this.layer.classList.add('talking');
    if (this.waiting) this.waiting(); // whatever was waiting is over
    return new Promise((resolve) => {
      const plain = this.dlgText;
      const full = html;
      // Typewriter over the plain text; tags are kept whole.
      const parts = full.split(/(<[^>]+>)/);
      let shown = 0, total = parts.reduce((n, p) => n + (p.startsWith('<') ? 0 : p.length), 0);
      const render = () => {
        let left = shown, out = '';
        for (const p of parts) { if (p.startsWith('<')) out += p; else { out += p.slice(0, Math.max(0, left)); left -= p.length; } }
        plain.innerHTML = out;
      };
      const cps = 48 * (Game.settings.text_speed ?? 1);
      let typed = 0, last = performance.now();
      clearInterval(this.typing);
      this.dlg.classList.remove('done');
      const finish = () => { shown = total; render(); clearInterval(this.typing); this.typing = null; this.dlg.classList.add('done'); };
      if (Game.fast() || Game.settings.reduce_motion) finish();
      else render(); // the last line's words go at once, with its speaker's name
      if (!this.dlg.classList.contains('done')) this.typing = setInterval(() => {
        const now = performance.now();
        if (!clock.paused()) typed += (now - last) / 1000;
        last = now;
        shown = Math.min(total, Math.floor(typed * cps)); render(); if (shown >= total) finish();
      }, 30);
      this.finishTyping = () => { if (shown < total) { finish(); return true; } return false; };
      let cancel = null;
      const done = () => { this.waiting = null; cancel?.(); resolve(); };
      this.waiting = done;
      const autoT = opts.wait ?? (Game.autoplay ? (Game.fast() ? 0.01 : 1.2 + text.length / 30) : Game.settings.auto ? 1.8 + text.length / 22 : 0);
      if (autoT) cancel = after(autoT * 1000, () => { finish(); done(); });
      this.onLine?.(who, text);
    });
  }

  advance() {
    if (!this.waiting) return;
    if (this.finishTyping?.()) return;
    this.onAdvance?.();
    this.waiting();
  }

  hideDialogue() {
    this.dlg.classList.remove('show');
    this.layer.classList.remove('talking');
    clearInterval(this.typing);
    if (this.waiting) { const w = this.waiting; this.waiting = null; w(); }
  }

  // ------------------------------------------------------------ choices
  /**
   * A decision. options: strings or { text, aff, prema, cost, give, locked,
   * hint }. Returns the index picked. Effects are applied by the caller.
   */
  choose(question, options) {
    this.closeChoices();
    this.layer.classList.add('talking');
    const box = this.choiceBox;
    box.innerHTML = '';
    if (question) box.appendChild(h('div', 'q', rich(question)));
    const enabled = [];
    const buttons = options.map((o, i) => {
      const d = typeof o === 'string' ? { text: o } : o ?? { text: '' };
      const b = h('button', 'choice');
      let can = !d.locked;
      for (const [k, n] of Object.entries(d.cost ?? {})) if (!Game.has_item(k, n)) can = false;
      b.disabled = !can;
      const badges = [];
      for (const [k, n] of Object.entries(d.aff ?? {})) if (n) badges.push([k, n]);
      if (d.prema) badges.push(['prema', d.prema]);
      for (const [k, n] of Object.entries(d.cost ?? {})) badges.push([k, -n]);
      for (const [k, n] of Object.entries(d.give ?? {})) badges.push([k, n]);
      b.innerHTML = `<span class="k">${i + 1}</span><span class="t">${rich(d.text)}${d.hint && !can ? `<br><small style="opacity:.7">${rich(d.hint)}</small>` : ''}</span><span class="badges">${badges.map(([k, n]) => `<span class="badge ${n > 0 ? 'pos' : 'neg'}"><span class="i">${icon(k)}</span>${n > 0 ? '+' : ''}${n}</span>`).join('')}</span>`;
      b.onclick = (e) => { e.stopPropagation(); this.pickChoice(i); };
      b.onmouseenter = () => { if (this.choosing) { this.choosing.sel = i; this.markSel(); } this.onHover?.(); };
      box.appendChild(b);
      if (can) enabled.push(i);
      return b;
    });
    return new Promise((resolve) => {
      this.choosing = { resolve, buttons, enabled, sel: enabled[0] ?? 0 };
      if (!this.coarse) this.markSel();
      if (Game.autoplay) after(Game.fast() ? 10 : 1600, () => this.pickChoice(enabled.length ? enabled[Math.floor(Math.random() * enabled.length)] : 0));
    });
  }
  markSel() { const c = this.choosing; if (!c) return; c.buttons.forEach((b, i) => b.classList.toggle('sel', i === c.sel)); }
  moveChoice(d) {
    const c = this.choosing;
    if (!c || !c.enabled.length) return;
    const at = c.enabled.indexOf(c.sel);
    c.sel = c.enabled[(at + d + c.enabled.length) % c.enabled.length];
    this.markSel();
  }
  pickChoice(i) {
    const c = this.choosing;
    if (!c || !c.enabled.includes(i)) return;
    this.choosing = null;
    this.closeChoices();
    this.onChose?.();
    c.resolve(i);
  }
  closeChoices() { this.choiceBox.innerHTML = ''; if (!this.waiting) this.layer.classList.remove('talking'); }

  // ------------------------------------------------------------ captions and cards
  async caption(text, dur = 2.5) {
    this.caption_.innerHTML = rich(text);
    this.caption_.classList.add('show');
    await sleep(Game.fast() ? 10 : (0.6 + dur) * 1000);
    this.caption_.classList.remove('show');
    await sleep(Game.fast() ? 5 : 600);
  }

  /** A full-screen title card. Resolves when its button is pressed. */
  async card(kicker, title, sub = '', body = '', button = 'Continue') {
    if (this.black) await this.fadeIn(0.5);
    this.cardEl?.remove();
    const c = (this.cardEl = h('div', 'card', `<div class="in"><div class="kick">${rich(kicker)}</div><div class="ttl">${rich(title)}</div><div class="plc">${rich(sub)}</div>${body ? `<div class="body">${rich(body)}</div>` : ''}<button class="btn primary">${rich(button)}</button></div>`));
    this.layer.appendChild(c);
    requestAnimationFrame(() => c.classList.add('show'));
    this.onCard?.(true);
    await new Promise((resolve) => {
      const b = c.querySelector('.btn');
      b.onclick = (e) => { e.stopPropagation(); this.onChose?.(); resolve(); };
      if (Game.autoplay) after(Game.fast() ? 10 : 2500, resolve);
    });
    c.classList.remove('show');
    this.onCard?.(false);
    await sleep(Game.fast() ? 5 : 700);
    c.remove();
    if (this.cardEl === c) this.cardEl = null;
  }

  // ------------------------------------------------------------ world-space things
  /** A marker over a place in the world. Returns a handle with remove(). */
  addMarker(label, ic = 'go') {
    const e = h('div', 'marker', `<div class="pin">${icon(ic)}</div><div class="lbl">${rich(label)}</div><div class="d"></div>`);
    this.markerLayer.appendChild(e);
    const m = { el: e, pos: new THREE.Vector3(), label, remove: () => { e.remove(); this.markers.delete(m); } };
    this.markers.set(m, true);
    return m;
  }

  /** A little icon popping up over someone's head. getPos() gives the world point. */
  emote(kind, getPos) {
    const e = h('div', 'emote', icon(kind === 'music' || kind === 'notes' ? 'music' : kind === 'butter' ? 'butter' : kind === 'flower' ? 'flower' : kind));
    this.emoteLayer.appendChild(e);
    const it = { el: e, getPos, t: 0 };
    this.emotes.push(it);
    setTimeout(() => { e.remove(); this.emotes.splice(this.emotes.indexOf(it), 1); }, 2450);
  }

  /** Every frame: put markers and emotes where their points are on screen. */
  project(camera, from) {
    const W = innerWidth, H = innerHeight;
    for (const it of this.emotes) {
      const p = it.getPos?.();
      if (!p) continue;
      _p.copy(p).project(camera);
      const on = _p.z < 1 && Math.abs(_p.x) < 1.1 && Math.abs(_p.y) < 1.1;
      it.el.style.display = on ? '' : 'none';
      it.el.style.left = ((_p.x + 1) / 2) * W + 'px';
      it.el.style.top = ((1 - _p.y) / 2) * H + 'px';
    }
    for (const m of this.markers.keys()) {
      const e = m.el;
      if (m.hidden) { e.style.display = 'none'; continue; }
      _p.copy(m.pos).project(camera);
      let x = (_p.x + 1) / 2 * W, y = (1 - _p.y) / 2 * H;
      const behind = _p.z > 1;
      const edge = behind || x < 30 || x > W - 30 || y < 60 || y > H - 30;
      if (behind) { x = W - x; y = H - 40; }
      e.style.display = '';
      e.classList.toggle('edge', edge);
      e.style.left = Math.min(W - 30, Math.max(30, x)) + 'px';
      e.style.top = Math.min(H - 30, Math.max(70, y)) + 'px';
      if (from) { const d = Math.round(m.pos.distanceTo(from)); e.querySelector('.d').textContent = d > 6 ? d + ' m' : ''; }
    }
  }

  // ------------------------------------------------------------ minimap
  /** map: { draw(ctx, cx, cz, scale, size) } from the world, or null. */
  drawMap(world, pos, yaw, targets = [], people = []) {
    const c = this.miniCanvas, x = c.getContext('2d'), S = c.width, R = S / 2, scale = 1.4; // pixels a metre
    x.save();
    x.clearRect(0, 0, S, S);
    x.translate(R, R);
    x.rotate(yaw);
    if (world?.drawMap) world.drawMap(x, pos.x, pos.z, scale, S);
    else {
      x.fillStyle = '#4a5a2a'; x.fillRect(-S, -S, 2 * S, 2 * S);
    }
    // People and markers.
    for (const p of people) {
      const dx = (p.x - pos.x) * scale, dz = (p.z - pos.z) * scale;
      if (dx * dx + dz * dz > R * R * 1.8) continue;
      x.fillStyle = p.color ?? '#fff4dc';
      x.beginPath(); x.arc(dx, dz, p.r ?? 3, 0, 6.283); x.fill();
    }
    x.restore();
    x.save();
    x.translate(R, R);
    for (const t of targets) {
      if (!t) continue;
      const dx = (t.x - pos.x) * scale, dz = (t.z - pos.z) * scale;
      const ry = dx * Math.cos(yaw) - dz * Math.sin(yaw), rz = dx * Math.sin(yaw) + dz * Math.cos(yaw);
      const d = Math.hypot(ry, rz), k = d > R - 12 ? (R - 12) / d : 1;
      x.fillStyle = '#ffd27a'; x.strokeStyle = '#3a200a'; x.lineWidth = 2;
      x.beginPath(); x.arc(ry * k, rz * k, 7, 0, 6.283); x.fill(); x.stroke();
    }
    // The player, always up.
    x.fillStyle = '#ffffff'; x.strokeStyle = '#000a'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, -10); x.lineTo(7, 8); x.lineTo(0, 4); x.lineTo(-7, 8); x.closePath(); x.fill(); x.stroke();
    x.restore();
  }

  // ------------------------------------------------------------ touch
  buildTouch(input) {
    this.layer.classList.add('touchui');
    this.touch.classList.add('on');
    this.touch.innerHTML = '';
    this.touch.appendChild(h('div', 'hint-stick'));
    this.stickEl = h('div', 'stick', '<i></i>');
    this.touch.appendChild(this.stickEl);
    const B = {};
    for (const [k, ic] of [['jump', 'jump'], ['act', 'hand'], ['sprint', 'run']]) {
      const b = h('div', 'tb ' + k, icon(ic));
      this.touch.appendChild(b);
      input.bindTouchButton(b, k);
      B[k] = b;
    }
    const d = h('div', 'tb dive', '▼');
    this.touch.appendChild(d);
    input.bindTouchButton(d, 'dive');
    B.dive = d;
    this.tb = B;
    this.input = input;
  }

  updateTouch(m) {
    if (!this.input) return;
    const s = this.input.touch.stick;
    this.stickEl.classList.toggle('on', !!s);
    if (s) {
      this.stickEl.style.left = s.ox + 'px'; this.stickEl.style.top = s.oy + 'px';
      const i = this.stickEl.firstChild;
      i.style.transform = `translate(${s.x - s.ox}px, ${s.y - s.oy}px)`;
    }
    if (this.tb) this.tb.dive.style.display = m?.mode === 'climb' || m?.mode === 'swim' ? '' : 'none';
  }
}
