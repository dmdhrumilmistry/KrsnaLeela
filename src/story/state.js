// The player's life in Vraja: who they are, the bonds their choices make,
// what they carry and keep, the flags the story remembers, the chapters
// lived, their journal, the day, and the settings. Saved in localStorage.
// Same meaning as the Godot version's src/core/game.gd.

const SAVE = 'krsnaleela.save';
const SETTINGS = 'krsnaleela.settings';
export const CHAPTER_COUNT = 90;

export const AFFINITIES = {
  sakha: { name: 'Sakhās', icon: '🐄', glyph: 'sakha', desc: "Kṛṣṇa's cowherd friends" },
  gopi: { name: 'Gopīs', icon: '🌸', glyph: 'gopi', desc: 'the women and girls of Vraja' },
  elders: { name: 'Elders', icon: '🪔', glyph: 'elders', desc: 'Nanda, Yaśodā and the elders' },
  cows: { name: 'Surabhīs', icon: '🐮', glyph: 'cows', desc: 'the cows and calves' },
  forest: { name: 'Vṛndāvana', icon: '🌿', glyph: 'forest', desc: 'the forest, river and creatures' },
};
export const ITEMS = {
  butter: { name: 'Makhan', glyph: 'butter' },
  flower: { name: 'Flowers', glyph: 'flower' },
  gunja: { name: 'Guñjā', glyph: 'gunja' },
};
export const KEEPSAKES = {
  feather: ['Peacock feather', 'Kṛṣṇa pulled it from His own crown and tucked it behind your ear.'],
  gunja_mala: ['Guñjā necklace', 'Red and black seeds strung on grass, made side by side.'],
  garland: ['Forest garland', 'Flowers from five trees, the way He likes them.'],
  flute: ['Little flute', 'A bamboo flute He cut for you. It mostly squeaks.'],
  rope: ['Piece of rope', 'From the day no rope in Gokula was long enough.'],
  lotus: ['Yamunā lotus', 'Picked from the river after the serpent left it.'],
  conch: ['Small conch', 'It hums like the sea at Dvārakā.'],
  bell: ['Cow bell', 'From the calf who always wandered off.'],
  ball: ['Cloth ball', 'The ball that fell into the black pool.'],
  horn: ['Buffalo horn', "The cowherds' bugle that calls the herd home."],
  kadamba: ['Kadamba blossom', 'A golden ball of a flower from the tree by the river.'],
  lamp: ['Ghee lamp', 'Lit for Dāmodara in the month of Kārttika.'],
  pot: ['Broken pot shard', 'The pot He broke. Mother Yaśodā kept the rest.'],
  jewel: ['Glittering stone', 'News from Dvārakā of a jewel like the sun.'],
  rice: ['Flat rice', "A poor friend's gift that was worth a kingdom."],
  stone: ['Govardhana stone', 'A small stone from the hill that was an umbrella.'],
  bangle: ['Glass bangle', 'Lost in the rāsa dance, found in the morning sand.'],
  sweet: ['Laḍḍu', 'Saved for Him. He ate it before you finished saying so.'],
  mirror: ['Little mirror', 'To see the tilak He painted on your forehead.'],
};

const listeners = new Set();

class GameState {
  constructor() {
    this.settings = { music: 0.8, sfx: 0.9, text_speed: 1, auto: false, reduce_motion: false, quality: 'auto', look: 1, invert: false, voice: true };
    this.autoplay = false;
    this.demo = false;
    this.reset();
    this.loadSettings();
  }

  /** Listen for changes: fn(kind, key, delta, value). Returns an unsubscribe. */
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  emit(...a) { for (const f of listeners) try { f(...a); } catch (e) { console.error(e); } }

  /** Skip waits entirely (fast automated tests). */
  fast() { return this.autoplay && !this.demo; }

  reset() {
    this.profile = { name: '', role: 'gopa' };
    this.aff = Object.fromEntries(Object.keys(AFFINITIES).map((k) => [k, 0]));
    this.items = { butter: 2, flower: 3, gunja: 0 };
    this.prema = 0;
    this.keepsakes = [];
    this.flags = {};
    this.completed = [];
    this.next_chapter = 1;
    this.journal = [];
    this.day = 1;
    this.seen_vignettes = [];
  }

  is_gopi() { return this.profile.role === 'gopi'; }
  player_rig() { return this.is_gopi() ? 'player_gopi' : 'player_gopa'; }
  player_name() { return this.profile.name || (this.is_gopi() ? 'Sakhī' : 'Sakhā'); }
  g(gopa, gopi) { return this.is_gopi() ? gopi : gopa; }

  add_affinity(key, delta = 1) {
    if (!(key in this.aff)) return;
    this.aff[key] = (this.aff[key] | 0) + (delta | 0);
    this.emit('affinity', key, delta, this.aff[key]);
  }
  add_prema(delta = 1) {
    this.prema += delta | 0;
    this.emit('affinity', 'prema', delta, this.prema);
  }
  add_item(key, delta = 1) {
    this.items[key] = Math.max(0, (this.items[key] | 0) + (delta | 0));
    this.emit('item', key, delta, this.items[key]);
  }
  has_item(key, n = 1) { return (this.items[key] | 0) >= n; }
  give_keepsake(id) {
    if (this.keepsakes.includes(id)) return;
    this.keepsakes.push(id);
    this.emit('keepsake', id, 1, this.keepsakes.length);
  }
  set_flag(name, value = true) { this.flags[name] = value; }
  flag(name, def = false) { return name in this.flags ? this.flags[name] : def; }
  top_affinity() {
    let best = 'sakha';
    for (const k in this.aff) if (this.aff[k] > this.aff[best]) best = k;
    return best;
  }
  complete_chapter(n) {
    if (!this.completed.includes(n)) this.completed.push(n);
    this.next_chapter = Math.max(this.next_chapter, n + 1);
    this.save_game();
  }
  is_unlocked(n) { return n <= this.next_chapter || this.completed.includes(n); }
  add_journal(chapter, text) {
    if (this.journal.some((e) => e.chapter === chapter && e.text === text)) return;
    this.journal.push({ chapter, text, day: this.day });
    this.emit('journal', chapter, 1, this.journal.length);
  }

  /** Which part of the story a chapter belongs to; drives the interludes. */
  era(n) {
    if (n <= 4) return 'prelude';
    if (n <= 10) return 'gokula';
    if (n <= 39) return 'vrindavan';
    if (n <= 45) return 'mathura';
    if (n <= 47) return 'uddhava';
    if (n <= 81) return 'viraha';
    if (n <= 84) return 'kurukshetra';
    return 'remembrance';
  }

  has_save() { try { return !!localStorage.getItem(SAVE); } catch { return false; } }
  save_game() {
    if (this.autoplay) return;
    const data = { v: 1, profile: this.profile, aff: this.aff, prema: this.prema, items: this.items, keepsakes: this.keepsakes, flags: this.flags,
      completed: this.completed, next_chapter: this.next_chapter, journal: this.journal, day: this.day, seen_vignettes: this.seen_vignettes, saved: Date.now() };
    try { localStorage.setItem(SAVE, JSON.stringify(data)); } catch { /* storage full or denied */ }
  }
  load_game() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(SAVE) || 'null'); } catch { d = null; }
    if (!d || typeof d !== 'object') return false;
    this.reset();
    Object.assign(this.profile, d.profile || {});
    Object.assign(this.aff, d.aff || {});
    this.prema = d.prema | 0;
    Object.assign(this.items, d.items || {});
    this.keepsakes = d.keepsakes || [];
    this.flags = d.flags || {};
    this.completed = (d.completed || []).map(Number);
    this.next_chapter = Number(d.next_chapter || 1);
    this.journal = d.journal || [];
    this.day = Number(d.day || 1);
    this.seen_vignettes = d.seen_vignettes || [];
    return true;
  }
  delete_save() { try { localStorage.removeItem(SAVE); } catch { /* */ } }

  save_settings() { try { localStorage.setItem(SETTINGS, JSON.stringify(this.settings)); } catch { /* */ } this.emit('settings'); }
  loadSettings() { try { Object.assign(this.settings, JSON.parse(localStorage.getItem(SETTINGS) || '{}')); } catch { /* */ } }
}

export const Game = new GameState();
export default Game;
