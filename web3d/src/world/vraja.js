// Loads Blender .glb assets and builds Gokula village, the cow pen, Yamuna
// ghat and lotuses, Vrndavana Kadamba grove, Govardhana summit shrine,
// golden trail rings, instanced grass/flowers, and drifting sky clouds.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mulberry32 } from '../core/math.js';
import { COW_PEN, GHAT, GOKULA, GOVARDHANA, GROVE, HILL_RINGS, SHRINE, WATER_Y, WORLD } from './layout.js';
import { heightAt, riverInfoAt, slopeAt } from './terrain.js';
import { KIND, makePainted, paintGLB } from '../render/paint.js';

const loader = new GLTFLoader();

export async function loadGLB(name) {
  const gltf = await loader.loadAsync(`./models/${name}.glb`);
  return gltf.scene;
}

function normalizeAsset(scene, targetHeight = null) {
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const scale = targetHeight ? targetHeight / Math.max(size.y, 0.01) : 1;
  scene.scale.setScalar(scale);
  scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  const wrap = new THREE.Group();
  wrap.add(scene);
  return { proto: wrap, size: size.multiplyScalar(scale) };
}

function place(proto, x, z, { rotY = 0, scale = 1, sink = 0.12, parent } = {}) {
  const inst = proto.clone(true);
  const y = heightAt(x, z) - sink;
  inst.position.set(x, y, z);
  inst.rotation.y = rotY;
  inst.scale.setScalar(scale);
  parent.add(inst);
  return inst;
}

export async function buildVrajaWorld(scene, collider) {
  const rng = mulberry32(2026);
  const group = new THREE.Group();
  scene.add(group);

  const nightGlow = [];
  const flames = [];
  const clouds = [];
  const questRings = [];
  const treePositions = [];

  const names = [
    'hut_vraja', 'tree_kadamba', 'rock_boulder', 'lamp_dipa',
    'fire_pit', 'lotus_platform', 'gate_arch', 'pillar_lotus',
    'torch_brazier', 'cloud_puff',
  ];
  const loaded = await Promise.all(names.map((n) => loadGLB(n)));
  const raw = Object.fromEntries(names.map((n, i) => [n, loaded[i]]));

  // Paint & normalize all loaded GLBs.
  paintGLB(raw.hut_vraja, { nightGlow });
  paintGLB(raw.tree_kadamba, { sway: 0.045 });
  paintGLB(raw.rock_boulder);
  paintGLB(raw.lamp_dipa, { nightGlow });
  paintGLB(raw.fire_pit, { nightGlow });
  paintGLB(raw.lotus_platform);
  paintGLB(raw.gate_arch);
  paintGLB(raw.pillar_lotus);
  paintGLB(raw.torch_brazier, { nightGlow });
  paintGLB(raw.cloud_puff);

  const A = {
    hut: normalizeAsset(raw.hut_vraja, 5.2),
    tree: normalizeAsset(raw.tree_kadamba, 10.4),
    rock: normalizeAsset(raw.rock_boulder, 2.3),
    lamp: normalizeAsset(raw.lamp_dipa, 1.3),
    fire: normalizeAsset(raw.fire_pit, 0.9),
    lotus: normalizeAsset(raw.lotus_platform, 2.1),
    gate: normalizeAsset(raw.gate_arch, 6.8),
    pillar: normalizeAsset(raw.pillar_lotus, 5.2),
    brazier: normalizeAsset(raw.torch_brazier, 2.2),
    cloud: normalizeAsset(raw.cloud_puff, 8.5),
  };

  // Helper to add a warm flickering flame orb + light pool.
  const flameGeo = new THREE.SphereGeometry(0.18, 8, 6);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc65a });
  function addLampLight(x, y, z, intensity = 5.5, distance = 16, addMesh = true) {
    const light = new THREE.PointLight(0xffa43c, intensity, distance, 1.6);
    light.position.set(x, y, z);
    group.add(light);
    let orb = null;
    if (addMesh) {
      orb = new THREE.Mesh(flameGeo, flameMat);
      orb.position.set(x, y, z);
      group.add(orb);
    }
    flames.push({ light, orb, baseI: intensity, phase: rng() * Math.PI * 2 });
  }

  // --- 1. Gokula village huts arranged warmly around the central courtyard ---
  const huts = [
    { x: -13, z: -9, rot: 0.72, s: 1.15 }, // Nanda Baba's large home
    { x: 11, z: -10, rot: -0.68, s: 1.0 },
    { x: 16, z: 3, rot: -1.45, s: 0.94 },
    { x: -18, z: -2, rot: 1.35, s: 0.96 },
    { x: 4, z: -18, rot: 0.12, s: 0.98 },
  ];
  for (const h of huts) {
    const inst = place(A.hut.proto, h.x, h.z, { rotY: h.rot, scale: h.s, sink: 0.25, parent: group });
    const y = inst.position.y;
    collider.addCircle(h.x, h.z, 3.0 * h.s, y - 1, y + 6);
    // Warm dipa lamp by each hut doorway.
    const lx = h.x + Math.sin(h.rot) * 3.8 * h.s;
    const lz = h.z + Math.cos(h.rot) * 3.8 * h.s;
    place(A.lamp.proto, lx, lz, { scale: 0.85, sink: 0.06, parent: group });
    addLampLight(lx, heightAt(lx, lz) + 1.05, lz, 4.2, 13, true);
  }

  // Central Gokula courtyard fire pit & welcoming lamps.
  place(A.fire.proto, 0, -2, { scale: 1.35, sink: 0.10, parent: group });
  addLampLight(0, heightAt(0, -2) + 0.95, -2, 8.5, 22, true);

  // Village entrance arch facing south toward Yamuna ghat.
  place(A.gate.proto, 2, 20, { rotY: 0.12, scale: 1.05, sink: 0.22, parent: group });
  collider.addCircle(-1.6, 20, 0.85);
  collider.addCircle(5.6, 20, 0.85);
  place(A.brazier.proto, -2.5, 22.5, { scale: 1.0, sink: 0.1, parent: group });
  place(A.brazier.proto, 6.5, 22.5, { scale: 1.0, sink: 0.1, parent: group });
  addLampLight(-2.5, heightAt(-2.5, 22.5) + 2.1, 22.5, 6.0, 15, true);
  addLampLight(6.5, heightAt(6.5, 22.5) + 2.1, 22.5, 6.0, 15, true);

  // --- 2. Cow pen (goshala) fenced gently south-west of courtyard ---
  const woodMat = makePainted({ color: 0x6f4a2d, roughness: 0.88, kind: KIND.solid, rim: 0.08 });
  const postGeo = new THREE.CylinderGeometry(0.11, 0.14, 1.5, 7);
  const railGeo = new THREE.BoxGeometry(1, 0.09, 0.09);

  const px0 = COW_PEN.x - COW_PEN.w / 2;
  const px1 = COW_PEN.x + COW_PEN.w / 2;
  const pz0 = COW_PEN.z - COW_PEN.d / 2;
  const pz1 = COW_PEN.z + COW_PEN.d / 2;

  function addFenceSpan(ax, az, bx, bz, skipGap = false) {
    const len = Math.hypot(bx - ax, bz - az);
    const steps = Math.max(1, Math.round(len / 3.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = THREE.MathUtils.lerp(ax, bx, t);
      const z = THREE.MathUtils.lerp(az, bz, t);
      if (skipGap && Math.abs(t - 0.5) < 0.16) continue;
      const y = heightAt(x, z);
      const post = new THREE.Mesh(postGeo, woodMat);
      post.position.set(x, y + 0.62, z);
      post.castShadow = true;
      post.receiveShadow = true;
      group.add(post);
      if (i < steps) {
        const nt = (i + 1) / steps;
        if (skipGap && Math.abs((t + nt) * 0.5 - 0.5) < 0.18) continue;
        const nx = THREE.MathUtils.lerp(ax, bx, nt);
        const nz = THREE.MathUtils.lerp(az, bz, nt);
        const ny = heightAt(nx, nz);
        const segLen = Math.hypot(nx - x, nz - z);
        const yaw = Math.atan2(-(nz - z), nx - x);
        for (const rh of [0.55, 1.05]) {
          const rail = new THREE.Mesh(railGeo, woodMat);
          rail.scale.set(segLen, 1, 1);
          rail.position.set((x + nx) * 0.5, (y + ny) * 0.5 + rh, (z + nz) * 0.5);
          rail.rotation.y = yaw;
          rail.castShadow = true;
          group.add(rail);
        }
        collider.addBox((x + nx) * 0.5, (z + nz) * 0.5, Math.abs(nx - x) * 0.5 + 0.18, Math.abs(nz - z) * 0.5 + 0.18);
      }
    }
  }
  addFenceSpan(px0, pz0, px1, pz0, false); // back
  addFenceSpan(px0, pz0, px0, pz1, false); // left
  addFenceSpan(px0, pz1, px1, pz1, false); // front
  addFenceSpan(px1, pz0, px1, pz1, true);  // right (open entrance toward Gokula!)

  // --- 3. Yamuna bathing ghat steps & glowing river lamps ---
  const stoneMat = makePainted({ color: 0xbda991, roughness: 0.90, kind: KIND.wall, rim: 0.08 });
  for (let i = 0; i < 6; i++) {
    const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 1.5), stoneMat);
    const sz = GHAT.z - 5 + i * 1.35;
    const sy = heightAt(GHAT.x, sz) - 0.15;
    stepMesh.position.set(GHAT.x, sy, sz);
    stepMesh.receiveShadow = true;
    stepMesh.castShadow = true;
    group.add(stepMesh);
  }
  for (const dx of [-4.2, 4.2]) {
    place(A.lamp.proto, GHAT.x + dx, GHAT.z - 3.5, { scale: 1.0, sink: 0.12, parent: group });
    addLampLight(GHAT.x + dx, heightAt(GHAT.x + dx, GHAT.z - 3.5) + 1.2, GHAT.z - 3.5, 5.2, 16, true);
  }

  // --- 4. Govardhana summit shrine (Quest 2 destination) ---
  const shrineY = heightAt(SHRINE.x, SHRINE.z);
  place(A.lotus.proto, SHRINE.x, SHRINE.z, { scale: 1.9, sink: 0.28, parent: group });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = SHRINE.x + Math.cos(a) * 6.8;
    const pz = SHRINE.z + Math.sin(a) * 6.8;
    place(A.pillar.proto, px, pz, { rotY: -a, scale: 1.05, sink: 0.35, parent: group });
    collider.addCircle(px, pz, 0.72);
    if (i % 2 === 0) {
      const bx = SHRINE.x + Math.cos(a + 0.5) * 8.4;
      const bz = SHRINE.z + Math.sin(a + 0.5) * 8.4;
      place(A.brazier.proto, bx, bz, { scale: 1.1, sink: 0.25, parent: group });
      addLampLight(bx, heightAt(bx, bz) + 2.2, bz, 7.5, 22, true);
    }
  }
  // Golden beacon pillar glow rising softly over the summit shrine.
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xffd268,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 24, 16, 1, true), beaconMat);
  beacon.position.set(SHRINE.x, shrineY + 12.2, SHRINE.z);
  group.add(beacon);

  // Golden floating trail rings guiding the player up Govardhana Hill.
  const ringGeo = new THREE.TorusGeometry(1.55, 0.11, 10, 32);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    emissive: 0xffb830,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.7,
    transparent: true,
    opacity: 0.9,
  });
  for (let i = 0; i < HILL_RINGS.length; i++) {
    const r = HILL_RINGS[i];
    const m = new THREE.Mesh(ringGeo, ringMat.clone());
    const ry = heightAt(r.x, r.z) + (i === HILL_RINGS.length - 1 ? 3.2 : 1.75);
    m.position.set(r.x, ry, r.z);
    m.rotation.y = Math.PI * 0.25;
    group.add(m);
    questRings.push({ mesh: m, x: r.x, y: ry, z: r.z, done: false, baseY: ry });
  }

  // --- 5. Kadamba trees (dense lush Vrndavana grove + scattered meadows) ---
  function isClearForTree(x, z) {
    if (Math.hypot(x - GOKULA.x, z - GOKULA.z) < 22) return false;
    if (Math.abs(x - COW_PEN.x) < COW_PEN.w * 0.65 + 2.5 && Math.abs(z - COW_PEN.z) < COW_PEN.d * 0.65 + 2.5) return false;
    if (Math.hypot(x - SHRINE.x, z - SHRINE.z) < 13) return false;
    const riv = riverInfoAt(x, z);
    if (riv.dist < riv.hw + 5.2) return false;
    if (slopeAt(x, z) > 0.24) return false;
    for (const r of HILL_RINGS) {
      if (Math.hypot(x - r.x, z - r.z) < 4.5) return false;
    }
    for (const p of treePositions) {
      if (Math.hypot(x - p.x, z - p.z) < 5.6) return false;
    }
    return true;
  }

  // Cluster inside Vrndavana grove.
  for (let i = 0; i < 65 && treePositions.length < 22; i++) {
    const a = rng() * Math.PI * 2;
    const d = 5 + rng() * (GROVE.r + 4);
    const x = GROVE.x + Math.cos(a) * d;
    const z = GROVE.z + Math.sin(a) * d;
    if (!isClearForTree(x, z)) continue;
    const s = 0.78 + rng() * 0.52;
    place(A.tree.proto, x, z, { rotY: rng() * Math.PI * 2, scale: s, sink: 0.28, parent: group });
    collider.addCircle(x, z, 0.55 * s);
    treePositions.push({ x, z });
  }
  // Ringing the rest of Vraja meadows and southern riverbank.
  for (let i = 0; i < 240 && treePositions.length < 78; i++) {
    const x = (rng() * 2 - 1) * (WORLD.half - 22);
    const z = (rng() * 2 - 1) * (WORLD.half - 22);
    if (!isClearForTree(x, z)) continue;
    const s = 0.8 + rng() * 0.62;
    place(A.tree.proto, x, z, { rotY: rng() * Math.PI * 2, scale: s, sink: 0.30, parent: group });
    collider.addCircle(x, z, 0.55 * s);
    treePositions.push({ x, z });
  }

  // --- 6. Grounded boulders along Govardhana flanks & riverbanks ---
  let boulders = 0;
  for (let i = 0; i < 220 && boulders < 48; i++) {
    const onHill = boulders < 26;
    let x, z;
    if (onHill) {
      const a = rng() * Math.PI * 2;
      const d = 16 + rng() * 44;
      x = GOVARDHANA.x + Math.cos(a) * d;
      z = GOVARDHANA.z + Math.sin(a) * d;
    } else {
      x = (rng() * 2 - 1) * 110;
      z = (rng() * 2 - 1) * 105;
    }
    if (Math.hypot(x - GOKULA.x, z - GOKULA.z) < 20) continue;
    if (Math.hypot(x - SHRINE.x, z - SHRINE.z) < 11) continue;
    const riv = riverInfoAt(x, z);
    if (riv.dist < riv.hw + 2.5) continue;
    let hitTree = false;
    for (const t of treePositions) {
      if (Math.hypot(x - t.x, z - t.z) < 3.2) { hitTree = true; break; }
    }
    if (hitTree) continue;
    const s = 0.65 + rng() * 1.15;
    place(A.rock.proto, x, z, { rotY: rng() * Math.PI * 2, scale: s, sink: 0.55 * s, parent: group });
    collider.addCircle(x, z, 0.95 * s);
    boulders++;
  }

  // --- 7. Floating lotus pads & pink lotus blossoms on the Yamuna ---
  const padGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.05, 14);
  const padMat = makePainted({ color: 0x2f6c38, roughness: 0.72, kind: KIND.leaf, rim: 0.08 });
  const petalGeo = new THREE.ConeGeometry(0.24, 0.34, 7);
  const petalMat = makePainted({ color: 0xe67da0, roughness: 0.52, kind: KIND.solid, rim: 0.25 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xf0c244, roughness: 0.5 });
  const coreGeo = new THREE.SphereGeometry(0.11, 6, 5);
  const lotuses = [];

  for (let i = 0; i < 42; i++) {
    const x = -85 + rng() * 170;
    const riv = riverInfoAt(x, 0);
    const z = riv.cz + (rng() * 2 - 1) * (riv.hw - 3.0);
    if (heightAt(x, z) > WATER_Y - 0.35) continue;
    const pad = new THREE.Mesh(padGeo, padMat);
    const sc = 0.65 + rng() * 0.85;
    pad.scale.set(sc, 1, sc);
    pad.position.set(x, WATER_Y + 0.04, z);
    group.add(pad);
    if (i % 2 === 0) {
      const fl = new THREE.Mesh(petalGeo, petalMat);
      fl.position.set(0, 0.16, 0);
      fl.rotation.x = Math.PI;
      fl.scale.set(1.15, 0.75, 1.15);
      pad.add(fl);
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.set(0, 0.20, 0);
      pad.add(core);
    }
    lotuses.push({ pad, phase: rng() * Math.PI * 2, baseY: WATER_Y + 0.04 });
  }

  // --- 8. Instanced soft crossed grass-blade tufts & Vrndavana wildflowers ---
  function makeGrassTuftGeo() {
    const pos = [];
    const nrm = [];
    const addBlade = (ang, h, w, lean) => {
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const hw = w * 0.5;
      const lx = ca * lean;
      const lz = sa * lean;
      const bx0 = -sa * hw, bz0 = ca * hw;
      const bx1 = sa * hw, bz1 = -ca * hw;
      const mx0 = bx0 * 0.65 + lx * 0.35, mz0 = bz0 * 0.65 + lz * 0.35;
      const mx1 = bx1 * 0.65 + lx * 0.35, mz1 = bz1 * 0.65 + lz * 0.35;
      // Lower quad (2 tris)
      pos.push(bx0, 0, bz0, bx1, 0, bz1, mx1, h * 0.55, mz1);
      pos.push(bx0, 0, bz0, mx1, h * 0.55, mz1, mx0, h * 0.55, mz0);
      // Upper tip tri
      pos.push(mx0, h * 0.55, mz0, mx1, h * 0.55, mz1, lx, h, lz);
      for (let k = 0; k < 9; k++) nrm.push(0, 1, 0);
    };
    addBlade(0.0, 0.52, 0.14, 0.14);
    addBlade(2.09, 0.44, 0.13, 0.12);
    addBlade(4.18, 0.48, 0.13, 0.13);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    return g;
  }

  const grassCount = 1350;
  const grassGeo = makeGrassTuftGeo();
  const grassMat = makePainted({ color: 0xffffff, roughness: 0.90, kind: KIND.leaf, sway: 0.085, rim: 0.10, side: THREE.DoubleSide });
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  grass.castShadow = false;
  grass.receiveShadow = true;

  const flowerCount = 280;
  const flGeo = new THREE.DodecahedronGeometry(0.14, 0);
  const flMat = makePainted({ color: 0xffffff, roughness: 0.72, kind: KIND.solid, sway: 0.075, rim: 0.14 });
  const flowers = new THREE.InstancedMesh(flGeo, flMat, flowerCount);
  const flPalette = [0xf2c24e, 0xf28ba8, 0xf7efe0, 0xeb8438];

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  let gi = 0;
  let fi = 0;
  for (let i = 0; i < 3400 && gi < grassCount; i++) {
    const x = (rng() * 2 - 1) * 105;
    const z = (rng() * 2 - 1) * 105;
    const riv = riverInfoAt(x, z);
    if (riv.dist < riv.hw + 2.2) continue;
    if (slopeAt(x, z) > 0.25) continue;
    if (Math.hypot(x - GOKULA.x, z - GOKULA.z) < 9.5) continue;
    const y = heightAt(x, z);
    dummy.position.set(x, y - 0.02, z);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    const s = 0.72 + rng() * 0.9;
    dummy.scale.set(s, s * (0.75 + rng() * 0.55), s);
    dummy.updateMatrix();
    grass.setMatrixAt(gi, dummy.matrix);
    cTmp.setRGB(0.32 + rng() * 0.16, 0.48 + rng() * 0.20, 0.16 + rng() * 0.08);
    grass.setColorAt(gi, cTmp);
    gi++;

    if (fi < flowerCount && rng() < 0.24) {
      dummy.position.set(x + (rng() - 0.5) * 0.45, y + 0.26, z + (rng() - 0.5) * 0.45);
      dummy.scale.setScalar(0.7 + rng() * 0.65);
      dummy.updateMatrix();
      flowers.setMatrixAt(fi, dummy.matrix);
      flowers.setColorAt(fi, cTmp.setHex(flPalette[Math.floor(rng() * flPalette.length)]));
      fi++;
    }
  }
  grass.count = gi;
  flowers.count = fi;
  grass.instanceMatrix.needsUpdate = true;
  if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  flowers.instanceMatrix.needsUpdate = true;
  if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  group.add(grass);
  group.add(flowers);

  // --- 9. Drifting painted clouds overhead (high & clear of Govardhana beacon) ---
  for (let i = 0; i < 8; i++) {
    const c = A.cloud.proto.clone(true);
    const cx = -135 + i * 38 + (rng() - 0.5) * 16;
    const cy = 66 + rng() * 22;
    const cz = -115 + rng() * 210;
    c.position.set(cx, cy, cz);
    c.scale.setScalar(1.3 + rng() * 1.4);
    c.rotation.y = rng() * Math.PI * 2;
    group.add(c);
    clouds.push({ mesh: c, speed: 1.0 + rng() * 1.2 });
  }

  return {
    group,
    questRings,
    beacon,
    update(dt, time, nightAmt) {
      // Flicker dipa lamps, braziers, and night hut windows.
      for (const f of flames) {
        const flick = 0.86 + Math.sin(time * 7.2 + f.phase) * 0.10 + Math.sin(time * 13.7 + f.phase * 2) * 0.04;
        f.light.intensity = f.baseI * flick * (0.28 + nightAmt * 1.45);
        if (f.orb) {
          const sc = 0.9 + (flick - 0.86) * 1.4;
          f.orb.scale.setScalar(sc);
        }
      }
      for (const ng of nightGlow) {
        if (!ng.mat) continue;
        ng.mat.emissiveIntensity = ng.kind === 'window'
          ? 0.25 + nightAmt * 1.85
          : 1.35 + nightAmt * 1.15;
      }
      for (const l of lotuses) {
        l.pad.position.y = l.baseY + Math.sin(time * 1.3 + l.phase) * 0.035;
        l.pad.rotation.y = Math.sin(time * 0.35 + l.phase) * 0.08;
      }
      for (const r of questRings) {
        if (!r.done) {
          r.mesh.position.y = r.baseY + Math.sin(time * 2.4 + r.x) * 0.28;
          r.mesh.rotation.y += dt * 1.15;
        }
      }
      beacon.rotation.y += dt * 0.25;
      for (const c of clouds) {
        c.mesh.position.x += c.speed * dt;
        if (c.mesh.position.x > 195) c.mesh.position.x = -195;
      }
    },
  };
}
