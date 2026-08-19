import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  type Material,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TorusGeometry,
} from 'three';
import type { MeshToonNodeMaterial } from 'three/webgpu';
import { cel } from '../world/cel';

/**
 * Shared, cached procedural resources.
 *
 * Every mesh in the game is built from primitives here and every texture is
 * painted into a canvas at boot -- there are no binary assets in this repo. The
 * cache matters more than it looks: a pasture instances the same calf a hundred
 * times and a retry rebuilds a level from scratch, so geometry and materials are
 * kept keyed by shape rather than reallocated per object.
 *
 * Cached entries outlive individual scenes, so `SceneBase.dispose` must not free
 * them -- use `Factory.disposeAll` at teardown instead.
 */
class FactoryCache {
  private readonly geometries = new Map<string, BufferGeometry>();
  private readonly materials = new Map<string, Material>();
  private readonly textures = new Map<string, Texture>();

  geometry<T extends BufferGeometry>(key: string, build: () => T): T {
    const hit = this.geometries.get(key);
    if (hit) return hit as T;
    const made = build();
    this.geometries.set(key, made);
    return made;
  }

  material<T extends Material>(key: string, build: () => T): T {
    const hit = this.materials.get(key);
    if (hit) return hit as T;
    const made = build();
    this.materials.set(key, made);
    return made;
  }

  texture(key: string, build: () => Texture): Texture {
    const hit = this.textures.get(key);
    if (hit) return hit;
    const made = build();
    this.textures.set(key, made);
    return made;
  }

  disposeAll(): void {
    for (const g of this.geometries.values()) g.dispose();
    for (const m of this.materials.values()) m.dispose();
    for (const t of this.textures.values()) t.dispose();
    this.geometries.clear();
    this.materials.clear();
    this.textures.clear();
  }
}

export const Factory = new FactoryCache();

/* ------------------------------------------------------------------ shapes */

export const box = (w: number, h: number, d: number): BoxGeometry =>
  Factory.geometry(`box:${w},${h},${d}`, () => new BoxGeometry(w, h, d));

export const sphere = (r: number, seg = 16): SphereGeometry =>
  Factory.geometry(`sph:${r},${seg}`, () => new SphereGeometry(r, seg, Math.max(8, seg / 2)));

export const capsule = (r: number, len: number, seg = 10): CapsuleGeometry =>
  Factory.geometry(`cap:${r},${len},${seg}`, () => new CapsuleGeometry(r, len, 4, seg));

export const cylinder = (rt: number, rb: number, h: number, seg = 12): CylinderGeometry =>
  Factory.geometry(`cyl:${rt},${rb},${h},${seg}`, () => new CylinderGeometry(rt, rb, h, seg));

export const cone = (r: number, h: number, seg = 12): ConeGeometry =>
  Factory.geometry(`con:${r},${h},${seg}`, () => new ConeGeometry(r, h, seg));

export const torus = (r: number, tube: number, seg = 16, rings = 32): TorusGeometry =>
  Factory.geometry(`tor:${r},${tube},${seg},${rings}`, () => new TorusGeometry(r, tube, seg, rings));

/** Faceted blob -- rocks, hills, fruit, anything that should not read as a sphere. */
export const rock = (r: number, detail = 1): IcosahedronGeometry =>
  Factory.geometry(`ico:${r},${detail}`, () => {
    const geo = new IcosahedronGeometry(r, detail);
    const pos = geo.attributes.position;
    // Deterministic jitter: a hash of the vertex index, not Math.random, so the
    // same rock is the same shape across reloads and across the two backends.
    for (let i = 0; i < pos.count; i += 1) {
      const h = Math.sin(i * 12.9898) * 43758.5453;
      const n = 1 + ((h - Math.floor(h)) - 0.5) * 0.34;
      pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * n, pos.getZ(i) * n);
    }
    geo.computeVertexNormals();
    return geo;
  });

/* --------------------------------------------------------------- materials */

export interface MatOptions {
  colour: number;
  /** Second cel tone. Derived from `colour` if omitted. */
  shade?: number;
  /** Flat tones in the ramp. Two is the house style. */
  bands?: number;
  /** Where the light-to-shade break sits, 0..1. */
  terminator?: number;
  emissive?: number;
  emissiveIntensity?: number;
  flat?: boolean;
  transparent?: boolean;
  opacity?: number;
  /** Multiply the fill by baked vertex-colour occlusion. */
  vertexColours?: boolean;
  /** Accepted for call-site compatibility; a cel surface has no specular. */
  roughness?: number;
  metalness?: number;
}

/**
 * The game's one surface material.
 *
 * Everything goes through here, which is why switching the art direction to
 * cel shading was a change to this function rather than to every call site.
 * `roughness` and `metalness` are still accepted and deliberately ignored: a
 * cel surface has no specular response, so there is nothing for them to mean,
 * and dropping them from the signature would churn a hundred call sites to say
 * the same thing.
 */
export function mat(opts: MatOptions): MeshToonNodeMaterial {
  return cel({
    colour: opts.colour,
    bands: opts.bands,
    terminator: opts.terminator,
    shade: opts.shade,
    emissive: opts.emissive,
    emissiveIntensity: opts.emissiveIntensity,
    transparent: opts.transparent,
    opacity: opts.opacity,
    flat: opts.flat,
    vertexColours: opts.vertexColours,
  });
}

/* ---------------------------------------------------------------- textures */

function paint(key: string, size: number, draw: (c: CanvasRenderingContext2D, s: number) => void): Texture {
  return Factory.texture(key, () => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const c = canvas.getContext('2d');
    if (c) draw(c, size);
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
    return tex;
  });
}

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

/** Value-noise mottling, for ground and bark. */
export function mottle(base: number, accent: number, scale = 6): Texture {
  return paint(`mottle:${base}:${accent}:${scale}`, 256, (c, s) => {
    c.fillStyle = hex(base);
    c.fillRect(0, 0, s, s);
    c.fillStyle = hex(accent);
    const cell = s / scale;
    for (let y = 0; y < scale; y += 1) {
      for (let x = 0; x < scale; x += 1) {
        // Hashed, not random: the texture must be identical every load.
        const h = Math.sin((x * 127.1 + y * 311.7) * 0.577) * 43758.5453;
        const f = h - Math.floor(h);
        c.globalAlpha = 0.02 + f * 0.05;
        c.beginPath();
        c.arc((x + f) * cell, (y + (1 - f)) * cell, cell * (0.4 + f * 0.5), 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  });
}

/** Radial soft dot -- particle sprites, glows, lamp haloes. */
export function glow(colour: number): Texture {
  return paint(`glow:${colour}`, 128, (c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, hex(colour));
    g.addColorStop(0.35, `${hex(colour)}b0`);
    g.addColorStop(1, `${hex(colour)}00`);
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
  });
}

/** Peacock-feather eye, used on Krsna's crown and as a decorative motif. */
export function feather(): Texture {
  return paint('feather', 128, (c, s) => {
    c.clearRect(0, 0, s, s);
    const rings: Array<[number, string]> = [
      [0.44, '#0c4a4a'],
      [0.33, '#147a7a'],
      [0.22, '#f2c14e'],
      [0.12, '#23150c'],
    ];
    for (const [r, colour] of rings) {
      c.fillStyle = colour;
      c.beginPath();
      c.ellipse(s / 2, s / 2, s * r * 0.8, s * r, 0, 0, Math.PI * 2);
      c.fill();
    }
  });
}
