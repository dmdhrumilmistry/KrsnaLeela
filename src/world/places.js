// Every place the story visits, laid out in the real land.
//
// PLACES[id] = { origin: Vector3, yaw, marks: { name: Vector3 }, camera: { dist,
// pitch }, bounds: radius }. A mark is in the place's own frame: +x to the
// right, +z toward the default camera (so -z is "back", toward the river at a
// bank, toward the hill at Govardhana, toward the throne in a hall), metres.
// To the world: p = origin + rotateY(yaw) * mark (three.js rotation.y).
//
// Heights: a mark with y = 0 stands on whatever is there (ground, a floor, a
// step), found when it is resolved; any other y is exact, measured from
// origin.y (the level ground the place is built on). Marks in water carry the
// height of the water surface (or of a step under it), so they are exact.
//
// `resolveMark(id, at, groundAt)` does all of this, including "mark+dx,dz".

import * as THREE from 'three';
import { ground } from '../core/ground.js';
import { WATER_Y, VRINDAVAN, GOKULA, KALIYA, RASA, GHAT, PASTURE, GOVARDHANA, TALAVANA, FOREST, MATHURA,
  DVARAKA, KURUKSHETRA, BATTLEFIELD, HEAVEN, CAVE, HALL, PADS, bankPoint, riverDir } from './layout.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** The yaw that turns a place's back (-z) to face the world direction (dx, dz). */
const facing = (dx, dz) => Math.atan2(-dx, -dz);

/** A place on a bank of the Yamunā, `back` metres from the water, looking at it. */
function onBank(z, side, back) {
  const [x, zz] = bankPoint(z, side, back), [dx, dz] = riverDir(z);
  // Toward the water: across the stream, against the side.
  return { x, z: zz, yaw: facing(-side * dz, side * dx) };
}

// -- the village (Gokula and Vṛndāvana are laid out alike round Nanda's house) --

const VILLAGE = {
  center: V(0, 0, 0.5), camera: V(-1, 0, 0.5),
  courtyard: V(-1, 0, 0.8), home: V(-7.5, 0, -4.4), door: V(-6, 0, -6.4),
  churn: V(-5.6, 0, -0.9), tulasi: V(-1.5, 0, -2.0), mortar: V(3.0, 0, -1.0),
  butter_pots: V(-8.4, 0, -0.6), cart: V(-11.5, 0, 3.7), cowshed: V(15.5, 0, -1.0),
  pen_gate: V(17, 0, 4.8), twin_trees: V(9.0, 0, -3.4), gate: V(22.5, 0, 6.8),
  path_west: V(-21, 0, 7), path_east: V(21, 0, 7), yard_left: V(-8.4, 0, 2.6),
  yard_right: V(5, 0, 2.2), front: V(0, 0, 7.4), riverside: V(-3, 0, -21),
  // (neighbour: in the lane before her veranda, not under its eave.)
  neighbour: V(6.2, 0, -8.1), neighbour2: V(15.5, 0, -10.8),
  left: V(-12, 0, 5.5), right: V(12, 0, 5.5), back: V(0, 0, -6),
  // Yaśodā's storeroom inside Nanda's house, through its door: the butter hung high in slings.
  storeroom: V(-6, 0, -10.0), storeroom_door: V(-6, 0, -7.2), sikya: V(-6.8, 2.1, -10.7), sikya_low: V(-5.2, 1.9, -10.7),
};
// The village fire, across the lane under the great banyan, with log seats round it.
const FIRE = {
  fire: V(2, 0, 15), teller: V(2, 0, 12.7), seat_l: V(-0.9, 0, 14.4), seat_r: V(4.9, 0, 14.4),
  seat_l2: V(-0.5, 0, 16.9), seat_r2: V(4.5, 0, 16.9), seat_front: V(2, 0, 18.0),
};

// -- where each place stands -----------------------------------------------------

const vr = onBank(VRINDAVAN.z, VRINDAVAN.side, VRINDAVAN.back);
const go = onBank(GOKULA.z, GOKULA.side, GOKULA.back);
const gh = onBank(GHAT.z, GHAT.side, 3);
const ra = onBank(RASA.z, RASA.side, 12);
const pa = onBank(PASTURE.z, PASTURE.side, 13);
// Kāliya's bank: on the far side of the pool from the stream, 4 m from the water.
const ka = (() => {
  const a = 2.55; // west-north-west of the pool's middle
  const x = KALIYA.x + Math.cos(a) * (KALIYA.r + 4), z = KALIYA.z - Math.sin(a) * (KALIYA.r + 4) * KALIYA.rz;
  return { x, z, yaw: facing(KALIYA.x - x, KALIYA.z - z) };
})();
// Govardhana: at the foot of its eastern face, looking at the rock.
const gv = (() => {
  const c = Math.cos(GOVARDHANA.yaw), s = Math.sin(GOVARDHANA.yaw);
  // The long axis runs (s, -c) (north, turned east by yaw); east of it is (c, s).
  const out = GOVARDHANA.wid / 2 + 10;
  return { x: GOVARDHANA.x + c * out, z: GOVARDHANA.z + s * out, yaw: facing(-c, -s) };
})();

/** The levels the places stand on: these are also the pads the land is levelled to. */
const LEVEL = {
  village: [VRINDAVAN.y, GOKULA.y], ghat: 2.2, rasa: 1.35, kaliya: 3.0, pasture: 4.2, govardhana: 11.5,
  talavana: 9.0, forest: 10.5, mathura: MATHURA.y,
};

// Mathurā: a square just inside the river gate, Kaṁsa's fort on its north side.
const MATH = { x: MATHURA.x + MATHURA.w / 2 - 22, z: MATHURA.z, yaw: 0 };
const ARENA = { x: MATHURA.x - 64, z: MATHURA.z + 60, yaw: Math.PI / 2 };
const PRISON = { x: MATHURA.x + 70, z: MATHURA.z - 86, yaw: 0 };

const P = (o, y, marks, camera = { dist: 9, pitch: 0.32 }, bounds = 22) => ({ origin: V(o.x, y, o.z), yaw: o.yaw, marks, camera, bounds });

/** Height of the water surface (or a step under it) in a place's frame. */
const wet = (level, dy = 0) => WATER_Y - level + dy;

export const PLACES = {
  gokula: P(go, GOKULA.y, { ...VILLAGE }, { dist: 10, pitch: 0.3 }, 26),
  vrindavan: P(vr, VRINDAVAN.y, { ...VILLAGE }, { dist: 10, pitch: 0.3 }, 26),
  firelight: P(vr, VRINDAVAN.y, { ...VILLAGE, ...FIRE, center: FIRE.fire.clone().add(V(0, 0, 0.6)), camera: FIRE.fire.clone() }, { dist: 7, pitch: 0.28 }, 12),
  yamuna: P(gh, LEVEL.ghat, {
    center: V(0, 0, 1.5), camera: V(0, 0, 0.5), bank: V(0, 0, 0), kadamba: V(-6.5, 0, 0.3), kadamba_top: V(-7.4, 4.0, -1.9),
    water: V(0, wet(LEVEL.ghat, -0.3), -8), shallows: V(3, wet(LEVEL.ghat, -0.5), -4.6), far_water: V(0, wet(LEVEL.ghat, -0.3), -17),
    left: V(-14, 0, 2.5), right: V(14, 0, 2.5), front: V(0, 0, 6), back: V(0, 0, -2.2), ghat: V(4.5, 0, -1.3),
  }, { dist: 9, pitch: 0.3 }, 22),
  kaliya: P(ka, LEVEL.kaliya, {
    center: V(0, 0, 1.5), camera: V(0, 0, 0.5), bank: V(0, 0, 0.5), kadamba: V(-2.5, 0, -1.6), kadamba_top: V(-2.5, 8.8, -7.1),
    // The leaning kadamba's great limb, out over the water: where he climbs on, and its end, where he leaps from.
    branch_root: V(-2.5, 4.5, -4.8), branch: V(-2.5, 5.0, -11.4), below_branch: V(-2.5, wet(LEVEL.kaliya, -0.3), -12.6),
    pool: V(1, wet(LEVEL.kaliya, -0.3), -14), pool_near: V(0.5, wet(LEVEL.kaliya, -0.2), -8), left: V(-11, 0, 2.5), right: V(11, 0, 2.5),
    front: V(0, 0, 5.5), back: V(0, 0, -2.5), water: V(0, wet(LEVEL.kaliya, -0.3), -18), far_water: V(0, wet(LEVEL.kaliya, -0.3), -45),
    pool_middle: V(0, wet(LEVEL.kaliya, -0.3), -(KALIYA.r + 4)),
  }, { dist: 10, pitch: 0.3 }, 22),
  pasture: P(pa, LEVEL.pasture, {
    center: V(0, 0, 0), camera: V(0, 0, 0), meadow: V(3, 0, 0.8), kadamba: V(-9, 0, -3.4), riverbank: V(0, 0, -9.5),
    rock: V(7.4, 0, -4.4), grove_left: V(-20, 0, 1.5), grove_right: V(20, 0, 1.5), path_west: V(-22, 0, 3), path_east: V(22, 0, 3),
    front: V(0, 0, 6.5), herd: V(9, 0, -1.5), far_left: V(-16, 0, -6), far_right: V(16, 0, -6), left: V(-14, 0, 2), right: V(14, 0, 2), back: V(0, 0, -6),
  }, { dist: 11, pitch: 0.3 }, 26),
  govardhana: P(gv, LEVEL.govardhana, {
    center: V(0, 0, 0), camera: V(0, 0, -1), hill: V(0, 0, -9), foot: V(0, 0, -7.5), hill_top: V(0, GOVARDHANA.h, -GOVARDHANA.wid / 2 - 10),
    offering: V(-4.5, 0, -3.2), left: V(-14, 0, 2), right: V(14, 0, 2), front: V(0, 0, 6), under: V(0, 0, -1.5), back: V(0, 0, -6), cave: V(7, 0, -9.5),
  }, { dist: 12, pitch: 0.28 }, 26),
  talavana: P({ x: TALAVANA.x, z: TALAVANA.z, yaw: 0 }, LEVEL.talavana, {
    center: V(0, 0, 0), camera: V(0, 0, 0), grove: V(0, 0, -5), left: V(-12, 0, 2), right: V(12, 0, 2), front: V(0, 0, 6), back: V(0, 0, -7),
  }, { dist: 10, pitch: 0.3 }, 22),
  rasa: P(ra, LEVEL.rasa, {
    center: V(0, 0, -0.5), camera: V(0, 0, -0.5), circle: V(0, 0, -0.5), riverbank: V(0, 0, -9), left: V(-12, 0, 1), right: V(12, 0, 1),
    front: V(0, 0, 5), back: V(0, 0, -6), bower: V(-14, 0, -3.5), bower2: V(14, 0, -3.5), water: V(0, wet(LEVEL.rasa, -0.3), -15),
  }, { dist: 11, pitch: 0.3 }, 22),
  forest: P({ x: FOREST.x, z: FOREST.z, yaw: 0.6 }, LEVEL.forest, {
    center: V(0, 0, 0), camera: V(0, 0, 0), clearing: V(0, 0, 0), left: V(-13, 0, 1.5), right: V(13, 0, 1.5), front: V(0, 0, 6), back: V(0, 0, -7.5), cave: V(9.5, 0, -9),
  }, { dist: 10, pitch: 0.3 }, 22),
  mathura: P(MATH, LEVEL.mathura, {
    center: V(0, 0, 1), camera: V(0, 0, 1), gate: V(18.5, 0, 1.5), street: V(-9, 0, 1), palace: V(-16, 0, -10.5), shop: V(-9, 0, 7.6), shop2: V(9, 0, 7.6),
    left: V(-14, 0, 2), right: V(12, 0, 2), front: V(0, 0, 5), back: V(0, 0, -5),
  }, { dist: 11, pitch: 0.3 }, 26),
  arena: P(ARENA, LEVEL.mathura, {
    center: V(0, 0, 0), camera: V(0, 0, 0), pit: V(0, 0, -1), dais: V(0, 4.2, -17.5), gate: V(-13, 0, 9), left: V(-7, 0, 0), right: V(7, 0, 0),
    front: V(0, 0, 5), back: V(0, 0, -6), stands: V(-12, 0, -6),
  }, { dist: 12, pitch: 0.3 }, 24),
  prison: P(PRISON, LEVEL.mathura, {
    center: V(0, 0, 0), camera: V(0, 0, 0), cell: V(0, 0, -1.8), door: V(5.2, 0, -3.0), left: V(-4, 0, 0.6), right: V(4, 0, 0.6), front: V(0, 0, 2.6),
    back: V(0, 0, -3.4), window: V(0, 4.0, -4.2),
  }, { dist: 6, pitch: 0.2 }, 8),
  // On the island's eastern sea front, looking in at the city; the shore behind.
  dvaraka: P({ x: DVARAKA.x + DVARAKA.r - 20, z: DVARAKA.z, yaw: Math.PI / 2 }, DVARAKA.y, {
    center: V(0, 0, 0.5), camera: V(0, 0, 0.5), gate: V(0, 0, -13), street: V(0, 0, -24), palace: V(6, 0, -28), shop: V(-9, 0, -6), shop2: V(9, 0, -6),
    shore: V(0, 0, 19), left: V(-12, 0, 2), right: V(12, 0, 2), front: V(0, 0, 6), back: V(0, 0, -8),
  }, { dist: 11, pitch: 0.3 }, 28),
  kurukshetra: P({ x: KURUKSHETRA.x, z: KURUKSHETRA.z, yaw: 0 }, KURUKSHETRA.y, {
    center: V(0, 0, 0), camera: V(0, 0, 0), camp: V(-13, 0, 2), pond: V(0, 0, -7), yadu_camp: V(14, 0, -3), left: V(-14, 0, 0), right: V(14, 0, 0),
    front: V(0, 0, 5), back: V(0, 0, -6),
  }, { dist: 12, pitch: 0.3 }, 26),
  battlefield: P({ x: BATTLEFIELD.x, z: BATTLEFIELD.z, yaw: 0 }, BATTLEFIELD.y, {
    center: V(0, 0, 0), camera: V(0, 0, 0), left: V(-12, 0, 0), right: V(12, 0, 0), front: V(0, 0, 5), back: V(0, 0, -6),
  }, { dist: 12, pitch: 0.3 }, 26),
  heaven: P({ x: HEAVEN.x, z: HEAVEN.z, yaw: 0 }, HEAVEN.y, {
    center: V(0, 0, 0), camera: V(0, 0, 0), lotus: V(0, 0.6, -6), left: V(-7, 0, 0), right: V(7, 0, 0), front: V(0, 0, 4.5), back: V(0, 0, -4),
  }, { dist: 10, pitch: 0.25 }, 16),
  cave: P({ x: CAVE.x, z: CAVE.z, yaw: 0 }, CAVE.y, {
    center: V(0, 0, 0), camera: V(0, 0, 0), back: V(0, 0, -6.5), left: V(-6, 0, 0.5), right: V(6, 0, 0.5), front: V(0, 0, 4), fire: V(-4, 0, -1.2),
    foot: V(0, 0, 8.5), hill: V(0, 0, 11),
  }, { dist: 7, pitch: 0.2 }, 10),
  hall: P({ x: HALL.x, z: HALL.z, yaw: 0 }, HALL.y, {
    center: V(0, 0, 0), camera: V(0, 0, -0.5), throne: V(0, 1.2, -10.4), before_throne: V(0, 0, -6.5), left: V(-7, 0, 0), right: V(7, 0, 0),
    front: V(0, 0, 4.5), door: V(0, 0, 11), back: V(0, 0, -5),
  }, { dist: 9, pitch: 0.22 }, 16),
};

// Tālavana: a ring of palms about the clearing, each with a mark beside it.
export const TALAVANA_PALMS = [];
for (let i = 0; i < 9; i++) {
  const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 1.9, r = 9.5 + (i % 3) * 2.2;
  const x = Math.sin(a) * r, z = -Math.cos(a) * r * 0.75 - 1;
  TALAVANA_PALMS.push([x, z]);
  PLACES.talavana.marks[`palm${i}`] = V(x * 0.9 + 0.8, 0, z * 0.9 + 0.8);
}

/** Water marks: the names whose height is the water's, not the ground's. */
export const WATER_MARKS = ['water', 'shallows', 'far_water', 'pool', 'pool_near', 'pool_middle', 'below_branch'];

// The ground each place is built on is levelled to its own height.
const pad = (o, y, r, edge = 30, kind = 'pad') => PADS.push({ x: o.x, z: o.z, r, y, edge, kind });
pad(vr, VRINDAVAN.y, VRINDAVAN.pad, 40, 'village');
pad(go, GOKULA.y, GOKULA.pad, 40, 'village');
pad(gh, LEVEL.ghat, 9, 14, 'ghat');
pad(ra, LEVEL.rasa, 18, 26, 'sand');
pad(ka, LEVEL.kaliya, 12, 18);
pad(pa, LEVEL.pasture, 22, 30);
pad(gv, LEVEL.govardhana, 30, 50);
pad({ x: TALAVANA.x, z: TALAVANA.z }, LEVEL.talavana, 26, 50);
pad({ x: FOREST.x, z: FOREST.z }, LEVEL.forest, 20, 40);

// -- turning marks into world positions --------------------------------------------

const _q = new THREE.Vector3();
/** A local point of a place to the world (y as given, from origin.y). */
export function toWorld(place, x, y, z, out = new THREE.Vector3()) {
  const c = Math.cos(place.yaw), s = Math.sin(place.yaw);
  return out.set(place.origin.x + x * c + z * s, place.origin.y + y, place.origin.z - x * s + z * c);
}
/** A world point to a place's own frame. */
export function toLocal(place, p, out = new THREE.Vector3()) {
  const c = Math.cos(place.yaw), s = Math.sin(place.yaw), dx = p.x - place.origin.x, dz = p.z - place.origin.z;
  return out.set(dx * c - dz * s, p.y - place.origin.y, dx * s + dz * c);
}

/**
 * Where `at` is in the world: a mark name, "mark+dx,dz" (metres in the place's
 * frame), or a Vector3 (returned as is). groundAt(x, z, fromY) gives the top
 * of whatever one would stand on there (vraja.groundAt does).
 */
export function resolveMark(id, at, groundAt = null, out = new THREE.Vector3()) {
  if (at && at.isVector3) return out.copy(at);
  const place = PLACES[id];
  if (!place) throw new Error(`No place "${id}"`);
  const m = /^([a-z_0-9]+)(?:\+(-?[\d.]+),(-?[\d.]+))?$/.exec(String(at).trim());
  const name = m ? m[1] : 'center';
  const mk = place.marks[name] ?? place.marks.center;
  const dx = m && m[2] ? parseFloat(m[2]) : 0, dz = m && m[3] ? parseFloat(m[3]) : 0;
  toWorld(place, mk.x + dx, mk.y, mk.z + dz, out);
  if (mk.y === 0 && groundAt) {
    const g = standOn(groundAt, out.x, out.z, place.origin.y + 2.2);
    if (Number.isFinite(g) && Math.abs(g - place.origin.y) < 30) out.y = g;
  }
  return out;
}

/**
 * What one would stand on at (x, z) coming down from y: a step, a platform, a
 * dais, but never a roof, an eave or an awning with room to stand under it
 * (nobody is set down on a veranda's thatch).
 */
export function standOn(groundAt, x, z, y) {
  let g = groundAt(x, z, y);
  const C = ground.collider;
  for (let i = 0; i < 4 && Number.isFinite(g); i++) {
    const below = groundAt(x, z, g - 0.3);
    if (!(g - below > 1.5) || C.within(x, g - 0.45, z) || C.within(x, g - 1.0, z)) break;
    g = below;
  }
  return g;
}

/** Every location id, as the scripts name them. */
export const PLACE_IDS = Object.keys(PLACES);
for (const id of PLACE_IDS) PLACES[id].id = id;
void _q;
