// Kṛṣṇa Līlā: boot, the world, the player and the loop. The story itself is
// run by src/story/director.js; the menus by src/ui/shell.js.
//
// URL parameters: ?chapter=N ?vignette=name ?interlude=N ?ending ?autoplay
// ?demo ?gopi ?name=X ?q=low|medium|high ?all (every chapter open) ?fixed

import * as THREE from 'three';
import { FarShade } from './render/farshade.js';
import { Clouds } from './render/clouds.js';
import { U, lighting, setClock } from './render/look.js';
import { makeSky, makeSurround } from './render/sky.js';
import { pores, makeMaterials } from './render/paint.js';
import { lendTo } from './render/lean.js';
import { Post } from './render/post.js';
import { makeWater, bakeHeightTexture, rippleSheet, WATER_DARK } from './render/water.js';
import { Input } from './core/input.js';
import { clamp, damp, smoothstep } from './core/math.js';
import { ground, setGround } from './core/ground.js';
import { buildStandin } from './core/standin.js';
import { Motor } from './player/motor.js';
import { ChaseCam } from './player/camera.js';
import { Particles, AIR } from './fx/particles.js';
import { SOFT } from './player/soft.js';
import { StoryFx } from './fx/story.js';
import { Audio } from './audio/audio.js';
import { setSight } from './game/film.js';
import { Hud, clock } from './ui/hud.js';
import { Shell } from './ui/shell.js';
import { Game } from './story/state.js';
import { Director } from './story/director.js';
import { Interlude } from './story/interlude.js';
import { vignetteMeta } from './story/catalog.js';
import { animalsReady, preload } from './story/figure.js';
import { PLACES, resolveMark } from './world/places.js';
import { KALIYA, WATER_Y, WORLD } from './world/layout.js';
import { pathAt } from './world/paths.js';
import { Pastures } from './game/pastures.js';

// The real world is optional at build time: the world worker's modules.
const WORLD_MODS = import.meta.glob(['./world/vraja.js', './world/terrain.js', './world/assets.js', './world/cover.js', './world/meadow.js', './world/indoors.js', './world/nature.js']);
const mod = (name) => WORLD_MODS[`./world/${name}.js`]?.();

const canvas = document.getElementById('game');
const uiRoot = document.getElementById('ui');
const params = new URLSearchParams(location.search);
import { TOUCH, whenTouch } from './core/touch.js';
const coarse = TOUCH.on; // the phone's settings (quality): what the device says at the start

// ------------------------------------------------------------------ quality
const QUALITY = {
  high: { ratio: 1.5, shadow: 2048, soft: 2.6, wide: 2048, terrain: 1, samples: 4, mirror: 20, minScale: 0.6, trees: 240, detail: 170, cover: { reach: 54, density: 1 }, meadow: { reach: 24, each: 64 } },
  medium: { ratio: 1.25, shadow: 1536, soft: 1.8, wide: 2048, terrain: 0.75, samples: 2, mirror: 14, minScale: 0.55, trees: 130, detail: 95, cover: { reach: 36, density: 0.7 }, meadow: { reach: 15, each: 42 } },
  low: { ratio: 1, shadow: 1024, soft: 1, wide: 1024, terrain: 0.5, samples: 0, mirror: 0, minScale: 0.5, trees: 64, detail: 70, cover: null },
};
const TIERS = ['low', 'medium', 'high'];

function deviceTier() {
  let gpu = '';
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    gpu = String(gl ? gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : '');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { /* judge by the rest */ }
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 8;
  const px = screen.width * screen.height * Math.min(devicePixelRatio, 2) ** 2;
  const weak = /SwiftShader|llvmpipe|Software|Mali-[T4]|Mali-G[57]\d|Adreno \(TM\) [3-6]\d\d|PowerVR|Intel.*(HD Graphics|UHD Graphics [56]\d\d)|GMA/i;
  const strong = /RTX|GTX 1[06-9]\d0|RX [5-9]\d\d\d|Radeon Pro|Apple M\d (Pro|Max|Ultra)|Apple M[3-9]/i;
  let tier = 1;
  if (strong.test(gpu)) tier = 2;
  if (weak.test(gpu) || cores <= 4 || mem <= 4) tier = 0;
  if (coarse) tier = Math.min(tier, cores >= 8 && mem >= 6 && !weak.test(gpu) ? 1 : 0);
  if (px > 9e6 && tier === 2) tier = 1;
  return { tier: TIERS[tier], gpu, cores, mem };
}

let qualitySetting = params.get('q') || Game.settings.quality || 'auto';
if (qualitySetting !== 'auto' && !QUALITY[qualitySetting]) qualitySetting = 'auto';
let auto = qualitySetting === 'auto' && !params.has('fixed');
const device = qualitySetting === 'auto' ? deviceTier() : null;
let qualityName = device ? device.tier : qualitySetting;
let Qs = QUALITY[qualityName];

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
const g = { ready: false, playing: false, paused: false, hour: 9, hourTarget: 9, hourRate: 0, dt: 1 / 60 };
window.__leela = { done: false, errors: 0, log: [] };
if (params.has('debug')) window.__g = g; // ?debug: the game's state, for tests that drive the controls

// ------------------------------------------------------------------ boot
const hud = new Hud(uiRoot);
const shell = new Shell(uiRoot, {
  newGame: (profile) => newGame(profile),
  continueGame: () => continueGame(),
  playChapter: (n) => playChapter(n),
  toTitle: () => toTitle(),
  settingsChanged: (k) => settingsChanged(k),
  resume: () => setPaused(false),
  sfx: (n) => g.audio?.sfx(n, 0.5),
  playing: () => g.playing, // in play, Escape is the pause key (main loop)
});

async function boot() {
  shell.loading();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, Qs.ratio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  g.renderer = renderer;
  const scene = (g.scene = new THREE.Scene());
  const camera = (g.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.2, 14000));
  const post = (g.post = new Post(renderer, { samples: Qs.samples, shade: qualityName !== 'low' }));
  renderer.domElement.addEventListener('webglcontextrestored', () => location.reload());
  lendTo(renderer, qualityName === 'low' ? 1024 : 4096);
  U.uMirror.value = Qs.mirror;

  // The animals load while the world builds; the people wait for the title (see start()).
  const animals = animalsReady();

  shell.progress(0.06, 'Painting the sky…');
  await nextFrame();
  const sky = makeSky();
  scene.add(sky);

  shell.progress(0.12, 'Laying the land of Vraja…');
  await nextFrame();
  let world = null;
  if (!params.has('standin')) {
    try { world = await buildRealWorld(scene); }
    catch (e) { console.warn('World not ready, using the stand-in land:', e); world = null; }
  }
  if (!world) {
    shell.progress(0.4, 'Laying a simple Vraja…');
    world = buildStandin(scene, qualityName);
  }
  g.world = world;
  setGround(world);
  ground.floor = (x, z, y = 1e4) => (world.groundAt ? world.groundAt(x, z, y) : Math.max(world.heightAt(x, z), world.collider.floorAt(x, z, y)));
  world.drawMap ??= mapDrawer(world);
  world.setWaterDark ??= (v) => { WATER_DARK.value.set(KALIYA.x, KALIYA.z, KALIYA.r * (KALIYA.rz ?? 1) * 0.95, v); };

  shell.progress(0.7, 'Lighting the lamps…');
  await nextFrame();
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(Qs.shadow, Qs.shadow);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = Qs.soft; // a penumbra as wide as the sun's own disc makes it, on the stronger tiers
  const sc = sun.shadow.camera;
  sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 900;
  // By night a soft moonlit fill from the side of the lens, so that faces are
  // seen in the dark as the eye sees them (it lights nothing by day).
  const fill = new THREE.PointLight(0xa9bbec, 0, 36, 1);
  scene.add(hemi, sun, sun.target, fill);
  g.lights = { hemi, sun, fill };
  g.far = new FarShade(scene, Qs.wide);
  g.clouds = new Clouds(renderer, qualityName === 'low' ? 640 : 1024, qualityName === 'low' ? 22 : 40);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSky = makeSky();
  envSky.material = sky.material;
  envScene.add(envSky, makeSurround());
  g.refreshEnv = () => {
    g.clouds.update(camera.position, true);
    g.env?.dispose();
    g.env = pmrem.fromScene(envScene, 0, 0.1, 20000);
    scene.environment = g.env.texture;
    g.envHour = g.hour;
  };
  scene.environmentIntensity = 0.3;

  shell.progress(0.8, 'Calling the cows home…');
  g.fx = new Particles(coarse ? 3000 : 6000);
  scene.add(g.fx.mesh);
  g.storyFx = new StoryFx(scene, g.fx);
  g.audio = new Audio(Game.settings);
  g.input = new Input(canvas, uiRoot);
  g.input.sens = Game.settings.look ?? 1;
  g.input.invertY = !!Game.settings.invert;
  g.input.onUnlock = () => { if (g.playing && !g.paused && g.director?.controlOn) setPaused(true); };
  // The touch controls: made at once on a touch device, or at the first touch (TOUCH in core/touch.js).
  whenTouch(() => hud.buildTouch(g.input));
  hud.textSpeed = Game.settings.text_speed ?? 1;

  const motor = (g.motor = new Motor({ height: 1.42 }));
  const o = PLACES.vrindavan.origin;
  motor.place(new THREE.Vector3(o.x, ground.floor(o.x, o.z), o.z), 0);
  g.cam = new ChaseCam(camera);
  g.director = new Director({
    scene, camera, cam: g.cam, hud, audio: g.audio, input: g.input, motor, sfx: g.storyFx, world, post,
    light: { setHour: (h, dur) => setHour(h, dur), hour: () => g.hour },
    shell,
    isPaused: () => g.paused,
  });
  hud.onBook = () => { if (g.playing) { hud.bigMap(false); setPaused(true, true); shell.book(); } };
  hud.onMap = () => { if (g.playing && !g.paused && g.director.controlOn) hud.bigMap(!hud.bigMapOn); };
  hud.mapInfo = { bounds: MAP, paint: () => paintVraja(world), labels: Object.entries(MAP_NAMES).map(([id, name]) => ({ name, x: PLACES[id].origin.x, z: PLACES[id].origin.z, below: id === 'yamuna' })) };
  hud.onPause = () => { if (g.playing) setPaused(true); };
  // Android's Back (its button, or a swipe in from a side of the screen): the
  // app asks this first (tools/android_apk.sh). It shuts the big map or the
  // open page, else pauses or resumes, as Escape does; false hands it back to
  // Android, which leaves the app (on the title screen, or while loading).
  window.__androidBack = () => {
    if (!g.ready) return false;
    if (hud.bigMapOn) hud.bigMap(false);
    else if (shell.panel) shell.close();
    else if (g.playing) setPaused(!g.paused);
    else return false;
    return true;
  };
  clock.paused = () => !!g.paused;
  hud.onAdvance = () => g.audio.sfx('ui_click', 0.25);
  hud.onChose = () => g.audio.sfx('ui_click', 0.4);
  hud.onHover = () => g.audio.sfx('ui_hover', 0.2);
  hud.onCard = (on) => g.audio.setDuck(on ? 0.6 : 1);
  hud.onLine = (who, text) => {
    g.audio.setDuck(0.72);
    const L = window.__leela.log;
    L.push(`${who ? who + ': ' : ''}${String(text).slice(0, 80)}`);
    if (L.length > 40) L.shift();
    window.__leela.lines = (window.__leela.lines ?? 0) + 1;
    // ?fastto=N: hurry through the first N lines, then play at the real pace (for stills).
    if (params.has('fastto') && window.__leela.lines >= Number(params.get('fastto'))) Game.demo = true;
    // ?stillat=words: the same, from the first line with those words.
    if (params.has('stillat') && String(text).includes(params.get('stillat'))) Game.demo = true;
  };

  try { await animals; } catch { /* drawn as stand-ins */ }
  g.pastures = new Pastures(scene, world, qualityName);

  addEventListener('resize', resize);
  resize();
  setHour(17.4, 0);
  applyLight();
  g.refreshEnv();
  g.ready = true;
  shell.progress(1, 'Ready');
  requestAnimationFrame(frame);
  // Sound needs a touch first.
  const wake = () => { g.audio.start(); g.audio.applyVolumes(); removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); };
  addEventListener('pointerdown', wake);
  addEventListener('keydown', wake);
  setTimeout(() => shell.loaded(), 300);
  start();
}

async function buildRealWorld(scene) {
  const [vraja, terrain, assetsM, coverM, meadowM, indoorsM, natureM] = await Promise.all(['vraja', 'terrain', 'assets', 'cover', 'meadow', 'indoors', 'nature'].map(mod));
  if (!vraja?.buildVraja || !terrain?.buildTerrain || !assetsM?.loadAssets) throw new Error('world modules missing');
  const base = import.meta.env.BASE_URL;
  shell.progress(0.16, 'Reading the land…');
  await assetsM.loadLandFile?.(base);
  shell.progress(0.22, 'Gathering the woods and the stones…');
  await assetsM.loadAssets(base, { half: qualityName === 'low' });
  if (natureM?.treeRange) natureM.treeRange.near = Qs.trees;
  pores.on = qualityName !== 'low';
  shell.progress(0.3, 'Raising the land…');
  await nextFrame();
  scene.add((g.terrain = terrain.buildTerrain(Qs.terrain)));
  shell.progress(0.42, 'Building Gokula and Vṛndāvana…');
  await nextFrame();
  const mats = (g.mats = makeMaterials(assetsM.assets));
  const world = vraja.buildVraja(mats, { quality: Qs.terrain });
  scene.add(world.group);
  // The lens sees what is built, not only what is solid: eaves, copings, fringes.
  { const sight = []; world.group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.material?.transparent) sight.push(o); }); setSight(sight); }
  if (Qs.cover && coverM?.Cover) scene.add((g.cover = new coverM.Cover(mats, world.bare, Qs.cover)).group);
  if (Qs.meadow && meadowM?.Meadow) scene.add((g.meadow = new meadowM.Meadow(world.bare, (x, z, y) => world.collider.floorAt(x, z, y), Qs.meadow)).mesh);
  shell.progress(0.6, 'Filling the Yamunā…');
  await nextFrame();
  const heightTex = bakeHeightTexture(coarse ? 512 : 768);
  const river = makeWater({ seg: qualityName === 'low' ? 130 : 190, level: WATER_Y, heightTex });
  scene.add(river);
  g.post.composite.uniforms.tSpark.value = rippleSheet();
  if (vraja.buildPoolWater && world.pools?.length) {
    scene.add(vraja.buildPoolWater(world.pools, (geo, y) => {
      const m = makeWater({ level: y, size: 1, seg: 1, heightTex, still: true });
      m.geometry.dispose();
      m.geometry = geo;
      return m;
    }));
  }
  if (indoorsM?.Indoors) g.indoors = new indoorsM.Indoors(world.places, world.glows);
  world.update = (cam) => {
    world.forest?.update(cam);
    g.cover?.update(cam);
    g.meadow?.update(cam);
    world.detail?.update(cam, Qs.detail, qualityName !== 'low');
  };
  return world;
}

/** A minimap painter for a world that brings none: land, water and paths. */
function mapDrawer(world) {
  const cache = new Map();
  const cell = 8; // metres a sample
  const colour = (x, z) => {
    const k = `${Math.round(x / cell)},${Math.round(z / cell)}`;
    let c = cache.get(k);
    if (c) return c;
    const h = world.heightAt(x, z), wet = world.waterAt(x, z) > h;
    c = wet ? '#2f6470' : pathAt(x, z) > 0.4 ? '#9a7a4e' : h > 25 ? '#7d6c58' : h > 8 ? '#5b7230' : '#4f6c2b';
    if (cache.size > 60000) cache.clear();
    cache.set(k, c);
    return c;
  };
  return (ctx, cx, cz, scale, size) => {
    const step = 6;
    for (let y = -size; y < size; y += step) for (let x = -size; x < size; x += step) {
      ctx.fillStyle = colour(cx + x / scale, cz + y / scale);
      ctx.fillRect(x, y, step + 0.5, step + 0.5);
    }
  };
}
void WORLD;

// The large map: Vraja from Govardhana to Mathurā, north up.
const MAP = { x0: -1500, x1: 700, z0: -2050, z1: 1600 };
const MAP_NAMES = { gokula: 'Gokula', vrindavan: 'Vṛndāvana', yamuna: 'The ghāṭ', kaliya: "Kāliya's lake", pasture: 'The pastures', govardhana: 'Govardhana', talavana: 'Tālavana', rasa: 'The rāsa grove', forest: 'The deep forest', mathura: 'Mathurā' };
function paintVraja(world) {
  const mpp = 5, W = Math.round((MAP.x1 - MAP.x0) / mpp), H = Math.round((MAP.z1 - MAP.z0) / mpp);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
  const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const WATER = hex('#2f6470'), PATH = hex('#9a7a4e'), ROCK = hex('#7d6c58'), HIGH = hex('#5b7230'), LOW = hex('#4f6c2b');
  let prev = new Float32Array(W);
  for (let j = 0; j < H; j++) {
    const z = MAP.z0 + (j + 0.5) * mpp, row = new Float32Array(W);
    for (let i = 0; i < W; i++) {
      const x = MAP.x0 + (i + 0.5) * mpp, h = world.heightAt(x, z);
      row[i] = h;
      const wet = world.waterAt(x, z) > h;
      const col = wet ? WATER : pathAt(x, z) > 0.4 ? PATH : h > 25 ? ROCK : h > 8 ? HIGH : LOW;
      // Light from the north-west.
      const shade = wet ? 1 : clamp(1 + ((i ? row[i - 1] : h) - h + (j ? prev[i] : h) - h) * 0.12, 0.7, 1.25);
      const o = (j * W + i) * 4;
      d[o] = col[0] * shade; d[o + 1] = col[1] * shade; d[o + 2] = col[2] * shade; d[o + 3] = 255;
    }
    prev = row;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// ------------------------------------------------------------------ light
function setHour(h, dur = 2) {
  g.hourTarget = h;
  if (!dur || Game.fast()) { g.hour = h; g.hourRate = 0; }
  else g.hourRate = Math.abs(h - g.hour) / dur;
}

function applyLight() {
  setClock(g.hour);
  const { hemi, sun } = g.lights;
  hemi.color.copy(lighting.hemiSky);
  hemi.groundColor.copy(lighting.hemiGround);
  hemi.intensity = lighting.ambient * Math.PI * 0.55;
  // Moonlight is blue and wide: the night sky gives more light than its dark colour says.
  const n = U.uNight.value;
  if (n > 0) { hemi.color.lerp(MOON_SKY, 0.5 * n); hemi.intensity *= 1 + 0.45 * n; }
  sun.color.copy(lighting.keyColor);
  sun.intensity = Math.PI * 0.46 * (1 + 0.35 * n);
}
const MOON_SKY = new THREE.Color(0.2, 0.25, 0.42);

const night = () => U.uNight.value;
const exposure = () => 0.62 + 0.16 * smoothstep(-0.05, 0.5, U.uSunDir.value.y) + 0.55 * night();

// ------------------------------------------------------------------ sizing
function resize() {
  const w = innerWidth, h = innerHeight;
  g.renderer.setSize(w, h, false);
  g.camera.aspect = w / h;
  g.camera.updateProjectionMatrix();
  g.post.setSize(w, h);
  document.body.classList.toggle('portrait', h > w);
}

const adapt = { t: 0, n: 0, sum: 0, good: 0, hold: 0, slow: 0, fast: 0, ceiling: 2 };
function adaptResolution(dt) {
  if (params.has('fixed')) return;
  adapt.t += dt; adapt.sum += dt; adapt.n++;
  adapt.hold = Math.max(0, adapt.hold - dt);
  if (adapt.t < 1) return;
  const ms = (adapt.sum / adapt.n) * 1000;
  adapt.t = adapt.sum = adapt.n = 0;
  const post = g.post;
  let scale = post.scale;
  if (ms > 22 && scale > Qs.minScale) { scale = Math.max(Qs.minScale, scale * (ms > 40 ? 0.75 : 0.88)); adapt.good = 0; adapt.hold = 6; }
  else if (ms < 17.6 && scale < 1 && !adapt.hold) { if (++adapt.good >= 3) { scale = Math.min(1, scale * 1.08); adapt.good = 0; } }
  else adapt.good = 0;
  if (scale !== post.scale) { post.scale = scale; resize(); }
  if (!auto) return;
  const i = TIERS.indexOf(qualityName);
  adapt.slow = ms > 24 && scale <= Qs.minScale + 1e-3 ? adapt.slow + 1 : 0;
  adapt.fast = ms < 12 && scale >= 1 ? adapt.fast + 1 : 0;
  if (adapt.slow >= 3 && i > 0) { adapt.ceiling = i - 1; setTier(TIERS[i - 1]); }
  else if (adapt.fast >= 15 && i < adapt.ceiling) setTier(TIERS[i + 1]);
}

function setTier(name) {
  qualityName = name;
  Qs = QUALITY[name];
  U.uMirror.value = Qs.mirror;
  g.cover?.setOptions?.(Qs.cover ?? { reach: 0, density: 0 });
  if (g.meadow) { g.meadow.on = !!Qs.meadow; if (Qs.meadow && g.meadow.uReach) g.meadow.uReach.value = Math.min(Qs.meadow.reach, g.meadow.R * 3); }
  adapt.slow = adapt.fast = adapt.good = 0; adapt.hold = 6;
  g.renderer.setPixelRatio(Math.min(devicePixelRatio, Qs.ratio));
  const sh = g.lights.sun.shadow;
  if (sh.mapSize.x !== Qs.shadow) { sh.mapSize.set(Qs.shadow, Qs.shadow); sh.map?.dispose(); sh.map = null; }
  sh.radius = Qs.soft;
  g.far.setSize(Qs.wide);
  g.post.setSamples(Qs.samples);
  g.post.shade = name !== 'low';
  g.post.scale = 1;
  g.pastures?.setTier(name);
  resize();
}

function settingsChanged(k) {
  const S = Game.settings;
  if (k === 'music' || k === 'sfx') g.audio?.applyVolumes();
  if (k === 'text_speed') hud.textSpeed = S.text_speed;
  if (k === 'look') g.input.sens = S.look;
  if (k === 'invert') g.input.invertY = !!S.invert;
  if (k === 'quality') {
    qualitySetting = S.quality;
    auto = S.quality === 'auto';
    setTier(auto ? deviceTier().tier : S.quality);
  }
}

// ------------------------------------------------------------------ the flow
function setPaused(v, silent = false) {
  if (v === g.paused) return;
  g.paused = v;
  g.audio?.setDuck(v ? 0.5 : 1);
  if (v && !silent) shell.pause();
  if (!v) { shell.close(true, true); hud.bigMap(false); }
  if (v && document.pointerLockElement) document.exitPointerLock?.();
}

function start() {
  Game.autoplay = params.has('autoplay');
  Game.demo = params.has('demo');
  Game.stills = params.has('fastto') || params.has('stillat');
  const ch = Number(params.get('chapter'));
  if (params.has('poses')) { import('./game/gallery.js').then((m) => g.director.runScript(new m.Gallery(params.get('poses') || 'poses'), 1)); g.playing = true; return; }
  const quick = ch || params.has('vignette') || params.has('interlude') || params.has('ending');
  if (quick) {
    Game.reset();
    Game.profile = { name: params.get('name') || (params.has('gopi') ? 'Kamalā' : 'Madhu'), role: params.has('gopi') ? 'gopi' : 'gopa' };
    if (params.has('all')) Game.next_chapter = 90;
    if (ch) journey(ch, { once: Game.autoplay || params.has('once') });
    else if (params.has('vignette')) {
      const name = params.get('vignette');
      vignetteMeta(name).then((m) => dayInVraja(Number(params.get('at')) || Math.max(5, m?.from ?? 20), name)).then(finished);
    }
    else if (params.has('interlude')) dayInVraja(Number(params.get('interlude')) || 20).then(finished);
    else g.director.runEnding().then(finished);
    g.playing = true;
    return;
  }
  // A chapter chosen from the pause menu: the page was reloaded to begin it cleanly.
  const asked = Number(sessionStorage.getItem('krsnaleela.play'));
  sessionStorage.removeItem('krsnaleela.play');
  if (asked && Game.load_game()) { playChapter(asked); return; }
  shell.title();
  titleTableau();
  // While the title shows, the people of the first chapter to be played gather quietly.
  setTimeout(() => {
    let n = 1;
    try { n = Number(JSON.parse(localStorage.getItem('krsnaleela.save') || 'null')?.next_chapter) || 1; } catch { /* a new player */ }
    preload(['player_gopa', 'player_gopi']).then(() => g.director.preloadChapter(n));
  }, 2500);
}

function finished() {
  window.__leela.done = true;
  window.__leela.errors = g.director.errors ?? 0;
  window.__leela.lastError = g.director.lastError ?? '';
}

function newGame(profile) {
  Game.reset();
  Game.profile = { name: profile.name, role: profile.role };
  Game.save_game();
  shell.hideTitle();
  preload([Game.player_rig()]);
  journey(1);
}

/**
 * A chapter chosen from the list. In play, the page is reloaded to begin it
 * cleanly. A chapter already lived is played again by itself (the life saved
 * is not changed by it) and then it is back to the title; the next chapter
 * to live goes on with the journey.
 */
function playChapter(n) {
  if (g.playing) { sessionStorage.setItem('krsnaleela.play', String(n)); toTitle(); return; }
  if (!Game.has_save() || !Game.load_game()) { shell.creator(); return; }
  shell.hideTitle();
  preload([Game.player_rig()]);
  const replay = Game.completed.includes(n) && n < Game.next_chapter;
  journey(n, { replay });
}

function continueGame() {
  if (!Game.load_game()) return newGame({ name: '', role: 'gopa' });
  shell.hideTitle();
  journey(Math.min(90, Game.next_chapter));
}

async function toTitle() {
  g.abort = true;
  g.paused = false;
  await hud.fadeOut(0.5);
  g.director.control(false);
  g.director.stage.clear();
  hud.hideDialogue();
  hud.showHud(false);
  g.playing = false;
  g.cam.cinematic = null;
  setHour(17.4, 0);
  g.director.setMood('warm', 0);
  location.reload();
}

/** Play from chapter n on: each chapter, then a day in Vraja, then the next. */
async function journey(n, { once = false, replay = false } = {}) {
  g.playing = true;
  g.abort = false;
  hud.showHud(true);
  if (replay) {
    // Lived once already: played again for its own sake, and the saved life is kept as it was.
    const saved = localStorage.getItem('krsnaleela.save');
    await g.director.runChapter(n);
    if (n === 90 && !g.abort) await g.director.runEnding();
    if (saved) localStorage.setItem('krsnaleela.save', saved);
    finished();
    if (!g.abort) setTimeout(() => location.reload(), 1500);
    return;
  }
  for (let c = n; c <= 90 && !g.abort; c++) {
    const ok = await g.director.runChapter(c);
    if (!ok) continue;
    Game.complete_chapter(c);
    window.__leela.chapter = c;
    if (once || g.abort) break;
    if (c === 90) { await g.director.runEnding(); break; }
    if (c + 1 > 4) { Game.day++; await dayInVraja(c + 1); }
    Game.save_game();
  }
  finished();
  if (once) return;
  if (!g.abort) setTimeout(() => location.reload(), 1500);
}

async function dayInVraja(chapter, force = '') {
  const I = new Interlude(force);
  await g.director.runScript(I, chapter);
}

// ------------------------------------------------------------------ the loop
let last = performance.now(), mapT = 0, stepT = 0;
const _t = new THREE.Vector3(), _focus = new THREE.Vector3();
const TITLE = { at: null };

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(Game.stills ? 0.5 : 0.1, (now - last) / 1000); // (stills: real time, however slow the frames)
  last = now;
  U.uTime.value += dt;
  const I = g.input;
  I.poll(dt);
  if (I.padEdge.size) hud.pad(I.padEdge);
  if (I.pressed.pause && g.playing) {
    // Escape closes the map first; otherwise it pauses (or resumes).
    if (hud.bigMapOn) hud.bigMap(false);
    else setPaused(!g.paused);
  }
  if (g.playing && !g.paused) {
    if (I.pressed.book) hud.onBook?.();
    if (I.pressed.map) {
      if (hud.bigMapOn || g.director.controlOn) hud.bigMap(!hud.bigMapOn, g.world);
      else hud.toast('map', 'The map opens when you are free to walk.', 2);
    }
  }
  if (!g.paused) tick(dt);
  // Automated fast runs draw only now and then, so the story is not held up by the picture.
  if (!Game.fast() || now - (g.drawn ?? 0) > 5000) { g.drawn = now; render(dt); }
  I.consume();
  if (g.ready && !document.hidden) adaptResolution(dt);
}

function tick(dt) {
  const I = g.input, m = g.motor, cam = g.cam, D = g.director;
  // The hour moves toward the story's.
  if (g.hour !== g.hourTarget) {
    const d = g.hourTarget - g.hour, s = g.hourRate * dt;
    g.hour = Math.abs(d) <= s || !g.hourRate ? g.hourTarget : g.hour + Math.sign(d) * s;
  }
  applyLight();
  if (Math.abs(g.hour - g.envHour) > 0.35) g.refreshEnv();

  if (D.controlOn) {
    const intent = { move: I.move, camYaw: cam.yaw, held: I.held, pressed: I.pressed, released: I.released };
    const n = Math.max(1, Math.ceil(dt / (1 / 60) - 0.01)), h = dt / n;
    for (let i = 0; i < n; i++) { m.step(h, intent); if (i === 0) for (const k in I.pressed) I.pressed[k] = false; }
    const look = I.takeLook();
    cam.update(dt, look, I.zoom, m);
    I.zoom = 0;
    footsteps(dt, m);
  } else {
    I.takeLook();
    if (cam.cinematic) cam.update(dt, { x: 0, y: 0 }, 0, m);
    else titleOrbit(dt);
  }
  D.constrainCamera(g.camera);
  D.update(dt, I);
  g.storyFx.update(dt, U.uTime.value);
}

/** Under the title: Kṛṣṇa playing His flute by a kadamba at the river, the cows round Him. */
function titleTableau() {
  const st = g.director.stage;
  st.setPlace('pasture');
  // His back to the kadamba, His face to the low sun (so the lens, before Him, has the light behind it).
  const tr = st.resolve('kadamba'), S = U.uSunDir.value, sa = Math.atan2(S.x, S.z) + 0.55;
  const sun = new THREE.Vector3(Math.sin(sa), 0, Math.cos(sa));
  const k = st.spawn('krsna', tr.clone().addScaledVector(sun, 2.9), { state: 'flute' });
  const kp = k.root.position.clone();
  k.face_toward(kp.clone().add(sun));
  const fw = new THREE.Vector3(Math.sin(k.yaw), 0, Math.cos(k.yaw)), rt = new THREE.Vector3(-fw.z, 0, fw.x);
  // The herd behind Him and to the sides, clear of the lens in front.
  const at = (r, f) => kp.clone().addScaledVector(rt, r).addScaledVector(fw, f);
  for (const [rig, r, f, state] of [['cow', -3.4, -1.2, 'graze'], ['cow_brown', 3.6, -2.6, 'graze'], ['calf', -2.2, 0.6, 'idle'], ['cow', 6.5, -2.8, 'graze'], ['peacock', 2.0, 1.6, 'idle']]) {
    const f2 = st.spawn(rig, at(r, f), { state });
    f2.face_toward(kp);
  }
  TITLE.k = k;
}

function titleOrbit(dt) {
  // Over the pasture at the golden hour, slowly round; then down to Kṛṣṇa and His flute once He is there.
  if (!TITLE.at) { const q = resolveMark('pasture', 'kadamba', (x, z) => ground.floor(x, z)); TITLE.at = new THREE.Vector3(q.x, ground.floor(q.x, q.z), q.z); }
  const t = U.uTime.value * 0.035, r = 42, c = g.camera;
  const x = TITLE.at.x + Math.cos(t) * r, z = TITLE.at.z + Math.sin(t) * r;
  _t.set(x, Math.max(TITLE.at.y + 16, ground.floor(x, z) + 10), z);
  _look.set(TITLE.at.x, TITLE.at.y + 4, TITLE.at.z);
  const k = TITLE.k;
  if (k && !k.freed && k.body) {
    TITLE.t0 ??= performance.now();
    TITLE.blend = Math.min(1, (performance.now() - TITLE.t0) / 6000);
    const b = TITLE.blend * TITLE.blend * (3 - 2 * TITLE.blend);
    const a = k.yaw - 0.38 + 0.08 * Math.sin(U.uTime.value * 0.05), kp = k.global_position;
    const cx = kp.x + Math.sin(a) * 3.7, cz = kp.z + Math.cos(a) * 3.7;
    // Look a little to His right, so that He stands to the right of the words.
    const side = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
    _t.lerp(new THREE.Vector3(cx, Math.max(kp.y + 1.25, ground.floor(cx, cz) + 0.8), cz), b);
    _look.lerp(kp.clone().add(new THREE.Vector3(0, 1.05, 0)).addScaledVector(side, -1.05), b);
  }
  c.position.copy(_t);
  c.lookAt(_look);
  c.fov = 50;
  c.updateProjectionMatrix();
}
const _look = new THREE.Vector3();

function footsteps(dt, m) {
  const hs = Math.hypot(m.vel.x, m.vel.z);
  SOFT.low = qualityName === 'low';
  // (The motor's events are this frame's; landings and splashes kick up earth and water.)
  for (const e of m.events) {
    if (e.name === 'land') { g.audio.sfx('step_dirt', 0.5); g.fx.footfall(m.pos, m.vel, 0, e.k, true, pathAt(m.pos.x, m.pos.z)); }
    if (e.name === 'splash') { g.audio.sfx('splash', 0.5); g.fx.footfall(m.pos, m.vel, Math.max(m.wade, 0.3), 0.5 + e.k, true, 0, m.waterY); }
  }
  if (m.mode !== 'ground' || hs < 0.6) { stepT = 0; return; }
  stepT += dt * hs / 1.25;
  if (stepT > 1) {
    stepT = 0;
    const dirt = pathAt(m.pos.x, m.pos.z);
    g.audio.sfx(m.wade > 0.03 ? 'splash' : dirt > 0.4 ? 'step_dirt' : 'step_grass', m.wade > 0.03 ? 0.12 : 0.25, 0.9 + Math.random() * 0.2);
    g.fx.footfall(m.pos, m.vel, m.wade, clamp(hs / 7, 0.15, 1), false, dirt, m.waterY, (g.stepSide = -(g.stepSide || 1)), qualityName === 'low');
  }
}

function render(dt) {
  if (!g.ready) return;
  const { scene, camera, post } = g;
  const D = g.director, m = g.motor;
  // The shadows and the far shade follow whatever is being looked at.
  if (D.controlOn) _focus.copy(m.pos);
  else if (g.cam.cinematic) _focus.copy(g.cam.cinematic.look);
  else if (TITLE.blend > 0.5 && TITLE.k && !TITLE.k.freed) _focus.copy(TITLE.k.root.position);
  else _focus.copy(camera.position).addScaledVector(camera.getWorldDirection(_t), 30);
  const sun = g.lights.sun, fill = g.lights.fill;
  // (From the lens's side of whatever is looked at, at most a few metres from it.)
  _t.subVectors(camera.position, _focus);
  fill.position.copy(_focus).addScaledVector(_t, Math.min(1, 5 / Math.max(0.01, _t.length()))).y += 1.6;
  fill.intensity = 2.4 * night() * (1 - (g.indoors?.eye ?? 0) * 0.5);
  sun.target.position.copy(_focus);
  sun.position.copy(_focus).addScaledVector(lighting.keyDir, 400);
  g.far.update(g.renderer, _focus, Math.max(0, camera.position.y - Math.max(0, ground.heightAt(camera.position.x, camera.position.z))));
  g.clouds.update(camera.position);
  U.uPlayer.value.copy(D.controlOn ? m.pos : _focus);
  U.uSeeThrough.value = D.controlOn ? 1 : 0;
  for (const o of scene.children) {
    if (o.userData.follow) { const st = o.userData.follow; o.position.x = Math.round(camera.position.x / st) * st; o.position.z = Math.round(camera.position.z / st) * st; }
  }
  g.world.update?.(camera.position);
  g.pastures?.update(dt, camera.position, U.uTime.value, D.controlOn ? null : g.cam.cinematic, D.controlOn ? m.pos : null);
  const C = D.controlOn ? null : g.cam.cinematic, P_ = post.composite.uniforms;
  P_.uBlur.value = C?.blur && !Game.settings.reduce_motion && (qualityName === 'high' || (qualityName === 'medium' && !coarse)) ? C.blur : 0;
  P_.uFocus.value = Math.max(0.6, g.cam.focus ?? 3);
  P_.uSpeed.value = 0;
  const glare = Math.max(0, camera.getWorldDirection(_t).dot(U.uSunDir.value)) ** 6 * (1 - night()) * smoothstep(-0.05, 0.05, U.uSunDir.value.y);
  g.squint = damp(g.squint ?? 0, glare, 2.2, dt || 1);
  let eye = 0;
  if (g.indoors) { g.indoors.update(dt || 1, camera.position, camera.getWorldDirection(_t)); eye = g.indoors.eye ?? 0; }
  P_.uExposure.value = (exposure() + (1.15 - exposure()) * eye) * (1 - 0.3 * g.squint);
  const wy = ground.waterAt(camera.position.x, camera.position.z);
  P_.uUnder.value = wy > camera.position.y && wy > ground.heightAt(camera.position.x, camera.position.z) ? 1 : 0;
  P_.uWaterY.value = wy;
  AIR.uHero.value.set(m.pos.x, m.pos.y + 1, m.pos.z);
  // Swimmer's wake on the water.
  if (D.controlOn && m.wade > 0.05) U.uWake.value.set(m.pos.x, m.pos.z, 1, clamp(m.wade * 2, 0, 1));
  else U.uWake.value.w = 0;
  g.fx.update();
  const sm = g.renderer.shadowMap;
  sm.autoUpdate = qualityName !== 'low';
  if (!sm.autoUpdate) sm.needsUpdate = (g.shadowBeat ^= 1) === 1;
  post.render(scene, camera);

  hud.project(camera, D.controlOn ? m.pos : null);
  if (hud.tb) { hud.touch.style.display = D.controlOn && !g.paused && !D.overlayGame ? '' : 'none'; hud.updateTouch(m); }
  if (hud.bigMapOn && !D.controlOn) hud.bigMap(false); // the story takes over: the map is put away
  if (D.controlOn) {
    mapT -= dt;
    if (mapT <= 0) {
      mapT = 1 / 10;
      const targets = D.spots ? D.spots.list.map((s) => s.pos) : [];
      const people = D.stage.actors.filter((f) => f !== D.player && f.info?.kind === 'person').map((f) => f.root.position);
      hud.drawMap(g.world, m.pos, g.cam.yaw - Math.PI, targets, people);
      if (hud.bigMapOn) hud.drawBigMap(m.pos, Math.atan2(-Math.sin(g.cam.yaw), Math.cos(g.cam.yaw)), targets, people);
    }
  }
}

// A test hook (also handy in the console).
window.leela = {
  g, Game, THREE, ground, PLACES,
  get director() { return g.director; },
  hour: (h) => setHour(h, 0),
  tier: (t) => setTier(t),
  chapter: (n) => journey(n, { once: true }),
};

boot().catch((e) => {
  console.error(e);
  shell.progress(0, 'Something went wrong while building the world. Check the console.');
  window.__leela.bootError = String(e?.stack ?? e);
});
