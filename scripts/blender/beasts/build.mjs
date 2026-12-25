// Build the beasts: sculpt, rig and animate each in Blender (build.py), then
// make it lean for the web (WebP textures, meshopt geometry and animation),
// and describe it in public/beasts/index.json.
//
//   node scripts/blender/beasts/build.mjs [rig ...]        (all by default)
//
// BLENDER_PY: a Python with the bpy module (default: python3). JOBS: how many
// Blender builds at once (default 2). WORK: scratch directory.

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const out = join(root, 'public', 'beasts');
const work = process.env.WORK || join(root, 'node_modules', '.cache', 'beasts');
const py = process.env.BLENDER_PY || 'python3';
const jobs = Number(process.env.JOBS || 2);
const GLTF = '@gltf-transform/cli@4.5.1';

export const RIGS = ['kaliya', 'bakasura', 'aghasura_head', 'dhenuka', 'arista', 'kesi', 'vatsasura', 'trinavarta', 'kuvalayapida', 'airavata', 'surabhi', 'hamsa', 'garuda'];
// Display names, with IAST diacritics.
const NAMES = {
  kaliya: 'Kāliya', bakasura: 'Bakāsura', aghasura_head: 'Aghāsura', dhenuka: 'Dhenuka', arista: 'Ariṣṭa', kesi: 'Keśī',
  vatsasura: 'Vatsāsura', trinavarta: 'Tṛṇāvarta', kuvalayapida: 'Kuvalayāpīḍa', airavata: 'Airāvata', surabhi: 'Surabhi', hamsa: 'Haṁsa', garuda: 'Garuḍa',
};

function run(cmd, args, opts = {}) {
  return new Promise((res, rej) => {
    let text = '';
    const p = spawn(cmd, args, { cwd: opts.cwd || root, env: process.env });
    p.stdout.on('data', (d) => { text += d; if (opts.echo) process.stdout.write(d); });
    p.stderr.on('data', (d) => { text += d; });
    p.on('close', (code) => (code === 0 ? res(text) : rej(new Error(`${cmd} ${args.join(' ')} failed (${code})\n${text.slice(-3000)}`))));
  });
}

async function one(rig) {
  mkdirSync(join(work, 'raw'), { recursive: true });
  const raw = join(work, 'raw', `${rig}.glb`);
  const lean = join(work, 'raw', `${rig}.lean.glb`);
  const file = join(out, `${rig}.glb`);
  const t0 = Date.now();
  const log = await run(py, [join(here, 'build.py'), rig, raw, join(work, rig)]);
  writeFileSync(join(work, `${rig}.log`), log);
  const line = log.split('\n').find((l) => l.startsWith('BEAST '));
  if (!line) throw new Error(`${rig}: no result\n${log.slice(-2000)}`);
  const info = JSON.parse(line.slice(6));
  await run('npx', ['--yes', GLTF, 'optimize', raw, lean, '--compress', 'false', '--texture-compress', 'webp', '--texture-size', '2048',
    '--palette', 'false', '--join', 'false', '--flatten', 'false', '--instance', 'false', '--simplify', 'false', '--prune-attributes', 'false', '--weld', 'false']);
  await run('npx', ['--yes', GLTF, 'meshopt', lean, file, '--quantize-texcoord', '14', '--quantize-position', '14']);
  info.file = `${rig}.glb`;
  info.bytes = statSync(file).size;
  info.name = NAMES[rig] || rig;
  console.log(`${rig}: ${(info.bytes / 1024 / 1024).toFixed(2)} MB, ${Object.keys(info.clips).join(' ')} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  return info;
}

async function main() {
  const want = process.argv.slice(2).length ? process.argv.slice(2) : RIGS;
  mkdirSync(out, { recursive: true });
  const idx = join(out, 'index.json');
  const manifest = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8')) : {};
  const queue = [...want];
  const save = () => {
    const sorted = {};
    for (const k of RIGS) if (manifest[k]) sorted[k] = manifest[k]; // rigs no longer built drop out
    writeFileSync(idx, JSON.stringify(sorted, null, 1) + '\n');
  };
  let failed = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => {
    while (queue.length) {
      const rig = queue.shift();
      try {
        const info = await one(rig);
        const { rig: _r, ...rest } = info;
        manifest[rig] = rest;
        save();
      } catch (e) {
        failed++;
        console.error(String(e.message || e));
      }
    }
  }));
  if (failed) process.exit(1);
}

main();
