# World API (src/world)

The land of Vraja and every place the story visits, as one Three.js world on one
ground. Everything is built in `buildVraja(mats)`; the land itself (terrain
meshes) is built first with `buildTerrain(quality)`.

Units are metres, +y up. Water (the Yamunā, Kāliya's pool, the western sea) is at
`WATER_Y = 0`, so the game's ocean plane (`makeWater({ level: 0 })`) fills the
river channel by itself.

## Boot order

```js
import { loadAssets, loadLandFile, assets } from './world/assets.js';
import { buildTerrain } from './world/terrain.js';
import { buildVraja, buildPoolWater, PLACES } from './world/vraja.js';
import { makeMaterials } from './render/paint.js';
import { setGround } from './core/ground.js';

await loadLandFile(BASE);                 // public/world/land.bin (worn hills, Govardhana); before buildTerrain
scene.add(buildTerrain(Qs.terrain));      // 1 / 0.75 / 0.5 for high / medium / low
await loadAssets(BASE, { half: low });    // sheets, parts.glb, village.glb, nature.glb, ground layers
const mats = makeMaterials(assets);
const world = buildVraja(mats, { quality: Qs.terrain });
scene.add(world.group);
setGround(world);                         // heightAt, normalAt, waterAt, collider
scene.add(buildPoolWater(world.pools, makeStillWaterMesh)); // pools above the river (Kurukṣetra)
// per frame:
world.forest.update(camera.position);     // near/far trees, and the hill's trees
world.detail.update(camera.position, Qs.detail, shadows);
```

`Cover`, `Meadow` and `Indoors` take the same arguments as before
(`new Indoors(world.places, world.glows)` works; it reads the rooms itself).
The old Sundara entry point `lanka.js` (and `waterlife.js`, `beasts.glb`,
`waterlife.glb`) are gone.

## `buildVraja(mats, { quality })` returns

| field | what |
|---|---|
| `group` | THREE.Group of everything built (add to the scene) |
| `collider` | `Collider` (src/world/collide.js): `floorAt(x, z, y)`, `raycast`, `resolveSphere`, `near`, `within` |
| `anchors` | `[{ x, y, z, kind }]` grip points (tree tops, eaves, finials) |
| `places` | `PLACES` (below) |
| `mark(id, at, out?)` | world position of a mark, see "Marks" (same as `resolveMark(id, at, groundAt)`) |
| `hill` | Govardhana, liftable (below) |
| `fires` | `[{ x, y, z, size, place, on, object }]` hearths, burning: logs and stones (`v_logfire`) with flames and rising embers drawn by fire.js (village fire `firelight`, Jāmbavān's `cave`) |
| `setFire(place?, on)` | light or put out the fires of a place (every fire with no place); they burn from the start |
| `herds` | `[{ kind, x, z, n, r, rest?, place, y? }]` where animals live (kinds: cow, goat, deer, elephant, peacock, swan) |
| `lotus` | `[{ x, z, y, r, thick, lily }]` lotus colonies (still water in the bends, the pools) |
| `pools` | `[{ x, z, r, y }]` still water above the river's level (Kurukṣetra's pond) |
| `rooms` | `[{ at, half, glows, open?, name }]` lit interiors (prison, hall, cave, `vrindavan_storeroom` and `gokula_storeroom` in Nanda's houses; the village hearth by night is an open one) |
| `lamps` | `[{ x, y, z, s }]` every lamp flame (already drawn) |
| `glows` | `[{ x, y, z, power }]` lamp lights for interiors |
| `forest` | Group with `update(camPos)` |
| `detail` | `{ update(camPos, dist, shadows) }` |
| `bare(x, z)` | true where no grass or undergrowth grows (yards, paths, floors, pools) |
| `heightAt, normalAt, landAt, waterAt, groundAt` | as below |
| `roofs`, `moats` | Sundara's names, empty |

## Ground functions

From `src/world/vraja.js` (and `terrain.js`):

- `heightAt(x, z)`: the drawn terrain's height (exact triangle the GPU draws).
- `normalAt(x, z, out?)`: smooth normal.
- `landAt(x, z)`: `{ r, g, b, paved, rock, scree, earth, sand, sky, damp, drift, garden }` what covers the ground.
- `fieldAt(x, z)`: the land's height before meshing (also valid off the meshes).
- `waterAt(x, z)`: water surface over (x, z), or `-Infinity`.
- `groundAt(x, z, y = 1e4)`: what one stands on coming down from y: max of terrain and colliders (floors, steps, roofs, the hill).

## PLACES

`PLACES[id] = { origin: Vector3, yaw, marks: { name: Vector3 }, camera: { dist, pitch }, bounds, id }`.

A mark is in the place's own frame: +x right, +z toward the default camera, -z
"back" (toward the river at a bank, toward the hill at Govardhana, toward the
throne in a hall). World = `origin + rotateY(yaw) * mark` (three.js rotation.y:
`x' = x cos + z sin`, `z' = -x sin + z cos`). Helpers: `toWorld(place, x, y, z)`,
`toLocal(place, p)`.

Heights: a mark with `y = 0` stands on whatever is there (ground, a floor, a
step), found when it is resolved; any other `y` is exact, measured from
`origin.y`. The water marks (`WATER_MARKS`: water, shallows, far_water, pool,
pool_near) already carry the water surface's height, so an actor placed there
stands in the water (snap: false).

`resolveMark(id, at, groundAt)` / `world.mark(id, at)`: `at` is a mark name,
`"mark+dx,dz"` (offset in the place's frame), or a Vector3 (returned as is).
Unknown names fall back to `center`.

Every place has `center camera left right front back`. The rest:

| id | where | marks |
|---|---|---|
| gokula | east bank, Mahāvana; Nanda's house | courtyard home door churn tulasi mortar butter_pots cart cowshed pen_gate twin_trees gate path_west path_east yard_left yard_right front riverside neighbour neighbour2; inside Nanda's house through its door: storeroom storeroom_door sikya (the butter pots hung high, exact y) sikya_low |
| vrindavan | west bank; same layout | (as gokula) |
| firelight | Vṛndāvana, across the lane under the banyan | village marks + fire teller seat_l seat_r seat_l2 seat_r2 seat_front (center is by the fire) |
| yamuna | Vṛndāvana's ghāṭ | bank kadamba kadamba_top water shallows far_water ghat |
| kaliya | the bank above Kāliya's pool (a broad deep bend of the river, 220 m long, sheer earth banks, dead trees on burnt grass all round) | bank kadamba (its foot) kadamba_top branch_root (where the great limb leaves the trunk, exact y) branch (out along the limb over deep water, exact y: he leaps from here) below_branch (the water under it) pool pool_near water far_water pool_middle |
| pasture | meadows by the river south of Vṛndāvana | meadow kadamba riverbank rock grove_left grove_right path_west path_east herd far_left far_right |
| govardhana | east foot of the hill | hill foot hill_top (the real crest, exact y) offering under cave |
| talavana | palm forest clearing | grove palm0 ... palm8 |
| rasa | a circle of white sand by the stream, ringed by kadambas with creepers in flower, two jasmine bowers | circle riverbank bower bower2 water |
| forest | deep forest clearing | clearing cave |
| mathura | square inside the river gate | gate street palace shop shop2 |
| arena | Mathurā's wrestling arena (pit centre) | pit dais (y 4.2) gate stands |
| prison | a closed stone room in Mathurā | cell door window (y 4.0) |
| dvaraka | the island city's sea front, facing in | gate street palace shop shop2 shore |
| kurukshetra | the plain, the camps of cloth tents under banners, the pond, chariots | camp pond yadu_camp |
| battlefield | the plain between two ranks of chariots under war banners | |
| heaven | Indra's court above the clouds (y 1950) | lotus |
| cave | inside Jāmbavān's cave | fire foot (mouth) hill (outside) |
| hall | royal hall of audience | throne (y 1.2) before_throne door |

Places in Vraja are all within about 3 km of (0, 0); the remote sets are on the
same ground 7-8 km out (Dvārakā x -7600 in the western sea; Kurukṣetra and the
battlefield z -7400; heaven, the cave and the hall at x 7200-7400). The hills
round Vraja hide them from each other.

## Govardhana (`world.hill`)

A separate object you can lift (the director exposes it as `stage.get_meta('hill')`).

- `hill.object`: THREE.Group; pivot at the middle of its foot, on the plain. The rock, its trees and boulders are children.
- `hill.rest`: `{ position, quaternion }` where it stands; copy back to put it down.
- `hill.base`: `{ x, y, z, len, wid, h, yaw }` its foot (300 x 120 m, 36 m high).
- `hill.under`: how far its underside hangs below the pivot (negative local y): to rest it on a raised hand, `object.position.y = handY - under * scale`.
- `hill.solid(on)`: its colliders on (standing) or off (lifted). `hill.lifted` reads it.
- `hill.topAt(x, z)`: the rock's top at rest; `hill.covers(x, z, pad)`.
- `hill.update(cam)`: called by `world.forest.update`.

The ground under it is the plain (stony), so the herds can shelter there.

## What it is made of

Everything is modelled in Blender (scripts/blender/world, `npm run world`) and
packed with meshopt and webp; surfaces are Poly Haven photographs (CC0,
`npm run photos`); the hills are eroded by `npm run land`.

- `sheet` + `parts.glb`: carved stone, gold and marble (the cities, the hall, heaven).
- `village_*.webp` + `village.glb`: the villages' own sheet of photographed
  thatch, mud and lime plaster, the red-earth dado with its white border, clay
  floors, planks, beams, bamboo, brick, red sandstone, cloth; and the village
  pieces that wear it, each `v_<name>`: `hut door doorway (open, leaves back)
  window grille vpost eave ridge churn sikya mortar matka pots bin bed cart well
  haystack tulasi trough woodpile fence gate mat lampstand ladder logfire tent
  banner chariot chhajja jharokha`. Houses have real openings: `pierced()` in
  village.js cuts doors and windows through a wall face with reveals, and
  `house(..., { inside: { x0, x1, name } })` opens a room one can walk into
  (Nanda's storeroom: butter pots hung in śikyas from a beam, a shelf of pots,
  a lamp). Mathurā's town houses are red sandstone (carved eaves, a balcony
  window over the door) or whitewashed with red string courses. `Kit` takes either sheet's tiles by name
  (`k.box('mud', ...)`, `k.face(..., 'thatch', ...)`) and either set of parts
  (`k.part('v_cart', ...)`); the village pieces go into their own batches with
  their own material, so a district is still a few draw calls.
- `nature.glb`: ashoka, banyan, palm, silver, golden, and the trees of Vraja:
  `kadamba` (with its golden ball flowers), `neem`, `mango`, `tamala`,
  `arjuna` (pale bark), `tala` (the fan palms of Tālavana), `kadamba_lean`
  (Kāliya's, leaning hard over the water with a level limb to climb out on),
  `deadtree` (grey, broken, round the poisoned pool), `tulasi`, `bower`
  (jasmine over bamboo arches) and `creeper` (flowering, at trees' feet) (the
  last three without collision); rocks, lotus, undergrowth.
- `impostor_color.webp` + `impostors.json`: far trees. Each tree is rendered
  in Blender (Cycles, with ambient occlusion) from three sides; far off it is
  three crossed cards wearing those pictures (scripts/blender/world/impostors.py).
- `ground_*.webp`: rock, grass, trodden earth, river sand.
- `land.bin` + `land.json`: region `hills` (the north-western hills, a
  difference over the plain shape) and `hill` (Govardhana in its own frame,
  read by hill.js; shape in `hillshape.js`).

## Layout (src/world/layout.js)

`WATER_Y`, `WORLD` (the Vraja square, 4800 m), `EARTH` (all of it), the river
(`riverX(z)`, `riverHalf(z)`, `riverSide(x, z)`, `riverDir(z)`, `bankPoint(z, side, out)`),
and the places' anchors: `VRINDAVAN GOKULA KALIYA RASA GHAT PASTURE GOVARDHANA TALAVANA FOREST HILLS MATHURA DVARAKA KURUKSHETRA BATTLEFIELD HEAVEN CAVE HALL`.
The old Laṅkā names (`LANKA`, `GROVE`, `MAHENDRA`, ...) are still exported as
far-away stubs so old code compiles; nothing is built there.

## Files

- `layout.js` the map; `places.js` PLACES and marks; `paths.js` trodden ways; `paving.js` paved ground
- `terrain.js` the land; `hill.js` Govardhana; `village.js` the cowherds' villages; `city.js` Mathurā; `sets.js` the remote sets
- `vraja.js` builds it all; `hillshape.js` Govardhana's plain shape (also read by scripts/land.mjs)
- `fire.js` flames and embers; `kit.js`, `nature.js`, `collide.js`, `solid.js`, `cover.js`, `meadow.js`, `indoors.js`, `creatures.js`, `architecture.js`, `palace.js` engine pieces
- `dev/world.html?place=vrindavan&mark=center&dist=30&az=40&el=18&hour=0.2&q=medium` a preview with a free camera
  (hour: 0 afternoon, 0.3 golden, 0.5 sunset, 1 night, below 0 toward noon; H lifts the hill)

Views: `docs/img/world-*.png`.
