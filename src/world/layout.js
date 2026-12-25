// Where things are in Vraja. North is -Z, east is +X. Units are metres.
//
// The Yamunā flows from north to south through the middle of the map. On its
// west bank, from north to south: Kāliya's pool, the rāsa sands, Vṛndāvana and
// its ghāṭ, the pastures; Govardhana stands alone to the west, Tālavana's palms
// to the south-west, and Mathurā downstream on the west bank. Gokula
// (Mahāvana) is on the east bank. The remote sets (Dvārakā on the western sea,
// Kurukṣetra, the battlefield, heaven, Jāmbavān's cave, the royal hall) lie far
// outside the map on the same ground, so no place needs a loading screen.

import { clamp, smoothstep } from '../core/math.js';

/** The level of the Yamunā and of the western sea. */
export const SEA = 0;
export const WATER_Y = 0;

/** The main map, Vraja (water depth and the map are baked over this square). */
export const WORLD = { size: 4800, cx: 0, cz: 0 };
/** All the ground there is, remote sets included. */
export const EARTH = { size: 20000, cx: 0, cz: 0 };

// -- the Yamunā --------------------------------------------------------------

// The middle of the stream, north to south, [x, z]. Always running south, so
// the stream is a function of z.
const WAY = [
  [150, -3200], [140, -2600], [95, -2150], [40, -1850], [8, -1620], [22, -1420], [68, -1220],
  [108, -1000], [112, -800], [82, -600], [38, -380], [36, -120], [80, 120], [150, 330],
  [192, 520], [170, 760], [110, 960], [46, 1160], [26, 1360], [62, 1600], [140, 1900],
  [182, 2300], [150, 2800], [120, 3400],
];
// Half the width of the stream along it, [z, half width].
const WIDE = [[-3200, 40], [-1900, 38], [-1620, 34], [-1250, 36], [-900, 33], [-500, 36], [0, 38], [500, 42], [1000, 38], [1400, 40], [2200, 44], [3400, 46]];

// Sampled every metre of z, smoothly (Catmull-Rom), for quick lookups.
const Z0 = WAY[0][1], Z1 = WAY[WAY.length - 1][1];
const XS = new Float32Array(Z1 - Z0 + 1), SL = new Float32Array(Z1 - Z0 + 1), HW = new Float32Array(Z1 - Z0 + 1);
{
  for (let k = 0; k < WAY.length - 1; k++) {
    const p0 = WAY[Math.max(0, k - 1)], p1 = WAY[k], p2 = WAY[k + 1], p3 = WAY[Math.min(WAY.length - 1, k + 2)];
    for (let z = p1[1]; z <= p2[1]; z++) {
      // Solve for the curve's own parameter by z (it runs south throughout).
      let t = (z - p1[1]) / (p2[1] - p1[1]);
      for (let it = 0; it < 4; it++) {
        const cz = cr(p0[1], p1[1], p2[1], p3[1], t), dz = crd(p0[1], p1[1], p2[1], p3[1], t);
        t = clamp(t - (cz - z) / (dz || 1), 0, 1);
      }
      XS[z - Z0] = cr(p0[0], p1[0], p2[0], p3[0], t);
    }
  }
  for (let i = 0; i < XS.length; i++) SL[i] = (XS[Math.min(XS.length - 1, i + 1)] - XS[Math.max(0, i - 1)]) / 2;
  for (let i = 0; i < HW.length; i++) {
    const z = Z0 + i;
    let k = 0;
    while (k < WIDE.length - 2 && WIDE[k + 1][0] < z) k++;
    const [za, a] = WIDE[k], [zb, b] = WIDE[k + 1];
    HW[i] = a + (b - a) * smoothstep(za, zb, z);
  }
}
function cr(a, b, c, d, t) { return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
function crd(a, b, c, d, t) { return 0.5 * ((c - a) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (3 * b - a - 3 * c + d) * t * t); }

const at = (z) => clamp(Math.round(z - Z0), 0, XS.length - 1);
/** The middle of the stream at z. */
export const riverX = (z) => XS[at(z)];
/** Half the stream's width at z. */
export const riverHalf = (z) => HW[at(z)];
/** How far (x, z) is from the middle of the stream, across it: east is positive. */
export function riverSide(x, z) {
  const i = at(z), s = SL[i];
  return (x - XS[i]) / Math.sqrt(1 + s * s);
}
/** The way the stream runs at z (a unit [x, z]). */
export function riverDir(z) { const s = SL[at(z)], l = Math.sqrt(1 + s * s); return [s / l, 1 / l]; }
/** A point on a bank: `side` -1 west, 1 east; `out` metres back from the water's edge. */
export function bankPoint(z, side, out = 0) {
  const [dx, dz] = riverDir(z), w = riverHalf(z) + out;
  // Across the stream: east is (dz, -dx).
  return [riverX(z) + side * dz * w, z - side * dx * w];
}

export const YAMUNA = { way: WAY, wide: WIDE, z0: Z0, z1: Z1 };

/** Sand on the inside of the bends, where the stream drops what it carries: [z, side, length, width]. */
export const SANDS = [
  [-2050, 1, 260, 60], [-1700, -1, 160, 34], [-1240, -1, 190, 58], [-940, 1, 240, 70], [-420, 1, 160, 50],
  [80, -1, 260, 64], [600, -1, 220, 70], [1040, 1, 260, 60], [1700, -1, 300, 70], [2300, 1, 260, 60],
];

// -- places on the land ------------------------------------------------------

// Each village sits back from its own bank, facing away from the water; `pad`
// is the level ground it is built on (its own height, the radius).
export const VRINDAVAN = { z: -905, side: -1, back: 38, y: 7.2, pad: 72 };
export const GOKULA = { z: 470, side: 1, back: 38, y: 6.6, pad: 72 };

/** Kāliya's pool: a deep, dark, nearly round bend off the west bank. */
export const KALIYA = { x: -72, z: -1660, r: 85, rz: 1.3, depth: 15 };
/** How far (x, z) is from the middle of Kāliya's oval pool, in metres across it. */
export const kaliyaDist = (x, z) => Math.hypot(x - KALIYA.x, (z - KALIYA.z) / KALIYA.rz);
/** The rāsa sands, by the stream below Vṛndāvana's woods. */
export const RASA = { z: -1235, side: -1 };
/** Vṛndāvana's bathing ghāṭ. */
export const GHAT = { z: -770, side: -1 };
/** The pastures by the river, south of the village. */
export const PASTURE = { z: -430, side: -1 };

/** Govardhana: a long low hill of red-grey rock, alone on the plain. Its long
 * axis runs north-north-east; `yaw` turns it from north. */
export const GOVARDHANA = { x: -1120, z: -380, len: 300, wid: 120, h: 36, yaw: 0.32 };
/** Tālavana, the palm forest. */
export const TALAVANA = { x: -600, z: 190, r: 150 };
/** The deep forest of Bhāṇḍīravana and its clearing. */
export const FOREST = { x: -760, z: -1380, r: 230 };
/** The low hills on the north-western edge (Nandagāon, Barsānā). */
export const HILLS = [
  { x: -1500, z: -1700, r: 320, h: 34 }, { x: -1850, z: -1250, r: 260, h: 26 }, { x: -1180, z: -2050, r: 220, h: 22 },
];

/** Mathurā: the walled city on the west bank downstream. Its main street runs
 * west from the river gate to Kaṁsa's palace. */
export const MATHURA = { x: -170, z: 1265, w: 300, d: 230, y: 9.5, yaw: 0 };

// -- remote sets ---------------------------------------------------------------

/** The coast of the western sea: the land falls into it west of here. */
export const COAST_X = -5600;
export const DVARAKA = { x: -7600, z: 0, r: 420, y: 5.5 };
export const KURUKSHETRA = { x: 0, z: -7400, y: 6, r: 260 };
export const BATTLEFIELD = { x: 3800, z: -7400, y: 8, r: 260 };
export const HEAVEN = { x: 7200, z: -7200, y: 1950, r: 80 };
export const CAVE = { x: 7400, z: 0, y: 12, r: 160 };
export const HALL = { x: 7400, z: 7200, y: 6, r: 90 };

/** Where the land is levelled for building: [x, z, radius, height, edge]. Filled
 * in by places.js with the exact ground it lays out. */
export const PADS = [];

// -- what is left of Laṅkā -------------------------------------------------------
// The engine's own Sundara modules (src/game, src/ui) still import these names
// while the director rewrites them. They are kept far outside Vraja and are not
// built; delete once nothing imports them.
export const LANKA = { x: 9000, z: 9000, islandR: 1, plateauR: 1, plateauY: 0, wallR: 1, moatR0: 1, moatR1: 1, palaceR: 1, gates: [] };
export const GROVE = { x: 9000, z: 9000, r: 1, simshapa: { x: 9000, z: 9000 }, temple: { x: 9000, z: 9000 } };
export const POOLS = [];
export const POOL_DEPTH = 0;
export const TEMPLE_HILL = { x: 9000, z: 9000, r: 1, h: 0 };
export const ARISTA = { x: 9000, z: 9000, r: 1, h: 0 };
export const MAINLAND_Z = 9000;
export const MAHENDRA = { x: 9000, z: 9000, r: 1, h: 0 };
export const MAINAKA = { x: 9000, z: 9000 };
export const SURASA = { x: 9000, z: 9000 };
export const SIMHIKA = { x: 9000, z: 9000 };
export const RISHYAMUKA = { x: 9000, z: 9000, r: 1, h: 0 };
export const PAMPA = { x: 9000, z: 9000, r: 1 };
export const KISHKINDHA = { x: 9000, z: 9000, r: 1, y: 0, gate: 0 };
export const AYODHYA = { x: 9000, z: 9000, r: 1, y: 0 };
export const SARAYU = { w: 1, way: [] };
export const HIMALAYA = { z0: -1e9, z1: -1e9 };
export const OSHADHI = { x: 9000, z: 9000, r: 1, y: 0 };
export const SETU = { x0: 9000, z0: 9000, x1: 9001, z1: 9001, w: 1, y: 0 };
