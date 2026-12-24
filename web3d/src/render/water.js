// Winding Yamuna river water shader: turquoise-to-indigo depth tint,
// gentle ripples, restrained sun/moon glitter (no blinding glare), and shore foam.

import * as THREE from 'three';
import { U } from './look.js';
import { NOISE_GLSL } from './sky.js';
import { WORLD, WATER_Y } from '../world/layout.js';
import { fieldAt } from '../world/terrain.js';

export function bakeRiverHeightTex(res = 320) {
  const data = new Float32Array(res * res);
  const x0 = -WORLD.half;
  const z0 = -WORLD.half;
  const size = WORLD.half * 2;
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      data[j * res + i] = fieldAt(x0 + ((i + 0.5) / res) * size, z0 + ((j + 0.5) / res) * size);
    }
  }
  const tex = new THREE.DataTexture(data, res, res, THREE.RedFormat, THREE.FloatType);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function makeYamunaWater() {
  const heightTex = bakeRiverHeightTex(320);
  const size = WORLD.half * 2;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...U,
      uLevel: { value: WATER_Y },
      tHeight: { value: heightTex },
      uWorld: { value: new THREE.Vector4(-WORLD.half, -WORLD.half, size, 0) },
    },
    transparent: false,
    vertexShader: /* glsl */ `
      uniform float uTime, uLevel;
      varying vec3 vW;
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float swell = sin(wp.x * 0.14 + uTime * 1.1) * 0.035 + cos(wp.z * 0.11 - uTime * 0.9) * 0.03;
        wp.y = uLevel + swell;
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uLevel, uNight, uFogDensity;
      uniform vec3 uSunDir, uMoonDir, uSkyTop, uSkyHorizon, uSkyGlow, uSunColor, uFogColor;
      uniform sampler2D tHeight;
      uniform vec4 uWorld;
      varying vec3 vW;
      ${NOISE_GLSL}
      void main(){
        vec2 huv = (vW.xz - uWorld.xy) / uWorld.z;
        float ground = texture2D(tHeight, huv).r;
        float depth = uLevel - ground;
        if (depth < -0.6) discard;

        vec2 flow = vW.xz * 0.24 + vec2(-uTime * 0.14, uTime * 0.04);
        float e = 0.22;
        float n0 = fbm2(flow);
        float nx = fbm2(flow + vec2(e, 0.0));
        float nz = fbm2(flow + vec2(0.0, e));
        vec3 N = normalize(vec3((n0 - nx) * 1.15, 1.0, (n0 - nz) * 1.15));

        vec3 V = normalize(cameraPosition - vW);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.8) * 0.50 + 0.06;

        vec3 R = reflect(-V, N);
        vec3 sky = mix(uSkyHorizon, uSkyTop, pow(clamp(R.y, 0.0, 1.0), 0.52));
        sky += uSkyGlow * pow(max(dot(R, uSunDir), 0.0), 7.0) * 0.40 * (1.0 - uNight * 0.8);

        // Sacred Yamuna: clear teal shallows grading into sapphire-indigo depths.
        vec3 shallow = vec3(0.08, 0.34, 0.37);
        vec3 deep = vec3(0.025, 0.09, 0.24);
        vec3 body = mix(shallow, deep, smoothstep(0.0, 3.6, depth));
        body *= mix(vec3(1.0), vec3(0.32, 0.38, 0.62), uNight);

        vec3 col = mix(body, sky, fres);

        // Restrained sparkle toward the sun or moon.
        vec3 L = normalize(mix(uSunDir, uMoonDir, uNight));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 220.0);
        float glit = step(0.66, vnoise(vW.xz * 2.4 + vec2(-uTime * 1.2, uTime * 0.7)));
        col += mix(uSunColor * 1.10, vec3(0.95, 1.02, 1.28), uNight) * spec * (0.65 + 0.90 * glit);

        // Soft animated shoreline foam.
        float shore = smoothstep(1.35, 0.0, depth) * step(-0.2, depth);
        float waves = sin(depth * 5.2 - uTime * 1.9 + fbm2(vW.xz * 0.22) * 5.0) * 0.5 + 0.5;
        float foam = shore * smoothstep(0.45, 0.86, waves * (0.65 + 0.5 * fbm2(vW.xz * 0.5 + uTime * 0.16)));
        vec3 foamC = mix(vec3(0.84, 0.82, 0.76), vec3(0.34, 0.38, 0.52), uNight);
        col = mix(col, foamC, clamp(foam, 0.0, 0.78));

        // Distance mist.
        float dist = length(vW - cameraPosition);
        float f = 1.0 - exp(-dist * uFogDensity * 0.72);
        col = mix(col, uFogColor, clamp(f, 0.0, 0.92));

        gl_FragColor = vec4(col, 1.0);
      }`,
  });

  const geo = new THREE.PlaneGeometry(size, size, 128, 128);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}
