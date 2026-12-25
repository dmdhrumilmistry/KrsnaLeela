// Preview of the world (src/world) with the game's own sky, water, light and
// post, and a free camera.
//
//   /dev/world.html?q=medium&place=vrindavan&mark=center&dist=30&az=40&el=18&hour=0.2
//   /dev/world.html?cam=-200,40,-900&look=-150,8,-905
//   &shot (no UI)  &lift (Govardhana lifted)  &cover=0 &meadow=0

import * as THREE from 'three';
import { U, lighting, setHour } from '../src/render/look.js';
import { makeSky, makeSurround } from '../src/render/sky.js';
import { pores, makeMaterials } from '../src/render/paint.js';
import { Post } from '../src/render/post.js';
import { FarShade } from '../src/render/farshade.js';
import { Clouds } from '../src/render/clouds.js';
import { makeWater, bakeHeightTexture, rippleSheet } from '../src/render/water.js';
import { buildTerrain, heightAt } from '../src/world/terrain.js';
import { buildVraja, buildPoolWater, PLACES, groundAt } from '../src/world/vraja.js';
import { loadAssets, loadLandFile, assets } from '../src/world/assets.js';
import { treeRange } from '../src/world/nature.js';
import { Cover } from '../src/world/cover.js';
import { Meadow } from '../src/world/meadow.js';
import { Indoors } from '../src/world/indoors.js';

const q = new URLSearchParams(location.search);
if (q.has('shot')) document.body.classList.add('shot');
const QUALITY = {
  high: { ratio: 1.5, shadow: 2048, terrain: 1, samples: 4, trees: 240, detail: 170, cover: { reach: 54, density: 1 }, meadow: { reach: 24, each: 64 } },
  medium: { ratio: 1.25, shadow: 1536, terrain: 0.75, samples: 2, trees: 130, detail: 95, cover: { reach: 36, density: 0.7 }, meadow: { reach: 15, each: 42 } },
  low: { ratio: 1, shadow: 1024, terrain: 0.5, samples: 0, trees: 64, detail: 70, cover: null, meadow: null },
};
const tier = QUALITY[q.get('q')] ? q.get('q') : 'medium';
const Qs = QUALITY[tier];
const stat = document.getElementById('stat');
const say = (t) => { stat.textContent = t; };

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', });
renderer.setPixelRatio(Math.min(devicePixelRatio, Qs.ratio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(Number(q.get('fov') || 55), innerWidth / innerHeight, 0.25, 14000);
const post = new Post(renderer, { samples: Qs.samples, shade: tier !== 'low' });

let hour = Number(q.get('hour') ?? 0.15);
const t0 = performance.now();
say('loading...');
await loadLandFile(import.meta.env.BASE_URL);
const sky = makeSky();
scene.add(sky);
pores.on = tier !== 'low';
scene.add(buildTerrain(Qs.terrain));
await loadAssets(import.meta.env.BASE_URL, { half: tier === 'low' });
treeRange.near = Qs.trees;
const mats = makeMaterials(assets);
const world = buildVraja(mats, { quality: Qs.terrain });
scene.add(world.group);
window.world = world;
if (Qs.cover && q.get('cover') !== '0') scene.add((world.cover = new Cover(mats, world.bare, Qs.cover)).group);
if (Qs.meadow && q.get('meadow') !== '0') scene.add((world.meadow = new Meadow(world.bare, (x, z, y) => world.collider.floorAt(x, z, y), Qs.meadow)).mesh);
const heightTex = bakeHeightTexture(tier === 'low' ? 512 : 768);
const ocean = makeWater({ seg: tier === 'low' ? 130 : 190, level: 0, heightTex });
scene.add(ocean);
post.composite.uniforms.tSpark.value = rippleSheet();
const farSea = makeWater({ level: -1.2, size: 40000, seg: 80, amp: 0, heightTex, hole: 1720 });
farSea.renderOrder = -1;
scene.add(farSea);
scene.add(buildPoolWater(world.pools, (geo, y) => {
  const m = makeWater({ level: y, size: 1, seg: 1, heightTex, still: true });
  m.geometry.dispose();
  m.geometry = geo;
  return m;
}));

const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(Qs.shadow, Qs.shadow);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
sun.shadow.radius = { high: 2.6, medium: 1.8, low: 1 }[tier]; // as main.js QUALITY.soft
const sc = sun.shadow.camera;
sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 1; sc.far = 900;
scene.add(hemi, sun, sun.target);
const far = new FarShade(scene, 2048);
const clouds = new Clouds(renderer, tier === 'low' ? 640 : 1024, tier === 'low' ? 22 : 40);
const indoors = new Indoors(world.places, world.glows);
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
const envSky = makeSky();
envSky.material = sky.material;
envScene.add(envSky, makeSurround());
let env = null, envHour = -9;
const light = () => {
  setHour(hour);
  hemi.color.copy(lighting.hemiSky);
  hemi.groundColor.copy(lighting.hemiGround);
  hemi.intensity = lighting.ambient * Math.PI * 0.55;
  sun.color.copy(lighting.keyColor);
  sun.intensity = Math.PI * 0.46;
  if (Math.abs(hour - envHour) > 0.03) {
    clouds.update(camera.position, true);
    env?.dispose();
    env = pmrem.fromScene(envScene, 0, 0.1, 20000);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.3;
    envHour = hour;
  }
};

// -- the camera --
const look = { yaw: 0, pitch: -0.2 };
const aim = (from, to) => {
  camera.position.copy(from);
  const d = to.clone().sub(from);
  look.yaw = Math.atan2(-d.x, -d.z);
  look.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
};
const frameMark = (id, mk, o = {}) => {
  const P = PLACES[id];
  const at = world.mark(id, mk || 'center');
  const dist = Number(o.dist ?? q.get('dist') ?? P.camera.dist * 2.6), az = THREE.MathUtils.degToRad(Number(o.az ?? q.get('az') ?? 0)), el = THREE.MathUtils.degToRad(Number(o.el ?? q.get('el') ?? 20));
  // az 0: from the place's front (+z local).
  const a = P.yaw + az;
  const from = new THREE.Vector3(at.x + Math.sin(a) * Math.cos(el) * dist, at.y + 1.5 + Math.sin(el) * dist, at.z + Math.cos(a) * Math.cos(el) * dist);
  from.y = Math.max(from.y, groundAt(from.x, from.z, from.y + 0.5) + 1.2);
  aim(from, at.clone().add(new THREE.Vector3(0, 1.4, 0)));
};
const pick = document.getElementById('place'), markSel = document.getElementById('mark'), hourIn = document.getElementById('hour');
for (const id of Object.keys(PLACES)) pick.add(new Option(id, id));
const fillMarks = () => { markSel.length = 0; for (const m of Object.keys(PLACES[pick.value].marks)) markSel.add(new Option(m, m)); };
pick.onchange = () => { fillMarks(); frameMark(pick.value, 'center'); };
markSel.onchange = () => frameMark(pick.value, markSel.value);
hourIn.value = hour;
hourIn.oninput = () => { hour = Number(hourIn.value); };
if (q.has('cam')) {
  const [x, y, z] = q.get('cam').split(',').map(Number), [lx, ly, lz] = (q.get('look') || `${x},${y},${z - 10}`).split(',').map(Number);
  aim(new THREE.Vector3(x, y, z), new THREE.Vector3(lx, ly, lz));
} else {
  pick.value = q.get('place') || 'vrindavan';
  fillMarks();
  frameMark(pick.value, q.get('mark') || 'center');
}
if (q.has('lift')) liftHill(true);
function liftHill(on) {
  const h = world.hill;
  h.solid(!on);
  if (on) h.object.position.y = h.rest.position.y + 22; else h.object.position.copy(h.rest.position);
  h.object.updateMatrixWorld(true);
}

const keys = {};
addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'KeyH') liftHill(!world.hill.lifted); });
addEventListener('keyup', (e) => { keys[e.code] = false; });
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointerup', () => { drag = null; });
canvas.addEventListener('pointermove', (e) => {
  if (!drag) return;
  look.yaw -= (e.clientX - drag[0]) * 0.004; look.pitch = THREE.MathUtils.clamp(look.pitch - (e.clientY - drag[1]) * 0.004, -1.5, 1.5);
  drag = [e.clientX, e.clientY];
});
const resize = () => {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  post.setSize(innerWidth, innerHeight);
};
addEventListener('resize', resize);
resize();

const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _d = new THREE.Vector3();
let last = performance.now(), frames = 0, fps = 0, fpsT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  U.uTime.value += dt;
  frames++; fpsT += dt; if (fpsT > 1) { fps = frames / fpsT; frames = 0; fpsT = 0; }
  // Fly.
  camera.rotation.set(look.pitch, look.yaw, 0, 'YXZ');
  camera.getWorldDirection(_f);
  _r.set(-_f.z, 0, _f.x).normalize();
  const v = (keys.ShiftLeft ? 90 : 18) * dt;
  _d.set(0, 0, 0);
  if (keys.KeyW) _d.add(_f); if (keys.KeyS) _d.sub(_f); if (keys.KeyD) _d.add(_r); if (keys.KeyA) _d.sub(_r);
  if (keys.KeyE) _d.y += 1; if (keys.KeyQ) _d.y -= 1;
  camera.position.addScaledVector(_d, v);
  camera.position.y = Math.max(camera.position.y, heightAt(camera.position.x, camera.position.z) + 0.6);
  light();
  const fpos = camera.position.clone().addScaledVector(_f, 25);
  sun.target.position.copy(fpos);
  sun.position.copy(fpos).addScaledVector(lighting.keyDir, 400);
  far.update(renderer, fpos, Math.max(0, camera.position.y - Math.max(0, heightAt(camera.position.x, camera.position.z))));
  clouds.update(camera.position);
  U.uPlayer.value.copy(fpos);
  for (const o of scene.children) {
    if (o.userData.follow) { const st = o.userData.follow; o.position.x = Math.round(camera.position.x / st) * st; o.position.z = Math.round(camera.position.z / st) * st; }
  }
  indoors.update(dt, camera.position, _f);
  const pc = post.composite.uniforms;
  const exposure = 0.60 + 0.17 * THREE.MathUtils.smoothstep(hour, 0.25, 0.6) + 0.55 * U.uNight.value;
  pc.uExposure.value = exposure + (1.15 - exposure) * indoors.eye;
  world.forest.update(camera.position);
  world.cover?.update(camera.position);
  world.meadow?.update(camera.position);
  world.detail.update(camera.position, Qs.detail, tier !== 'low');
  post.render(scene, camera);
  if (!q.has('shot')) {
    const p = camera.position;
    say(`${tier}  ${fps.toFixed(0)} fps  calls ${renderer.info.render.calls}  tris ${(renderer.info.render.triangles / 1e6).toFixed(2)}M\n${p.x.toFixed(0)}, ${p.y.toFixed(1)}, ${p.z.toFixed(0)}  ground ${heightAt(p.x, p.z).toFixed(1)}`);
  }
}
requestAnimationFrame(frame);
window.view = (id, mk, o = {}) => { if (o.hour !== undefined) hour = o.hour; if (o.cam) aim(new THREE.Vector3(...o.cam), new THREE.Vector3(...o.look)); else frameMark(id, mk, o); };
window.lift = liftHill;
window.__renderer = renderer;
window.__ready = true;
console.info(`world ready in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
