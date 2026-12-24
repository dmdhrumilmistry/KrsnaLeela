// Shared painterly lighting uniforms and time-of-day presets for Vraja.
// Tuned so sunlit mud walls, golden silk, and stone never blow out white.

import * as THREE from 'three';
import { clamp, lerp, smoothstep } from '../core/math.js';

export const U = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0.55, 0.52, 0.65).normalize() },
  uMoonDir: { value: new THREE.Vector3(-0.48, 0.58, -0.66).normalize() },
  uKeyDir: { value: new THREE.Vector3(0.55, 0.52, 0.65).normalize() },
  uSunColor: { value: new THREE.Color() },
  uSkyTop: { value: new THREE.Color() },
  uSkyHorizon: { value: new THREE.Color() },
  uSkyGlow: { value: new THREE.Color() },
  uFogColor: { value: new THREE.Color() },
  uFogDensity: { value: 0.0022 },
  uNight: { value: 0 },
  uStars: { value: 0 },
  uShadowTint: { value: new THREE.Color() },
  uFluteGlow: { value: 0 },
};

export const TOD_NAMES = ['Morning', 'Noon', 'Golden Dusk', 'Moonlit Night', 'Dawn'];
export const TOD_HOURS = [0.22, 0.42, 0.65, 0.96, 0.04];

// Keyframes across hour in [0, 1].
const KEYS = [
  { t: 0.00, az: 1.05, elev: 0.14, sun: [1.45, 0.88, 0.62], top: [0.16, 0.25, 0.54], hor: [0.90, 0.66, 0.54], glow: [1.10, 0.62, 0.36], fog: [0.68, 0.58, 0.54], amb: 0.42, sh: [0.28, 0.24, 0.44], stars: 0.25 },
  { t: 0.22, az: 0.82, elev: 0.48, sun: [1.38, 1.24, 0.98], top: [0.15, 0.36, 0.72], hor: [0.74, 0.77, 0.74], glow: [0.95, 0.76, 0.50], fog: [0.60, 0.65, 0.66], amb: 0.50, sh: [0.26, 0.34, 0.52], stars: 0.0 },
  { t: 0.45, az: 0.25, elev: 0.92, sun: [1.32, 1.26, 1.12], top: [0.12, 0.33, 0.70], hor: [0.68, 0.76, 0.80], glow: [0.82, 0.76, 0.58], fog: [0.58, 0.64, 0.68], amb: 0.52, sh: [0.28, 0.34, 0.50], stars: 0.0 },
  { t: 0.65, az: -1.35, elev: 0.20, sun: [1.52, 0.92, 0.48], top: [0.13, 0.19, 0.44], hor: [0.86, 0.52, 0.34], glow: [1.14, 0.55, 0.24], fog: [0.64, 0.46, 0.38], amb: 0.40, sh: [0.30, 0.22, 0.44], stars: 0.08 },
  { t: 0.82, az: -1.85, elev: -0.05, sun: [0.82, 0.36, 0.30], top: [0.05, 0.06, 0.20], hor: [0.36, 0.20, 0.32], glow: [0.58, 0.24, 0.26], fog: [0.20, 0.15, 0.24], amb: 0.28, sh: [0.12, 0.11, 0.28], stars: 0.65 },
  { t: 1.00, az: -2.25, elev: -0.28, sun: [0.58, 0.68, 1.02], top: [0.02, 0.03, 0.09], hor: [0.09, 0.12, 0.24], glow: [0.20, 0.26, 0.42], fog: [0.06, 0.08, 0.16], amb: 0.25, sh: [0.05, 0.07, 0.18], stars: 1.0 },
];

const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const lighting = {
  hour: 0.22,
  presetIndex: 0,
  ambient: 0.50,
  keyDir: new THREE.Vector3(),
  keyColor: new THREE.Color(),
  hemiSky: new THREE.Color(),
  hemiGround: new THREE.Color(),
};

export function setHour(hour) {
  hour = clamp(hour, 0, 1);
  lighting.hour = hour;
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].t < hour) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = smoothstep(a.t, b.t, hour);

  const sun = mix3(a.sun, b.sun, t);
  const top = mix3(a.top, b.top, t);
  const hor = mix3(a.hor, b.hor, t);
  const glow = mix3(a.glow, b.glow, t);
  const fog = mix3(a.fog, b.fog, t);
  const sh = mix3(a.sh, b.sh, t);
  const elev = lerp(a.elev, b.elev, t);
  const az = lerp(a.az, b.az, t);

  U.uSunDir.value.set(Math.cos(az) * Math.cos(elev), Math.sin(elev), Math.sin(az) * Math.cos(elev)).normalize();
  const mElev = lerp(0.18, 0.58, smoothstep(0.55, 1.0, hour));
  U.uMoonDir.value.set(Math.cos(-0.65) * Math.cos(mElev), Math.sin(mElev), Math.sin(-0.65) * Math.cos(mElev)).normalize();

  U.uSunColor.value.setRGB(...sun);
  U.uSkyTop.value.setRGB(...top);
  U.uSkyHorizon.value.setRGB(...hor);
  U.uSkyGlow.value.setRGB(...glow);
  U.uFogColor.value.setRGB(...fog);
  U.uShadowTint.value.setRGB(...sh);
  U.uNight.value = smoothstep(0.68, 0.94, hour);
  U.uStars.value = lerp(a.stars, b.stars, t);
  U.uFogDensity.value = lerp(0.0020, 0.0032, U.uNight.value);

  const night = U.uNight.value;
  lighting.keyDir.copy(U.uSunDir.value).lerp(U.uMoonDir.value, night).normalize();
  if (lighting.keyDir.y < 0.16) lighting.keyDir.y = 0.16;
  lighting.keyDir.normalize();
  U.uKeyDir.value.copy(lighting.keyDir);

  lighting.keyColor.setRGB(...sun).multiplyScalar(lerp(1.0, 0.62, night));
  lighting.ambient = lerp(a.amb, b.amb, t);
  lighting.hemiSky.setRGB(...top).lerp(new THREE.Color(...hor), 0.52).multiplyScalar(0.95);
  lighting.hemiGround.setRGB(...sh).multiplyScalar(0.72);
}

setHour(TOD_HOURS[0]);
