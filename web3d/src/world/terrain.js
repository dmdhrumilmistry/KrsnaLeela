// Vraja terrain heightfield, mesh-exact heightAt(), slope queries, and
// painted vertex colors (meadows, sandy riverbanks, earthen village paths,
// and a realistic domain-warped Govardhana Hill massif with walkable summit).

import * as THREE from 'three';
import { clamp, fbm, lerp, makeNoise2, smoothstep } from '../core/math.js';
import { GOKULA, GOVARDHANA, GROVE, WATER_Y, WORLD, riverCenterZ, riverHalfWidth } from './layout.js';
import { KIND, makePainted } from '../render/paint.js';

const n2 = makeNoise2(42);
const n3 = makeNoise2(108);

function ridgedFbm(x, z, f, oct = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = f;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    const r = 1 - Math.abs(n3(x * freq + i * 19.3, z * freq - i * 13.7));
    sum += r * r * amp;
    norm += amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return sum / norm;
}

export function riverInfoAt(x, z) {
  const cz = riverCenterZ(x);
  const hw = riverHalfWidth(x);
  const dist = Math.abs(z - cz);
  return { cz, hw, dist, inChannel: dist < hw + 1.5 };
}

export function fieldAt(x, z) {
  // Rolling meadow base.
  let h = GOKULA.y + fbm(n2, x * 0.014, z * 0.014, 4) * 2.2 + fbm(n2, x * 0.042, z * 0.042, 2) * 0.45;

  // Flat warm clearing for Gokula village.
  const gd = Math.hypot(x - GOKULA.x, z - GOKULA.z);
  if (gd < GOKULA.r + 14) {
    const flatG = 1 - smoothstep(GOKULA.r * 0.65, GOKULA.r + 14, gd);
    h = lerp(h, GOKULA.y, flatG);
  }

  // Gentle lush undulations in Vrndavana Kadamba grove.
  const grd = Math.hypot(x - GROVE.x, z - GROVE.z);
  if (grd < GROVE.r + 10) {
    const gf = 1 - smoothstep(GROVE.r * 0.4, GROVE.r + 10, grd);
    h = lerp(h, GOKULA.y + 0.45 + fbm(n2, x * 0.035, z * 0.035, 2) * 0.9, gf * 0.65);
  }

  // Govardhana Hill: domain-warped multi-octave rocky massif with radial
  // buttresses, geological strata, shoulders, and broad walkable summit crown.
  const mx = x - GOVARDHANA.x;
  const mz = z - GOVARDHANA.z;
  const md = Math.hypot(mx, mz);
  if (md < GOVARDHANA.r * 1.9) {
    const ang = Math.atan2(mz, mx);
    const warp = n2(mx * 0.022 + 3.4, mz * 0.022 - 1.9) * 11.0 + Math.cos(ang * 3.0 + 0.9) * 6.5;
    const effR = Math.max(0, md + warp * smoothstep(12, 42, md));
    const outer = GOVARDHANA.r * 1.65;
    const base = effR >= outer ? 0 : Math.pow(1 - effR / outer, 1.32);
    const body = effR >= GOVARDHANA.r * 1.05 ? 0 : Math.pow(1 - effR / (GOVARDHANA.r * 1.05), 1.48);

    // Easy winding approach ramp on the south-east flank facing Gokula.
    const rampAng = Math.atan2(0 - GOVARDHANA.z, 0 - GOVARDHANA.x);
    let da = ang - rampAng;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    const rampMask = Math.exp(-(da * da) / 0.22) * smoothstep(10, 26, md) * smoothstep(outer, 36, md);

    const flank = smoothstep(10, 26, md) * smoothstep(outer, 28, md);
    const spurs = (0.5 + 0.5 * Math.sin(ang * 5.0 + n2(mx * 0.035, mz * 0.035) * 2.1)) * 2.6 * flank * (1 - rampMask * 0.85);
    const crags = (ridgedFbm(x, z, 0.045, 4) - 0.45) * 5.8 * flank * (1 - rampMask * 0.85);
    const strata = Math.sin(base * 22.0 + n2(x * 0.06, z * 0.06) * 2.2) * 0.6 * flank;

    // Secondary shoulder outcrops so Govardhana looks like a real sacred hill range.
    const sh1 = Math.max(0, 1 - Math.hypot(mx + 34, mz - 16) / 36) ** 1.4 * 12.5;
    const sh2 = Math.max(0, 1 - Math.hypot(mx - 36, mz + 18) / 32) ** 1.4 * 10.5;

    const peak = base * (GOVARDHANA.h * 0.44) + body * (GOVARDHANA.h * 0.58) + crags + spurs + strata + Math.max(sh1, sh2) * 0.62;
    let hillH = GOKULA.y + peak;

    // Broad flat walkable summit plateau crowning cleanly above side ridges.
    const summitY = GOKULA.y + GOVARDHANA.h + 1.2 + fbm(n2, x * 0.08, z * 0.08, 2) * 0.25 * smoothstep(4, 13, md);
    const flat = 1 - smoothstep(GOVARDHANA.summitR * 0.82, GOVARDHANA.summitR + 10, md);
    hillH = lerp(hillH, Math.max(hillH, summitY), flat);

    // Smooth slope ramp toward Gokula.
    const rampY = lerp(summitY, GOKULA.y, smoothstep(GOVARDHANA.summitR, GOVARDHANA.r * 1.12, md));
    hillH = lerp(hillH, rampY, rampMask * 0.72);

    h = Math.max(h, hillH);
  }

  // Far horizon rolling ridge ring framing the world naturally.
  const edge = Math.max(Math.abs(x), Math.abs(z));
  if (edge > 125) {
    const t = smoothstep(125, WORLD.half, edge);
    h += (ridgedFbm(x, z, 0.02, 3) * 18 + 6) * t * t;
  }

  // Carve winding Yamuna river channel.
  const riv = riverInfoAt(x, z);
  const bankBlend = smoothstep(riv.hw + 9.0, riv.hw - 1.5, riv.dist);
  if (bankBlend > 0) {
    const bedDepth = WATER_Y - 2.6 - fbm(n2, x * 0.05, z * 0.05, 2) * 0.55;
    const bankSlope = smoothstep(riv.hw - 2.5, riv.hw + 9.0, riv.dist);
    const riverY = lerp(bedDepth, h, bankSlope);
    h = lerp(h, riverY, bankBlend);
  }

  return h;
}

let cachedGrid = null;

export function heightAt(x, z) {
  if (!cachedGrid) return fieldAt(x, z);
  const { x0, z0, step, seg, hs } = cachedGrid;
  const fx = (x - x0) / step;
  const fz = (z - z0) / step;
  const i = Math.floor(fx);
  const j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= seg || j >= seg) return fieldAt(x, z);
  const u = fx - i;
  const v = fz - j;
  const n = seg + 1;
  const a = j * n + i;
  const b = a + 1;
  const d = a + n;
  const e = d + 1;
  if (u + v <= 1) return hs[a] + (hs[b] - hs[a]) * u + (hs[d] - hs[a]) * v;
  return hs[e] + (hs[d] - hs[e]) * (1 - u) + (hs[b] - hs[e]) * (1 - v);
}

export function waterAt(x, z) {
  const riv = riverInfoAt(x, z);
  if (riv.dist < riv.hw + 3.0 && heightAt(x, z) < WATER_Y + 0.35) {
    return WATER_Y;
  }
  return -Infinity;
}

export function normalAt(x, z, out = new THREE.Vector3()) {
  const e = 0.8;
  const hx = fieldAt(x + e, z) - fieldAt(x - e, z);
  const hz = fieldAt(x, z + e) - fieldAt(x, z - e);
  return out.set(-hx, 2 * e, -hz).normalize();
}

export function slopeAt(x, z) {
  const n = normalAt(x, z);
  return 1 - clamp(n.y, 0, 1);
}

// Balanced linear-ish colors (avoid overexposure under midday sun).
const C = {
  grass: new THREE.Color(0.20, 0.34, 0.11),
  lush: new THREE.Color(0.11, 0.24, 0.08),
  meadowWarm: new THREE.Color(0.27, 0.36, 0.13),
  dirt: new THREE.Color(0.45, 0.32, 0.20),
  sand: new THREE.Color(0.56, 0.46, 0.31),
  wetSand: new THREE.Color(0.30, 0.25, 0.19),
  riverbed: new THREE.Color(0.08, 0.17, 0.20),
  rock: new THREE.Color(0.24, 0.19, 0.16),
  darkRock: new THREE.Color(0.12, 0.10, 0.10),
  ochre: new THREE.Color(0.38, 0.18, 0.10),
  moss: new THREE.Color(0.15, 0.24, 0.09),
};

export function buildTerrain() {
  const size = WORLD.half * 2;
  const seg = WORLD.seg;
  const step = size / seg;
  const x0 = -WORLD.half;
  const z0 = -WORLD.half;

  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const hs = new Float32Array((seg + 1) * (seg + 1));
  const cols = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let j = 0; j <= seg; j++) {
    for (let i = 0; i <= seg; i++) {
      const idx = j * (seg + 1) + i;
      const x = x0 + i * step;
      const z = z0 + j * step;
      const h = fieldAt(x, z);
      hs[idx] = h;
      pos.setY(idx, h);
    }
  }
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal;

  for (let idx = 0; idx < pos.count; idx++) {
    const x = pos.getX(idx);
    const y = pos.getY(idx);
    const z = pos.getZ(idx);
    const ny = nrm.getY(idx);
    const slope = 1 - clamp(ny, 0, 1);
    const v = fbm(n2, x * 0.05, z * 0.05, 2) * 0.5 + 0.5;
    const riv = riverInfoAt(x, z);

    if (y < WATER_Y - 0.5) {
      tmp.copy(C.riverbed).lerp(C.wetSand, smoothstep(WATER_Y - 2.4, WATER_Y - 0.5, y));
    } else if (riv.dist < riv.hw + 4.5 && y < WATER_Y + 2.0) {
      tmp.copy(C.wetSand).lerp(C.sand, smoothstep(WATER_Y - 0.3, WATER_Y + 0.9, y));
      tmp.lerp(C.grass, smoothstep(riv.hw + 1.0, riv.hw + 5.0, riv.dist) * 0.85);
    } else {
      tmp.copy(C.grass).lerp(C.lush, v * 0.65);
      tmp.lerp(C.meadowWarm, smoothstep(0.55, 0.9, fbm(n3, x * 0.025, z * 0.025, 2) * 0.5 + 0.5) * 0.45);

      // Warm earthen paths in Gokula village courtyard and up toward the shrine.
      const gd = Math.hypot(x - GOKULA.x, z - GOKULA.z);
      const villageYard = 1 - smoothstep(10, 18, gd);
      tmp.lerp(C.dirt, villageYard * 0.72);

      // Earthen path segment from Gokula down to the Yamuna ghat.
      if (z > 4 && z < riv.cz - riv.hw + 3) {
        const px = lerp(0, 8, clamp((z - 4) / 36, 0, 1)) + Math.sin(z * 0.14) * 2.2;
        const pathW = 1 - smoothstep(1.8, 4.2, Math.abs(x - px));
        tmp.lerp(C.dirt, pathW * 0.78);
      }

      // Path from Gokula up to Govardhana Hill base.
      const dPath = Math.abs((x - 0) * (-GOVARDHANA.z) - (z - 0) * (-GOVARDHANA.x)) / Math.hypot(GOVARDHANA.x, GOVARDHANA.z);
      const tAlong = (x * GOVARDHANA.x + z * GOVARDHANA.z) / (GOVARDHANA.x * GOVARDHANA.x + GOVARDHANA.z * GOVARDHANA.z);
      if (tAlong > 0 && tAlong < 0.88) {
        const hillPath = 1 - smoothstep(1.8, 4.0, dPath);
        tmp.lerp(C.dirt, hillPath * 0.68 * smoothstep(0.88, 0.5, tAlong));
      }

      // Cliff rock, ochre strata, and mossy summit ledges on Govardhana Hill.
      tmp.lerp(C.ochre, smoothstep(0.14, 0.34, slope) * 0.75);
      tmp.lerp(C.rock, smoothstep(0.24, 0.52, slope));
      tmp.lerp(C.darkRock, smoothstep(0.46, 0.78, slope) * 0.72);
      if (y > 9) {
        const hi = smoothstep(9, 24, y);
        const strata = Math.sin(y * 0.9 + n3(x * 0.08, z * 0.08) * 3.0) * 0.5 + 0.5;
        tmp.lerp(C.moss, hi * 0.52 * (1 - smoothstep(0.18, 0.44, slope)));
        tmp.lerp(C.ochre, hi * strata * 0.32 * smoothstep(0.12, 0.32, slope));
      }
    }

    cols[idx * 3 + 0] = tmp.r;
    cols[idx * 3 + 1] = tmp.g;
    cols[idx * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  cachedGrid = { x0, z0, step, seg, hs };

  const mat = makePainted({
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.0,
    vertexColors: true,
    kind: KIND.terrain,
    rim: 0.07,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}
