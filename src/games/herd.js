// herd - scattered animals follow you when you come close; lead them to the pen.
// params: animal (rig id, default "calf"), count (default 5), pen (mark, default
//   "pen_gate"), pen_radius (default 2.4), objective, seconds (default 90),
//   keep (leave the animals in the world afterwards, default false)
// Animals within about 2 m join you and trot along in a line behind you.
// result: { count (penned), score = count / total, won (score >= 0.6) }
import { withStage, num, rand } from './kit.js';
import { WorldKit, steer, THREE } from './world.js';

const JOIN = 2.2;

export default async function herd(ctx, p = {}) {
  const animal = p.animal || 'calf';
  const isCalf = String(animal).includes('calf');
  return withStage(ctx, { world: true, icon: isCalf ? 'calf' : 'aff_cows' }, async (S) => {
    const W = new WorldKit(ctx, S);
    const herdList = [];
    try {
      const total = Math.max(1, Math.round(num(p.count, 5)));
      const penR = num(p.pen_radius, 2.4);
      const limit = num(p.seconds, 90);
      const pen = W.resolve(p.pen || 'pen_gate'); pen.y = W.ground(pen.x, pen.z);
      const obj = p.objective || `Lead the ${isCalf ? 'calves' : 'cows'} to the pen`;
      const start = W.pos();
      // the pen: a golden ring and a beacon
      const ring = W.decal('ring', { color: '#ffd27a', alpha: 1 });
      W.placeDecal(ring, pen.x, pen.z, penR * 2.2);
      W.beacon(pen, isCalf ? 'calf' : 'aff_cows', { height: 2.2, scale: 0.9 });
      W.marker(pen, 'Pen', isCalf ? 'calf' : 'aff_cows');
      // scatter the animals between the player and the pen, away from both
      const mid = start.clone().lerp(pen, 0.5);
      const span = Math.max(6, start.distanceTo(pen) * 0.6);
      // open, level ground only: not on a step, a fence or a wall's foot, nor far
      // above or below the player (the neighbours must be within a hand's height)
      const open = (v) => {
        const h = W.ground(v.x, v.z);
        if (Math.abs(h - start.y) > 2.5) return false;
        for (const [dx, dz] of [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) if (Math.abs(W.ground(v.x + dx, v.z + dz) - h) > 0.35) return false;
        return true;
      };
      for (let i = 0; i < total; i++) {
        let at = mid.clone(), fallback = null;
        for (let tries = 0; tries < 40; tries++) {
          at = new THREE.Vector3(mid.x + rand(-span, span), 0, mid.z + rand(-span * 0.6, span * 0.6));
          if (at.distanceTo(pen) > penR + 3.5 && Math.hypot(at.x - start.x, at.z - start.z) > 3) {
            if (open(at)) { fallback = null; break; }
            fallback = fallback || at.clone();
          }
        }
        if (fallback) at = fallback;
        at.y = W.ground(at.x, at.z);
        let f = null;
        try { f = ctx.world.spawn(animal, at, { state: 'graze' }); } catch (e) { console.warn('herd spawn', e); }
        if (!f) continue;
        try { f.face?.(new THREE.Vector3(at.x + rand(-1, 1), at.y, at.z + rand(-1, 1))); } catch { /* ignore */ }
        const m = W.marker(f, '', isCalf ? 'calf' : 'aff_cows');
        herdList.push({ f, state: 'wild', m, st: {}, wander: rand(1, 4), home: at.clone() });
      }
      W.control(true);
      W.banner(obj, `Walk close and they will follow you`);
      W.objective(`${obj} (0/${total})`);
      const meter = W.meter(isCalf ? 'calf' : 'aff_cows', `0 / ${total}`);
      // breadcrumb trail of the player's path, newest first
      const trail = [W.pos()];
      let penned = 0, t = 0, idle = 0, lastProgress = 0;
      S.expose({ game: 'herd', pen, get animals() { return herdList.map((h) => ({ pos: h.f.global_position, state: h.state })); } });
      await W.run((dt) => {
        t += dt;
        const pp = W.pos();
        if (Math.hypot(pp.x - trail[0].x, pp.z - trail[0].z) > 0.3) { trail.unshift(pp.clone()); if (trail.length > 200) trail.pop(); }
        const along = (d) => {               // point d metres back along the trail
          let acc = 0;
          for (let i = 1; i < trail.length; i++) {
            const seg = trail[i - 1].distanceTo(trail[i]);
            if (acc + seg >= d) return trail[i - 1].clone().lerp(trail[i], (d - acc) / seg);
            acc += seg;
          }
          return trail[trail.length - 1].clone();
        };
        // Never stuck: an animal that cannot be reached (behind a wall, across the
        // water) or a follower left far behind trots over to you after a while.
        const progress = penned * 100 + herdList.filter((h) => h.state !== 'wild').length;
        if (progress !== lastProgress) { lastProgress = progress; idle = 0; } else idle += dt;
        if (idle > 30) {
          idle = 0;
          let best = null, bd = Infinity;
          for (const h of herdList) { if (h.state !== 'wild') continue; const q = h.f.global_position; const d = Math.hypot(q.x - pp.x, q.z - pp.z); if (d < bd) { bd = d; best = h; } }
          if (best) {
            const q = best.f.global_position, k = Math.min(1, 1.8 / Math.max(bd, 0.01));
            const v = new THREE.Vector3(pp.x + (q.x - pp.x) * k, 0, pp.z + (q.z - pp.z) * k); v.y = W.ground(v.x, v.z);
            W.teleport(best.f, v); best.home = v.clone(); best.wt = null;
            W.burst(new THREE.Vector3(v.x, v.y + 1, v.z), { kind: 'spark', count: 16, speed: 1.2, up: 1.5 });
            S.sfx(isCalf ? 'calf_moo' : 'cow_moo', 0.6, 1.1);
          }
        }
        let rank = 0;
        for (const h of herdList) {
          const fp = h.f.global_position;
          if (h.state === 'wild') {
            h.wander -= dt;
            if (h.wander <= 0) { h.wander = rand(3, 6); h.wt = h.home.clone().add(new THREE.Vector3(rand(-1.5, 1.5), 0, rand(-1.5, 1.5))); h.st.t = 0; }
            if (h.wt && steer(h.f, h.wt, dt, 0.7, h.st) < 0.3) h.wt = null;
            if (Math.hypot(fp.x - pp.x, fp.z - pp.z) < JOIN) {
              h.state = 'follow'; h.m.remove();
              try { h.f.state = 'idle'; h.f.emote?.('music', 1.0); } catch { /* ignore */ }
              S.sfx(isCalf ? 'calf_moo' : 'cow_moo', 0.55, rand(0.9, 1.15));
              S.sfx('cow_bell', 0.3, rand(0.9, 1.2));
              W.burst(new THREE.Vector3(fp.x, fp.y + 1.2, fp.z), { kind: 'spark', count: 14, speed: 1.2, up: 1.5 });
            }
          } else if (h.state === 'follow') {
            const tgt = along(1.5 + rank * 1.1);
            tgt.x += Math.sin(rank * 2.1 + t * 0.5) * 0.35;
            const d = Math.hypot(fp.x - tgt.x, fp.z - tgt.z);
            if (d > 9) { h.far = (h.far || 0) + dt; if (h.far > 3) { h.far = 0; tgt.y = W.ground(tgt.x, tgt.z); W.teleport(h.f, tgt); h.st = {}; } } else h.far = 0;
            steer(h.f, tgt, dt, d > 3 ? 4.6 : d > 1 ? 3.6 : 2.2, h.st);
            rank++;
            if (Math.hypot(fp.x - pen.x, fp.z - pen.z) < penR) {
              h.state = 'penned'; penned++;
              try { h.f.stop?.(); h.f.emote?.('heart', 1.6); } catch { /* ignore */ }
              S.sfx('sparkle', 0.6); S.sfx(isCalf ? 'calf_moo' : 'cow_moo', 0.4, 1.1);
              W.burst(new THREE.Vector3(fp.x, fp.y + 1, fp.z), { kind: 'petal', count: 18, speed: 1.4, up: 2 });
              W.burst(new THREE.Vector3(fp.x, fp.y + 1, fp.z), { kind: 'spark', count: 18, speed: 1.6, up: 2 });
              h.penAt = pen.clone().add(new THREE.Vector3(rand(-1, 1), 0, rand(-1, 1)).multiplyScalar(penR * 0.55));
              meter.set(`${penned} / ${total}`, penned / total);
              W.objective(`${obj} (${penned}/${total})`);
            }
          } else if (h.state === 'penned' && h.penAt) {
            if (steer(h.f, h.penAt, dt, 1.4, h.st) < 0.3) { h.penAt = null; try { h.f.state = 'graze'; } catch { /* ignore */ } }
          }
        }
        meter.set(`${penned} / ${total}`, limit > 0 ? 1 - t / limit : penned / total);
        return penned < herdList.length && (limit <= 0 || t < limit);
      });
      W.control(false);
      const count = penned;
      const score = count / total;
      const won = score >= 0.6;
      await W.flourish(count >= total ? 'All safe!' : won ? 'Well herded!' : 'Time to go home', `${count} of ${total} in the pen`, won);
      return { count, score, won };
    } finally {
      if (!p.keep) {
        for (const h of herdList) {
          try { if (typeof h.f.fade === 'function') h.f.fade(0, 0.6); } catch { /* ignore */ }
        }
        if (herdList.some((h) => typeof h.f.fade === 'function')) await S.wait(0.6);
        for (const h of herdList) { try { ctx.world.remove?.(h.f); } catch { /* ignore */ } }
      }
      W.dispose();
    }
  });
}
