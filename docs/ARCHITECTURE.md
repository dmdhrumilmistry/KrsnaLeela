# Krsna Leela - architecture of the Three.js revamp

Krsna Leela is a realistic, cinematic, open-world third-person game (Three.js +
Vite, every model made in Blender) in which the player, a child of Vraja (a
gopa or gopī), lives through the ninety chapters of Śrīmad-Bhāgavatam Canto 10
beside Kṛṣṇa.

The engine is forked from the author's Rāmāyaṇa game, *Sundara*
(`github.com/dmdhrumilmistry/ramayana`, MIT). It brings the rendering (sky,
clouds, water, painted PBR materials, grass, trees, post-processing), the
MakeHuman + Blender character pipeline, the movement motor, the chase and film
cameras, the HUD, touch controls and audio. Hanumān-specific parts (tail swing,
flight, size change, Laṅkā, combat, fire, the Rāmāyaṇa story) are removed or
rewritten for Vraja.

The story content (90 chapters, the vignettes, the interlude and the ending) was
written for the earlier Godot version as scripts in a small story DSL. Those
scripts are **transpiled to JavaScript** and keep the same API, so the content
survives intact. The old Godot tree is the reference for all behaviour:
`git show f0fe851:<path>` (for example
`git show f0fe851:src/leela/leela.gd`). A checked-out copy may also be at
`/tmp/claude-0/-home-user-KrsnaLeela/5534d54b-7955-59e1-b061-1c23dc03a5af/scratchpad/godot_old/`.

## Layout and ownership

Each directory has one owner while the revamp is in progress. Do not edit files
outside your area. If you need a change elsewhere, write it in your final
report.

| path | contents | owner |
|---|---|---|
| `scripts/characters.mjs`, `scripts/blender/figure/**`, `public/characters/**` | the human cast as rigged, animated GLB | characters |
| `scripts/blender/world/**` (Vraja buildings, props, trees), `scripts/world.mjs`, `scripts/land.mjs`, `public/world/**`, `src/world/**` | the land of Vraja and every place in it | world |
| `scripts/blender/beasts/**`, `public/beasts/**`, `src/beasts/**` | the demons and great creatures (non-human) | beasts |
| `src/main.js`, `src/story/{leela,director,figure,stage,state,catalog,interlude}.js`, `src/player/**`, `src/ui/**`, `src/game/**`, `src/render/**`, `src/audio/**`, `src/fx/**`, `src/core/**`, `index.html` | the engine and the director that runs story scripts | director |
| `tools/gd2js.py`, `src/story/gd.js`, `src/story/chapters/**`, `src/story/vignettes/**`, `src/story/ending.js` | the transpiled story content | story |
| `src/games/**` | the minigames | games |

`public/audio/{music,sfx}/*.ogg` hold the music and sound effects; the names are
the ones the story uses (see `public/audio/manifest.json`).
`public/fonts` holds EB Garamond and Tiro Devanagari Sanskrit (OFL).

## The story API (JavaScript)

A story script is an ES module:

```js
// src/story/chapters/ch09.js - SB 10.9, Dāmodara-līlā
import { Leela, V, C } from '../leela.js';
import * as gd from '../gd.js';            // GDScript built-ins (randf_range, fmt, …)

export const INFO = { remembrance: '…' };

export default class Ch09 extends Leela {
  async play() {
    await this.open_card('Mother Yaśodā is churning butter…');
    await this.scene('gokula', { time: 'morning', music: 'vraja_morning' });
    const y = this.actor('yasoda', 'churn', { state: 'churn' });
    const k = this.actor('krsna_baby', 'courtyard');
    const p = this.me('courtyard+2,1');
    await this.say(y, 'Have you seen my butter?', 'worried');
    const c = await this.ask(k, 'Who do you think took it?', [
      { text: 'A monkey!', aff: { forest: 1 } },
      { text: 'You did, Kṛṣṇa.', aff: { elders: 1 }, prema: 1 },
    ]);
    await this.walk(p, k.global_position.clone().add(V(1.2, 0, 0.6)));
    this.remember('…');
    await this.close_card();
  }
}
```

Every method keeps its GDScript name and arguments (snake_case). The complete
reference is the old `docs/STORY_API.md` (`git show f0fe851:docs/STORY_API.md`).
Here is how it maps to JavaScript:

* `V(x, y, z)` makes a `THREE.Vector3`. `C(r, g, b, a = 1)` makes a colour
  (`{r,g,b,a}`, also accepts a hex string).
* `f.global_position` returns a **new** `THREE.Vector3` each time (world
  position of the figure's feet), so `.add()` on it is safe.
* Marks: `at` is a mark name (`'churn'`), `'mark+dx,dz'` (offset in metres in the
  place's own frame: +x is the place's "right", +z is "toward the default
  camera"), a `Vector3`, or a Figure. `this.stage.resolve(at)` returns the
  world `Vector3`.
* Awaitable calls return Promises. Calls that did not `await` in GDScript (`go`,
  `pose`, `expr`, `face`, `emote`, `sfx`, `music`, `mood`, `fx`, `stop`,
  `shake`, `flash`, `follow`, `remove`, `affinity`, `prema`, `item`, `keepsake`,
  `set_flag`, `remember`) are synchronous.
* Chapter-local helper functions (`func _gopi()`) become class methods.
* Globals: `Game` (state: `Game.aff`, `Game.prema`, `Game.day`, `Game.flag()`,
  `Game.set_flag()`, `Game.top_affinity()`, `Game.is_gopi()`, `Game.player_name()`
  …) is exported by `src/story/state.js` and re-exported by `leela.js`.
  `this.stage` is the Stage facade (`resolve`, `actors` (array of Figures),
  `set_water_dark(v, dur)`, `get_meta(name)` (e.g. `'hill'` → a Node-like
  object with `position`, `rotation`, `scale` you can tween with `this.tween`).
  `this.ui`, `this.player`, `this.krsna`, `this.cast`, `this.chapter` exist as in
  GDScript.

### Figure (script-facing actor), `src/story/figure.js`

`rig`, `display_name`, `global_position` (get; set teleports), `grow(scale, dur)`
(async), `set_tint(color)`, `flash()`, `set_glow(on)`, `teleport(at)`, `face(dir
| target)`, `height_m()`, `head_position()`, `set_expr(e)`, `visible`. The exact
surface the scripts use is in `docs/API_SURFACE.md` (written by the story
transpiler). The director implements all of it.

A Figure wraps one of:
* a **person**: a rigged GLB from `public/characters/<rig>.glb`, animated by its
  clips (idle, walk, run, talk, sit, bow, cry, look_around, crouch …) with the
  Sundara acting layer (face shapes for speech, blinking and expressions) for
  `state` poses and `expr` expressions;
* an **animal**: cow, calf, cow_brown, peacock, deer… from the Blender animal
  models (`public/world/animals.glb`);
* a **beast**: a demon or great creature from `public/beasts/<rig>.glb`;
* a **stand-in** when nothing else exists: the closest generic person, tinted.

## Places

The world is **one continuous land** (`src/world/`), plus a few remote sets
that are placed far outside it on the same coordinate space (so no loading
screens are needed within Vraja):

* Vraja: the Yamunā flowing north to south through the map; **Gokula**
  (Mahāvana) on its east bank; **Vṛndāvana** village and forest on the west bank
  to the north, with the **rāsa** grove by the river, **Kāliya**'s lake (a
  bend of the river), the **pastures** and **Tālavana** (the palm forest);
  **Govardhana** hill to the west; **Mathurā** city downstream on the west bank,
  with its palace, **arena** and **prison**.
* Remote sets: **Dvārakā** (an island city on the western sea), **Kurukṣetra**
  (a plain with camps and a pond), the **battlefield**, **heaven** (Indra's
  court above the clouds), the **cave** (Jāmbavān's), the **hall** (a royal
  hall of audience), **forest** (a deep forest clearing).

`scene(loc, opts)` cuts (fade through black) to the place: it moves the player,
camera and cast there and sets the hour, the mood and the music. `opts.vision`
gives a told story a remembered, softened, golden look.

`src/world/places.js` exports `PLACES`: for every location id used by the
scripts (`gokula vrindavan pasture yamuna kaliya govardhana talavana rasa forest
firelight mathura dvaraka arena prison hall kurukshetra heaven cave
battlefield`) an object
`{ origin: Vector3, yaw, marks: { name: Vector3 (local, metres) }, camera: {
dist, pitch }, bounds: radius }`. Marks are the names in the old
`src/world/locations.gd` (each location's `marks`), laid out in the real world
model so that `courtyard` is really Nanda's courtyard, `churn` is beside
Yaśodā's churn, `kadamba` stands under the kadamba tree by the bank, and so on.
Spacing should be similar to the old dioramas (most marks within about 20 m of
`center`). `firelight` is Gokula/Vṛndāvana at night with a fire and seats.

## Cinematic presentation

* Dialogue uses the film camera (`src/game/film.js`): shots chosen by who
  speaks (over the shoulder, close two-shot, reaction), with depth of field,
  letterbox bars and slow drift. Narration lines frame the place wide.
* `open_card` / `close_card` are full-screen title cards over a slow
  establishing shot.
* Kṛṣṇa's questions (`ask`, `quiz`) frame Kṛṣṇa facing the camera.
* Moods tint the post grade (warm, teal, violet, crimson, gold, storm, sorrow,
  moon, fire). Time of day drives the sun, sky and lamps.

## Play

Between chapters the player roams Vraja freely in third person (walk, run,
jump, climb trees, wade and swim in the Yamunā), talks to the villagers and
finds the people of the day's vignettes and Kṛṣṇa, who begins the next
chapter. `explore` and the world minigames (`herd`, `gather`, `sneak`, `seek`,
`dodge`) give the player control inside a chapter.

### Minigame contract (`src/games/index.js`)

```js
export const GAMES = { tap, gather, rhythm, echo, shell, hold, herd, dodge, sneak, seek, catch: catchGame, count, trace, offer, memory };
// each: async (ctx, params) => ({ score: 0..1, won: bool, ...extra })
```

`ctx` (made by the director):

```js
{
  layer,          // HTMLElement: an empty full-screen overlay above the canvas for this game's DOM (removed after)
  touch,          // bool: touch device
  sfx(name), music(name),
  t(text),        // fills {name} {sakha} … placeholders
  leela,          // the running Leela (actor(), me(), say(), stage.resolve(), walk() …)
  world: {
    player,                       // the player's Figure
    resolve(at) -> Vector3,
    spawn(rig, at, opts) -> Figure, remove(fig),
    control(on),                  // give or take the player's free movement
    objective(text),              // the HUD objective line ('' hides)
    marker(at, label, icon) -> { remove() },   // a world-space objective marker
    onUpdate(fn(dt)) -> unsubscribe,
    heightAt(x, z), camera,       // THREE.PerspectiveCamera
    figuresNear(pos, r) -> Figure[],
  },
}
```

## Conventions

* Hyphens, never em or en dashes, in all text (the author's wish).
* IAST diacritics in names (Kṛṣṇa, Yaśodā, Vṛndāvana, gopī).
* Respectful: Kṛṣṇa, Balarāma, Yaśodā, Nanda, Rādhārāṇī and the gopīs are
  worshipable; demons are fearsome but not gory, and their end is
  `liberate()`: their soul enters Kṛṣṇa as light. **No blood** in this game.
* The game must run in a browser on a phone (quality tiers from Sundara).
  Keep every GLB lean (gltf-transform: webp textures, meshopt).
* `npm run dev` for development; `npm run build` must pass.
* Screenshots for checking: Playwright Chromium with
  `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`
  (slow: allow ~30 s for the world to appear). URL params: `?chapter=N`,
  `?q=low|medium|high`, `?autoplay` (advances dialogue and picks choices by
  itself, for tests), `?gopi`.
* Do not run `git commit` or `git push`. The lead commits.
