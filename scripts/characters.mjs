// Builds the human cast of Krsna Leela as rigged, animated GLB files.
//
// 1. ara3d (MIT; CC0 MakeHuman data; CMU motion capture) exports MakeHuman's
//    base body shaped to each role, with its skeleton, weights and clips.
// 2. Blender (scripts/blender/figure, run with bpy) refines the body and
//    dresses it: painted skin, eyes, face shapes for speech and blinking,
//    combed hair, draped cloth with woven borders, modelled jewellery, the
//    peacock feather and the flute, all skinned to the bones (vraja.py says
//    what each of them looks like and wears).
// 3. glTF-Transform shrinks the result for the web (WebP, meshopt).
//
//   npm run characters                    the whole cast
//   npm run characters -- krsna yasoda    just these
//   npm run characters -- --reuse-rigs    keep skeletons already in .cache/rigs
//   npm run characters -- --pack          only repack figures already in .cache/fig
//   npm run characters -- --index         only rewrite public/characters/index.json
//   npm run characters -- --jobs 2        figures built at once (default 2)
//
// BLENDER_PYTHON names a Python with bpy installed (pip install bpy
// scipy pillow). The first ara3d run downloads about 50 MB and caches it.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'characters');
const ARA = 'ara3d@0.28.0';
const GLTF = '@gltf-transform/cli@4.5.1';

// -- motion ------------------------------------------------------------------------
// CMU motion capture through ara3d (`npx ara3d animations`). Every figure gets
// the everyday set; the rest go to those whose story needs them.
const CLIPS = {
  base: ['idle', 'walk', 'run', 'jump_start', 'jump_air', 'jump_land', 'fall', 'look_around', 'talk_gestures', 'talk',
    'sit_down', 'sit_idle', 'stand_up', 'lie_down', 'sleep', 'cry', 'bow', 'wave', 'cheer', 'clap', 'laugh', 'point',
    'pick_up', 'crouch', 'hit_front', 'knockdown', 'get_up_face_up'],
  // The player and the boys of Vraja climb, swim, carry, dance and wrestle in play.
  play: ['roll_forward', 'ledge_hang', 'ledge_climb_up', 'ladder_up', 'swim_freestyle', 'tread_water', 'carry_idle', 'carry_walk',
    'throw_two_hands', 'dance_groove', 'dance_bounce', 'handshake', 'push', 'fight_idle', 'punch', 'kick_front', 'block'],
  // The women of Vraja carry pots on their heads and in their arms, and dance the rāsa.
  home: ['head_load_idle', 'head_load_walk', 'carry_idle', 'carry_walk', 'dance_groove', 'dance_bounce', 'swim_freestyle', 'tread_water', 'handshake'],
  // Wrestlers, kings and soldiers.
  fight: ['fight_idle', 'punch', 'punch_combo', 'kick_front', 'kick_roundhouse', 'block', 'push', 'throw_two_hands', 'handshake'],
};
const clipsOf = (...groups) => [...new Set(groups.flatMap((g) => CLIPS[g]))];

// -- bodies --------------------------------------------------------------------------
// Only the bare body comes from ara3d: its proportions, face, age and skin
// scan. Everything worn is made in Blender. Ages are normalized MakeHuman ages:
// 0.21 = 12 years (the youngest ara3d makes), 0.5 = 25, 0.69 = 50, 0.85 = 70.
const INDIAN = { african: 0.28, asian: 0.12, caucasian: 0.6 };
const boy = (o) => ({ gender: 1, ageYears: 13, muscle: 0.5, weight: 0.42, height: 0.55, proportions: 0.8, attractiveness: 0.85, ...INDIAN, skin: 'young_caucasian_male', eyes: 'darkbrown', ...o });
const girl = (o) => ({ gender: 0, ageYears: 13, muscle: 0.4, weight: 0.42, height: 0.5, proportions: 0.85, attractiveness: 0.9, breastSize: 0.3, ...INDIAN, skin: 'young_caucasian_female', eyes: 'darkbrown', ...o });
const man = (o) => ({ gender: 1, age: 0.5, muscle: 0.6, weight: 0.48, height: 0.5, proportions: 0.85, attractiveness: 0.8, ...INDIAN, skin: 'young_caucasian_male', eyes: 'darkbrown', ...o });
const woman = (o) => ({ gender: 0, age: 0.5, muscle: 0.4, weight: 0.46, height: 0.5, proportions: 0.85, attractiveness: 0.88, breastSize: 0.5, ...INDIAN, skin: 'young_caucasian_female', eyes: 'darkbrown', ...o });
const elder = (o) => man({ age: 0.84, muscle: 0.4, weight: 0.42, height: 0.5, proportions: 0.65, attractiveness: 0.6, skin: 'old_caucasian_male', ...o });
const crone = (o) => woman({ age: 0.82, muscle: 0.3, weight: 0.5, height: 0.42, proportions: 0.65, attractiveness: 0.6, skin: 'old_caucasian_female', ...o });
const FACE_F = { 'head/head-oval': 0.6, 'chin/chin-width': -0.45, 'chin/chin-bones': -0.4, 'eyes/eye-scale': 0.3, 'eyes/eye-scale:decr|incr': 0.3, 'nose/nose-scale-horiz': -0.25, 'nose/nose-volume': -0.3, 'mouth/mouth-upperlip-volume': 0.35, 'mouth/mouth-lowerlip-volume': 0.4, 'neck/neck-scale-horiz': -0.3 };
const FACE_KRSNA = { 'head/head-oval': 0.55, 'chin/chin-width': -0.3, 'chin/chin-bones': -0.25, 'eyes/eye-scale': 0.3, 'eyes/eye-scale:decr|incr': 0.3, 'nose/nose-scale-horiz': -0.2, 'nose/nose-volume': -0.2, 'mouth/mouth-lowerlip-volume': 0.3, 'mouth/mouth-cupidsbow': 0.3, 'cheek/cheek-volume': 0.25 };

// main: the figures the player sees most (3.5 MB budget, 2048 textures);
// the rest are lighter (1024 textures, 2 MB budget).
const CAST = {
  // -- the first circle: the player, Kṛṣṇa and his family
  player_gopa: { main: true, clips: clipsOf('base', 'play'), body: boy({ ageYears: 13, height: 0.55, muscle: 0.55, attractiveness: 0.9 }) },
  player_gopi: { main: true, clips: clipsOf('base', 'play', 'home'), body: girl({ ageYears: 13, modifiers: FACE_F }) },
  // Kṛṣṇa, "dark as a fresh rain cloud", the most beautiful of all.
  krsna: { main: true, clips: clipsOf('base', 'play', 'home'), body: boy({ ageYears: 12, height: 0.5, muscle: 0.5, weight: 0.4, proportions: 1, attractiveness: 1, modifiers: FACE_KRSNA }) },
  // Balarāma, fair as the moon, a little taller and broader than his brother.
  balarama: { main: true, clips: clipsOf('base', 'play'), body: boy({ ageYears: 13, height: 0.75, muscle: 0.75, weight: 0.5, proportions: 1, attractiveness: 0.95, caucasian: 0.8, african: 0.1, asian: 0.1 }) },
  yasoda: { main: true, clips: clipsOf('base', 'home'), body: woman({ age: 0.58, weight: 0.55, height: 0.45, attractiveness: 0.85, modifiers: { 'head/head-round': 0.3, 'cheek/cheek-volume': 0.3, 'chin/chin-width': -0.2, 'eyes/eye-scale': 0.2, 'eyes/eye-scale:decr|incr': 0.2, 'mouth/mouth-lowerlip-volume': 0.3 } }) },
  nanda: { main: true, clips: clipsOf('base'), body: elder({ age: 0.76, weight: 0.55, muscle: 0.5, height: 0.38, attractiveness: 0.7 }) },
  // -- the second circle: the village
  // Built at a grown figure's height (child.py keeps the skeleton's reach):
  // `scale` shows him as a toddler of about 0.85 m.
  krsna_baby: { main: true, scale: 0.57, clips: ['idle', 'walk', 'run', 'crouch', 'sit_idle', 'sit_down', 'stand_up', 'lie_down', 'sleep', 'cry', 'laugh', 'clap', 'wave', 'cheer', 'look_around', 'dance_bounce', 'fall', 'roll_forward', 'pick_up', 'hit_front', 'talk', 'point', 'throw_two_hands', 'jump_start', 'jump_air', 'jump_land'], child: true, body: man({ age: 0.5, muscle: 0.3, weight: 0.6, height: 0.5, proportions: 0.5, attractiveness: 0.9 }) },
  rohini: { clips: clipsOf('base', 'home'), body: woman({ age: 0.6, weight: 0.5, height: 0.5, caucasian: 0.7, african: 0.2, asian: 0.1 }) },
  sridama: { clips: clipsOf('base', 'play'), body: boy({ ageYears: 13, height: 0.6, muscle: 0.6, weight: 0.45, seed: 11 }) },
  subala: { clips: clipsOf('base', 'play'), body: boy({ ageYears: 12, height: 0.45, weight: 0.38, seed: 12, caucasian: 0.7, african: 0.2 }) },
  stoka: { clips: clipsOf('base', 'play'), body: boy({ ageYears: 12, height: 0.3, weight: 0.5, muscle: 0.4, seed: 13 }) },
  // Gopī A stands for Rādhārāṇī: golden, in blue.
  gopi_a: { clips: clipsOf('base', 'home'), body: girl({ ageYears: 13, proportions: 1, attractiveness: 1, caucasian: 0.75, african: 0.15, asian: 0.1, modifiers: FACE_F }) },
  gopi_b: { clips: clipsOf('base', 'home'), body: girl({ ageYears: 14, height: 0.6, seed: 21, modifiers: { ...FACE_F, 'head/head-oval': 0.3, 'head/head-round': 0.3 } }) },
  gopi_c: { clips: clipsOf('base', 'home'), body: girl({ ageYears: 13, height: 0.4, weight: 0.48, seed: 22, african: 0.35, caucasian: 0.5, asian: 0.15, modifiers: FACE_F }) },
  gopi_elder: { clips: clipsOf('base', 'home'), body: crone({ age: 0.78, weight: 0.55 }) },
  gopa_elder: { clips: clipsOf('base'), body: elder({ age: 0.8, weight: 0.4, height: 0.45, seed: 5 }) },
  // -- Mathurā, Dvārakā, heaven and the wider world
  krsna_prince: { main: true, clips: clipsOf('base', 'fight'), body: man({ age: 0.42, muscle: 0.7, weight: 0.45, height: 0.52, proportions: 1, attractiveness: 1, modifiers: FACE_KRSNA }) },
  balarama_prince: { clips: clipsOf('base', 'fight'), body: man({ age: 0.45, muscle: 0.85, weight: 0.55, height: 0.62, proportions: 1, attractiveness: 0.95, caucasian: 0.8, african: 0.1, asian: 0.1 }) },
  kamsa: { main: true, clips: clipsOf('base', 'fight'), body: man({ age: 0.6, muscle: 0.8, weight: 0.6, height: 0.68, proportions: 0.7, attractiveness: 0.6 }) },
  vasudeva: { clips: clipsOf('base'), body: man({ age: 0.6, muscle: 0.55, weight: 0.45, height: 0.5, attractiveness: 0.8 }) },
  devaki: { clips: clipsOf('base', 'home'), body: woman({ age: 0.56, weight: 0.42, height: 0.5, attractiveness: 0.9, modifiers: FACE_F }) },
  akrura: { clips: clipsOf('base'), body: man({ age: 0.66, muscle: 0.45, weight: 0.45, height: 0.48, attractiveness: 0.75, seed: 31 }) },
  uddhava: { clips: clipsOf('base'), body: man({ age: 0.42, muscle: 0.55, weight: 0.42, height: 0.5, proportions: 0.95, attractiveness: 0.95, seed: 32 }) },
  narada: { clips: clipsOf('base'), body: man({ age: 0.5, muscle: 0.4, weight: 0.36, height: 0.5, proportions: 0.9, attractiveness: 0.9, seed: 33 }) },
  garga: { clips: clipsOf('base'), body: elder({ age: 0.88, seed: 34 }) },
  brahma: { clips: clipsOf('base'), body: elder({ age: 0.8, weight: 0.5, muscle: 0.55, height: 0.62, attractiveness: 0.8, seed: 35 }) },
  indra: { clips: clipsOf('base', 'fight'), body: man({ age: 0.5, muscle: 0.8, weight: 0.5, height: 0.65, proportions: 1, attractiveness: 0.9, caucasian: 0.75, african: 0.15, asian: 0.1 }) },
  chanura: { clips: clipsOf('base', 'fight'), body: man({ age: 0.55, muscle: 1, weight: 0.85, height: 0.85, proportions: 0.6, attractiveness: 0.4 }) },
  mustika: { clips: clipsOf('base', 'fight'), body: man({ age: 0.6, muscle: 0.95, weight: 1, height: 0.72, proportions: 0.5, attractiveness: 0.35, seed: 41 }) },
  rukmini: { clips: clipsOf('base', 'home'), body: woman({ age: 0.46, weight: 0.42, height: 0.55, proportions: 1, attractiveness: 1, caucasian: 0.72, african: 0.18, asian: 0.1, modifiers: FACE_F }) },
  satyabhama: { clips: clipsOf('base', 'home'), body: woman({ age: 0.45, weight: 0.4, height: 0.52, proportions: 1, attractiveness: 0.98, seed: 51, modifiers: FACE_F }) },
  // Jāmbavān, the aged king of the bears.
  jambavan: { clips: clipsOf('base', 'fight'), body: man({ age: 0.92, muscle: 0.75, weight: 0.82, height: 0.55, proportions: 0.6, attractiveness: 0.5, african: 0.45, asian: 0.15, caucasian: 0.4, skin: 'old_caucasian_male' }) },
  sudama: { clips: clipsOf('base'), body: man({ age: 0.5, muscle: 0.2, weight: 0.05, height: 0.48, proportions: 0.6, attractiveness: 0.7, seed: 61 }) },
  arjuna: { clips: clipsOf('base', 'fight'), body: man({ age: 0.48, muscle: 0.85, weight: 0.45, height: 0.6, proportions: 1, attractiveness: 0.95, seed: 62 }) },
  draupadi: { clips: clipsOf('base', 'home'), body: woman({ age: 0.48, weight: 0.42, height: 0.52, proportions: 1, attractiveness: 1, african: 0.4, caucasian: 0.48, asian: 0.12, seed: 63, modifiers: FACE_F }) },
  jarasandha: { clips: clipsOf('base', 'fight'), body: man({ age: 0.62, muscle: 1, weight: 0.7, height: 0.75, proportions: 0.6, attractiveness: 0.55, seed: 64 }) },
  sisupala: { clips: clipsOf('base', 'fight'), body: man({ age: 0.48, muscle: 0.7, weight: 0.45, height: 0.58, proportions: 0.8, attractiveness: 0.7, seed: 65 }) },
  king: { clips: clipsOf('base', 'fight'), body: man({ age: 0.72, muscle: 0.45, weight: 0.72, height: 0.52, attractiveness: 0.75, seed: 66 }) },
  brahmana: { clips: clipsOf('base'), body: elder({ age: 0.7, weight: 0.4, height: 0.55, seed: 67 }) },
  soldier: { clips: clipsOf('base', 'fight'), body: man({ age: 0.45, muscle: 0.85, weight: 0.55, height: 0.55, attractiveness: 0.6, seed: 68 }) },
  demigod: { clips: clipsOf('base', 'fight'), body: man({ age: 0.45, muscle: 0.7, weight: 0.45, height: 0.6, proportions: 1, attractiveness: 0.95, caucasian: 0.75, african: 0.15, asian: 0.1, seed: 69 }) },
  // Pūtanā in the form she took to enter Gokula: a beautiful woman in rich clothes.
  putana: { clips: clipsOf('base', 'home'), body: woman({ age: 0.5, weight: 0.45, height: 0.65, proportions: 1, attractiveness: 1, seed: 71, modifiers: FACE_F }) },
  pralamba: { clips: clipsOf('base', 'play', 'fight'), body: man({ age: 0.38, muscle: 0.9, weight: 0.55, height: 0.75, proportions: 0.7, attractiveness: 0.5, african: 0.55, caucasian: 0.35, asian: 0.1, seed: 72 }) },
  sankhacuda: { clips: clipsOf('base', 'fight'), body: man({ age: 0.5, muscle: 0.9, weight: 0.6, height: 0.75, proportions: 0.75, attractiveness: 0.6, seed: 73 }) },
};


const argv = process.argv.slice(2);
const flag = (k) => argv.includes(k);
const rigsOnly = flag('--rigs');
const packOnly = flag('--pack');
const indexOnly = flag('--index');
const reuseRigs = packOnly || flag('--reuse-rigs');
const jobs = Number(argv[argv.indexOf('--jobs') + 1]) || 2;
const only = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--jobs');
const rigDir = join(root, '.cache', 'rigs');
const builtDir = join(root, '.cache', 'fig');
mkdirSync(rigDir, { recursive: true });
mkdirSync(builtDir, { recursive: true });
mkdirSync(out, { recursive: true });

const run = promisify(execFile);
const opts = { maxBuffer: 1 << 26 };
const unknown = new Set(); // clips this ara3d does not know

/** The skeleton and motion-capture clips for a role, as an uncompressed GLB. */
async function exportRig(name, role) {
  const tmp = join(rigDir, `.tmp-${name}`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const paramsFile = join(tmp, `${name}.json`);
  // Bare: the body's skin and weights are used, its clothes and hair are not.
  // (Under 18 ara3d keeps briefs on; the cloth covers them and the skin under
  // them is cut away with the rest of what is covered.)
  const body = { name, ...role.body, outfit: 'none', top: 'none', jacket: 'none', bottom: 'none', shoes: 'none', hat: 'none',
    accessories: [], hair: 'none', facialHair: 'none', earrings: 'none', detail: 'medium' };
  if (!(body.ageYears < 18) && !(body.age < 0.5 * 18 / 25)) body.underwear = false;
  writeFileSync(paramsFile, JSON.stringify(body, null, 2));
  const clips = role.clips.filter((c) => !unknown.has(c));
  for (;;) {
    try {
      await run('npx', ['--yes', ARA, 'export', '--params', paramsFile, '--detail', 'medium', '--animations', clips.join(','), '--out', tmp], opts);
      break;
    } catch (e) {
      const text = `${e.stdout || ''}${e.stderr || ''}`;
      const bad = text.match(/Unknown animation "([^"]+)"/);
      if (!bad || !clips.includes(bad[1])) { process.stderr.write(text); throw new Error(`ara3d export failed for ${name}.`); }
      console.log(`  (skipping unknown clip "${bad[1]}")`);
      unknown.add(bad[1]);
      clips.splice(clips.indexOf(bad[1]), 1);
    }
  }
  const glbs = readdirSync(tmp).filter((f) => f.endsWith('.glb')).map((f) => join(tmp, f));
  if (!glbs.length) throw new Error(`No GLB was written for ${name}.`);
  glbs.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  const rig = join(rigDir, `${name}.glb`);
  renameSync(glbs[0], rig);
  rmSync(tmp, { recursive: true, force: true });
  return rig;
}

// Blender as a Python module (pip install bpy); BLENDER_PYTHON points at its interpreter.
const blenderPython = process.env.BLENDER_PYTHON || 'python3';

async function build(name, rig) {
  const role = CAST[name];
  const built = join(builtDir, `${name}.glb`);
  const t0 = Date.now();
  if (!packOnly) {
    try {
      const r = await run(blenderPython, [join(root, 'scripts', 'blender', 'figure', 'figure.py'), name, rig, built], opts);
      writeFileSync(join(builtDir, `${name}.log`), r.stdout + r.stderr);
    } catch (e) {
      writeFileSync(join(builtDir, `${name}.log`), `${e.stdout || ''}${e.stderr || ''}`);
      console.log(`  ${name} FAILED in Blender: see .cache/fig/${name}.log`);
      return;
    }
  }
  // For the web: WebP textures, meshopt geometry and animation, keyframes
  // resampled. Materials and meshes keep their names (the game finishes and
  // swaps parts by them).
  const lean = join(builtDir, `${name}.lean.glb`);
  const file = join(out, `${name}.glb`);
  const size = role.main ? '2048' : '1024';
  const trimmed = join(builtDir, `${name}.trim.glb`);
  trimClips(built, trimmed);
  await run('npx', ['--yes', GLTF, 'optimize', trimmed, lean, '--compress', 'false', '--texture-compress', 'webp', '--texture-size', size,
    '--palette', 'false', '--join', 'false', '--flatten', 'false', '--instance', 'false', '--simplify', 'false', '--prune-attributes', 'false'], opts);
  // The hair sheet is mostly fine noise: it takes far less with nothing to see.
  await run('npx', ['--yes', GLTF, 'webp', lean, lean, '--pattern', '*hair*', '--quality', role.main ? '45' : '40', '--effort', '80'], opts);
  // Every part shares one skin, so they must share one quantization grid.
  await run('npx', ['--yes', GLTF, 'meshopt', lean, file, '--quantization-volume', 'scene', '--quantize-texcoord', '14'], opts);
  rmSync(lean);
  rmSync(trimmed);
  console.log(`  ${name} -> public/characters/${name}.glb (${Math.round(statSync(file).size / 1024)} KB, ${Math.round((Date.now() - t0) / 1000)} s)`);
}

/**
 * Drop the animation channels that say nothing: those of the soft bones of
 * cloth and hair (the game moves them, and throws their tracks away), and any
 * channel that holds its bone at rest the whole clip through (three.js fills
 * a bone no clip moves with its rest pose). Each channel costs its sampler and
 * two accessors in the JSON, which otherwise outweighs the rest of the file.
 */
function trimClips(src, dst) {
  const b = readFileSync(src);
  const n = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + n).toString());
  const binStart = 20 + n + 8;
  const read = (a) => {
    const acc = j.accessors[a], v = j.bufferViews[acc.bufferView];
    const k = { SCALAR: 1, VEC3: 3, VEC4: 4 }[acc.type];
    if (acc.componentType !== 5126 || (v.byteStride && v.byteStride !== k * 4)) return null;
    const off = binStart + (v.byteOffset || 0) + (acc.byteOffset || 0);
    return new Float32Array(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + acc.count * k * 4));
  };
  const rest = (node, path) => node[path] || (path === 'rotation' ? [0, 0, 0, 1] : path === 'scale' ? [1, 1, 1] : [0, 0, 0]);
  let before = 0, after = 0;
  for (const an of j.animations) {
    const keep = [];
    for (const c of an.channels) {
      before++;
      const node = j.nodes[c.target.node];
      if ((node.name || '').startsWith('soft')) continue;
      const out = read(an.samplers[c.sampler].output);
      if (out) {
        const r = rest(node, c.target.path), k = r.length;
        let still = true;
        for (let i = 0; i < out.length && still; i++) {
          let d = Math.abs(out[i] - r[i % k]);
          if (k === 4 && i % 4 === 0) { // q and -q are one rotation
            let e = 0;
            for (let m = 0; m < 4; m++) e = Math.max(e, Math.abs(out[i + m] + r[m]));
            d = Math.min(Math.max(...[0, 1, 2, 3].map((m) => Math.abs(out[i + m] - r[m]))), e);
            i += 3;
          }
          if (d > 1e-4) still = false;
        }
        if (still) continue;
      }
      keep.push(c);
    }
    const used = [...new Set(keep.map((c) => c.sampler))];
    const remap = new Map(used.map((s, i) => [s, i]));
    an.samplers = used.map((s) => an.samplers[s]);
    an.channels = keep.map((c) => ({ ...c, sampler: remap.get(c.sampler) }));
    after += keep.length;
  }
  const json = Buffer.from(JSON.stringify(j));
  const pad = Buffer.alloc((4 - (json.length % 4)) % 4, 0x20);
  const rest_ = b.subarray(20 + n);
  const head = Buffer.alloc(20);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + json.length + pad.length + rest_.length, 8);
  head.writeUInt32LE(json.length + pad.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  writeFileSync(dst, Buffer.concat([head, json, pad, rest_]));
  return [before, after];
}

/** The glTF JSON of a GLB. */
function gltfJSON(file) {
  const b = readFileSync(file);
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
}

/** Height of a figure standing in its bind pose: the top of its head bone. */
function bindHeight(j) {
  const kids = new Map();
  j.nodes.forEach((n, i) => (n.children || []).forEach((c) => kids.set(c, i)));
  const world = (i) => {
    const chain = [];
    for (let k = i; k !== undefined; k = kids.get(k)) chain.unshift(j.nodes[k]);
    let m = [1, 0, 0, 0, 1, 0, 0, 0, 1], p = [0, 0, 0], s = [1, 1, 1];
    for (const n of chain) {
      const t = n.translation || [0, 0, 0], q = n.rotation || [0, 0, 0, 1], sc = n.scale || [1, 1, 1];
      const v = [t[0] * s[0], t[1] * s[1], t[2] * s[2]];
      p = [p[0] + m[0] * v[0] + m[1] * v[1] + m[2] * v[2], p[1] + m[3] * v[0] + m[4] * v[1] + m[5] * v[2], p[2] + m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
      const [x, y, z, w] = q;
      const r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
      const mm = new Array(9).fill(0);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) mm[a * 3 + b] += m[a * 3 + c] * r[c * 3 + b];
      m = mm; s = [s[0] * sc[0], s[1] * sc[1], s[2] * sc[2]];
    }
    return p;
  };
  const top = j.nodes.findIndex((n) => /HeadTop_End$/.test(n.name || ''));
  const head = j.nodes.findIndex((n) => /(^|:)Head$/.test(n.name || ''));
  if (top >= 0) return world(top)[1];
  return head >= 0 ? world(head)[1] + 0.12 : 1.7;
}

/** public/characters/index.json: what exists, how tall, and its clips. */
function writeIndex() {
  const index = {};
  for (const [name, role] of Object.entries(CAST)) {
    const file = join(out, `${name}.glb`);
    if (!existsSync(file)) continue;
    const j = gltfJSON(file);
    index[name] = {
      file: `${name}.glb`,
      height: Math.round(bindHeight(j) * (role.scale ?? 1) * 100) / 100,
      scale: role.scale ?? 1,
      child: Boolean(role.child) || (role.body.ageYears ?? 99) < 16,
      gender: role.body.gender >= 0.5 ? 'm' : 'f',
      clips: (j.animations || []).map((a) => a.name),
      meshes: j.meshes.map((m) => m.name),
      kb: Math.round(statSync(file).size / 1024),
    };
  }
  writeFileSync(join(out, 'index.json'), `${JSON.stringify(index, null, 1)}\n`);
  console.log(`  index.json: ${Object.keys(index).length} figures`);
}

if (indexOnly) { writeIndex(); process.exit(0); }

// In the order asked for, so the most seen can be built first.
const names = only.length ? [...new Set(only)] : Object.keys(CAST);
for (const n of only) if (!CAST[n]) throw new Error(`No one called ${n} in the cast.`);
// Each figure takes a minute or two on one core; the machine is shared.
const queue = [...names];
await Promise.all(Array.from({ length: jobs }, async () => {
  while (queue.length) {
    const n = queue.shift(), cached = join(rigDir, `${n}.glb`);
    let rig = cached;
    if (!(reuseRigs && existsSync(cached))) {
      try { rig = await exportRig(n, CAST[n]); } catch (e) { console.log(`  ${n}: ${e.message}`); continue; }
    }
    if (!rigsOnly) await build(n, rig);
  }
}));
if (!rigsOnly) writeIndex();
