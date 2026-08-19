# Krsna Leela — design plan

Written after analysing the reference this project's look is chasing, and after
measuring where our own frame time actually went. Two parts: what we build
technically, and how a player who has never heard of Krsna comes away
understanding each chapter.

---

## Part 1 — What the reference does, and what we take from it

`messenger.abeto.co` was inspected directly. Findings:

| | Reference | Us |
|---|---|---|
| Engine | three.js r180, WebGL | three.js r185, WebGPU + WebGL2 fallback |
| Geometry | pre-authored glTF, Draco-compressed | generated at runtime from primitives |
| Textures | KTX2 / Basis compressed | painted into canvas at boot |
| Meshes | meshopt-optimised | lofted + skinned in code |
| Lighting | **baked into lightMap textures** | real-time directional + ambient |
| Occlusion | **baked into aoMap textures** | was GTAO per frame — now removed |
| Scale management | **LOD, explicit frustum work** | none yet |

**The single most important thing they do is bake.** Lighting and ambient
occlusion are computed once, offline, into textures. At runtime the shading is
nearly free, which is why it looks rich *and* runs smoothly.

We were doing the opposite: computing occlusion every frame. Measured, GTAO cost
23ms of a 40ms frame — 57% of the budget. Removing it doubled the frame rate and
cost almost nothing visually, because flat cel fills hide screen-space occlusion
anyway.

### What we adopt

1. **Bake, don't compute.** Already done for occlusion (removed). Next: bake
   contact darkening into *vertex colours* when geometry is generated. We author
   the meshes, so we can compute a cheap occlusion term per vertex once at build
   time — the same idea as their aoMap, without needing an artist or a texture.
2. **LOD.** Distant trees and figures swap to fewer segments; beyond a threshold
   they become a single billboard-ish form. Not needed yet — measured, geometry is
   not our bottleneck — but it is the next lever if scenes grow.
3. **Fewer draw calls per character.** A figure is currently one skinned body plus
   ~30 small meshes for head, face, hair and ornament. Merging the static ones
   into a single geometry per character is a straightforward win when needed.

### What we deliberately reject

**A glTF asset pipeline.** It is the right answer for their project and the wrong
one for this, because it requires modelled characters, authored textures and
licensed assets. Everything here is generated, the repo carries no binary files,
and it starts instantly. That constraint is what makes the cel look the right
target: this style comes from shaders and line work, not from scanned surfaces.

### Performance budget

Targets, at DPR 1.75, measured GPU-bound:

- 60fps with the full post chain on the `high` tier
- `medium` holds 60fps on the WebGL2 fallback
- Diagnostics on `window.__krsnaLeela` report fps, frame time, draw calls and
  triangles, so a regression is measurable rather than felt
- Per-feature overrides (`?ao=` `?ink=` `?bloom=` `?shadow=` `?pixelRatio=` …)
  exist so any future cost can be isolated the same way

---

## Part 2 — Telling the story to someone who has never heard it

This is the harder half, and the current build fails at it. Right now a player
arrives at a lamp, reads one line of HUD text, and is dropped into a boss fight
against a serpent nobody introduced. The chapter is *referenced*, not *told*.

### The problem, concretely

- Names arrive with no introduction — Putana, Trnavarta, Aghasura mean nothing
  cold, and the game currently just says them.
- No stakes are established. Why does it matter that a river is poisoned?
- Untranslated words appear without gloss: dhoti, gopi, Vraja, bansuri.
- The player never learns *who anyone is*. Yasoda chases you with a rope and the
  game never says she is your mother.
- Nothing connects one pastime to the next.

### The fix: a four-beat frame around every chapter

Every pastime gets the same structure, so the player learns the shape once.

**1. Setting card (before play, ~15 seconds, skippable)**

Plain language, no assumed knowledge. Three lines:

> **Vrindavan — the cowherd village**
> Krsna is a boy here, and nobody outside the village knows he is anything more.
> The river the cattle drink from has turned black. Something is living in it.

Names are introduced with a role attached, never bare: "Kaliya, a serpent who has
taken the river" rather than "Kaliya".

**2. Opening scene (in-engine, camera on rails, ~20 seconds)**

Shows rather than states. The herd refuses the water; a cowherd boy points; the
camera pans to the black pool. One or two lines of dialogue from a named villager.
Skippable, and replayable from the codex.

**3. During play — narration on beats, not on a timer**

Lines fire when the player *does* something, so the story tracks their progress:

- first strike lands → "It is bigger than the pool. Most of it is still under."
- phase change → "He has you. This is the part the village will not watch."
- the wives appear → "Those are his wives. They are asking you to stop."

**4. Closing card (after play)**

What happened, why it mattered, and what it meant — then the link to the actual
chapter for anyone who wants the source.

> The river runs clear. Kaliya was not killed: his wives asked, and he was sent to
> the ocean instead. In this telling that is the point — the demon is removed, not
> destroyed.
> *Chapter 16 — read it at vedabase.io*

### Glossary, inline

Any unfamiliar word is underlined on first appearance and hoverable (or a button
press on a controller). One sentence, no lecture:

- **dhoti** — a length of cloth wrapped as a lower garment
- **gopi** — a cowherd girl or woman of the village
- **Vraja** — the district Vrindavan sits in
- **bansuri** — a bamboo flute

Collected into a glossary page in the codex, so nothing is ever a dead end.

### The arc between chapters

Nine pastimes currently sit in a free-select menu with no through-line. They get
one: a **journal** that fills in as you play, written in the player's own voice,
so the pastimes accumulate into a life rather than staying nine separate
minigames. The hub's lamps already track progress; the journal gives it meaning.

Order is suggested, not enforced — the game says "this one comes next" but lets
you go anywhere, because a player who wants Govardhana first should get it.

---

## Part 3 — Cast

Each character needs a one-line identity the game actually states, not assumes.

| Who | Introduced as | Appears in |
|---|---|---|
| **Krsna** | The boy you play. A cowherd child in Vrindavan; more than that, which the village half-knows. | all |
| **Yasoda** | His mother. Runs the household, and is the only person in the story who can catch him. | Damodara |
| **Nanda** | His father. Head of the cowherd village. | hub, Govardhana |
| **Balarama** | His elder brother. Stronger, plainer, always there. | Vatsa/Baka, Forest Fire |
| **The cowherd boys** | His friends. They follow him into everything, including a serpent's mouth. | Aghasura, Forest Fire |
| **The gopis** | The girls and women of the village. The flute is aimed at them. | Flute/Rasa |
| **Kaliya** | A serpent who has taken a bend of the river. | Kaliya |
| **Indra** | A god who expected an offering and did not get one. | Govardhana |

Demons are introduced by *what they have done*, never by name alone — "something
in the herd that is not a calf" lands; "Vatsasura" does not.

---

## Part 4 — Interactivity

Currently the player can walk, jump, act, and play the flute. That is a game but
not an interactive story. Adding, in order of value:

1. **Talkable NPCs.** Walk up, press a key, get a short exchange with reply
   options. Not branching plot — branching *attention*. Asking "what happened to
   the river?" is how a curious player learns the chapter, and a player who does
   not care can walk past.
2. **Examinable objects.** The butter pots, the mortar, the flute, the hill. A
   line each. This is where the glossary lives naturally.
3. **The flute as a conversation.** It already reveals the false calf and gathers
   the grove; extend it to a general "call" that NPCs and animals respond to.
4. **Dialogue during play.** Villagers react to what the player is doing —
   applause, warnings, panic — so the world acknowledges them.
5. **A journal**, per Part 2.

### Controller support

Full gamepad, because a third-person game on keyboard-and-mouse only is a game
half the audience will not play:

- analogue sticks with deadzone and a response curve, not digital direction
- triggers as analogue for the hold verbs (bearing the hill, inhaling fire)
- rumble on impacts via `vibrationActuator`
- hot-plug detection
- on-screen prompts that swap between keyboard glyphs and pad glyphs depending on
  what was touched last

---

## Build order from here

1. ~~Performance: remove runtime AO, cheapen the ink pass~~ — done, measured
2. **Comic UI**: name plate and hand-lettered dialogue box, matching the reference
3. **Dialogue and cutscene system**: the four-beat frame, on rails
4. **Talkable NPCs and examinable objects**, plus the glossary
5. **Gamepad**
6. **Journal and chapter framing** across all nine pastimes
7. Vertex-colour baked occlusion, LOD, character mesh merging — only when
   measurement says they are needed

Steps 2–4 are one job, not three: the dialogue box *is* the UI restyle, and the
NPCs are what fills it.
