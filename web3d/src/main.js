// Krsna Leela 3D - Vraja Vertical Slice entry point.

import * as THREE from 'three';
import { TOD_HOURS, TOD_NAMES, U, lighting, setHour } from './render/look.js';
import { makeSky } from './render/sky.js';
import { makeYamunaWater } from './render/water.js';
import { Post } from './render/post.js';
import { Collider } from './world/collide.js';
import { buildTerrain, heightAt } from './world/terrain.js';
import { buildVrajaWorld } from './world/vraja.js';
import { createHerd } from './world/herd.js';
import { createKrsnaAvatar } from './player/krsna.js';
import { PlayerMotor } from './player/motor.js';
import { ChaseCam } from './player/camera.js';
import { VrajaAudio } from './audio/audio.js';
import { QuestTracker } from './game/quests.js';
import { Hud } from './ui/hud.js';
import { GOVARDHANA, WATER_Y } from './world/layout.js';

async function boot() {
  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.2, 2200);
  const post = new Post(renderer, { scale: 1, samples: 0 });
  post.setSize(window.innerWidth, window.innerHeight);

  // Sky & lights.
  scene.add(makeSky());
  const hemi = new THREE.HemisphereLight(0x88b4e6, 0x3b4932, 0.72);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 260;
  sun.shadow.camera.left = -85;
  sun.shadow.camera.right = 85;
  sun.shadow.camera.top = 85;
  sun.shadow.camera.bottom = -85;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun);
  scene.add(sun.target);

  // Build world.
  const collider = new Collider();
  const terrain = buildTerrain();
  scene.add(terrain);
  const water = makeYamunaWater();
  scene.add(water);

  const [world, krsna, herd] = await Promise.all([
    buildVrajaWorld(scene, collider),
    createKrsnaAvatar(),
    createHerd(scene),
  ]);
  scene.add(krsna.root);

  // Soft particle pool: golden flute notes & evening fireflies.
  const moteCount = 120;
  const motePos = new Float32Array(moteCount * 3);
  const moteVel = [];
  for (let i = 0; i < moteCount; i++) {
    const isFlute = i < 36;
    const x = (Math.random() - 0.5) * 90;
    const z = (Math.random() - 0.5) * 90;
    motePos[i * 3 + 0] = x;
    motePos[i * 3 + 1] = isFlute ? -50 : heightAt(x, z) + 1.2 + Math.random() * 4;
    motePos[i * 3 + 2] = z;
    moteVel.push({ life: 0, phase: Math.random() * Math.PI * 2, isFlute });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 64;
  glowCanvas.height = 64;
  const gctx = glowCanvas.getContext('2d');
  const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0.0, 'rgba(255, 246, 198, 1.0)');
  grad.addColorStop(0.35, 'rgba(255, 214, 96, 0.85)');
  grad.addColorStop(1.0, 'rgba(255, 190, 60, 0.0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 64, 64);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const moteMat = new THREE.PointsMaterial({
    color: 0xffe484,
    map: glowTex,
    size: 0.36,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  const motor = new PlayerMotor(collider);
  const cam = new ChaseCam(camera, collider);
  const audio = new VrajaAudio();
  const quests = new QuestTracker();

  let started = false;
  let todIdx = 0;
  let lookDX = 0;
  let lookDY = 0;
  let zoomDelta = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let jumpQueued = false;
  const keys = new Set();

  function applyTod(idx) {
    todIdx = ((idx % TOD_HOURS.length) + TOD_HOURS.length) % TOD_HOURS.length;
    setHour(TOD_HOURS[todIdx]);
  }
  applyTod(0);

  function playFlute() {
    motor.triggerFlute();
    audio.playFlutePhrase();
    const called = herd.onFlute(motor.pos, audio);
    if (called > 0) {
      quests.say(`${called} calf heard your bansuri and is following you. Guide them to the cow pen in Gokula.`, 5.5);
    }
    // Emit golden flute note sparkles swirling around Krsna.
    for (let i = 0; i < 36; i++) {
      const m = moteVel[i];
      const a = (i / 36) * Math.PI * 2;
      motePos[i * 3 + 0] = motor.pos.x + Math.cos(a) * (0.7 + Math.random() * 1.2);
      motePos[i * 3 + 1] = motor.pos.y + 1.3 + Math.random() * 0.8;
      motePos[i * 3 + 2] = motor.pos.z + Math.sin(a) * (0.7 + Math.random() * 1.2);
      m.life = 2.6 + Math.random() * 1.4;
    }
    moteGeo.attributes.position.needsUpdate = true;
  }

  const hud = new Hud({
    onStart() {
      started = true;
      audio.start();
    },
    onCycleTod() {
      applyTod(todIdx + 1);
    },
    onFlute() {
      playFlute();
    },
    onToggleMute() {
      const next = !audio.muted;
      audio.setMuted(next);
      return next;
    },
  });

  // Keyboard & mouse controls.
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    keys.add(code);
    if (code === 'Space') jumpQueued = true;
    if (code === 'KeyF' && started) playFlute();
    if (code === 'KeyT') applyTod(todIdx + 1);
    if (code === 'KeyM') audio.setMuted(!audio.muted);
    if (code === 'KeyR') {
      cam.yaw = Math.PI + 0.3;
      cam.pitch = 0.24;
      cam.zoom = 7.4;
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    lookDX += (e.clientX - lastX) * 0.0055;
    lookDY += (e.clientY - lastY) * 0.0045;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  canvas.addEventListener('wheel', (e) => {
    zoomDelta += e.deltaY * 0.006;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    post.setSize(window.innerWidth, window.innerHeight);
  });

  // Hide loading badge once assets are ready.
  const loaderEl = document.getElementById('loading-label');
  if (loaderEl) loaderEl.remove();

  // Automation / screenshot hook (lets Playwright frame clean vistas without touching gameplay).
  window.__vraja = {
    setHour,
    setTod(idx) { applyTod(idx); },
    start() { started = true; hud.hideTitleImmediate(); },
    hideDialogue() { quests.dialogueTimer = 0; },
    setFlute() { motor.triggerFlute(); },
    setPlayer(x, z, yaw = Math.PI) {
      motor.pos.set(x, heightAt(x, z), z);
      motor.vel.set(0, 0, 0);
      motor.yaw = yaw;
      krsna.root.position.copy(motor.pos);
      krsna.root.rotation.y = yaw;
    },
    setCamera(px, py, pz, lx, ly, lz) {
      cam.override = {
        pos: new THREE.Vector3(px, py, pz),
        look: new THREE.Vector3(lx, ly, lz),
      };
    },
    clearCamera() { cam.override = null; },
    getStats() {
      return {
        player: motor.pos.toArray(),
        govardhanaTop: heightAt(GOVARDHANA.x, GOVARDHANA.z),
        waterY: WATER_Y,
        calves: herd.calves.length,
        cows: herd.cows.length,
        peacocks: herd.peacocks.length,
      };
    },
    renderOnce() {
      renderFrame(0.016);
    },
  };

  let time = 0;
  let lastT = performance.now();

  function renderFrame(dt) {
    time += dt;
    U.uTime.value = time;
    U.uFluteGlow.value = motor.fluteTimer > 0 ? Math.min(1, motor.fluteTimer) : 0;

    // Gentle camera orbit while on title screen.
    if (!started && !cam.override) {
      const a = time * 0.14 + 0.45;
      const cx = Math.sin(a) * 19;
      const cz = Math.cos(a) * 19 + 4;
      camera.position.set(cx, heightAt(cx, cz) + 7.5, cz);
      camera.lookAt(-2, heightAt(0, 0) + 2.8, -4);
    } else if (started) {
      const ix = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const iz = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      motor.update(dt, { x: ix, z: iz, sprint: keys.has('ShiftLeft') || keys.has('ShiftRight'), jumpPressed: jumpQueued }, cam.yaw);
      jumpQueued = false;
      cam.update(dt, lookDX, lookDY, zoomDelta, motor);
      lookDX = 0;
      lookDY = 0;
      zoomDelta = 0;
    } else if (cam.override) {
      cam.update(dt, 0, 0, 0, motor);
    }

    // Update Krsna avatar.
    krsna.root.position.copy(motor.pos);
    krsna.root.rotation.y = motor.yaw;
    krsna.update(dt, motor);

    // Update world & living herd.
    world.update(dt, time, U.uNight.value);
    const newlyHome = herd.update(dt, time, motor.pos, motor.fluteTimer > 0);
    if (newlyHome > 0) {
      audio.playCowbell();
      quests.say('A calf has reached the safety of the cow pen.', 4.0);
    }
    quests.update(dt, motor.pos, herd.calves, world.questRings, audio);

    // Update particles (flute notes rise & swirl; fireflies bob around dusk/night).
    const nightAmt = U.uNight.value;
    for (let i = 0; i < moteCount; i++) {
      const m = moteVel[i];
      if (m.isFlute) {
        if (m.life > 0) {
          m.life -= dt;
          motePos[i * 3 + 0] += Math.cos(time * 2.5 + m.phase) * 0.9 * dt;
          motePos[i * 3 + 1] += 1.4 * dt;
          motePos[i * 3 + 2] += Math.sin(time * 2.5 + m.phase) * 0.9 * dt;
        } else {
          motePos[i * 3 + 1] = -80;
        }
      } else {
        motePos[i * 3 + 0] += Math.sin(time * 0.7 + m.phase) * 0.45 * dt;
        motePos[i * 3 + 1] += Math.cos(time * 1.1 + m.phase) * 0.25 * dt;
        if (nightAmt < 0.25) moteMat.opacity = motor.fluteTimer > 0 ? 0.85 : 0.08;
        else moteMat.opacity = 0.82;
      }
    }
    moteGeo.attributes.position.needsUpdate = true;

    // Follow key shadow frustum gently around the player.
    sun.color.copy(lighting.keyColor);
    sun.intensity = 1.65;
    sun.position.copy(motor.pos).addScaledVector(lighting.keyDir, 75);
    sun.target.position.copy(motor.pos);
    hemi.color.copy(lighting.hemiSky);
    hemi.groundColor.copy(lighting.hemiGround);
    hemi.intensity = lighting.ambient + 0.32;

    hud.update(
      motor.pos,
      motor.yaw,
      herd.calves,
      TOD_NAMES[todIdx],
      quests.objectiveText(herd.calves, world.questRings.length),
      quests.dialogue,
      quests.dialogueTimer > 0,
    );

    post.render(scene, camera);
  }

  function loop(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    renderFrame(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

boot().catch((err) => {
  console.error('Failed to boot Vraja 3D:', err);
  const el = document.getElementById('loading-label');
  if (el) el.textContent = `Error: ${err.message}`;
});
