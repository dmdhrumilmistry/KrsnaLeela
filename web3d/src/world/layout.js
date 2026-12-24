// Spatial layout for the Vraja vertical slice (coordinates in meters).

export const WORLD = {
  half: 185, // terrain spans [-185, +185] in X and Z (370m x 370m)
  seg: 192,
};

export const WATER_Y = -0.35;

export const GOKULA = {
  x: 0,
  z: 0,
  r: 26,
  y: 1.6,
};

export const COW_PEN = {
  x: -14,
  z: 10,
  w: 14,
  d: 12,
};

export const GROVE = {
  x: 34,
  z: 18,
  r: 28,
};

export const GOVARDHANA = {
  x: -58,
  z: -62,
  r: 56,
  h: 26,
  summitR: 13,
};

export const SHRINE = {
  x: GOVARDHANA.x,
  z: GOVARDHANA.z,
};

export const GHAT = {
  x: 8,
  z: 42,
};

// Gentle winding S-curve centerline for the sacred Yamuna river.
export function riverCenterZ(x) {
  return 54 + Math.sin(x * 0.032) * 14 + Math.cos(x * 0.017 - 0.5) * 6;
}

export function riverHalfWidth(x) {
  return 13.5 + Math.sin(x * 0.048 + 1.1) * 2.5;
}

// 3 wandering calves hidden around Vrndavana grove & riverbanks for Quest 1.
export const CALF_SPAWNS = [
  { name: 'Nandini', x: 26, z: 22 },
  { name: 'Kapila', x: 42, z: 10 },
  { name: 'Shyama', x: 18, z: 33 },
];

// Golden trail rings leading gently from Gokula up Govardhana Hill for Quest 2.
export const HILL_RINGS = [
  { x: -18, z: -18 },
  { x: -28, z: -34 },
  { x: -38, z: -46 },
  { x: -49, z: -54 },
  { x: GOVARDHANA.x, z: GOVARDHANA.z },
];
