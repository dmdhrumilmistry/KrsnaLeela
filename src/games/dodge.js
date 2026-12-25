// dodge - things fall around you; a growing dark shadow on the ground shows
// where each will land about a second ahead. Step out of the shadows!
// params: hazard ("debris" | "fire" | "hail" | "embers", default "debris"),
//   seconds (default 20), density (default 1.0 = about one per second), objective
// result: { hits, score = 1 - 0.15 * hits (min 0), won (score >= 0.5) }
import { withStage, el, num, rand } from './kit.js';
import { WorldKit, THREE } from './world.js';

const WARN = 1.05, RADIUS = 1.05, DROP = 9;
const NAMES = { debris: 'debris', fire: 'fire', hail: 'hail', embers: 'embers' };

function makeHazard(kind) {
  const g = new THREE.Group();
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };
  if (kind === 'hail') {
    const geo = keep(new THREE.IcosahedronGeometry(0.13, 1));
    const mat = keep(new THREE.MeshStandardMaterial({ color: '#eef8ff', emissive: '#5a8ab0', emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }));
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(geo, mat); m.position.set(rand(-0.3, 0.3), rand(-0.2, 0.4), rand(-0.3, 0.3)); m.scale.setScalar(rand(0.7, 1.3)); m.castShadow = true; g.add(m); }
  } else if (kind === 'fire' || kind === 'embers') {
    const fire = kind === 'fire';
    const core = new THREE.Mesh(keep(new THREE.SphereGeometry(fire ? 0.26 : 0.08, 16, 12)), keep(new THREE.MeshBasicMaterial({ color: fire ? '#ffd070' : '#ffb050', fog: false })));
    g.add(core);
    if (!fire) for (let i = 0; i < 5; i++) { const m = core.clone(); m.position.set(rand(-0.35, 0.35), rand(-0.3, 0.3), rand(-0.35, 0.35)); m.scale.setScalar(rand(0.6, 1.4)); g.add(m); }
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); const grd = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,240,180,1)'); grd.addColorStop(0.3, 'rgba(255,150,40,0.8)'); grd.addColorStop(1, 'rgba(255,60,0,0)');
    x.fillStyle = grd; x.fillRect(0, 0, 64, 64);
    const tex = keep(new THREE.CanvasTexture(c));
    const sp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })));
    sp.scale.setScalar(fire ? 1.6 : 1.1); g.add(sp);
  } else {
    const geo = keep(new THREE.DodecahedronGeometry(0.34, 0));
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) * rand(0.8, 1.2), pos.getY(i) * rand(0.7, 1.1), pos.getZ(i) * rand(0.8, 1.2));
    geo.computeVertexNormals();
    const mat = keep(new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.08, 0.18, rand(0.32, 0.45)), roughness: 0.95, flatShading: true }));
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.scale.setScalar(rand(0.8, 1.35)); g.add(m);
    const bits = keep(new THREE.TetrahedronGeometry(0.1, 0));
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(bits, mat); b.position.set(rand(-0.5, 0.5), rand(0.2, 0.7), rand(-0.5, 0.5)); g.add(b); }
  }
  return { g, dispose: () => disposables.forEach((d) => d.dispose()) };
}

export default async function dodge(ctx, p = {}) {
  const kind = NAMES[p.hazard] ? p.hazard : 'debris';
  return withStage(ctx, { world: true, icon: kind === 'hail' ? 'jewel' : kind === 'debris' ? 'keep_stone' : 'sun' }, async (S) => {
    const W = new WorldKit(ctx, S);
    const live = [];
    try {
      const seconds = Math.max(3, num(p.seconds, 20));
      const gap = 1 / Math.max(0.2, num(p.density, 1));
      const obj = p.objective || `Dodge the falling ${kind} - leave the shadows!`;
      const hitFx = el('div', 'kg-hit'); S.root.appendChild(hitFx);
      W.control(true);
      W.banner(obj, 'Watch the ground: a shadow shows where each will land');
      W.objective(obj);
      const meter = W.meter('heart', `${Math.ceil(seconds)}s`);
      let t = 0, next = 0.9, stun = 0, hits = 0;
      let last = W.pos(), vel = new THREE.Vector3();
      const spawn = (at) => {
        const h = makeHazard(kind);
        const gy = W.ground(at.x, at.z);
        h.g.position.set(at.x, gy + DROP, at.z);
        W.group.add(h.g);
        const sh = W.decal('disc', { color: kind === 'fire' || kind === 'embers' ? '#2a0e04' : '#120806', alpha: 0.1, radius: 0.25 });
        W.placeDecal(sh, at.x, at.z, RADIUS * 2.3);
        const warn = W.decal('ring', { color: kind === 'hail' ? '#9fd8ff' : '#ff3a10', alpha: 0 });
        W.placeDecal(warn, at.x, at.z, RADIUS * 2.2);
        live.push({ at: new THREE.Vector3(at.x, gy, at.z), t: 0, h, sh, warn, spin: new THREE.Vector3(rand(-4, 4), rand(-4, 4), rand(-4, 4)), trail: 0 });
      };
      S.expose({ game: 'dodge', get hazards() { return live.map((l) => ({ x: l.at.x, z: l.at.z, t: l.t })); }, get hits() { return hits; } });
      await W.run((dt) => {
        t += dt;
        const pp = W.pos();
        vel.lerp(pp.clone().sub(last).divideScalar(Math.max(dt, 0.001)), 0.2); last = pp;
        if (t < seconds) {
          next -= dt;
          if (next <= 0) {
            next = gap * rand(0.6, 1.2);
            let off = new THREE.Vector3(rand(-3.5, 3.5), 0, rand(-2.5, 2.5));
            if (Math.random() < 0.5) off = vel.clone().setY(0).multiplyScalar(WARN * rand(0.5, 1)).add(off.multiplyScalar(0.4));
            spawn(pp.clone().add(off));
          }
        }
        for (let i = live.length - 1; i >= 0; i--) {
          const L = live[i];
          L.t += dt;
          const k = Math.min(1, L.t / WARN);
          L.sh.mat.uniforms.uRadius.value = 0.25 + 0.6 * k;
          L.sh.mat.uniforms.uAlpha.value = 0.15 + 0.8 * k;
          L.warn.mat.uniforms.uAlpha.value = k > 0.45 ? 0.5 + 0.5 * Math.sin(L.t * 24) : 0;
          L.h.g.position.y = L.at.y + 0.3 + DROP * (1 - k * k);
          L.h.g.rotation.x += L.spin.x * dt; L.h.g.rotation.y += L.spin.y * dt; L.h.g.rotation.z += L.spin.z * dt;
          if (kind === 'embers') L.h.g.position.x = L.at.x + Math.sin(L.t * 7) * 0.25 * (1 - k);
          if (kind === 'fire' || kind === 'embers') { L.trail -= dt; if (L.trail <= 0) { L.trail = 0.07; W.burst(L.h.g.position, { kind: 'ember', count: kind === 'fire' ? 5 : 2, speed: 0.4, up: 0.6, life: 0.6, size: 0.22 }); } }
          if (k >= 1) {
            live.splice(i, 1);
            W.group.remove(L.h.g); L.h.dispose();
            W.removeDecal(L.sh); W.removeDecal(L.warn);
            const imp = L.at.clone().setY(L.at.y + 0.15);
            if (kind === 'debris') { W.burst(imp, { kind: 'dust', count: 26, speed: 2.4, up: 1.6, size: 0.35, life: 1.2 }); S.sfx('pot_break', 0.4, rand(0.8, 1.1)); try { ctx.world.shake?.(0.08); } catch { /* ignore */ } }
            else if (kind === 'hail') { W.burst(imp, { kind: 'splash', count: 20, speed: 2.2, up: 2, size: 0.16 }); S.sfx('splash', 0.3, rand(1.2, 1.5)); }
            else { W.burst(imp, { kind: 'ember', count: kind === 'fire' ? 34 : 18, speed: 2.4, up: 2.2, size: 0.24 }); S.sfx('whoosh', 0.35, rand(0.9, 1.2)); }
            const pnow = W.pos();
            if (Math.hypot(pnow.x - L.at.x, pnow.z - L.at.z) < RADIUS * 0.85 && stun <= 0) {
              hits++; stun = 1;
              S.sfx('gasp', 0.6);
              try { W.player?.flash?.({ r: 1, g: 0.45, b: 0.3 }, 0.5); } catch { /* ignore */ }
              try { ctx.world.shake?.(0.35); } catch { /* ignore */ }
              hitFx.classList.add('on'); setTimeout(() => hitFx.classList.remove('on'), 160);
              W.objective(`${obj}  (stumbles: ${hits})`);
            }
          }
        }
        stun = Math.max(0, stun - dt);
        meter.set(t < seconds ? `${Math.ceil(seconds - t)}s${hits ? `  -  stumbles ${hits}` : ''}` : 'Safe!', 1 - t / seconds);
        return t < seconds || live.length > 0;
      });
      W.control(false);
      const score = Math.max(0, 1 - 0.15 * hits);
      const won = score >= 0.5;
      await W.flourish(hits === 0 ? 'Not a scratch!' : won ? 'Safe!' : 'Phew - that was hard!', hits ? `${hits} stumble${hits > 1 ? 's' : ''}` : 'You dodged every one', won);
      return { hits, score, won };
    } finally {
      for (const L of live) { W.group.remove(L.h.g); L.h.dispose(); }
      W.dispose();
    }
  });
}
