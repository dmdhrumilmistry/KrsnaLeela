# Krsna Leela

A browser game in which you play as Krsna through his pastimes — the river, the
hill, the flute, and everything sent to stop him.

It renders through **WebGPU**, and falls back to **WebGL2** where WebGPU is not
available. All custom shading is written once, in
[TSL](https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language), and
compiled to WGSL or GLSL depending on which backend ends up live.

Nine pastimes are playable. All ninety chapters of the source are catalogued in
an in-game codex.

## Running it

```bash
npm install
npm run dev          # then open the URL it prints
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Typecheck, then a production build into `dist/` |
| `npm run preview` | Serve the production build on :4173 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Playwright smoke tests against the production build |

### URL parameters

Both are for testing, and both are the reason the dual-backend claim is
checkable rather than asserted:

| Parameter | Effect |
| --- | --- |
| `?renderer=webgpu` | Pin the WebGPU backend. Warns in the console and falls back if no adapter exists. |
| `?renderer=webgl` | Pin the WebGL2 backend, even on a machine that has WebGPU. |
| `?level=<id>` | Boot straight into a pastime, skipping the menu. |
| `?level=hub` | Boot straight into the Vrindavan hub. |

Level ids: `kaliya`, `trnavarta`, `putana`, `vatsa-baka`, `damodara`,
`aghasura`, `flute-rasa`, `forest-fire`, `govardhana`.

A badge at the top of the screen always names the backend actually in use.

## Controls

| | |
| --- | --- |
| `WASD` / arrows | Move |
| `Shift` | Run, or brace during the Govardhana lift |
| `Space` | Jump |
| `E` / left mouse | Act — strike, take, call, or hold |
| `F` / right mouse | Flute |
| Mouse | Camera, or tilt the hill |
| `C` | Codex |
| `Esc` | Back to the menu |
| `M` | Mute |

Individual pastimes rebind as they need to — the rhythm level reads the arrow
keys as four note lanes rather than as movement, for instance — and each one
lists its own controls in the corner while you play.

## The nine pastimes

Every level has its own verb, chosen to fit what actually happens in the
chapter, rather than one combat system reskinned nine times.

| Chapter | Level | Verb |
| --- | --- | --- |
| 6 | Putana Killed | Hold your grip through her breathing, on the beat |
| 7 | The Salvation of Trnavarta | Steer a dust vortex while growing heavy enough to drag it down |
| 9, 10 | Mother Yasoda Binds Krsna | Stealth, a rope chase, and then the twin arjuna trees |
| 11 | Vatsasura and Bakasura | Find the calf that will not answer the flute; then pry a beak |
| 12 | The Killing of Aghasura | Escort six boys out of a throat before the mouth shuts |
| 16 | Subduing Kaliya | Coils, a rhythm grapple, and a dance across his hoods |
| 17, 19 | Extinguishing the Forest Fire | Outrun a spreading fire, gather the herd, then drink it |
| 21, 33 | The Flute and the Rasa Dance | Answer notes arriving from four directions, then keep the circle turning |
| 24, 25 | Lifting Govardhana Hill | Bear the weight, shed the rain off the village, brace for lightning |

Kaliya is deliberately not killable. He is beaten, his wives ask for him, and he
is sent to the ocean alive — there is no input in the level that would do
anything else.

## Source, and what is and is not in this repo

Chapter numbering and chapter titles come from *Kṛṣṇa, the Supreme Personality of
Godhead* as published at **<https://vedabase.io/en/library/kb/>**.

That book is copyrighted, and **none of its text is reproduced here.** What the
repo contains is:

- the source's own chapter **titles**, kept verbatim so an entry can be matched
  to the chapter it points at;
- a one-line **synopsis** of each chapter, written for this project;
- a **link** to every chapter, so the text itself is read at the source.

`src/data/chapters.ts` is generated, not hand-typed: the titles were read from
the `<h1>` of each chapter page so they match the source exactly. All in-game
narration is likewise written for this project.

## Art

There are no binary assets in this repository — no models, no textures, no audio
files. Every mesh is built from primitives at runtime, every texture is painted
into a canvas at boot, and the flute is synthesised with an additive voice over
the Web Audio API. The palette leans on Indian miniature painting: marigold and
saffron against peacock green and river blue, with gold kept for anything divine.

This is why the repo is small and starts instantly, and also why the look is
resolutely low-poly.

## Architecture

```
src/
  core/     renderer + backend selection, fixed-step loop, input, audio, save, director
  data/     all 90 chapters; the 9 playable level definitions
  gameplay/ character controller, spring-arm camera, capsule physics
  world/    terrain, sky, water, flora, props, characters, serpent
  levels/   the hub, a shared Stage helper, and one file per pastime
  ui/       HUD, menu, codex, backend badge
```

Three things worth knowing before changing anything:

**Custom materials must be TSL.** A raw GLSL `ShaderMaterial` renders on the
WebGL2 backend and breaks on WebGPU. Everything visual goes through
`three/tsl` node graphs so one definition serves both.

**Compute is WebGPU-only.** Anything using `Fn` + `computeAsync` needs a guard on
`caps.compute` and a CPU path behind it. The forest fire's automaton runs on the
CPU on both backends on purpose — at that grid size a tick is a few thousand
array reads four times a second, and a compute dispatch would cost more than it
saved.

**Nothing is random.** Scatter, noise, fire spread and crowd wander are all
hashed from indices and tick counts, never `Math.random`. A retry plays the same
way, and the two backends agree with each other — which matters because the
collision heightfield is sampled on the CPU while the same shape is displaced
into a mesh on the GPU.

## Testing

`npm test` boots the production build in Chromium and asserts, per backend, that
the requested backend is the one driving the frame, that frames keep being
produced, that each of the nine levels actually becomes the live scene, and that
the codex lists all ninety chapters with a source link on each.

The WebGPU cases **skip themselves** on two conditions: when the runner cannot
acquire a usable adapter, and unconditionally on CI.

The second one is deliberate and was learned the hard way. A hosted runner
reports a software WebGPU adapter and then wedges its GPU process while using it,
and the damage shows up in the *next* test as a timeout launching a browser
context. So the whole WebGPU group is skipped on CI rather than left to fail
intermittently.

**A green CI run proves the WebGL2 path only.** The WebGPU path was verified
against an NVIDIA adapter — all nine levels plus the menu, on `backend=webgpu`,
with no console errors — and needs re-verifying on real hardware after any shader
change, because a TSL graph can compile on one backend and fail on the other. To
do that:

```bash
npm run build && npm run preview      # then, in another shell:
npx playwright test --headed          # headed, so it gets the real GPU
```

Two things the suite is deliberately lenient about, both because a software
rasteriser is not the thing under test: it asks for only a handful of frames
rather than a frame rate, and it filters WebGPU device-teardown messages that
Chromium logs as errors when a page with a live device is navigated away from.
Every other console error fails the test.

## Licence

Code is MIT, see `LICENSE`. That covers this implementation only, and makes no
claim over the source text it points at.
