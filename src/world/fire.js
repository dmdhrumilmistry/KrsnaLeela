// Fire: the flames and embers over a log fire (the logs and stones are the
// village sheet's v_logfire, laid by the Kit). Flames are three crossed cards
// drawn by a little shader, licking and flickering; embers are sparks that
// rise from the bed and fade. Everything moves on the GPU with one clock.

import * as THREE from 'three';

const clock = { value: 0 };
const tick = () => { clock.value = performance.now() / 1000; };

const NOISE = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
  }
`;

let flameMat = null, emberMat = null;
function flameMaterial() {
  flameMat ??= new THREE.ShaderMaterial({
    uniforms: { uTime: clock },
    vertexShader: /* glsl */ `
      attribute float seed;
      varying vec2 vUv; varying float vSeed;
      void main() { vUv = uv; vSeed = seed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv; varying float vSeed;
      ${NOISE}
      void main() {
        float t = uTime * 1.6 + vSeed * 7.0;
        vec2 p = vUv;
        // Turbulence rising through the flame, stronger toward its tips.
        float n = vn(vec2(p.x * 3.0, p.y * 2.2 - t * 2.4)) * 0.6 + vn(vec2(p.x * 7.0, p.y * 5.0 - t * 4.0)) * 0.4;
        float x = (p.x - 0.5) + (n - 0.5) * 0.45 * p.y;
        float w = 0.42 * pow(1.0 - p.y, 0.7) * (0.75 + 0.25 * sin(t * 3.1 + vSeed * 4.0));
        float body = smoothstep(w, w * 0.35, abs(x)) * smoothstep(0.0, 0.08, p.y);
        float lick = smoothstep(0.15, 0.55, n + 0.55 - p.y);
        float a = body * lick;
        if (a < 0.01) discard;
        float core = smoothstep(0.6, 0.0, p.y + abs(x) * 1.6);
        vec3 c = mix(vec3(0.85, 0.16, 0.02), vec3(1.0, 0.55, 0.12), smoothstep(0.0, 0.5, a));
        c = mix(c, vec3(1.0, 0.92, 0.6), core * a);
        gl_FragColor = vec4(c * a * 2.2, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  return flameMat;
}
function emberMaterial() {
  emberMat ??= new THREE.ShaderMaterial({
    uniforms: { uTime: clock, uScale: { value: 300 } },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uScale;
      attribute vec3 seed; varying float vLife;
      void main() {
        float life = fract(uTime * (0.25 + 0.2 * seed.z) + seed.x * 13.0);
        vLife = life;
        float a = seed.y * 6.2832 + life * 3.0 * (seed.z - 0.5);
        vec3 p = position + vec3(cos(a) * (0.1 + life * 0.6 * seed.z), life * (2.2 + 1.8 * seed.x), sin(a) * (0.1 + life * 0.6 * seed.z));
        p.x += sin(uTime * 2.0 + seed.y * 20.0) * 0.12 * life;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uScale * (0.03 + 0.03 * seed.z) * (1.0 - life * 0.6) / -mv.z;
      }`,
    fragmentShader: /* glsl */ `
      varying float vLife;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.1, length(d)) * (1.0 - vLife) * smoothstep(0.0, 0.05, vLife);
        if (a < 0.01) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.75, 0.3), vec3(1.0, 0.25, 0.05), vLife) * a * 2.0, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  return emberMat;
}

function flameGeometry() {
  const P = [], U = [], S = [], I = [];
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, o = k * 4;
    P.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s);
    U.push(0, 0, 1, 0, 1, 1, 0, 1);
    for (let i = 0; i < 4; i++) S.push(k * 0.37);
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(S, 1));
  g.setIndex(I);
  return g;
}

/**
 * Flames and embers over each fire [{ x, y, z, size, place }]. Returns a Group
 * with setFire(place, on) and a list of the burning ones; each fire's group
 * is named `fire:<place>`.
 */
export function buildFires(fires) {
  const group = new THREE.Group();
  group.name = 'fires';
  const flames = flameGeometry();
  for (const f of fires) {
    const s = f.size ?? 1, g = new THREE.Group();
    g.name = `fire:${f.place ?? ''}`;
    g.position.set(f.x, f.y, f.z);
    // Two tongues of flame, the taller in the middle.
    for (const [x, z, w, h] of [[0, 0, 0.9, 1.35], [0.12, -0.1, 0.6, 0.9], [-0.15, 0.1, 0.55, 0.8]]) {
      const m = new THREE.Mesh(flames, flameMaterial());
      m.position.set(x * s, 0.1 * s, z * s);
      m.scale.set(w * s, h * s, w * s);
      m.rotation.y = x * 7;
      m.renderOrder = 5;
      m.frustumCulled = false;
      m.onBeforeRender = tick;
      g.add(m);
    }
    const n = 48, pos = new Float32Array(n * 3), seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.5 * s; pos[i * 3 + 1] = 0.15 * s; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5 * s;
      seed[i * 3] = Math.random(); seed[i * 3 + 1] = Math.random(); seed[i * 3 + 2] = Math.random();
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pg.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
    pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 4 * s);
    const sparks = new THREE.Points(pg, emberMaterial());
    sparks.onBeforeRender = tick;
    g.add(sparks);
    f.on = true;
    f.object = g;
    group.add(g);
  }
  /** Light or put out the fires of a place (or every fire, with no place). */
  group.setFire = (place, on = true) => {
    for (const f of fires) if (!place || f.place === place) { f.on = on; f.object.visible = on; }
  };
  return group;
}
