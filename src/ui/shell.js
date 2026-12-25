// The game's shell: the loading screen, the title menu over the evening in
// Vṛndāvana, making your gopa or gopī, the chapter list, the Leela Book
// (chapters, journal, keepsakes, bonds), the pause menu and the settings.

import { h, rich } from './hud.js';
import { icon } from './icons.js';
import { Game, AFFINITIES, KEEPSAKES, CHAPTER_COUNT } from '../story/state.js';
import { CHAPTERS, title as chapterTitle } from '../story/catalog.js';

const QUOTES = [
  'Vraja, where every step is a dance and every word a song.',
  'The cows know the way home at dusk; so does the heart.',
  'In Vṛndāvana even the dust is sweet.',
  'A flute is heard in the forest, and everyone stops what they are doing.',
];
const NAMES = { gopa: ['Madhu', 'Śyāma', 'Gopāla', 'Vasanta', 'Ananda', 'Kuñja', 'Bhadra'], gopi: ['Mālatī', 'Campakā', 'Tulasī', 'Kamalā', 'Madhavī', 'Kusuma', 'Mañjarī'] };

export class Shell {
  constructor(root, hooks) {
    this.root = root;
    this.hooks = hooks; // { newGame(profile), continueGame(), playChapter(n), toTitle(), settingsChanged(), resume() }
    this.panel = null;
    addEventListener('keydown', (e) => { if (e.code === 'Escape' && this.panel && !this.hooks.playing?.()) { e.preventDefault(); this.close(); } });
  }

  // ------------------------------------------------------------ loading
  loading() {
    const l = (this.load = h('div', 'loading', `<div class="inner">
      <h1 class="logo">Kṛṣṇa Līlā</h1><div class="logo-deva">कृष्णलीला</div>
      <div class="ornament"></div>
      <p class="quote">${QUOTES[Math.floor(Math.random() * QUOTES.length)]}</p>
      <div class="bar"><i></i></div><div class="status">Waking Vraja…</div></div>
      <div class="credit">The Tenth Canto of Śrīmad-Bhāgavatam, lived as a child of Vraja.</div>`));
    for (let i = 0; i < 14; i++) {
      const p = h('div', 'petal');
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = 7 + Math.random() * 9 + 's';
      p.style.animationDelay = -Math.random() * 14 + 's';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      l.appendChild(p);
    }
    this.root.appendChild(l);
  }
  progress(f, status) {
    if (!this.load) return;
    this.load.querySelector('.bar i').style.width = Math.round(f * 100) + '%';
    if (status != null) this.load.querySelector('.status').textContent = status;
  }
  loaded() {
    if (!this.load) return;
    const l = this.load;
    this.load = null;
    l.classList.add('gone');
    setTimeout(() => l.remove(), 1400);
  }

  // ------------------------------------------------------------ title
  title() {
    this.menuEl?.remove();
    const has = Game.has_save();
    const m = (this.menuEl = h('div', 'menu', `
      <h1 class="logo">Kṛṣṇa Līlā</h1><div class="logo-deva">कृष्णलीला</div>
      <div class="tag">Live the ninety chapters of the Tenth Canto beside Kṛṣṇa, as a child of Vraja.</div>
      <div class="items"></div>
      <div class="foot">Śrīmad-Bhāgavatam, Canto 10 · read it at vedabase.io</div>`));
    const items = m.querySelector('.items');
    const add = (label, fn, primary = false) => { const b = h('button', 'btn' + (primary ? ' primary' : ''), label); b.onclick = () => { this.click(); fn(); }; items.appendChild(b); return b; };
    if (has) {
      Game.load_game();
      add(`Continue · ${rich(Game.player_name())} · Day ${Game.day}`, () => this.hooks.continueGame(), true);
    }
    add('New life in Vraja', () => this.creator(), !has);
    add('Chapters', () => this.chapters(true));
    add('Settings', () => this.settings());
    this.root.appendChild(m);
  }
  hideTitle() { const m = this.menuEl; if (!m) return; this.menuEl = null; m.classList.add('gone'); setTimeout(() => m.remove(), 900); }
  click() { this.hooks.sfx?.('ui_click'); }

  // ------------------------------------------------------------ panels
  open(html, onClose) {
    // (One panel opened over another replaces it: the old one's onClose is not called.)
    this.close(true, true);
    const w = h('div', 'panel-wrap');
    const p = h('div', 'panel', html);
    w.appendChild(p);
    this.root.appendChild(w);
    requestAnimationFrame(() => w.classList.add('show'));
    this.panel = { w, p, onClose };
    this.hooks.sfx?.('ui_open');
    w.addEventListener('pointerdown', (e) => { if (e.target === w && onClose) this.close(); });
    return p;
  }
  /** Close the panel. dismiss: close it without its onClose (it is being replaced, or play resumes). */
  close(quiet = false, dismiss = false) {
    const P = this.panel;
    if (!P) return;
    this.panel = null;
    P.w.classList.remove('show');
    setTimeout(() => P.w.remove(), 350);
    if (!quiet) this.hooks.sfx?.('ui_close');
    if (!dismiss) P.onClose?.();
  }
  get open_() { return !!this.panel; }

  creator() {
    let role = 'gopa';
    const p = this.open(`<h2>Who are you in Vraja?</h2><div class="sub">A child of the cowherd village, beside Kṛṣṇa from the day He is born.</div>
      <div class="roles">
        <div class="role on" data-r="gopa"><div class="glyph">${icon('sakha')}</div><b>Gopa</b><span>a cowherd boy, one of Kṛṣṇa's sakhās</span></div>
        <div class="role" data-r="gopi"><div class="glyph">${icon('gopi')}</div><b>Gopī</b><span>a cowherd girl, one of the sakhīs of Vraja</span></div>
      </div>
      <div class="namebox"><input maxlength="18" placeholder="Your name" autocomplete="off" spellcheck="false"><div class="chips"></div></div>
      <div class="row"><button class="btn" data-a="back">Back</button><button class="btn primary" data-a="go">Begin your life in Vraja</button></div>`, () => {});
    const input = p.querySelector('input');
    const chips = p.querySelector('.chips');
    const fill = () => {
      chips.innerHTML = '';
      for (const n of NAMES[role]) { const c = h('span', 'chip', n); c.onclick = () => { input.value = n; this.click(); }; chips.appendChild(c); }
    };
    fill();
    for (const r of p.querySelectorAll('.role')) r.onclick = () => {
      role = r.dataset.r;
      for (const o of p.querySelectorAll('.role')) o.classList.toggle('on', o === r);
      if (!input.value || NAMES.gopa.includes(input.value) || NAMES.gopi.includes(input.value)) input.value = '';
      fill();
      this.click();
    };
    input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') p.querySelector('[data-a=go]').click(); });
    p.querySelector('[data-a=back]').onclick = () => this.close();
    // A life already lived here is not let go at one press: the first asks.
    let old = null;
    try { old = Game.has_save() ? JSON.parse(localStorage.getItem('krsnaleela.save')) : null; } catch { old = null; }
    let sure = !old;
    p.querySelector('[data-a=go]').onclick = (e) => {
      if (!sure) {
        sure = true;
        e.currentTarget.textContent = 'Yes, begin again';
        const w = h('div', 'sub warn', `This lets go of the life of ${rich(old.profile?.name || 'your last child of Vraja')} (Day ${Number(old.day) || 1}). Press again to begin anew.`);
        p.querySelector('.row').before(w);
        this.click();
        return;
      }
      const name = input.value.trim().replace(/[\u2013\u2014]/g, '-') || NAMES[role][0];
      this.close(true);
      this.hooks.newGame({ name, role });
    };
    setTimeout(() => { if (!matchMedia('(pointer: coarse)').matches) input.focus(); }, 300);
  }

  /** The chapter list. fromTitle: replaying from the title (any unlocked chapter). back: what closing returns to. */
  chapters(fromTitle = false, back = null) {
    const all = new URLSearchParams(location.search).has('all');
    if (fromTitle && Game.has_save()) Game.load_game();
    const p = this.open(`<button class="icon-btn close">✕</button><h2>The Tenth Canto</h2><div class="sub">Ninety chapters. Lived ones can be played again; the rest open as you live them.</div><div class="grid90"></div>`, () => back?.());
    p.querySelector('.close').onclick = () => this.close();
    const g = p.querySelector('.grid90');
    for (let n = 1; n <= CHAPTER_COUNT; n++) {
      const b = h('button', 'ch' + (Game.completed.includes(n) ? ' done' : ''), `<div class="n">10.${n}</div><div class="t">${rich(chapterTitle(n))}</div>`);
      b.disabled = !(all || Game.is_unlocked(n));
      b.title = CHAPTERS[n]?.summary ?? '';
      b.onclick = () => { this.close(true, true); this.hooks.playChapter(n); };
      g.appendChild(b);
    }
  }

  book(tab = 'bonds', back = null) {
    const p = this.open(`<button class="icon-btn close">✕</button><h2>The Leela Book</h2><div class="sub">${rich(Game.player_name())}, ${Game.g('gopa', 'gopī')} of Vraja · Day ${Game.day}</div>
      <div class="tabs"><button class="tab" data-t="bonds">Bonds</button><button class="tab" data-t="journal">Journal</button><button class="tab" data-t="keeps">Keepsakes</button><button class="tab" data-t="chapters">Chapters</button></div><div class="body"></div>`, () => (back ? back() : this.hooks.resume?.()));
    p.querySelector('.close').onclick = () => this.close();
    const body = p.querySelector('.body');
    const show = (t) => {
      for (const b of p.querySelectorAll('.tab')) b.classList.toggle('on', b.dataset.t === t);
      body.innerHTML = '';
      if (t === 'bonds') {
        const max = Math.max(10, ...Object.values(Game.aff), Game.prema);
        const row = (ic, name, desc, v) => h('div', 'bond', `<span class="ic">${icon(ic)}</span><div><div class="lbl">${name}<small>${desc}</small></div><div class="meter"><i style="width:${Math.max(0, Math.min(100, (v / max) * 100))}%"></i></div></div><span class="v">${v}</span>`);
        body.appendChild(row('prema', 'Prema', 'love for Kṛṣṇa', Game.prema));
        for (const [k, a] of Object.entries(AFFINITIES)) body.appendChild(row(k, a.name, a.desc, Game.aff[k] ?? 0));
        body.appendChild(h('div', 'entry', `<div class="k">Carried</div><div class="x">${Game.items.butter ?? 0} butter · ${Game.items.flower ?? 0} flowers · ${Game.items.gunja ?? 0} guñjā seeds</div>`));
      }
      if (t === 'journal') {
        if (!Game.journal.length) body.appendChild(h('div', 'entry', '<div class="x">Nothing written yet. Live a little, and remember it.</div>'));
        for (const e of [...Game.journal].reverse()) body.appendChild(h('div', 'entry', `<div class="k">${e.chapter ? 'Chapter ' + e.chapter : 'Day ' + e.day}</div><div class="x">${rich(e.text)}</div>`));
      }
      if (t === 'keeps') {
        const g = h('div', 'keeps');
        for (const [id, [name, desc]] of Object.entries(KEEPSAKES)) {
          const have = Game.keepsakes.includes(id);
          g.appendChild(h('div', 'keep' + (have ? '' : ' locked'), have ? `<b>${rich(name)}</b><p>${rich(desc)}</p>` : '<b>?</b><p>Not yet found.</p>'));
        }
        body.appendChild(g);
      }
      if (t === 'chapters') {
        const done = [...Game.completed].sort((a, b) => b - a);
        if (!done.length) body.appendChild(h('div', 'entry', '<div class="x">The story has not begun yet.</div>'));
        for (const n of done) body.appendChild(h('div', 'entry', `<div class="k">10.${n} · ${rich(CHAPTERS[n]?.place ?? '')}</div><div class="x"><b style="font-style:normal">${rich(chapterTitle(n))}</b><br>${rich(CHAPTERS[n]?.summary ?? '')}<br><a href="https://vedabase.io/en/library/sb/10/${n}/" target="_blank" rel="noopener" style="pointer-events:auto">Read SB 10.${n} at vedabase.io</a></div>`));
      }
      this.hooks.sfx?.('ui_page');
    };
    for (const b of p.querySelectorAll('.tab')) b.onclick = () => show(b.dataset.t);
    show(tab);
  }

  pause() {
    const p = this.open(`<h2>Paused</h2><div class="sub">${rich(Game.player_name())} · Day ${Game.day}</div>
      <div class="row pause-items" style="flex-direction:column;align-items:center">
        <button class="btn primary" data-a="resume">Resume</button>
        <button class="btn" data-a="book">Leela Book</button>
        <button class="btn" data-a="chapters">Chapters</button>
        <button class="btn" data-a="settings">Settings</button>
        <button class="btn" data-a="title">Save and return to title</button>
      </div>`, () => this.hooks.resume?.());
    p.querySelector('[data-a=resume]').onclick = () => this.close();
    // Each page opened from here comes back here when it is closed; play stays paused under it.
    const back = () => this.pause();
    p.querySelector('[data-a=book]').onclick = () => this.book('bonds', back);
    p.querySelector('[data-a=chapters]').onclick = () => this.chapters(false, back);
    p.querySelector('[data-a=settings]').onclick = () => this.settings(true, back);
    p.querySelector('[data-a=title]').onclick = () => { this.close(true, true); this.hooks.toTitle(); };
  }

  settings(inGame = false, back = null) {
    const S = Game.settings;
    const p = this.open(`<button class="icon-btn close">✕</button><h2>Settings</h2><div class="sub">Changes are kept on this device.</div>
      <div class="set">
        <label>Graphics</label><select data-k="quality"><option value="auto">Automatic</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low (phones)</option></select>
        <label>Music</label><input type="range" min="0" max="1" step="0.05" data-k="music">
        <label>Sound</label><input type="range" min="0" max="1" step="0.05" data-k="sfx">
        <label>Voices</label><input type="range" min="0" max="1" step="0.05" data-k="voice_vol">
        <label>Spoken lines</label><input type="checkbox" data-k="voice">
        <label>Text speed</label><input type="range" min="0.5" max="2.5" step="0.1" data-k="text_speed">
        <label>Look speed</label><input type="range" min="0.3" max="2.5" step="0.05" data-k="look">
        <label>Invert look up and down</label><input type="checkbox" data-k="invert">
        <label>Dialogue goes on by itself</label><input type="checkbox" data-k="auto">
        <label>Reduce motion</label><input type="checkbox" data-k="reduce_motion">
      </div>
      <div class="row"><button class="btn" data-a="done">Done</button></div>`, () => { if (back) back(); else if (inGame) this.hooks.resume?.(); });
    for (const el of p.querySelectorAll('[data-k]')) {
      const k = el.dataset.k;
      if (el.type === 'checkbox') el.checked = k === 'voice' ? S[k] !== false : !!S[k]; else el.value = S[k] ?? (k === 'voice_vol' ? 1 : ''); // voices: on, full, unless set
      el.addEventListener('input', () => {
        S[k] = el.type === 'checkbox' ? el.checked : el.tagName === 'SELECT' ? el.value : Number(el.value);
        Game.save_settings();
        this.hooks.settingsChanged?.(k);
      });
    }
    const done = () => this.close();
    p.querySelector('.close').onclick = done;
    p.querySelector('[data-a=done]').onclick = done;
  }
}
