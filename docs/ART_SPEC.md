# Art specification - characters

The game composes every person and animal from **illustrated cut-out parts**
(vector SVG), rasterised by Godot at runtime at whatever scale the camera needs.
The same rig drives:

* the small figures walking around the toon-shaded 3D village (paper-doll
  planes that always face the camera), and
* the large visual-novel busts shown during dialogue (same parts, drawn ~4× bigger).

## Style

Anime / cel illustration, beautiful and gentle, in the manner of a modern
illustrated story game:

* clean ink outlines (dark warm brown `#2e1d1a`, not black), slightly thicker on
  the silhouette than on interior detail; round caps and joins;
* flat base fills + **one cel-shade tone** (a darker, slightly hue-shifted copy of
  the fill, laid as a separate shape on the shadow side - light comes from the
  upper left) + small highlights;
* anime faces: large expressive eyes (iris with a darker top band, a lighter
  lower band, pupil, two white catch-lights), thick upper lash line, small nose
  hint, small mouth, soft blush ellipses;
* hair as clumped, flowing locks with a highlight band; hair-back and hair-front
  are separate parts so they can sway;
* rich but harmonious colour - saffron, peacock blue, lotus pink, leaf green,
  turmeric yellow, vermilion, gold ornaments.

Iconography that must be right:

| Who | Look |
|---|---|
| Kṛṣṇa (cowherd boy) | dark blue-black skin like a monsoon cloud (`#3d5a96` base, `#2b3f73` shade); lotus-shaped eyes; black curly locks; **peacock feather** in the hair/crown; brilliant **yellow silk dhoti** (pītāmbara); **vanamālā** forest-flower garland to the knees; bamboo **flute** (separate `prop` part) tucked at the waist or held; gold armlets, bangles, anklets, makara earrings; tilak on the forehead; gentle smile. |
| Baby Kṛṣṇa | same colouring, chubby infant, little topknot with peacock feather, waist bells, black tilak dot. |
| Balarāma | fair, milk-white/moon-like skin; **blue** garments; single earring; slightly taller and broader than Kṛṣṇa; hair in a topknot. |
| Yaśodā | warm wheat complexion; red/saffron sari with veil over the hair; bangles, nose ring, sindūra; motherly, affectionate. |
| Nanda | elder village chief: white beard and moustache, white turban, ochre shawl, staff. |
| Gopas (sakhās) | cowherd boys: dhotis in varied bright colours, short shawls, turban or topknot, a herding stick (`prop`), buffalo-horn bugle at the waist. |
| Gopīs | cowherd girls: lehenga (long skirt), choli, odhni veil, braid, bangles, nose ring, anklets, flowers in the hair. |

## File format

One JSON file per character: `assets/art/characters/<id>.json`

```jsonc
{
  "id": "krsna",
  "name": "Kṛṣṇa",
  "kind": "biped",            // "biped" | "quadruped" | "creature"
  "height": 520,              // feet to top of head (incl. crown) in SVG units
  "parts": [
    {
      "name": "torso",        // see part names below
      "parent": "lower",      // "" for the root part
      "pos": [0, -10],        // where THIS part's pivot sits, relative to the PARENT's pivot (SVG units, +y down)
      "pivot": [60, 140],     // the joint point inside this part's own SVG canvas
      "z": 1,                 // draw order, higher = in front
      "svg": "<svg xmlns=... viewBox=\"0 0 W H\" width=\"W\" height=\"H\">...</svg>"
    }
  ],
  "layers": {                 // expression overlays: same canvas and pivot as the "head" part
    "eyes":  {"open": "<svg…>", "half": "<svg…>", "closed": "<svg…>", "wide": "<svg…>", "happy": "<svg…>"},
    "mouth": {"smile": "<svg…>", "open": "<svg…>", "o": "<svg…>", "neutral": "<svg…>", "sad": "<svg…>", "grin": "<svg…>"},
    "brows": {"neutral": "<svg…>", "worried": "<svg…>", "raised": "<svg…>", "angry": "<svg…>"}
  },
  "palette_slots": false      // true for the player avatars (see below)
}
```

* SVG `width`/`height` equal the viewBox size; 1 SVG unit = 1 px at scale 1.
* The root part's pivot sits at the **ground point between the feet** - i.e. the
  root is placed at `pos` relative to the character origin (0,0) at the feet.
* Every part's canvas is padded by ~6 units so outlines are not clipped.
* All figures face **right, three-quarter view**. The engine mirrors them.
* Only `path`, `circle`, `ellipse`, `rect`, `polygon`, `polyline`, `line`, `g`,
  `linearGradient`, `radialGradient`, fill/stroke/opacity attributes. **No**
  filters, masks, `<text>`, external references or CSS `<style>` blocks
  (Godot's SVG rasteriser is ThorVG; keep it simple).

### Biped part names (exact)

| name | parent | joint / pivot | notes |
|---|---|---|---|
| `lower` | "" | waist (top-centre of dhoti / skirt) | root. Dhoti or skirt. |
| `leg_b` | `lower` | hip, inside the dhoti | back leg: shin + foot + anklet, drawn shaded darker |
| `leg_f` | `lower` | hip | front leg |
| `torso` | `lower` | waist | chest, shawl, garland, necklaces |
| `arm_b_up` | `torso` | shoulder | back upper arm (behind torso) |
| `arm_b_lo` | `arm_b_up` | elbow | back forearm + hand |
| `head` | `torso` | neck base | face (no eyes/mouth/brows - those are layers), ears, earrings, nose |
| `hair_back` | `head` | same pivot as head | behind head, behind torso is fine |
| `hair_front` | `head` | same pivot as head | fringe, crown, peacock feather, veil front |
| `arm_f_up` | `torso` | shoulder | front upper arm |
| `arm_f_lo` | `arm_f_up` | elbow | front forearm + hand |
| `prop` | `arm_f_lo` | grip point in the hand | optional: flute, stick, pot… |

Suggested z: `hair_back` -4, `arm_b_lo` -3, `arm_b_up` -2, `leg_b` -1, `lower` 0,
`leg_f` 1, `torso` 2, `head` 4, (layers 5), `hair_front` 6, `arm_f_up` 7,
`arm_f_lo` 8, `prop` 9.

**As generated by `tools/artgen`** (always read `z` from the JSON): `leg_b` -1,
`leg_f` 0, `lower` 1 - the dhoti hip wrap / skirt is drawn *over* the tops of
both legs so the hip joints stay hidden while stepping; the waistband / sash is
drawn at the bottom of `torso` (z 2) so it covers the torso's lower edge. For
skirted figures (gopīs, women) the legs are fully drawn but sit behind the
skirt: a leg swing of about ±8-10° looks right; ±25° shows the shins beside the
skirt. `prop` includes the curled fingers drawn over the held object, so it
reads correctly above `arm_f_lo`.

Root placement: the root part's `pos` is its pivot relative to the character
origin (0,0) = ground point between the feet (biped root `lower`: pivot at the
waist, so `pos` is e.g. `[1, -184]`; quadruped / creature root `body`: pivot on
the ground, `pos` `[0, 0]`).

Arms hang naturally in the rest pose, very slightly bent. Joints overlap
generously (round shoulder caps, round elbows) so rotating ±60° never shows a gap.
Legs below the dhoti are drawn long enough (shin starts well inside the dhoti)
that stepping ±25° never shows a gap.

### Quadruped part names (cows, calves, bull, horse, donkey…)

`body` (root, pivot at the ground under the body centre), `leg_fb`, `leg_bb`
(far front/back legs, darker), `leg_ff`, `leg_bf` (near front/back), `head`
(pivot at the neck joint), `tail` (pivot at its root). Same layer system is
optional (`eyes` open/closed at least).

As generated: all four legs are drawn *behind* the body (near legs z -1, far
legs z -2) with their tops hidden inside the barrel, `tail` -1, `body` 0, `head`
2 (head part includes neck, dewlap, ears, horns, bell). Quadrupeds and
creatures carry only an `eyes` layer set (open, half, closed, wide, happy).

Creature rigs produced: `peacock` (body, wing_f, tail, leg_b, leg_f, head),
`bakasura` (body, leg_b, leg_f, wing_b, wing_f, head, jaw), `aghasura_head`
(root `head` = skull/upper jaw, `jaw` = lower jaw + tongue, hinge pivot),
`kaliya` (body = coils + neck, tail, head = fan of hoods).

### Creatures

Large demons may use any part names; the engine plays a generic
"breathe / sway / lunge" animation on the root and rotates parts named
`head`, `jaw`, `tail*`, `wing_*`, `arm_*` if present.

## Player avatars - palette slots

`player_gopa` and `player_gopi` use these **exact placeholder colours**, which
the engine string-replaces before rasterising so the player can choose clothes,
skin and hair:

| slot | placeholder | default |
|---|---|---|
| garment | `#ff00a1` | - |
| garment shade | `#ff00a2` | - |
| accent (shawl / veil) | `#ff00a3` | - |
| accent shade | `#ff00a4` | - |
| skin | `#ff00a5` | - |
| skin shade | `#ff00a6` | - |
| hair | `#ff00a7` | - |
| hair shade | `#ff00a8` | - |

## Previews

`tools/artgen/` generates the JSON; `tools/preview_characters.gd` composes the
rest pose of each into `build/preview/<id>.png` (run headless with Godot) so the
art can be reviewed without opening the game.
