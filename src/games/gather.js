// gather - walk around the place picking things up (rope pieces, flowers,
// firewood, butter pots, clues ...). Walking into a glowing item picks it up.
// params: label ("rope piece"), icon (default "star"), count (default 5),
//   spots [marks / Vector3] (else random around the place's centre),
//   objective (text), on_pick (fn(got) - may be async, awaited after each pickup),
//   time_limit (seconds, optional; won is false if exceeded), radius (pick-up distance, default 1.3)
// result: { score = got / count, won, count (got) }
import { withStage, num, rand } from './kit.js';
import { WorldKit } from './world.js';

export function plural(w) {
  w = String(w);
  if (/ of /.test(w)) return w.replace(/^(\S+)/, (m) => plural(m));
  if (/(s|sh|ch|x)$/.test(w)) return /ss$|sh$|ch$|x$/.test(w) && !/grass$/.test(w) ? w + 'es' : w;
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
  return w + 's';
}

export default async function gather(ctx, p = {}) {
  return withStage(ctx, { world: true, icon: p.icon || 'star' }, async (S) => {
    const W = new WorldKit(ctx, S);
    try {
      const count = Math.max(1, Math.round(num(p.count, 5)));
      const spots = Array.isArray(p.spots) ? p.spots : [];
      const label = p.label || 'item';
      const iconName = p.icon || 'star';
      const limit = num(p.time_limit, 0);
      const R = num(p.radius, 1.3);
      const obj = p.objective || `Find every ${label}`;
      const items = [];
      for (let i = 0; i < count; i++) {
        let at;
        if (i < spots.length) at = W.resolve(spots[i]);
        else {
          const a = rand(0, Math.PI * 2), d = rand(4, 10);
          const key = `center+${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`;
          at = W.resolve(key);
        }
        at.y = W.ground(at.x, at.z);
        const ring = W.decal('ring', { color: '#ffcf6a', alpha: 0.9 });
        W.placeDecal(ring, at.x, at.z, 1.8);
        const b = W.beacon(at, iconName);
        const m = W.marker(at, `Pick up the ${label}`, iconName);
        items.push({ at, ring, b, m, got: false });
      }
      W.control(true);
      W.banner(obj, `Walk to each glowing ${label}`);
      W.objective(`${obj} (0/${count})`);
      const meter = W.meter(iconName, `0 / ${count}`);
      if (!limit) meter.noBar();
      S.expose({ game: 'gather', items: items.map((it) => it.at), get got() { return got; } });

      let got = 0, t = 0, busy = false, timedOut = false;
      await W.run((dt) => {
        if (!busy) t += dt;
        if (limit > 0) {
          meter.set(`${got} / ${count}`, 1 - t / limit);
          if (t > limit) { timedOut = true; return false; }
        }
        if (busy) return true;
        const pp = W.pos();
        for (const it of items) {
          if (it.got) continue;
          if (Math.hypot(pp.x - it.at.x, pp.z - it.at.z) < R) {
            it.got = true; got++;
            it.b.remove(); W.removeDecal(it.ring); it.m.remove();
            S.sfx('sparkle', 0.7);
            S.sfx('ui_click', 0.3, 1.4);
            W.burst(it.at.clone().setY(it.at.y + 0.9), { kind: 'spark', count: 30, speed: 2.4, up: 2.5 });
            W.burst(it.at.clone().setY(it.at.y + 0.9), { kind: 'petal', count: 14, speed: 1.6, up: 2 });
            try { W.player?.emote?.('star', 0.8); } catch { /* ignore */ }
            meter.set(`${got} / ${count}`); meter.el.animate([{ transform: 'translateX(-50%) scale(1.15)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 300 });
            W.objective(`${obj} (${got}/${count})`);
            if (typeof p.on_pick === 'function') {
              busy = true;
              Promise.resolve().then(() => p.on_pick(got)).catch((e) => console.warn('gather on_pick', e)).finally(() => { busy = false; W.control(true); });
            }
            break;
          }
        }
        return got < count || busy;
      });
      W.control(false);
      const won = got >= count && !timedOut;
      await W.flourish(won ? (count > 1 ? 'All gathered!' : 'Found it!') : 'Time is up!', `${got} of ${count} ${count > 1 ? plural(label) : label}`, won);
      return { score: got / count, won, count: got };
    } finally { W.dispose(); }
  });
}
