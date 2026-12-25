// The world's models and textures, all made in Blender (scripts/blender/world):
//   sheet    one 2048 texture sheet of carved walls, friezes, roofs and metals
//   parts    domes, kiosks, towers, arches, weapons, wearing that sheet
//   nature   trees, rocks and lotuses, with their own bark-and-leaf sheet
//   village  the villages' sheet of photographed thatch, mud, timber and brick
//            (Poly Haven, CC0) and the village pieces that wear it
// Load them once before building the world; then `assets.part(name)` is ready.

import * as THREE from 'three';
import { loadGLB } from '../player/character.js';
import TILES from './tiles.json';
import VTILES from './village_tiles.json';
import { loadLand } from './terrain.js';
import { groundMaps } from '../render/paint.js';
import { lendPictures } from '../render/lean.js';

export const assets = { parts: new Map(), villageParts: new Map(), nature: new Map(), sheet: null, village: null, leaves: null, mats: null };

/** Pixel rectangle and true size of a sheet tile, as [u0, v0, u1, v1, w, h]. */
export const tiles = Object.fromEntries(Object.entries(TILES.tiles).map(([k, [x, y, w, h, mw, mh]]) => {
  const s = TILES.size;
  return [k, [x / s, y / s, (x + w) / s, (y + h) / s, mw, mh]];
}));

/** The same for the villages' sheet. */
export const vtiles = Object.fromEntries(Object.entries(VTILES.tiles).map(([k, [x, y, w, h, mw, mh]]) => {
  const s = VTILES.size;
  return [k, [x / s, y / s, (x + w) / s, (y + h) / s, mw, mh]];
}));

/** One texture; `half` drops it to half size, for devices short of memory. */
async function texture(url, srgb, half) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const blob = await res.blob();
  const opts = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
  let img = await createImageBitmap(blob, opts);
  if (half) {
    const whole = img;
    img = await createImageBitmap(whole, { ...opts, resizeWidth: whole.width >> 1, resizeHeight: whole.height >> 1, resizeQuality: 'medium' });
    whole.close();
  }
  const t = new THREE.Texture(img);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = half ? 2 : 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  lendPictures([t]);
  return t;
}

/** A strip of square surfaces, one above another, as a layered texture. */
async function layers(url, srgb, half) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const img = await createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const n = half ? img.width >> 1 : img.width, k = Math.round(img.height / img.width);
  const c = document.createElement('canvas');
  c.width = n; c.height = n * k;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, n, n * k);
  img.close();
  const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, n, n * k).data.buffer), n, n, k);
  c.width = c.height = 0;
  t.format = THREE.RGBAFormat;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = half ? 2 : 8;
  t.needsUpdate = true;
  lendPictures([t]);
  return t;
}

/** The worn mountains, needed before the land is built. */
export async function loadLandFile(base) {
  const res = await fetch(`${base}world/land.bin`);
  if (!res.ok) throw new Error(`land.bin: ${res.status}`);
  loadLand(await res.arrayBuffer());
}

/** Geometry of every mesh in a GLB by name, its node transform applied. */
async function meshes(url, into) {
  const gltf = await loadGLB(url, true);
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const src = o.geometry, g = new THREE.BufferGeometry();
    // Meshopt files store small integers: widen them once, then transform.
    for (const [name, size, as] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 0], ['uv1', 1, 'metal']]) {
      const a = src.attributes[name];
      if (!a) continue;
      const n = size || a.itemSize, out = new Float32Array(a.count * n);
      for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = a.getComponent(i, k);
      g.setAttribute(as ?? name, new THREE.BufferAttribute(out, n));
    }
    g.setIndex(src.index);
    g.applyMatrix4(o.matrixWorld);
    into.set(o.name, g);
  });
}

export async function loadAssets(base, { half = false } = {}) {
  const u = (f) => `${base}world/${f}`;
  const [color, normal, surface, lc, ln, gc, gn, vc, vn, vs] = await Promise.all([
    texture(u('sheet_color.webp'), true, half), texture(u('sheet_normal.webp'), false, half), texture(u('sheet_surface.webp'), false, half),
    texture(u('nature_color.webp'), true, half), texture(u('nature_normal.webp'), false, half),
    layers(u('ground_color.webp'), true, half), half ? null : layers(u('ground_normal.webp'), false, half),
    texture(u('village_color.webp'), true, half), texture(u('village_normal.webp'), false, half), texture(u('village_surface.webp'), false, half),
    texture(u('impostor_color.webp'), true, half).then((t) => { assets.impostor = t; }),
    meshes(u('parts.glb'), assets.parts), meshes(u('nature.glb'), assets.nature), meshes(u('village.glb'), assets.villageParts),
  ]);
  assets.sheet = { color, normal, surface };
  assets.village = { color: vc, normal: vn, surface: vs };
  assets.leaves = { color: lc, normal: ln };
  groundMaps.color.value = gc;
  groundMaps.normal.value = gn;
  return assets;
}
