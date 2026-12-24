// Painterly material wrapper on MeshStandardMaterial (preserves real shadows,
// instancing, and GLB vertex colors) with subtle watercolour wash, sky-tinted
// shadows, soft rim lift, gentle leaf sway, warm lamp glow, and height fog.

import * as THREE from 'three';
import { U } from './look.js';
import { NOISE_GLSL } from './sky.js';

export const KIND = {
  solid: 0,
  terrain: 1,
  leaf: 2,
  wall: 3,
  gold: 4,
};

const VERT_HEAD = /* glsl */ `
varying vec3 vWPos;
varying vec3 vWNorm;
uniform float uTime;
uniform float uSway;
`;

const VERT_BODY = /* glsl */ `
{
  vec3 pos = transformed;
  vec4 wp = vec4(pos, 1.0);
  vec3 wn = objectNormal;
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp;
    wn = mat3(instanceMatrix) * wn;
  #endif
  wp = modelMatrix * wp;
  if (uSway > 0.001) {
    float gust = sin(uTime * 1.4 + wp.x * 0.25 + wp.z * 0.19) * 0.65
               + sin(uTime * 2.9 + wp.x * 0.6 - wp.z * 0.4) * 0.35;
    wp.x += gust * uSway * clamp((transformed.y) * 0.4 + 0.4, 0.0, 1.5);
    wp.z += gust * uSway * 0.55;
  }
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * wn);
}
`;

const FRAG_HEAD = /* glsl */ `
varying vec3 vWPos;
varying vec3 vWNorm;
uniform float uTime, uNight, uFogDensity, uKind, uRimAmt;
uniform vec3 uFogColor, uSkyHorizon, uSkyGlow, uShadowTint, uKeyDir;
${NOISE_GLSL}
`;

const FRAG_ALBEDO = /* glsl */ `
{
  vec3 nA = normalize(vWNorm);
  float grain = fbm3(vWPos * 0.85);
  float wash = fbm2(vWPos.xz * 0.065);

  if (uKind > 0.5 && uKind < 1.5) {
    // Terrain: painterly earth strata on cliffs and blade variation on grass.
    float steep = smoothstep(0.86, 0.60, nA.y);
    float strata = vnoise(vec2(vWPos.y * 0.65 + vnoise3(vWPos * 0.05) * 5.0, (vWPos.x + vWPos.z) * 0.04));
    diffuseColor.rgb *= mix(vec3(0.84 + 0.30 * grain), (0.64 + 0.46 * strata) * vec3(1.03, 0.99, 0.94), steep);
    diffuseColor.rgb *= 0.90 + 0.20 * wash;
  } else if (uKind > 1.5 && uKind < 2.5) {
    // Foliage: lush leaf cluster breakup.
    float l = fbm3(vWPos * 1.15);
    diffuseColor.rgb *= 0.72 + 0.52 * l;
  } else if (uKind > 2.5 && uKind < 3.5) {
    // Mud walls / thatch: warm hand-plastered variation.
    diffuseColor.rgb *= 0.86 + 0.24 * grain;
  } else {
    diffuseColor.rgb *= 0.93 + 0.14 * grain;
  }
}
`;

const FRAG_LIGHT = /* glsl */ `
{
  vec3 n = normalize(vWNorm);
  if (!gl_FrontFacing && uKind > 1.5 && uKind < 2.5) n = -n;
  vec3 v = normalize(cameraPosition - vWPos);

  // Gentle shadow tint (keeps darks chromatic instead of muddy grey).
  float ndl = dot(n, uKeyDir);
  float shadowLift = smoothstep(0.25, -0.45, ndl);
  float isLeaf = step(1.5, uKind) * step(uKind, 2.5);
  outgoingLight += diffuseColor.rgb * uShadowTint * shadowLift * mix(0.24, 0.10, isLeaf);

  // Soft warm backlit sun translucency through Kadamba leaves.
  float trans = pow(clamp(dot(v, -uKeyDir), 0.0, 1.0), 2.5) * isLeaf;
  outgoingLight += diffuseColor.rgb * vec3(0.45, 0.50, 0.12) * trans * (1.0 - uNight);

  // Soft painterly rim light on silhouettes (gentle on double-sided leaves so cards never wash grey).
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.2);
  outgoingLight += mix(uSkyHorizon, uSkyGlow, 0.35) * rim * uRimAmt * (1.0 - uNight * 0.45) * (1.0 - isLeaf * 0.72);

  // Subtle distance + low-lying river mist fog matching the sky.
  float dist = length(vWPos - cameraPosition);
  float heightMist = exp(-max(vWPos.y + 1.0, 0.0) * 0.07) * 0.55;
  float fogF = 1.0 - exp(-dist * uFogDensity * (0.85 + heightMist));
  outgoingLight = mix(outgoingLight, uFogColor, clamp(fogF, 0.0, 0.94));
}
`;

export function makePainted(opts = {}) {
  const {
    color = 0xffffff,
    roughness = 0.82,
    metalness = 0.04,
    vertexColors = false,
    kind = KIND.solid,
    sway = 0,
    rim = 0.16,
    side = THREE.FrontSide,
    emissive = 0x000000,
    emissiveIntensity = 0,
    map = null,
    normalMap = null,
    normalScale = 1.0,
    alphaTest = 0,
  } = opts;

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    vertexColors,
    side,
    emissive,
    emissiveIntensity,
    map,
    normalMap,
    normalScale: new THREE.Vector2(normalScale, normalScale),
    alphaTest,
  });

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uTime: U.uTime,
      uNight: U.uNight,
      uFogDensity: U.uFogDensity,
      uFogColor: U.uFogColor,
      uSkyHorizon: U.uSkyHorizon,
      uSkyGlow: U.uSkyGlow,
      uShadowTint: U.uShadowTint,
      uKeyDir: U.uKeyDir,
      uSway: { value: sway },
      uKind: { value: kind },
      uRimAmt: { value: rim },
    });

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_HEAD}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_BODY}`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAG_HEAD}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${FRAG_ALBEDO}`)
      .replace('#include <opaque_fragment>', `${FRAG_LIGHT}\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => `vraja_paint_${kind}_${sway > 0 ? 1 : 0}_${alphaTest > 0 ? 1 : 0}`;
  return mat;
}

/** Convert materials on a loaded Blender GLB into matching painterly PBR materials. */
export function paintGLB(root, { isCharacter = false, sway = 0, nightGlow = null } = {}) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const old = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    const name = (old?.name || obj.name || '').toLowerCase();
    const objName = (obj.name || '').toLowerCase();
    const hasVCol = Boolean(obj.geometry?.attributes?.color);
    const hasMap = Boolean(old?.map);
    const hasNormal = Boolean(old?.normalMap);
    const col = old?.color ? old.color.clone() : new THREE.Color(1, 1, 1);

    let kind = KIND.solid;
    let rough = old?.roughness ?? 0.78;
    let metal = old?.metalness ?? 0.04;
    let rim = isCharacter ? 0.24 : 0.11;
    let localSway = 0;
    let em = 0x000000;
    let emI = 0;
    let side = THREE.FrontSide;
    let alphaTest = 0;
    let normalScale = hasNormal ? 0.92 : 1.0;

    if (name.includes('foliage') || objName.includes('foliage')) {
      kind = KIND.leaf;
      rough = 0.80;
      localSway = sway || 0.065;
      side = THREE.DoubleSide;
      alphaTest = 0.42;
      rim = 0.03;
      col.setRGB(0.68, 0.98, 0.44);
    } else if (name.includes('leaf') || name.includes('canopy')) {
      kind = KIND.leaf;
      rough = 0.86;
      localSway = sway || 0.055;
      col.multiplyScalar(0.95);
    } else if (hasMap) {
      // Preserve embedded Blender-baked textures with crisp PBR normal detail.
      kind = name.includes('thatch') || name.includes('mud') || name.includes('bark') || name.includes('stone')
        ? KIND.wall
        : KIND.solid;
      rough = Math.max(0.72, rough);
      col.setRGB(1.0, 1.0, 1.0);
      if (name.includes('bark')) col.setRGB(0.88, 0.84, 0.80);
    } else if (name.includes('gold') || name.includes('ornament') || name.includes('bell') || name.includes('crown')) {
      kind = KIND.gold;
      rough = Math.min(rough, 0.34);
      metal = Math.max(metal, 0.62);
      rim = 0.22;
    } else if (name.includes('emissive') || name.includes('flame') || name.includes('window')) {
      em = name.includes('window') ? 0xffb24c : 0xffaa38;
      emI = name.includes('window') ? 1.15 : 2.1;
      if (nightGlow) nightGlow.push({ kind: name.includes('window') ? 'window' : 'flame', mat: null });
    } else if (name.includes('cloud')) {
      col.multiply(new THREE.Color(0xf6ebd8));
      rim = 0.04;
    }

    if (!hasMap && !hasVCol && col.r > 0.86 && col.g > 0.86 && col.b > 0.86) {
      col.multiplyScalar(0.86);
    }

    const mat = makePainted({
      color: col,
      roughness: rough,
      metalness: metal,
      vertexColors: hasVCol,
      kind,
      sway: localSway,
      rim,
      side,
      emissive: em,
      emissiveIntensity: emI,
      map: old?.map || null,
      normalMap: old?.normalMap || null,
      normalScale,
      alphaTest,
    });
    if (old?.map) {
      old.map.anisotropy = 4;
      old.map.needsUpdate = true;
    }
    if (old?.normalMap) {
      old.normalMap.anisotropy = 4;
    }
    if (name.includes('emissive') || name.includes('flame') || name.includes('window')) {
      if (nightGlow && nightGlow.length) nightGlow[nightGlow.length - 1].mat = mat;
    }
    obj.material = mat;
  });
}
