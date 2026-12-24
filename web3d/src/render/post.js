// Painterly post-processing: HalfFloat scene target, safe bloom pyramid,
// subtle depth-based ink outlines, ACES tone mapping, paper grain, and vignette.

import * as THREE from 'three';
import { U } from './look.js';

const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`;

function fsPass(frag, uniforms) {
  return new THREE.ShaderMaterial({
    vertexShader: FS_VERT,
    fragmentShader: frag,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
}

export class Post {
  constructor(renderer, opts = {}) {
    this.renderer = renderer;
    this.scale = opts.scale ?? 1;
    this.bloomLevels = 4;

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    quad.frustumCulled = false;
    this.quad = quad;
    this.qScene = new THREE.Scene();
    this.qScene.add(quad);
    this.qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.main = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      samples: opts.samples ?? 0,
      depthBuffer: true,
    });
    this.main.depthTexture = new THREE.DepthTexture(1, 1);
    this.main.depthTexture.type = THREE.UnsignedIntType;

    this.mips = [];
    this.ups = [];
    for (let i = 0; i < this.bloomLevels; i++) {
      this.mips.push(new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));
      if (i < this.bloomLevels - 1) {
        this.ups.push(new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));
      }
    }

    this.prefilter = fsPass(/* glsl */ `
      uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold;
      varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1., -1.)).rgb
               + texture2D(tSrc, vUv + uTexel * vec2( 1., -1.)).rgb
               + texture2D(tSrc, vUv + uTexel * vec2(-1.,  1.)).rgb
               + texture2D(tSrc, vUv + uTexel * vec2( 1.,  1.)).rgb;
        c *= .25;
        float l = max(c.r, max(c.g, c.b));
        float k = max(l - uThreshold, 0.) / max(l, 1e-4);
        gl_FragColor = vec4(min(c * k, vec3(24.)), 1.);
      }`, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 1.45 } });

    this.down = fsPass(/* glsl */ `
      uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
      void main(){
        vec3 a = texture2D(tSrc, vUv + uTexel * vec2(-1., -1.)).rgb;
        vec3 b = texture2D(tSrc, vUv + uTexel * vec2( 1., -1.)).rgb;
        vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.,  1.)).rgb;
        vec3 d = texture2D(tSrc, vUv + uTexel * vec2( 1.,  1.)).rgb;
        vec3 e = texture2D(tSrc, vUv).rgb;
        gl_FragColor = vec4((a + b + c + d) * .125 + e * .5, 1.);
      }`, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });

    this.up = fsPass(/* glsl */ `
      uniform sampler2D tSrc; uniform sampler2D tBase; uniform vec2 uTexel; varying vec2 vUv;
      void main(){
        vec3 s = (texture2D(tSrc, vUv + uTexel * vec2(-1., 0.)).rgb
                + texture2D(tSrc, vUv + uTexel * vec2( 1., 0.)).rgb
                + texture2D(tSrc, vUv + uTexel * vec2(0., -1.)).rgb
                + texture2D(tSrc, vUv + uTexel * vec2(0.,  1.)).rgb) * .25;
        gl_FragColor = vec4(texture2D(tBase, vUv).rgb + s * .78, 1.);
      }`, { tSrc: { value: null }, tBase: { value: null }, uTexel: { value: new THREE.Vector2() } });

    this.composite = fsPass(/* glsl */ `
      uniform sampler2D tColor, tDepth, tBloom;
      uniform vec2 uRes;
      uniform float uNear, uFar, uTime, uExposure, uBloom, uInkAmt, uFluteGlow;
      uniform vec3 uShadowTint;
      varying vec2 vUv;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float lin(float d){ float z = d * 2. - 1.; return 2. * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
      float depthAt(vec2 uv){ return lin(texture2D(tDepth, uv).x); }

      vec3 aces(vec3 x){
        const float a = 2.51, b = .03, c = 2.43, d = .59, e = .14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0., 1.);
      }

      void main(){
        vec2 px = 1. / uRes;
        vec2 fromC = vUv - .5;
        float edgeK = dot(fromC, fromC);

        vec3 col = texture2D(tColor, vUv).rgb;

        // Subtle storybook ink outlines from depth jumps.
        float d0 = depthAt(vUv);
        float w = mix(1.15, .75, clamp(d0 / 120., 0., 1.));
        float dl = depthAt(vUv - vec2(px.x, 0.) * w);
        float dr = depthAt(vUv + vec2(px.x, 0.) * w);
        float dd = depthAt(vUv - vec2(0., px.y) * w);
        float du = depthAt(vUv + vec2(0., px.y) * w);
        float jump = max(max(abs(dl - d0), abs(dr - d0)), max(abs(dd - d0), abs(du - d0)));
        float edge = smoothstep(.035, .09, jump / max(d0, .5));
        edge *= .78 + .44 * hash(floor(gl_FragCoord.xy / 3.));
        edge *= smoothstep(6., 28., d0) * (1. - smoothstep(140., 460., d0));
        if (d0 > uFar * .98) edge = 0.;
        vec3 ink = mix(vec3(.07, .04, .09), uShadowTint * .38, .48);
        col = mix(col, col * .32 + ink * .58, edge * uInkAmt);

        // Gentle bloom for dipa lamps, flute notes, and golden shrines.
        col += texture2D(tBloom, vUv).rgb * (uBloom + uFluteGlow * .06);

        // Balanced ACES tone map.
        col = aces(col * uExposure);

        // Subtle shadow tint and warm highlight lift.
        float l = dot(col, vec3(.299, .587, .114));
        float dark = (1. - l) * (1. - l);
        col += uShadowTint * .055 * dark * smoothstep(.0, .14, l);
        col = mix(vec3(l), col, 1.15);
        col = mix(col, col * vec3(1.04, 1.0, .94), smoothstep(.55, 1., l) * .35);

        // Soft vignette and fine paper tooth.
        col *= 1. - edgeK * .52;
        float tooth = hash(gl_FragCoord.xy) * .5 + hash(floor(gl_FragCoord.xy * .5) + 5.) * .5;
        col *= .975 + .05 * tooth;

        col = pow(max(col, 0.), vec3(1. / 2.2));
        gl_FragColor = vec4(col, 1.);
      }`, {
      tColor: { value: null },
      tDepth: { value: null },
      tBloom: { value: null },
      uRes: { value: new THREE.Vector2() },
      uNear: { value: 0.1 },
      uFar: { value: 1200 },
      uTime: U.uTime,
      uExposure: { value: 0.92 },
      uBloom: { value: 0.24 },
      uInkAmt: { value: 0.34 },
      uFluteGlow: U.uFluteGlow,
      uShadowTint: U.uShadowTint,
    });
  }

  setSize(w, h) {
    const pr = this.renderer.getPixelRatio() * this.scale;
    const W = Math.max(1, Math.floor(w * pr));
    const H = Math.max(1, Math.floor(h * pr));
    this.main.setSize(W, H);
    let mw = W >> 1;
    let mh = H >> 1;
    for (let i = 0; i < this.bloomLevels; i++) {
      this.mips[i].setSize(Math.max(1, mw), Math.max(1, mh));
      if (i < this.bloomLevels - 1) this.ups[i].setSize(Math.max(1, mw), Math.max(1, mh));
      mw >>= 1;
      mh >>= 1;
    }
    this.composite.uniforms.uRes.value.set(W, H);
  }

  blit(mat, target) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.qScene, this.qCam);
  }

  render(scene, camera) {
    this.renderer.setRenderTarget(this.main);
    this.renderer.render(scene, camera);

    const p = this.prefilter.uniforms;
    p.tSrc.value = this.main.texture;
    p.uTexel.value.set(1 / this.main.width, 1 / this.main.height);
    this.blit(this.prefilter, this.mips[0]);
    for (let i = 1; i < this.bloomLevels; i++) {
      const u = this.down.uniforms;
      u.tSrc.value = this.mips[i - 1].texture;
      u.uTexel.value.set(1 / this.mips[i - 1].width, 1 / this.mips[i - 1].height);
      this.blit(this.down, this.mips[i]);
    }
    let src = this.mips[this.bloomLevels - 1];
    for (let i = this.bloomLevels - 2; i >= 0; i--) {
      const u = this.up.uniforms;
      u.tSrc.value = src.texture;
      u.tBase.value = this.mips[i].texture;
      u.uTexel.value.set(1 / src.width, 1 / src.height);
      this.blit(this.up, this.ups[i]);
      src = this.ups[i];
    }

    const c = this.composite.uniforms;
    c.tColor.value = this.main.texture;
    c.tDepth.value = this.main.depthTexture;
    c.tBloom.value = src.texture;
    c.uNear.value = camera.near;
    c.uFar.value = camera.far;
    this.blit(this.composite, null);
  }
}
