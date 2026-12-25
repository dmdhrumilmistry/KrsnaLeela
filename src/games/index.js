// Krsna Leela - the minigames.
// Each game: async (ctx, params) => ({ score: 0..1, won: bool, ...extra })
// See docs/ARCHITECTURE.md ("Minigame contract") and the header of each file
// for its params and results.
// Under ?autoplay (tests) games return a quick win at once; add ?hand=tap,echo
// (or ?hand=all) to skip the dialogue but still play those games by hand. A
// test bot may instead set window.__kgHand = (name, params) => bool.
import tap from './tap.js';
import rhythm from './rhythm.js';
import echo from './echo.js';
import shell from './shell.js';
import hold from './hold.js';
import catchGame from './catch.js';
import count from './count.js';
import trace from './trace.js';
import offer from './offer.js';
import memory from './memory.js';
import gather from './gather.js';
import herd from './herd.js';
import dodge from './dodge.js';
import sneak from './sneak.js';
import seek from './seek.js';

// What a game returns under ctx.autoplay (tests): quick and successful.
const AUTO = {
  tap: (p) => ({ score: 1, won: true, time: 3, taps: Number(p.taps) || 25 }),
  rhythm: (p) => { const n = Math.floor((Number(p.beats) || 24) * 0.7); return { score: 0.9, hits: n, misses: 1, perfect: n - 2, won: true }; },
  echo: (p) => ({ score: 1, rounds: Number(p.rounds) || 4, won: true }),
  shell: () => ({ won: true, score: 1, tries: 1 }),
  hold: () => ({ score: 0.85, won: true }),
  catch: (p) => ({ caught: Number(p.count) || 15, bad: 0, score: 1, won: true }),
  count: (p) => ({ correct: true, won: true, score: 1, answer: Number(p.total) || 7, total: Number(p.total) || 7 }),
  trace: () => ({ score: 0.95, won: true }),
  offer: () => ({ score: 1, won: true, wrong: 0 }),
  memory: (p) => ({ moves: (Array.isArray(p.icons) ? new Set(p.icons).size : 6) + 2, won: true, score: 0.9, pairs: Array.isArray(p.icons) ? new Set(p.icons).size : 6 }),
  gather: (p) => ({ score: 1, won: true, count: Number(p.count) || 5 }),
  herd: (p) => ({ count: Number(p.count) || 5, score: 1, won: true }),
  dodge: () => ({ hits: 0, score: 1, won: true }),
  sneak: () => ({ won: true, caught: 0, score: 1 }),
  seek: () => ({ tries: 1, won: true, score: 1 }),
};

const RAW = { tap, gather, rhythm, echo, shell, hold, herd, dodge, sneak, seek, catch: catchGame, count, trace, offer, memory };

/** Overlay games draw over the live scene; world games give the player free control. */
export const WORLD_GAMES = ['gather', 'herd', 'dodge', 'sneak', 'seek'];

function byHand(name, params) {
  const w = typeof window !== 'undefined' ? window : null;
  if (!w) return false;
  try {
    if (typeof w.__kgHand === 'function') return !!w.__kgHand(name, params);
    const h = new URLSearchParams(w.location?.search || '').get('hand');
    return !!h && (h === 'all' || h.split(',').includes(name));
  } catch { return false; }
}

function wrap(name, fn) {
  return async (ctx = {}, params = {}) => {
    params = params || {};
    const hand = ctx.autoplay && byHand(name, params);
    if (hand) {
      ctx = { ...ctx, autoplay: false, skipIntro: false, fastResult: false, debug: ctx.debug || typeof window.__kgHand === 'function' };
      if (typeof window.__kgHand === 'function') window.__kgWorld = ctx.world;   // for the test bot's walking
    }
    if (ctx.autoplay) {
      // gather still runs on_pick so the story's side effects happen
      if (name === 'gather' && typeof params.on_pick === 'function') {
        const n = Number(params.count) || 5;
        for (let i = 1; i <= n; i++) { try { await params.on_pick(i); } catch (e) { console.warn(e); } }
      }
      await new Promise((r) => setTimeout(r, 200));
      return AUTO[name](params);
    }
    let r;
    try { r = await fn(ctx, params); }
    catch (e) { console.error(`minigame ${name} failed`, e); r = { score: 1, won: true, error: String(e && e.message || e) }; }
    r = r || {};
    if (typeof r.score !== 'number' || !Number.isFinite(r.score)) r.score = r.won === false ? 0 : 1;
    if (typeof r.won !== 'boolean') r.won = r.score >= 0.5;
    if (hand) try { window.__kgLastResult = { name, ...r, figure: undefined }; } catch { /* ignore */ }
    return r;
  };
}

export const GAMES = Object.fromEntries(Object.entries(RAW).map(([k, f]) => [k, wrap(k, f)]));
export default GAMES;
