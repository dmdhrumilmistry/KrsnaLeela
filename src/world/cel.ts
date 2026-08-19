import {
  Color,
  DataTexture,
  NearestFilter,
  RedFormat,
  type Texture,
  UnsignedByteType,
} from 'three';
import { MeshToonNodeMaterial } from 'three/webgpu';
import { shadeOf } from './palette';

/**
 * Cel shading.
 *
 * The look in the reference art is two flat tones per surface with a hard
 * terminator between them, and no specular anywhere. That is exactly what a
 * toon material with a stepped gradient map gives: incoming light is still
 * computed properly -- real directional light, real shadow maps -- but the
 * result is quantised through a lookup instead of being shaded smoothly.
 *
 * Doing it this way rather than with a hand-written unlit shader matters,
 * because it keeps cast shadows, and shadows are most of what tells you where
 * something is standing in a flat-filled image.
 *
 * The gradient texture is one pixel tall and filtered with NearestFilter. Any
 * smoothing at all and the terminator turns into a gradient, which is the one
 * thing this style cannot have.
 */

const gradients = new Map<string, Texture>();

/**
 * A stepped lighting ramp.
 *
 * @param bands How many flat tones. Two is the reference look; three is used
 *   for large surfaces like terrain, where a single terminator across a whole
 *   hillside reads as a hard seam.
 * @param terminator Where the light-to-shade break sits, 0..1. Pushed past the
 *   middle so surfaces read as lit with a shadow, not half-and-half.
 */
export function gradientMap(bands = 2, terminator = 0.55): Texture {
  const key = `${bands}:${terminator}`;
  const hit = gradients.get(key);
  if (hit) return hit;

  const width = 64;
  const data = new Uint8Array(width);
  for (let i = 0; i < width; i += 1) {
    const t = i / (width - 1);
    // Remap so the break lands on `terminator`, then quantise.
    const shifted = t < terminator
      ? (t / terminator) * 0.5
      : 0.5 + ((t - terminator) / (1 - terminator)) * 0.5;
    const band = Math.min(bands - 1, Math.floor(shifted * bands));
    data[i] = Math.round((band / (bands - 1)) * 255);
  }

  const texture = new DataTexture(data, width, 1, RedFormat, UnsignedByteType);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  gradients.set(key, texture);
  return texture;
}

export interface CelOptions {
  colour: number;
  /** Second tone. Derived from the fill if omitted. */
  shade?: number;
  bands?: number;
  terminator?: number;
  /** Self-lit surfaces: fire, lamps, the flute's glow. */
  emissive?: number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  /**
   * Accepted and ignored: node toon materials expose no flatShading. A faceted
   * read comes from the geometry's own normals instead.
   */
  flat?: boolean;
  /** Draw the inside rather than the outside, for interiors. */
  backSide?: boolean;
  /**
   * Multiply the fill by the mesh's vertex colours.
   *
   * Baked meshes carry an occlusion term there, computed by raycasting at build
   * time. Without this flag the attribute is simply ignored and the bake is
   * wasted, so it is opt-in per material rather than global -- most geometry has
   * no colour attribute at all.
   */
  vertexColours?: boolean;
}

const materials = new Map<string, MeshToonNodeMaterial>();

/**
 * A cel-shaded material, cached by its options.
 *
 * The shade colour is fed in as the material's own colour multiplier band via
 * the gradient; the fill is the base colour. Two flat tones, hard break, no
 * highlight.
 */
export function cel(opts: CelOptions): MeshToonNodeMaterial {
  const shade = opts.shade ?? shadeOf(opts.colour);
  const bands = opts.bands ?? 2;
  const terminator = opts.terminator ?? 0.55;

  const key = [
    opts.colour, shade, bands, terminator,
    opts.emissive ?? -1, opts.emissiveIntensity ?? 1,
    opts.transparent ? 1 : 0, opts.opacity ?? 1,
    opts.backSide ? 1 : 0,
    opts.vertexColours ? 1 : 0,
  ].join(':');

  const hit = materials.get(key);
  if (hit) return hit;

  const material = new MeshToonNodeMaterial();
  material.color = new Color(opts.colour);
  material.gradientMap = gradientMap(bands, terminator);
  material.transparent = opts.transparent ?? false;
  material.opacity = opts.opacity ?? 1;
  if (opts.vertexColours) material.vertexColors = true;
  if (opts.backSide) material.side = 1;

  if (opts.emissive !== undefined) {
    material.emissive = new Color(opts.emissive);
    material.emissiveIntensity = opts.emissiveIntensity ?? 1;
  }

  materials.set(key, material);
  return material;
}

/** Frees every cached cel material and gradient. */
export function disposeCel(): void {
  for (const m of materials.values()) m.dispose();
  for (const t of gradients.values()) t.dispose();
  materials.clear();
  gradients.clear();
}
