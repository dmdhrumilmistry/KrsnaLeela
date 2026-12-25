// Figure materials, finished at load time with what glTF cannot say. Each
// figure part is painted (paint.js) as before; on top of that:
//   - skin: a soft sheen at grazing angles (the down of the skin), and light
//     that scatters within it in the role's own colour. Krsna's skin is the
//     deep blue-black of a rain cloud: its light within is blue, it keeps a
//     faint glow on its shaded side, and its sheen is silver-blue,
//   - eyes: the wet catchlight of a lamp just above the lens, the spark that
//     makes a face look back,
//   - silk: a sheen tinted by its own threads,
//   - gold: polished but not mirror-even, as hand-beaten gold is.
// The Blender build (scripts/blender/figure) can say more per role in the
// material's extras: { scatter: [r, g, b], glow: [r, g, b], sheen: [r, g, b], pores }.
//
// The light tier keeps the plain standard materials: only the catchlight,
// which costs a few sums on a few pixels, is added there.

import * as THREE from 'three';
import { pores } from './paint.js';

/** Medium and high tiers: paint.js keeps its fine skin detail on the same ones. */
const rich = () => pores.on;

// pores: how deep the fine relief of paint.js goes (a child's skin is smooth).
const KRSNA = { scatter: [0.15, 0.09, 0.09], glow: [0.035, 0.045, 0.085], sheen: [0.11, 0.13, 0.18], pores: 0.5 };
const HUMAN = { scatter: [0.24, 0.10, 0.05], glow: [0, 0, 0], sheen: [0.045, 0.038, 0.034], pores: 0.65 };

/** A standard material as a physical one, everything else kept. */
function physical(std) {
  const p = new THREE.MeshPhysicalMaterial();
  THREE.MeshStandardMaterial.prototype.copy.call(p, std);
  p.defines = { STANDARD: '', PHYSICAL: '' };
  return p;
}

/** Is this skin Krsna's? The build says so (vraja.py KRSNA_SKIN). */
const syama = (mat) => !!mat.userData.syama;

const v3 = (a) => new THREE.Vector3(...a);

/**
 * Finish one material of a figure. `name` is its name from the build (Skin,
 * Eyes, Hair, Cloth, Gold, Far ...); `paintFn` paints it as before.
 */
export function realize(mat, name, paintFn) {
  const x = mat.userData ?? {};
  let m = mat;
  const blue = name === 'Skin' && syama(mat);
  const role = blue ? KRSNA : HUMAN;
  if (rich() && name === 'Skin') {
    m = physical(mat);
    m.sheen = 1;
    m.sheenColor.fromArray(x.sheen ?? role.sheen);
    m.sheenRoughness = 0.5;
    m.ior = blue ? 1.5 : 1.4; // his skin has the lustre of a cloud lit from within
  } else if (rich() && name === 'Cloth') {
    // Silk: its sheen is the colour of its own threads.
    m = physical(mat);
    m.sheen = 1;
    m.sheenColor.setScalar(0.32);
    m.sheenColorMap = mat.map;
    m.sheenRoughness = 0.38;
  }
  m = paintFn(m);
  const own = {
    uScatter: { value: v3(x.scatter ?? role.scatter) },
    uGlow: { value: v3(x.glow ?? role.glow) },
    uPoreDepth: { value: x.pores ?? role.pores },
  };
  const parts = [];
  if (name === 'Skin' && rich()) parts.push('skin');
  if (name === 'Eyes') parts.push('eyes');
  if (name === 'Gold' && rich()) parts.push('gold');
  if (name === 'Hair' && rich()) parts.push('hair');
  if (!parts.length) return m;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, renderer) => {
    before.call(m, sh, renderer);
    Object.assign(sh.uniforms, own);
    let f = 'uniform vec3 uScatter, uGlow;\nuniform float uPoreDepth;\n' + sh.fragmentShader;
    if (parts.includes('skin')) {
      // The colour light takes within (paint.js holds a fixed one for all).
      f = f.replace('const vec3 far = vec3(.24, .10, .05);', 'vec3 far = uScatter;');
      // Pores finer than paint.js draws them for all things: skin's are tiny.
      f = f.replace('(fine.xy - .5) * .62', '(fine.xy - .5) * .62 * uPoreDepth').replace('texture2D(uPores, vNormalMapUv * 19.)', 'texture2D(uPores, vNormalMapUv * 29.)');
      f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        // Light that went in on the lit side comes out softly on the other.
        float away = smoothstep(.35, -.45, dot(normalize(vWNorm), uKeyDir));
        reflectedLight.indirectDiffuse += diffuseColor.rgb * uGlow * (.35 + .65 * away);
      }`);
    }
    if (parts.includes('eyes')) {
      f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        // A lamp just above and beside the lens, as film lights an eye: a
        // sharp spark on the wet cornea and a soft bloom round it, as bright
        // as the light the face is in, and hidden where the lids shade it.
        // On the smooth ball of the eye, not the iris's painted relief, so
        // the spark stays one small round point.
        vec3 Vv = normalize(vViewPosition);
        vec3 H = normalize(normalize(vec3(-.12, .08, 1.)) + Vv);
        float d = max(dot(normalize(nonPerturbedNormal), H), 0.);
        float spark = pow(d, 900.) * 5. + pow(d, 150.) * .03;
        float lit = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(.333)) / max(dot(diffuseColor.rgb, vec3(.333)), .05);
        reflectedLight.directSpecular += vec3(spark * clamp(lit, .6, 1.6) * smoothstep(.15, .5, vColor.r));
      }`);
    }
    if (parts.includes('hair')) {
      // The sheen of oiled hair, white and narrow, a little toward the root:
      // laid over the painted shine (paint.js), after it has had its say.
      f = f.replace('#include <aomap_fragment>', `
      #ifdef STRANDS
      {
        vec3 px = dFdx(vWPos), py = dFdy(vWPos);
        vec2 ux = dFdx(vMapUv), uy = dFdy(vMapUv);
        vec3 T = (py * ux.x - px * uy.x) * sign(ux.x * uy.y - uy.x * ux.y);
        if (dot(T, T) > 1e-14) {
          vec3 N = normalize(vWNorm);
          T = normalize(T); T = normalize(T - N * dot(T, N) * .8);
          vec3 H = normalize(uKeyDir + normalize(cameraPosition - vWPos));
          float a = dot(normalize(T + N * .10), H);
          float lit = clamp(dot(reflectedLight.directDiffuse, vec3(.333)) / max(dot(diffuseColor.rgb, vec3(.333)), .02), 0., 4.);
          float shine = pow(max(1. - a * a, 0.), 70.) * smoothstep(-.1, .5, dot(N, uKeyDir)) * smoothstep(.02, .35, lit);
          reflectedLight.directSpecular += uHairSun * shine * .11;
        }
      }
      #endif
      #include <aomap_fragment>`);
    }
    if (parts.includes('gold')) {
      // Beaten, not cast: the polish wanders a little over every piece.
      f = f.replace('#include <lights_physical_fragment>', `
      #ifdef FIGURE
      if (metalnessFactor > .5) roughnessFactor = clamp(roughnessFactor * (.62 + .55 * vnoise(vBind.xz * 260. + vBind.y * 190.)), .08, 1.);
      #endif
      #include <lights_physical_fragment>`);
    }
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `${key ? key.call(m) : ''}-real-${parts.join('')}`;
  return m;
}
