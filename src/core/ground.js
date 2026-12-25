// The land as the engine sees it, whichever world is loaded: the height of
// the ground, its slope, the water level and the solid things on it. The
// world (src/world/vraja.js, or the fallback) fills this in at boot; the
// player, the camera, the cast and the director only ever ask it.

import * as THREE from 'three';

const NOTHING = {
  resolveSphere: () => [], floorAt: () => -Infinity, raycast: () => null, within: () => null, near: (x, z, r, out = []) => ((out.length = 0), out),
};

export const ground = {
  heightAt: (x, z) => 0,
  normalAt: (x, z, out = new THREE.Vector3()) => out.set(0, 1, 0),
  /** The water surface over (x, z), or -Infinity where there is none. */
  waterAt: (x, z) => -Infinity,
  collider: NOTHING,
  /** Ground under (x, z) as something standing at height y would find it. */
  floor(x, z, y = 1e4) {
    return Math.max(this.heightAt(x, z), this.collider.floorAt(x, z, y));
  },
};

/** Point the engine at a world. Only the given fields change. */
export function setGround(w) {
  for (const k of ['heightAt', 'normalAt', 'waterAt', 'collider']) if (w[k]) ground[k] = w[k];
}
