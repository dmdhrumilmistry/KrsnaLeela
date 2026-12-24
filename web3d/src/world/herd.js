// Living Vraja animals: Gir cows, wandering calves (Quest 1), and dancing
// peacocks with articulated Blender pivots (grazing, walking, hopping, tail fan).

import * as THREE from 'three';
import { angleDelta, damp, mulberry32 } from '../core/math.js';
import { CALF_SPAWNS, COW_PEN, GROVE, WATER_Y } from './layout.js';
import { heightAt, riverInfoAt } from './terrain.js';
import { loadGLB } from './vraja.js';
import { paintGLB } from '../render/paint.js';

function cloneWithParts(proto) {
  const m = proto.clone(true);
  return {
    root: m,
    head: m.getObjectByName('head'),
    tail: m.getObjectByName('tail'),
    legFL: m.getObjectByName('leg_fl'),
    legFR: m.getObjectByName('leg_fr'),
    legBL: m.getObjectByName('leg_bl'),
    legBR: m.getObjectByName('leg_br'),
    wingL: m.getObjectByName('wing_l'),
    wingR: m.getObjectByName('wing_r'),
    legL: m.getObjectByName('leg_l'),
    legR: m.getObjectByName('leg_r'),
  };
}

export async function createHerd(scene) {
  const rng = mulberry32(777);
  const [cowRaw, calfRaw, peacockRaw] = await Promise.all([
    loadGLB('cow'),
    loadGLB('calf'),
    loadGLB('peacock'),
  ]);
  paintGLB(cowRaw, { isCharacter: true });
  paintGLB(calfRaw, { isCharacter: true });
  paintGLB(peacockRaw, { isCharacter: true });

  const cows = [];
  const calves = [];
  const peacocks = [];

  // 5 calm adult Gir cows around the pen & pastures.
  const cowCoords = [
    { x: COW_PEN.x - 3, z: COW_PEN.z - 2 },
    { x: COW_PEN.x + 2, z: COW_PEN.z + 2 },
    { x: 14, z: 12 },
    { x: -25, z: -2 },
    { x: 28, z: 2 },
  ];
  for (let i = 0; i < cowCoords.length; i++) {
    const c = cowCoords[i];
    const rig = cloneWithParts(cowRaw);
    const s = 0.96 + rng() * 0.14;
    rig.root.scale.setScalar(s);
    rig.root.position.set(c.x, heightAt(c.x, c.z), c.z);
    rig.root.rotation.y = rng() * Math.PI * 2;
    scene.add(rig.root);
    cows.push({
      rig,
      homeX: c.x,
      homeZ: c.z,
      targetX: c.x,
      targetZ: c.z,
      state: i % 2 === 0 ? 'graze' : 'idle',
      timer: 2 + rng() * 4,
      phase: rng() * Math.PI * 2,
      yaw: rig.root.rotation.y,
      speed: 0,
    });
  }

  // 3 named calves in Vrndavana for Quest 1 (follow Krsna after flute call!).
  for (const sp of CALF_SPAWNS) {
    const rig = cloneWithParts(calfRaw);
    rig.root.position.set(sp.x, heightAt(sp.x, sp.z), sp.z);
    rig.root.rotation.y = rng() * Math.PI * 2;
    scene.add(rig.root);
    // Floating golden indicator star above un-called calves.
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: 0xffd664 })
    );
    star.position.set(0, 1.55, 0);
    rig.root.add(star);

    calves.push({
      name: sp.name,
      rig,
      star,
      mode: 'wander', // 'wander' -> 'follow' -> 'home'
      homeX: sp.x,
      homeZ: sp.z,
      targetX: sp.x,
      targetZ: sp.z,
      timer: 1 + rng() * 3,
      phase: rng() * Math.PI * 2,
      yaw: rig.root.rotation.y,
      speed: 0,
    });
  }

  // 4 iridescent Indian peafowl around Vrndavana grove & courtyard edge.
  const peaCoords = [
    { x: GROVE.x - 10, z: GROVE.z - 4 },
    { x: GROVE.x + 6, z: GROVE.z + 9 },
    { x: 12, z: -2 },
    { x: -12, z: -18 },
  ];
  for (const p of peaCoords) {
    const rig = cloneWithParts(peacockRaw);
    rig.root.position.set(p.x, heightAt(p.x, p.z), p.z);
    rig.root.rotation.y = rng() * Math.PI * 2;
    scene.add(rig.root);
    peacocks.push({
      rig,
      baseX: p.x,
      baseZ: p.z,
      phase: rng() * Math.PI * 2,
      dance: 0,
    });
  }

  function animateQuadruped(rig, phase, speed, grazing, happy) {
    const amp = Math.min(speed * 0.22, 0.52);
    if (rig.legFL) rig.legFL.rotation.x = Math.sin(phase) * amp;
    if (rig.legBR) rig.legBR.rotation.x = Math.sin(phase) * amp;
    if (rig.legFR) rig.legFR.rotation.x = -Math.sin(phase) * amp;
    if (rig.legBL) rig.legBL.rotation.x = -Math.sin(phase) * amp;
    if (rig.head) {
      const wantPitch = grazing ? 0.62 + Math.sin(phase * 1.4) * 0.08 : happy ? -0.18 + Math.sin(phase * 2) * 0.12 : 0.02;
      rig.head.rotation.x = THREE.MathUtils.lerp(rig.head.rotation.x, wantPitch, 0.12);
    }
    if (rig.tail) {
      rig.tail.rotation.z = Math.sin(phase * 1.8) * (happy ? 0.52 : 0.22);
    }
  }

  return {
    cows,
    calves,
    peacocks,
    onFlute(playerPos, audio) {
      let calledCount = 0;
      for (const c of calves) {
        if (c.mode === 'wander' && c.rig.root.position.distanceTo(playerPos) < 22) {
          c.mode = 'follow';
          c.star.visible = false;
          calledCount++;
          if (audio) audio.playCowbell();
        }
      }
      for (const p of peacocks) {
        if (p.rig.root.position.distanceTo(playerPos) < 30) {
          p.dance = 6.5;
        }
      }
      return calledCount;
    },
    update(dt, time, playerPos, playerFluting) {
      // Adult cows: calm walk/graze loop, turn fondly toward Krsna playing flute.
      for (const c of cows) {
        c.timer -= dt;
        const pos = c.rig.root.position;
        const distPlayer = pos.distanceTo(playerPos);
        if (playerFluting && distPlayer < 22) {
          const wantYaw = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
          c.yaw += angleDelta(c.yaw, wantYaw) * Math.min(1, dt * 3);
          c.speed = damp(c.speed, 0, 5, dt);
          c.phase += dt * 3.0;
          animateQuadruped(c.rig, c.phase, 0, false, true);
        } else {
          if (c.timer <= 0) {
            if (c.state === 'walk') {
              c.state = Math.random() < 0.72 ? 'graze' : 'idle';
              c.timer = 3 + Math.random() * 4;
            } else {
              c.state = 'walk';
              c.targetX = c.homeX + (Math.random() - 0.5) * 9;
              c.targetZ = c.homeZ + (Math.random() - 0.5) * 9;
              c.timer = 4 + Math.random() * 3;
            }
          }
          if (c.state === 'walk') {
            const dx = c.targetX - pos.x;
            const dz = c.targetZ - pos.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.6) {
              const wantYaw = Math.atan2(dx, dz);
              c.yaw += angleDelta(c.yaw, wantYaw) * Math.min(1, dt * 2.5);
              c.speed = damp(c.speed, 1.35, 4, dt);
              pos.x += Math.sin(c.yaw) * c.speed * dt;
              pos.z += Math.cos(c.yaw) * c.speed * dt;
            } else {
              c.state = 'graze';
            }
          } else {
            c.speed = damp(c.speed, 0, 5, dt);
          }
          c.phase += dt * (1.8 + c.speed * 3.1);
          animateQuadruped(c.rig, c.phase, c.speed, c.state === 'graze', false);
        }
        pos.y = heightAt(pos.x, pos.z);
        c.rig.root.rotation.y = c.yaw;
      }

      // Quest 1 calves.
      let newlyHome = 0;
      for (const c of calves) {
        const pos = c.rig.root.position;
        if (c.mode === 'wander') {
          c.star.position.y = 1.55 + Math.sin(time * 3.2 + c.phase) * 0.14;
          c.star.rotation.y += dt * 2.1;
          c.timer -= dt;
          if (c.timer <= 0) {
            c.targetX = c.homeX + (Math.random() - 0.5) * 7;
            c.targetZ = c.homeZ + (Math.random() - 0.5) * 7;
            c.timer = 3 + Math.random() * 3;
          }
          const dx = c.targetX - pos.x;
          const dz = c.targetZ - pos.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.8) {
            c.yaw += angleDelta(c.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 2.8);
            c.speed = damp(c.speed, 1.1, 4, dt);
            pos.x += Math.sin(c.yaw) * c.speed * dt;
            pos.z += Math.cos(c.yaw) * c.speed * dt;
          } else {
            c.speed = damp(c.speed, 0, 5, dt);
          }
          c.phase += dt * (2.2 + c.speed * 3.4);
          animateQuadruped(c.rig, c.phase, c.speed, c.speed < 0.2, false);
        } else if (c.mode === 'follow') {
          // Check if calf arrived inside the cow pen!
          if (
            Math.abs(pos.x - COW_PEN.x) < COW_PEN.w * 0.55 &&
            Math.abs(pos.z - COW_PEN.z) < COW_PEN.d * 0.55
          ) {
            c.mode = 'home';
            newlyHome++;
            c.targetX = COW_PEN.x + (Math.random() - 0.5) * 7;
            c.targetZ = COW_PEN.z + (Math.random() - 0.5) * 6;
            continue;
          }
          const dx = playerPos.x - pos.x;
          const dz = playerPos.z - pos.z;
          const d = Math.hypot(dx, dz);
          if (d > 3.2) {
            c.yaw += angleDelta(c.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 4.5);
            const targetSpd = Math.min(6.4, 2.2 + d * 0.35);
            c.speed = damp(c.speed, targetSpd, 5, dt);
            const nx = pos.x + Math.sin(c.yaw) * c.speed * dt;
            const nz = pos.z + Math.cos(c.yaw) * c.speed * dt;
            const riv = riverInfoAt(nx, nz);
            if (!(riv.dist < riv.hw && heightAt(nx, nz) < WATER_Y - 0.2)) {
              pos.x = nx;
              pos.z = nz;
            }
          } else {
            c.speed = damp(c.speed, 0, 6, dt);
          }
          c.phase += dt * (3.0 + c.speed * 2.8);
          animateQuadruped(c.rig, c.phase, c.speed, false, true);
        } else {
          // Resting joyfully at home in Gokula cow pen!
          c.speed = damp(c.speed, 0, 5, dt);
          c.phase += dt * 2.2;
          animateQuadruped(c.rig, c.phase, 0, true, false);
        }
        const hop = c.mode === 'follow' && c.speed > 2.2 ? Math.abs(Math.sin(c.phase)) * 0.14 : 0;
        pos.y = heightAt(pos.x, pos.z) + hop;
        c.rig.root.rotation.y = c.yaw;
      }

      // Peacocks fan their emerald ocelli trains & twirl gracefully when flute plays!
      for (const p of peacocks) {
        p.dance = Math.max(0, p.dance - dt);
        if (playerFluting && p.rig.root.position.distanceTo(playerPos) < 28) {
          p.dance = Math.max(p.dance, 3.0);
        }
        p.phase += dt * (p.dance > 0 ? 6.2 : 1.5);
        const dancing = p.dance > 0;
        if (p.rig.tail) {
          const wantLift = dancing ? 1.18 + Math.sin(p.phase * 1.6) * 0.08 : 0.04;
          p.rig.tail.rotation.x = damp(p.rig.tail.rotation.x, wantLift, 6, dt);
          p.rig.tail.scale.x = damp(p.rig.tail.scale.x, dancing ? 1.25 : 0.85, 6, dt);
        }
        if (p.rig.wingL && p.rig.wingR) {
          p.rig.wingL.rotation.z = damp(p.rig.wingL.rotation.z, dancing ? 0.35 + Math.sin(p.phase * 2) * 0.14 : 0, 8, dt);
          p.rig.wingR.rotation.z = damp(p.rig.wingR.rotation.z, dancing ? -0.35 - Math.sin(p.phase * 2) * 0.14 : 0, 8, dt);
        }
        if (dancing) {
          p.rig.root.rotation.y += dt * 1.25;
        }
        p.rig.root.position.y = heightAt(p.rig.root.position.x, p.rig.root.position.z);
      }

      return newlyHome;
    },
  };
}
