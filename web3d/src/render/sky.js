// Painted sky dome shader with soft horizon wash, brushy clouds, stars, sun, and haloed moon.

import * as THREE from 'three';
import { U } from './look.js';

export const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); vec3 u = f*f*(3.-2.*f);
  float a = mix(mix(hash13(i), hash13(i+vec3(1,0,0)), u.x), mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), u.x), u.y);
  float b = mix(mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), u.x), mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), u.x), u.y);
  return mix(a, b, u.z); }
float fbm2(vec2 p){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*vnoise(p); p = p*2.03 + 17.1; a *= .5; } return s; }
float fbm3(vec3 p){ float s = 0., a = .5; for(int i=0;i<4;i++){ s += a*vnoise3(p); p = p*2.01 + 11.7; a *= .5; } return s; }
`;

export function makeSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: U,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir, uMoonDir, uSkyTop, uSkyHorizon, uSkyGlow, uSunColor;
      uniform float uNight, uStars, uTime;
      varying vec3 vDir;
      ${NOISE_GLSL}
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        float up = clamp(h, 0., 1.);
        float band = pow(up, .48);
        band += (fbm2(vec2(atan(d.z, d.x) * 2.8, h * 11.)) - .5) * .055;
        vec3 col = mix(uSkyHorizon, uSkyTop, clamp(band, 0., 1.));
        col = mix(col, uSkyHorizon * .72, smoothstep(0., -.18, h));

        float sd = max(dot(d, uSunDir), 0.);
        float hBand = exp(-abs(h - max(uSunDir.y, 0.) * .5) * 6.5);
        col += uSkyGlow * (pow(sd, 6.) * .68 + pow(sd, 2.) * .22 * hBand) * (1. - uNight * .85);
        col += uSunColor * smoothstep(.9992, .99965, sd) * 4.2 * (1. - uNight);

        vec2 cp = d.xz / (max(h, 0.) + .22) * 1.3;
        cp.x += uTime * .0035;
        float c = fbm2(cp * vec2(1., 2.8) + vec2(3.1, 1.4));
        c = smoothstep(.52, .79, c) * smoothstep(.02, .22, h) * smoothstep(.94, .32, h);
        vec3 cloudLit = mix(uSkyHorizon * 1.12, uSkyGlow * 1.25, pow(sd, 3.));
        vec3 cloudDark = mix(uSkyTop, uSkyHorizon, .38) * .88;
        float edge = fbm2(cp * 2.2 + 5.);
        vec3 cloud = mix(cloudDark, cloudLit, clamp(edge * 1.35 - .18 + pow(sd, 4.), 0., 1.));
        col = mix(col, cloud, c * .82);

        vec3 sp = d * 210.;
        vec3 cell = floor(sp);
        float star = hash13(cell);
        float tw = .62 + .38 * sin(uTime * 1.9 + star * 60.);
        float sz = smoothstep(.85, .0, length(fract(sp) - .5) * 2.4);
        col += vec3(.92, .94, 1.) * step(.992, star) * sz * tw * uStars * smoothstep(.06, .34, h) * (1. - c);

        float md = max(dot(d, uMoonDir), 0.);
        float disc = smoothstep(.9992, .99955, md);
        float mare = fbm2((d.xy - uMoonDir.xy) * 850.) * .35;
        col += vec3(1.20, 1.18, 1.05) * disc * (1. - mare) * 2.1 * uNight;
        col += vec3(.32, .36, .56) * pow(md, 85.) * .68 * uNight;
        col += vec3(.16, .20, .32) * pow(md, 12.) * .28 * uNight;

        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.scale.setScalar(1800);
  mesh.onBeforeRender = (r, s, cam) => mesh.position.copy(cam.position);
  return mesh;
}
