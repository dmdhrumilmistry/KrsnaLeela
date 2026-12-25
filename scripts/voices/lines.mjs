// Every line that is spoken in the game, as the game will speak it: who says
// it (rig and name), the words, and the recording's id.
//
//   node scripts/voices/lines.mjs [out.json]      (default scripts/voices/lines.json)
//
// The lines are not read out of the source with patterns: the story test's mock
// runtime (tools/story-test.mjs) runs every chapter, vignette and the ending
// down every branch (first, last and random choices, gopa and gopī, a whole
// playthrough), and this file listens to its say / narrate / think / ask /
// quiz / caption / open_card calls. The words are made speakable and hashed by
// src/audio/casting.js, the same code the game uses to find the recordings.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { voiceFor, spoken, lineId } from '../../src/audio/casting.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT = process.argv[2] ?? path.join(HERE, 'lines.json');

const lines = new Map();   // id -> { id, voice, text, how, kind, n }
const order = {};          // chapter number -> the ids in the order its script says them (all branches)
const speakers = new Map();

function add(kind, who, raw, how, G, script) {
  if (typeof raw !== 'string' || !/[a-zA-Z]/.test(raw)) return;
  let rig = '', name = '';
  if (kind === 'narrate' || kind === 'caption' || kind === 'card') { /* narrator */ }
  else if (who && typeof who === 'object') { rig = who.rig_id ?? ''; name = who.display_name ?? ''; }
  else if (who === 'me' || who === 'player' || kind === 'think') { rig = G.player_rig(); name = G.player_name(); }
  else if (typeof who === 'string' && who) { rig = who; name = who; }
  else if (who === '' && kind === 'say') { /* the narrator speaks */ }
  if (how?.name) name = how.name;
  const voice = voiceFor(kind, rig, name);
  const words = spoken(raw, voice.replace('~think', ''), G.is_gopi());
  if (!/[a-zA-Z]/.test(words)) return;
  const id = lineId(voice, words);
  const k = `${rig}|${name}|${voice}`;
  speakers.set(k, (speakers.get(k) ?? 0) + 1);
  let l = lines.get(id);
  if (!l) lines.set(id, (l = { id, voice, text: words, how: typeof how === 'string' ? how : how?.expr ?? '', kind, n: 0 }));
  l.n++;
  // Chapter scripts are classes ChNN (the vignettes and the ending are not kept in order).
  const ch = /^Ch(\d+)$/.exec(script?.constructor?.name ?? '');
  if (ch) { const o = (order[+ch[1]] ??= []); if (!o.includes(id)) o.push(id); }
}

function patch(M) {
  const L = M.Leela.prototype, G = M.Game;
  const wrap = (name, fn) => { const orig = L[name]; L[name] = function (...a) { try { fn.call(this, ...a); } catch (e) { console.error('collect', name, e); } return orig.apply(this, a); }; };
  // The mock's say is also what ask uses for an option's reply.
  wrap('say', function (who, text, expr = '', opts = {}) { add('say', who, text, opts?.name ? { expr, name: opts.name } : expr, G, this); });
  wrap('think', function (text) { add('think', 'me', text, 'calm', G, this); });
  wrap('narrate', function (text) { add('narrate', '', text, '', G, this); });
  wrap('caption', function (text) { add('caption', '', text, '', G, this); });
  wrap('open_card', function (line = '') { if (line) add('card', '', line, '', G, this); });
  // The real ask says its question first when the asker has a name (leela.js).
  wrap('ask', function (who, question, options, opts = {}) {
    if (!question) return;
    if (who === '' || who == null) add('narrate', '', question, '', G, this);
    else add('say', who, question, opts?.expr ?? '', G, this);
  });
  // The real quiz says the question, then the right or the wrong line (or its default).
  wrap('quiz', function (who, question, options, correct, right = '', wrong = '') {
    add('say', who, question, 'mischief', G, this);
    add('say', who, right || 'Yes! You were really listening!', 'happy', G, this);
    const labels = (options ?? []).map((o) => (typeof o === 'string' ? o : o?.text ?? ''));
    add('say', who, wrong || `Ha! No - it was "${labels[correct]}".`, 'mischief', G, this);
  });
}

// The story test sets globalThis.__STORY_MOCK once it has made the mock; patch it then.
let mock;
Object.defineProperty(globalThis, '__STORY_MOCK', {
  configurable: true,
  get: () => mock,
  set: (v) => { mock = v; patch(v); },
});
const origLog = console.log;
console.log = (...a) => { const s = a.join(' '); if (/^(FAIL|\d+ scripts)/.test(s)) origLog(s); };

const t0 = Date.now();
// Some choices are left to chance (a calf's name, which cows come when called):
// the whole test runs in a few processes with differently seeded chance, and
// every line any of them hears is kept.
const PASSES = Number(process.env.PASSES ?? 8);
const PASS = process.env.LINES_PASS;
if (PASS !== undefined) {
  if (+PASS) {
    let s = (+PASS + 1) * 0x9e3779b9;
    Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  process.argv = [process.argv[0], path.join(ROOT, 'tools/story-test.mjs')];
  // The story test runs everything at import (top-level await).
  await import(pathToFileURL(path.join(ROOT, 'tools/story-test.mjs')).href);
  process.exitCode = undefined;
  fs.writeFileSync(process.env.LINES_OUT, JSON.stringify({ lines: [...lines.values()], order }));
  process.exit(0);
}
const { execFile } = await import('node:child_process');
const os = await import('node:os');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lines-'));
const run = (i) => new Promise((res, rej) => execFile(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, LINES_PASS: String(i), LINES_OUT: path.join(tmp, i + '.json') }, maxBuffer: 1 << 26 }, (e) => (e ? rej(e) : res())));
const queue = [...Array(PASSES).keys()];
await Promise.all([...Array(Math.min(4, PASSES))].map(async () => { while (queue.length) await run(queue.shift()); }));
for (let i = 0; i < PASSES; i++) {
  const r = JSON.parse(fs.readFileSync(path.join(tmp, i + '.json'), 'utf8'));
  for (const l of r.lines) if (!lines.has(l.id)) lines.set(l.id, l);
  for (const [n, ids] of Object.entries(r.order)) { const o = (order[n] ??= []); for (const id of ids) if (!o.includes(id)) o.push(id); }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log = origLog;

const list = [...lines.values()].map((l) => ({ id: l.id, voice: l.voice, text: l.text, how: l.how, kind: l.kind }));
// Kept in the order the story first says them, so the first chapters are made first.
fs.writeFileSync(OUT, JSON.stringify(list, null, 0).replace(/\},\{/g, '},\n{'));
fs.writeFileSync(OUT.replace(/\.json$/, '') + '.order.json', JSON.stringify(order));
const byVoice = {};
let words = 0;
for (const l of list) { const w = l.text.split(/\s+/).length; words += w; (byVoice[l.voice] ??= [0, 0]); byVoice[l.voice][0]++; byVoice[l.voice][1] += w; }
console.log(`${list.length} lines, ${words} words, ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${path.relative(ROOT, OUT)}`);
for (const [v, [n, w]] of Object.entries(byVoice).sort((a, b) => b[1][1] - a[1][1])) if (process.env.VOICES) console.log(`  ${v.padEnd(18)} ${String(n).padStart(5)} lines ${String(w).padStart(6)} words`);
if (process.env.SPEAKERS) for (const [k, n] of [...speakers].sort((a, b) => b[1] - a[1])) console.log('   ', k, n);
