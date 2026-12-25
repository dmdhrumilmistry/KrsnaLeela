// Preview of the beasts (src/beasts): each lit nicely, with its clips.
//
//   /dev/beasts.html?rig=kaliya&clip=dance_on
//   screenshots: &shot (no UI) &t=1.2 (freeze the clip at 1.2 s) &az=30 &el=12 &zoom=1 &ref=0 (no child for scale)

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadBeast, beastManifest } from '../src/beasts/index.js';

const q = new URLSearchParams(location.search);
if (q.has('shot')) document.body.classList.add('shot');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: q.has('shot') });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = Number(q.get('exp') || 1.0);
renderer.shadowMap.enabled = !q.has('noshadow');
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

// Sky: a warm evening gradient.
const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { top: { value: new THREE.Color('#3a5a8a') }, mid: { value: new THREE.Color('#d9a877') }, low: { value: new THREE.Color('#5a4a3a') } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 top, mid, low; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0. ? mix(mid, top, pow(h, .55)) : mix(mid, low, pow(-h, .4)); gl_FragColor = vec4(c, 1.); }',
}));
scene.add(sky);
scene.fog = new THREE.Fog('#c8a684', 120, 900);

const hemi = new THREE.HemisphereLight('#bcd2ff', '#6a5038', 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 3.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight('#9fc0ff', 1.3);
scene.add(rim);

// Ground: dry earth, and water for the serpents.
const ground = new THREE.Mesh(new THREE.CircleGeometry(600, 64), new THREE.MeshStandardMaterial({ color: '#8a7454', roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const water = new THREE.Mesh(new THREE.CircleGeometry(600, 64), new THREE.MeshPhysicalMaterial({ color: '#0d2a33', roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.82, transmission: 0 }));
water.rotation.x = -Math.PI / 2;
water.position.y = 0.02;
water.receiveShadow = true;
scene.add(water);

// A child of Vraja, 1.25 m, for scale.
const child = new THREE.Group();
const skin = new THREE.MeshStandardMaterial({ color: '#7a5a8a', roughness: 0.8 });
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.62, 6, 12), skin);
body.position.y = 0.48;
const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: '#c08a64', roughness: 0.7 }));
head.position.y = 1.08;
child.add(body, head);
child.traverse((o) => { o.castShadow = true; });
scene.add(child);
child.visible = q.get('ref') !== '0';

const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 4000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

let beast = null;
let frozen = null;
const ui = { rig: document.getElementById('rig'), clips: document.getElementById('clips'), stat: document.getElementById('stat'), title: document.getElementById('title') };

function frame(b) {
  const box = new THREE.Box3().setFromObject(b.object);
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  if (q.get('ty')) c.y = box.min.y + size.y * Number(q.get('ty')); // look at a height (0 feet .. 1 top)
  const r = Math.max(size.x, size.y, size.z) * 0.5;
  const az = THREE.MathUtils.degToRad(Number(q.get('az') ?? 35));
  const el = THREE.MathUtils.degToRad(Number(q.get('el') ?? 12));
  const d = r / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.25 * Number(q.get('zoom') || 1);
  camera.position.set(c.x + Math.sin(az) * Math.cos(el) * d, c.y + Math.sin(el) * d, c.z + Math.cos(az) * Math.cos(el) * d);
  controls.target.copy(c);
  camera.near = d / 200;
  camera.far = d * 30;
  camera.updateProjectionMatrix();
  sun.position.set(c.x - r * 2.2, c.y + r * 3.2, c.z + r * 2.6);
  sun.target.position.copy(c);
  const s = sun.shadow.camera;
  s.left = s.bottom = -r * 2.2;
  s.right = s.top = r * 2.2;
  s.near = 0.1;
  s.far = r * 12;
  s.updateProjectionMatrix();
  rim.position.set(c.x + r * 2, c.y + r, c.z - r * 3);
  child.position.set(c.x + Math.max(size.x * 0.5 + 1.5, 2), 0, Math.min(box.max.z, c.z + size.z * 0.3));
  scene.fog.near = d * 2;
  scene.fog.far = d * 12;
}

async function show(rig, clip) {
  if (beast) beast.dispose();
  ui.stat.textContent = `loading ${rig}…`;
  beast = await loadBeast(rig);
  scene.add(beast.object);
  const wet = rig === 'kaliya' || rig === 'aghasura_head' && q.get('water') === '1';
  water.visible = wet;
  ground.material.color.set(wet ? '#2a2a22' : '#8a7454');
  ui.title.textContent = beast.name;
  ui.clips.innerHTML = '';
  for (const c of beast.clips) {
    const bt = document.createElement('button');
    bt.textContent = c;
    bt.onclick = () => { frozen = null; beast.play(c); mark(c); };
    ui.clips.appendChild(bt);
  }
  const mark = (c) => { for (const bt of ui.clips.children) bt.classList.toggle('on', bt.textContent === c); };
  const start = clip && beast.actions[clip] ? clip : 'idle';
  beast.play(start, { fade: 0 });
  if (q.has('bind')) { beast.mixer.stopAllAction(); beast.object.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.pose(); }); frozen = 0; }
  mark(start);
  beast.update(0);
  frame(beast);
  if (q.has('t') && !q.has('bind')) {
    frozen = Number(q.get('t'));
    const a = beast.actions[beast.state];
    a.time = Math.min(frozen, a.getClip().duration - 1e-3);
    beast.mixer.update(0);
  }
  const info = (await beastManifest())[rig];
  ui.stat.textContent = `${beast.height.toFixed(1)} m tall, ${(info.bytes / 1048576).toFixed(2)} MB${beast.hoodCount ? `, ${beast.hoodCount} hoods` : ''}`;
  if (beast.hoodCount && q.has('hoods')) {
    for (let i = 0; i < beast.hoodCount; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffcc00' }));
      m.userData.hood = i;
      scene.add(m);
      markers.push(m);
    }
  }
  window.__ready = true;
}
const markers = [];

const clock = new THREE.Timer();
function loop() {
  requestAnimationFrame(loop);
  clock.update();
  const dt = Math.min(clock.getDelta(), 0.05);
  if (beast && frozen === null) beast.update(dt);
  if (beast) for (const m of markers) beast.hoodTop(m.userData.hood, m.position);
  controls.update();
  sky.position.copy(camera.position);
  sky.scale.setScalar(camera.far * 0.0004);
  renderer.render(scene, camera);
}

(async () => {
  const all = await beastManifest();
  for (const k of Object.keys(all)) {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = all[k].name || k;
    ui.rig.appendChild(o);
  }
  const rig = q.get('rig') || Object.keys(all)[0];
  ui.rig.value = rig;
  ui.rig.onchange = () => show(ui.rig.value);
  loop();
  await show(rig, q.get('clip'));
})();
