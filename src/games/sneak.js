// sneak - reach the target without the watchers noticing you.
// params: target (mark), watchers [Figure] (they look toward your path, then
//   away, every few seconds), objective, sight (view distance, default 5)
// A watcher sees you inside the lit cone on the ground in front of it. First a
// "?" (a moment to step out), then "!" and you are sent back to the start.
// After 3 times you are let through anyway.
// result: { won (always true), caught, score = max(0.25, 1 - 0.25 * caught) }
import { withStage, num, rand } from './kit.js';
import { WorldKit, THREE } from './world.js';

const MAX_CAUGHT = 3, NOTICE = 0.9, SPREAD = 0.6;
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export default async function sneak(ctx, p = {}) {
  return withStage(ctx, { world: true, icon: 'star' }, async (S) => {
    const W = new WorldKit(ctx, S);
    try {
      const sight = num(p.sight, 5);
      const watchers = (Array.isArray(p.watchers) ? p.watchers : []).filter(Boolean);
      const goal = W.resolve(p.target || 'center'); goal.y = W.ground(goal.x, goal.z);
      const start = W.pos();
      const obj = p.objective || 'Sneak to the goal - stay out of the lit cones!';
      const ring = W.decal('ring', { color: '#ffe08a' }); W.placeDecal(ring, goal.x, goal.z, 2.4);
      W.beacon(goal, 'star', { height: 1.6 });
      W.marker(goal, 'Goal', 'star');
      const mid = start.clone().lerp(goal, 0.5);
      const info = watchers.map((f) => {
        const wp = f.global_position;
        const look = Math.atan2(mid.x - wp.x, mid.z - wp.z);
        const cone = W.decal('cone', { color: '#ffd27a', alpha: 0.9, segs: 12 });
        const b = W.bubble(() => { try { const h = f.head_position?.(); if (h) return new THREE.Vector3(h.x, h.y + 0.35, h.z); } catch { /* ignore */ } const q = f.global_position; return new THREE.Vector3(q.x, q.y + 2.1, q.z); }, '');
        return { f, look, yaw: look + Math.PI, aim: look + Math.PI, mode: 'away', timer: rand(1.5, 3.5), alert: 0, cone, b, faceT: 0 };
      });
      W.control(true);
      W.banner(obj, watchers.length ? 'Move while they look away - keep out of the golden cones' : 'Reach the golden ring');
      W.objective(obj);
      const meter = W.meter('star', 'Unseen');
      meter.noBar();
      let caught = 0, grace = 1.5, reached = false, t = 0;
      S.expose({ game: 'sneak', goal, start, get watchers() { return info.map((w) => ({ pos: w.f.global_position, yaw: w.yaw, mode: w.mode })); }, sight, get caught() { return caught; } });
      await W.run((dt) => {
        t += dt;
        grace = Math.max(0, grace - dt);
        const pp = W.pos();
        if (Math.hypot(pp.x - goal.x, pp.z - goal.z) < 1.3) { reached = true; return false; }
        let spotted = false;
        for (const w of info) {
          w.timer -= dt;
          const warnSoon = w.mode === 'away' && w.timer < 0.7;
          if (w.timer <= 0) {
            w.mode = w.mode === 'away' ? 'look' : 'away';
            w.timer = w.mode === 'look' ? rand(2.2, 3.6) : rand(2.4, 4.5);
            if (w.mode === 'look') S.sfx('ui_hover', 0.35, 0.8);
          }
          const sweep = w.mode === 'look' ? Math.sin(t * 0.9 + w.look) * 0.45 : 0;
          w.aim = (w.mode === 'look' ? w.look : w.look + Math.PI) + sweep;
          const dy = wrapA(w.aim - w.yaw);
          w.yaw = wrapA(w.yaw + Math.sign(dy) * Math.min(Math.abs(dy), dt * 4.2));
          const wp = w.f.global_position;
          w.faceT -= dt;
          if (w.faceT <= 0) { w.faceT = 0.12; try { w.f.face?.(new THREE.Vector3(wp.x + Math.sin(w.yaw) * 3, wp.y, wp.z + Math.cos(w.yaw) * 3)); } catch { /* ignore */ } }
          W.placeCone(w.cone, wp.x, wp.z, w.yaw, sight, SPREAD);
          // can it see the player?
          const dx = pp.x - wp.x, dz = pp.z - wp.z;
          const fwd = dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw);
          const side = Math.abs(dx * Math.cos(w.yaw) - dz * Math.sin(w.yaw));
          const inCone = fwd > 0.25 && fwd < sight && side < fwd * SPREAD;
          if (inCone && grace <= 0) {
            if (w.alert === 0) { w.b.set('?'); S.sfx('ui_hover', 0.5, 1.3); try { w.f.emote?.('?', 1); } catch { /* ignore */ } }
            w.alert += dt;
            if (w.alert > NOTICE) { spotted = true; w.alert = 0; w.b.set('!', 'alarm'); try { w.f.emote?.('!', 1.2); } catch { /* ignore */ } setTimeout(() => w.b.set(''), 1100); }
          } else if (w.alert > 0) { w.alert = 0; w.b.set(''); }
          const alarmed = inCone && grace <= 0;
          w.cone.mat.uniforms.uColor.value.set(alarmed ? '#ff4a2a' : warnSoon ? '#ffb060' : '#ffd27a');
          w.cone.mat.uniforms.uAlpha.value = alarmed ? 1.25 : warnSoon ? 0.55 + 0.45 * Math.sin(t * 22) : w.mode === 'look' ? 0.95 : 0.45;
        }
        if (spotted) {
          caught++; grace = 1.8;
          S.sfx('gasp', 0.7);
          try { W.player?.flash?.({ r: 1, g: 0.5, b: 0.4 }, 0.5); ctx.world.shake?.(0.2); } catch { /* ignore */ }
          if (caught >= MAX_CAUGHT) { meter.set('They let you slip by!'); return false; }
          meter.set(`Spotted ${caught} / ${MAX_CAUGHT}`);
          S.say(`Spotted! Back to the start (${caught}/${MAX_CAUGHT})`, 'soft', 1.8);
          setTimeout(() => { if (!S.dead) { W.teleport(W.player, start); W.burst(start.clone().setY(start.y + 1), { kind: 'spark', count: 20, speed: 1.5 }); } }, 350);
        }
        return true;
      });
      W.control(false);
      for (const w of info) w.b.remove();
      const score = Math.max(0, Math.max(0.25, 1 - 0.25 * caught));
      await W.flourish(caught === 0 ? 'Like a shadow!' : reached ? 'Made it!' : 'They let you through!', caught ? `Spotted ${caught} time${caught > 1 ? 's' : ''}` : 'Nobody saw you', true);
      return { won: true, caught, score };
    } finally { W.dispose(); }
  });
}
