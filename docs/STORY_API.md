# Story scripting reference

Every chapter (`src/chapters/chNN.gd`), interlude vignette
(`src/leela/vignettes/*.gd`) and the ending is a GDScript extending `Leela`
(`src/leela/leela.gd`). Scripts read top to bottom; almost every call is
awaitable. **Model example: `src/chapters/ch09.gd`** (Dāmodara-līlā).

## The player's place in the story

The player is a child of Vraja - a **gopa** (cowherd boy) or **gopī**
(cowherd girl), named by them. They are never Kṛṣṇa and never control Him.
They witness, help, play with Kṛṣṇa and His friends, make choices, and are
asked things by Kṛṣṇa. In "told" chapters (most of 1-4 and 48-81, 85-90) the
story reaches Vraja through a storyteller or messenger; it can be shown as a
"vision" (`scene(..., {"vision": true})`) of the far-away place while the
player listens, reacts, asks questions and plays small parts.

Use `gopi()` / `g("gopa words", "gopī words")` where the role matters
(e.g. the rāsa dance chapters are lived by gopīs; a gopa player experiences
them as a dream, or from afar, with tact).

## Content rules

* **Source**: follow Śrīmad-Bhāgavatam Canto 10, chapter by chapter
  (https://vedabase.io/en/library/sb/10/N/). Get names, order of events and
  details right. Write **everything in your own words** - never paste or
  closely paraphrase the BBT translation or purports (copyrighted). Short
  Sanskrit names/epithets are fine (Dāmodara, Govinda, Giridhārī…).
* **Respect**: Kṛṣṇa, Balarāma, Yaśodā, Nanda, Rādhārāṇī, the gopīs and all
  devotees are worshipable for many players. Warm, sweet, playful - never
  crude, never mocking. Demons are fearsome but not gory; their end is shown
  with `liberate(demon)` (their soul merges into Kṛṣṇa as light).
* **Interactive and fun**: the user explicitly wants this to be engaging,
  with Kṛṣṇa asking the player things. In every chapter aim for, roughly
  every 4-8 lines of dialogue, one of: a decision (`ask`), a Kṛṣṇa question or
  riddle (`quiz` / `ask`), a minigame (`play_game`), free exploration
  (`explore`), or the player doing something in the scene. A chapter should
  have **at least 3 decisions/questions and 1-2 minigames or explorations**.
  Decisions should feel meaningful: different replies, affinity changes,
  flags that later scenes may read.
* **Plain language**: introduce every name with a role the first time
  ("Kaṁsa, the cruel king of Mathurā"). No assumed knowledge.
* **Length**: a lived chapter ≈ 60-140 lines of script; a told chapter ≈ 40-90.
* Use Unicode IAST diacritics (Kṛṣṇa, Yaśodā, Vṛndāvana, gopī).
* End with `remember("…")` (a first-person journal line) and `await close_card()`;
  start with `await open_card("one-line teaser")`.

## GDScript rules (Godot 4.7, strict-ish)

* `var x := expr` **fails to compile** if `expr` is untyped (a Dictionary
  value, `.get()`, a call on an untyped object). Write `var x: int = d.get("k", 0)`
  or plain `var x = …` instead.
* Each script starts with `extends Leela` and a `const INFO := {...}` (optional:
  `"remembrance"`; anything here overrides the catalog for this chapter).
* Lambdas used in `play_game(... "on_pick": func(i): ...)` can `await`.
* Test a chapter: `godot --headless --path . -- --chapter=N --autoplay [--gopi]`
  (prints `CHAPTER_DONE N`; a script that fails to compile prints
  `SCRIPT ERROR` and `CHAPTER_FAIL N`).
  Visual run: `tools/shot.sh --chapter=N --demo --capture=2.5 --capture-dir=res://build/cap_N`.

## API

### Scene & cast
| call | does |
|---|---|
| `await scene(loc, {time, mood, music, ambience, vision, poison, seed})` | build a location and fade in |
| `actor(rig, at, {face, state, expr, scale, glow, name, speed}) -> Figure` | spawn a character |
| `me(at) -> Figure` | spawn the player (also `player`) |
| `remove(f)`, `await vanish(f)`, `await appear(f)` | |
| `f.grow(scale, dur)` (await), `f.set_tint(Color)`, `f.flash()`, `f.set_glow(true)` | Figure helpers |
| `f.teleport(at)`, `f.face(1/-1)`, `f.height_m()`, `f.head_position()` | |

`at` can be a mark name (`"churn"`), an offset from a mark (`"churn+1.5,-0.5"`
= +x right, +z toward camera), a `Vector3`, or a `Figure`.

### Words
| call | does |
|---|---|
| `await say(who, text, expr="", {pose, side, wait})` | `who` = Figure, rig id, `"me"`, or any name string |
| `await me_say(text, expr)`, `await think(text)`, `await narrate(text)` | |
| `await caption(text, dur)` | floating text, no box |
| `var i := await ask(who, question, options)` | decision panel. Option = String or `{text, aff:{sakha,gopi,elders,cows,forest:n}, prema:n, cost:{butter,flower,gunja:n}, give:{...}, flag:"name", reply:"…", reply_expr:"…"}` |
| `var ok := await quiz(who, question, [..], correct_idx, right_line, wrong_line)` | Kṛṣṇa's questions; right → +1 prema |
| `await open_card(teaser)`, `await close_card(extra="")` | chapter frame |

Text placeholders: `{name}` `{sakha}` `{boy}` `{son}` `{he}` `{his}` `{him}`.
Expressions: smile happy sad worried surprised angry calm mischief bliss cry.

### Movement & camera
`await walk(f, to, run=false)`, `go(f, to, run)` (no wait),
`await walk_all([[f1, to1], [f2, to2]])`, `pose(f, state)`, `expr(f, e)`,
`face(f, target_or_dir)`, `emote(f, "love"|"!"|"?"|"music"|"star"|"sad"|"butter"|"flower")`,
`await wait(sec)`, `await cam(at, dist=8, dur=1)`, `follow(f)`, `shake(a)`, `flash(color)`,
`await blackout()` / `await unblack()` (fade to and from black for a cut - never
call `ui.fade_out` directly: it would cover a dialogue box waiting for a click).

Poses (biped): idle walk run talk flute lift dance bow pray kneel sit wave
cheer jump cry laugh carry hold churn point throw fight hug think scared lie
sleep crawl fly sway. Quadrupeds: idle walk run graze rear charge lie.
Creatures: idle attack roar fly defeated dance_on.

### World & mood
`mood(name)` - none warm teal violet crimson gold storm sorrow moon fire.
`await time(t, dur)` - dawn morning noon afternoon dusk evening night moonlit.
`music(name)` - title vraja_morning vraja_day vraja_evening forest danger battle
rasa kirtan flute_call separation mathura dvaraka story victory ("" = silence).
`sfx(name)` - ui_click choice affinity_up chime temple_bell conch cow_moo calf_moo
cow_bell step_grass splash thunder rumble whoosh pot_break butter_squelch sparkle
peacock drum_dha drum_na drum_tin kartal miss success laugh_child gasp heartbeat.
`ambience(name, on)` - water_loop rain_loop wind_loop fire_loop birds_loop night_loop.
`fx(kind, at, opts) -> Node3D`, `stop(node)` - dust sparkle petals leaves rain
fireflies fire smoke splash light whirlwind hearts notes butter glow stars.
opts: amount, radius, color, duration, once.
`await liberate(demon_fig)`, `flower_rain(dur)`, `stage.set_water_dark(0..1)`.

### Play
| call | returns |
|---|---|
| `await explore(objective, {id: {at, label, icon}})` | the id the player used (walk around freely; `at` may be a Figure) |
| `await explore_all(objective, spots, func(id): ...)` | visit all |
| `await play_game(name, params)` | Dictionary with `score` 0..1, `won` |

Minigames (`src/games/` - each file's header comment lists its exact params
and defaults; the table below is the summary):
| name | params | result |
|---|---|---|
| `tap` | title, hint, icon, taps, seconds, sound | won, score |
| `gather` | label, icon, count, spots[], area(Rect2), objective, on_pick(Callable), time_limit | count |
| `rhythm` | title, hint, music (rasa/kirtan/vraja_day/danger/battle/mathura), beats (16-40), icon, lanes (1 or 2) | score, hits, misses |
| `echo` | title, rounds (3-5), start_len (3) - Kṛṣṇa plays notes on lotus pads, repeat them | score, rounds |
| `shell` | title, pots (3-4), swaps, speed, prize_icon | won |
| `hold` | title, hint, seconds, difficulty 0..1, icon - keep the marker inside the moving band by holding | score |
| `herd` | animal (rig), count, pen (mark), objective - calves follow you when near; lead them into the pen | count |
| `dodge` | hazard ("debris"/"fire"/"hail"/"embers"), seconds, density - dodge falling things marked by shadows | hits, score |
| `sneak` | target (mark), watchers [Figure], objective - reach the target unseen | won, caught |
| `seek` | who (rig id), spots [marks], hint_lines [..] - find who is hiding | tries |
| `catch` | title, item (icon), bad (icon, optional), count, seconds | caught, score |
| `count` | animal (rig), total, question - count animals passing by, then answer | correct |
| `trace` | title, shape ("lotus"/"tilak"/"flute"/"footprints"/"conch"/"om") - trace the dotted path | score |
| `offer` | title, items [{icon, name, good: bool}], need (n) - choose fitting offerings | score |
| `memory` | title, icons [..] (pairs), seconds - match pairs | moves, won |

### State
`affinity(key, n)`, `prema(n)`, `item("butter"|"flower"|"gunja", n)`,
`keepsake(id)` (feather gunja_mala garland flute rope lotus conch bell ball horn
kadamba lamp pot jewel rice stone bangle sweet mirror), `set_flag(name)`,
`flag(name)`, `remember(text)`, `gopi()`, `pname()`, `g(a, b)`,
`Game.aff["sakha"]`, `Game.top_affinity()`.

## Characters (rig ids)

Vraja: krsna, krsna_baby, balarama, yasoda, nanda, rohini, sridama, subala,
stoka, gopi_a, gopi_b, gopi_c, gopi_elder, gopa_elder, cow, calf, cow_brown,
peacock. Demons/divine: putana, vatsasura, bakasura, aghasura_head, dhenuka,
kaliya, pralamba, arista, kesi, vyomasura, sankhacuda, garga, narada, brahma,
indra, surabhi, akrura, uddhava. Later: krsna_prince, balarama_prince, kamsa,
vasudeva, devaki, chanura, mustika, kuvalayapida, rukmini, satyabhama,
jambavan, sudama, arjuna, draupadi, jarasandha, sisupala, king, brahmana,
soldier, demigod. A missing rig renders as a simple stand-in, so any id works;
prefer these. Use `{"name": "…"}` to name generic rigs (e.g. `actor("brahmana",
"teller", {"name": "Old pilgrim"})`). Scale up demons with `{"scale": 2.5}` or
`await f.grow(4.0, 1.5)`.

## Locations & marks

| loc | marks |
|---|---|
| gokula / vrindavan (village) | center courtyard home door churn tulasi mortar butter_pots cart cowshed pen_gate twin_trees gate path_west path_east yard_left yard_right front riverside neighbour neighbour2 |
| pasture | center meadow kadamba riverbank rock grove_left grove_right path_west path_east front herd far_left far_right |
| yamuna | center bank kadamba kadamba_top water shallows far_water left right front ghat |
| kaliya | center bank kadamba kadamba_top pool pool_near left right front (opts.poison 0..1) |
| govardhana | center hill hill_top foot offering left right front under (`stage.get_meta("hill")` is the hill node - lift it!) |
| talavana | center grove left right front palm0..palmN |
| rasa | center circle riverbank left right front bower bower2 (moonlit) |
| forest | center clearing left right front back cave |
| firelight | village marks + fire teller seat_l seat_r seat_l2 seat_r2 seat_front (storytelling at night) |
| mathura / dvaraka | center gate street palace left right front shop shop2 (+ shore in dvaraka) |
| arena | center pit dais gate left right front stands |
| prison | center cell door left right front window |
| hall | center throne before_throne left right front door |
| kurukshetra | center camp pond left right front yadu_camp |
| heaven | center lotus left right front |
| cave | center back left right front fire |
| battlefield | center left right front back |

## Vignettes (interludes)

`src/leela/vignettes/<name>.gd`, listed in `src/leela/vignettes/index.gd`:

```gdscript
extends Leela
const META := {"title": "Kṛṣṇa's riddle", "spot": "krsna", "era": ["vrindavan"], "from": 11, "to": 39, "repeat": false}

func play() -> void:
	var k: Figure = krsna            # already standing in the village
	await walk(player, k.global_position + Vector3(1.2, 0, 0.6))
	await say(k, "{name}! I have a riddle for you…", "mischief")
	...
```
Spots: krsna yasoda sakhas gopis elders cows forest - the vignette's figure is
`cast[<rig>]` (see `RESIDENTS` in `src/leela/interlude.gd` for which rig
stands at which spot in each era). Eras: gokula (ch 6-10), vrindavan (11-39),
mathura (40-45), uddhava (46-47), viraha (48-81), kurukshetra (82-84),
remembrance (85-90). Don't rebuild the scene inside a vignette; keep to 20-60
lines; always include at least one decision or Kṛṣṇa question.
