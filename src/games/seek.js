// seek - hide-and-seek: someone is hiding at one of several spots.
// params: who (rig id), spots [marks] (default left/right/center), hint_lines [text]
//   (one per wrong guess; else generic warmer / colder lines), objective
// Walk to a spot and "Look behind here" (E / Enter / tap the prompt). Wrong spots
// give a hint, the right one reveals the hider with a laugh.
// result: { tries, won (always true), score = clamp(1.2 - 0.15 * tries, 0.3, 1), figure (the hider, left in the world) }
import { withStage, el, randi, clamp } from './kit.js';
import { WorldKit, THREE } from './world.js';

const NAMES = { krsna: 'Kṛṣṇa', krsna_prince: 'Kṛṣṇa', krsna_baby: 'little Kṛṣṇa', balarama: 'Balarāma', sridama: 'Śrīdāmā', subala: 'Subala', stoka: 'Stoka', calf: 'the calf', gopi_c: 'the gopī' };

export default async function seek(ctx, p = {}) {
  return withStage(ctx, { world: true, icon: 'question' }, async (S) => {
    const W = new WorldKit(ctx, S);
    let hider = null;
    try {
      const who = p.who || 'krsna';
      const spots = (Array.isArray(p.spots) && p.spots.length ? p.spots : ['left', 'right', 'center']).map((s) => { const v = W.resolve(s); v.y = W.ground(v.x, v.z); return v; });
      const lines = Array.isArray(p.hint_lines) ? p.hint_lines : [];
      const hideAt = randi(spots.length);
      const hp = spots[hideAt].clone();
      try { hider = ctx.world.spawn(who, hp, {}); } catch (e) { console.warn('seek spawn', e); }
      const name = (hider && hider.display_name) || NAMES[who] || 'your friend';
      const hide = (v) => { if (!hider) return; try { hider.visible = !v; } catch { /* ignore */ } try { hider.set_alpha?.(v ? 0 : 1); } catch { /* ignore */ } };
      hide(true);
      const obj = p.objective || `Where is ${name} hiding?`;
      const spotObjs = spots.map((v, i) => {
        const ring = W.decal('ring', { color: '#e6d0ff', alpha: 0.55 });
        W.placeDecal(ring, v.x, v.z, 2.2);
        const m = W.marker(v, 'Look here', 'question');
        return { v, i, ring, m, open: true };
      });
      const line = el('div', 'kg-line'); S.root.appendChild(line);
      let lineT = null;
      const showLine = (text, warm) => {
        line.innerHTML = '';
        line.appendChild(document.createTextNode(S.t(text)));
        if (warm) { const w = el('span', 'warm'); w.textContent = S.t(warm); line.appendChild(w); }
        line.classList.add('on'); clearTimeout(lineT); lineT = setTimeout(() => line.classList.remove('on'), 3600);
      };
      W.control(true);
      W.banner(obj, 'Walk to a hiding place and look behind it');
      W.objective(obj);
      const meter = W.meter('question', 'Looked: 0'); meter.noBar();
      let tries = 0, found = false, near = null, lastDist = Infinity, busy = false;
      const look = () => {
        if (!near || busy || found) return;
        const s = near; busy = true;
        pr.hide();
        tries++; meter.set(`Looked: ${tries}`);
        if (s.i === hideAt) { found = true; return; }
        s.open = false; s.m.remove(); W.removeDecal(s.ring);
        S.sfx('whoosh', 0.4, 1.3);
        W.burst(s.v.clone().setY(s.v.y + 0.8), { kind: 'leaf', count: 18, speed: 1.6, up: 2 });
        const d = s.v.distanceTo(hp);
        let warm = tries === 1 ? 'Nothing here.' : d < lastDist ? 'Warmer...' : 'Colder...';
        lastDist = d;
        const text = lines.length ? lines[(tries - 1) % lines.length] : d < 4 ? 'A giggle, very close by...' : d < 9 ? 'You hear soft footsteps somewhere near.' : 'Only a peacock feather on the ground... they went another way.';
        if (spotObjs.filter((o) => o.open).length === 1) warm = 'There is only one place left!';
        showLine(text, warm);
        setTimeout(() => { busy = false; }, 500);
      };
      const pr = W.prompt(look);
      S.expose({ game: 'seek', spots, get hideAt() { return hideAt; }, look, get near() { return near && near.i; } });
      await W.run(() => {
        const pp = W.pos();
        let best = null, bd = 1.7;
        for (const s of spotObjs) { if (!s.open) continue; const d = Math.hypot(pp.x - s.v.x, pp.z - s.v.z); if (d < bd) { bd = d; best = s; } }
        if (best !== near) { near = best; if (near && !busy) pr.show('Look behind here'); else pr.hide(); }
        if (near && !busy && !found) pr.show('Look behind here');
        return !found;
      });
      pr.hide();
      // reveal: out they pop, a step beyond the spot (not inside the player)
      const s = spotObjs[hideAt]; s.m.remove(); W.removeDecal(s.ring);
      {
        const pp = W.pos();
        let dx = hp.x - pp.x, dz = hp.z - pp.z; const d = Math.hypot(dx, dz);
        if (d < 1.3) {
          if (d < 0.05) { dx = 0; dz = 1; } else { dx /= d; dz /= d; }
          const v = new THREE.Vector3(pp.x + dx * 1.3, 0, pp.z + dz * 1.3); v.y = W.ground(v.x, v.z);
          if (hider) W.teleport(hider, v);
          hp.copy(v);
        }
      }
      hide(false);
      try { hider?.fade?.(1, 0.3); } catch { /* ignore */ }
      try { hider?.face?.(W.pos()); hider?.emote?.('heart', 1.4); } catch { /* ignore */ }
      S.sfx('laugh_child', 0.9); S.sfx('sparkle', 0.6);
      W.burst(hp.clone().setY(hp.y + 1), { kind: 'petal', count: 36, speed: 2, up: 3 });
      W.burst(hp.clone().setY(hp.y + 1), { kind: 'spark', count: 30, speed: 2.4, up: 3 });
      line.classList.remove('on');
      W.control(false);
      const score = clamp(1.2 - 0.15 * tries, 0.3, 1);
      await W.flourish(`Found ${name}!`, tries === 1 ? 'On your very first look' : `After ${tries} looks`, true);
      return { tries, won: true, score, figure: hider };
    } finally { W.dispose(); }
  });
}
