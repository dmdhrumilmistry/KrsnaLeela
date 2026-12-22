class_name Locations
extends RefCounted
## Procedural layouts of every place the story visits. Each builder fills the
## stage with ground, water, props and named marks that scripts address.
##
## Axes: x runs left-right across the screen, z runs from the far back (-z)
## toward the camera (+z). The playable floor is roughly x -16..16, z -7..7.

const M = preload("res://src/world/meshgen.gd")

const GRASS := Color(0.55, 0.68, 0.36)
const GRASS2 := Color(0.47, 0.62, 0.33)
const DUST := Color(0.86, 0.74, 0.56)
const SAND := Color(0.93, 0.85, 0.7)
const MUD := Color(0.7, 0.55, 0.42)


static func build(s: Stage, loc: String, opts := {}) -> void:
	match loc:
		"gokula": _village(s, opts, false)
		"vrindavan": _village(s, opts, true)
		"pasture": _pasture(s, opts)
		"yamuna": _yamuna(s, opts)
		"kaliya": _kaliya(s, opts)
		"govardhana": _govardhana(s, opts)
		"talavana": _talavana(s, opts)
		"rasa": _rasa(s, opts)
		"forest": _forest(s, opts)
		"firelight": _firelight(s, opts)
		"mathura": _city(s, opts, false)
		"dvaraka": _city(s, opts, true)
		"arena": _arena(s, opts)
		"prison": _prison(s, opts)
		"hall": _hall(s, opts)
		"kurukshetra": _kurukshetra(s, opts)
		"heaven": _heaven(s, opts)
		"cave": _cave(s, opts)
		"battlefield": _battlefield(s, opts)
		_:
			push_warning("Unknown location %s, using pasture" % loc)
			_pasture(s, opts)


# --------------------------------------------------------------------------
# Shared landscape pieces
# --------------------------------------------------------------------------

static func _ground(s: Stage, cfg := {}) -> void:
	var noise := FastNoiseLite.new()
	noise.seed = cfg.get("seed", 3)
	noise.frequency = 0.04
	var river_z: float = cfg.get("river_z", 999.0)
	var river_w: float = cfg.get("river_w", 6.0)
	var path_fn: Callable = cfg.get("path", Callable())
	var base: Color = cfg.get("grass", GRASS)
	var base2: Color = cfg.get("grass2", GRASS2)
	var bump: float = cfg.get("bump", 0.35)
	var h_fn := func(x: float, z: float) -> float:
		var h := noise.get_noise_2d(x, z) * bump
		# keep the play floor nearly flat, roll the outskirts
		var edge := smoothstep(14.0, 30.0, absf(x)) + smoothstep(8.0, 22.0, absf(z))
		h += edge * (1.0 + noise.get_noise_2d(x * 2.0, z * 2.0)) * 1.2
		if river_z < 900.0:
			var d := absf(z - river_z) / (river_w * 0.5)
			h -= (1.0 - smoothstep(0.7, 1.25, d)) * 0.9
		return h
	var c_fn := func(x: float, z: float, h: float) -> Color:
		var n := noise.get_noise_2d(x * 3.0, z * 3.0)
		var c := base.lerp(base2, smoothstep(-0.2, 0.2, n))
		if path_fn.is_valid():
			c = c.lerp(cfg.get("path_color", DUST), path_fn.call(x, z))
		if river_z < 900.0:
			var d := absf(z - river_z) - river_w * 0.5
			c = c.lerp(SAND, 1.0 - smoothstep(0.0, 2.2, d))
		return c
	s.height_fn = h_fn
	if Art.has_env("tex_grass"):
		var dry: float = cfg.get("dry", 0.0)
		var w_fn := func(x: float, z: float, h: float) -> Color:
			var pw := 0.0
			if path_fn.is_valid():
				pw = path_fn.call(x, z)
			var sw := 0.0
			if river_z < 900.0:
				var d := absf(z - river_z) - river_w * 0.5
				sw = 1.0 - smoothstep(0.0, 2.2, d)
			sw = maxf(sw, cfg.get("sand", 0.0))
			var dw := clampf(dry + noise.get_noise_2d(x * 0.7, z * 0.7) * 0.6, 0.0, 1.0)
			return Color(pw, sw, dw)
		var tg := M.terrain(Vector2(120, 80), Vector2i(60, 40), h_fn, w_fn, Vector2(0, -10))
		var mi := MeshInstance3D.new()
		mi.mesh = tg.commit()
		var gm := ShaderMaterial.new()
		gm.shader = preload("res://shaders/ground.gdshader")
		gm.set_shader_parameter("tex_grass", Art.env_texture("tex_grass"))
		gm.set_shader_parameter("tex_dry", Art.env_texture("tex_grass_dry") if Art.has_env("tex_grass_dry") else Art.env_texture("tex_grass"))
		gm.set_shader_parameter("tex_path", Art.env_texture(cfg.get("path_tex", "tex_dirt")))
		gm.set_shader_parameter("tex_sand", Art.env_texture("tex_sand") if Art.has_env("tex_sand") else Art.env_texture("tex_dirt"))
		for pair in [["grass_scale", "tex_grass"], ["path_scale", cfg.get("path_tex", "tex_dirt")], ["sand_scale", "tex_sand"]]:
			var metres: float = Art.env_manifest.textures.get(pair[1], {}).get("metres", 4.0)
			gm.set_shader_parameter(pair[0], 1.0 / metres)
		gm.set_shader_parameter("tint", cfg.get("tint", Color.WHITE))
		mi.material_override = gm
		s.props.add_child(mi)
	else:
		var t := M.terrain(Vector2(120, 80), Vector2i(60, 40), h_fn, c_fn, Vector2(0, -10))
		s.add_mesh(t, Transform3D.IDENTITY, {"outline": 0.0, "hatch": 0.15})
	if river_z < 900.0:
		s.add_water(Vector3(0, -0.35, river_z), Vector2(140, river_w + 1.5), cfg.get("water", {}))


static func _scatter_trees(s: Stage, rng: RandomNumberGenerator, count: int, area: Rect2, avoid: Rect2, kind := "kadamba", scale := 1.0) -> void:
	var tree_cards: Array = {"palm": ["palm_1", "palm_2", "palm_3"], "bare": ["tree_bare_1", "tree_bare_2"]}.get(kind,
		["kadamba_1", "kadamba_2", "kadamba_3", "kadamba_1", "tamala_1", "tamala_2", "mango", "peepal", "ashoka", "kadamba_2"])
	var avail := _available(tree_cards)
	if not avail.is_empty():
		_scatter_cards(s, rng, avail, count, area, avoid, scale, true)
		return
	var variants := []
	for v in 3:
		match kind:
			"palm": variants.append(M.palm(v * 7 + 1))
			_: variants.append(M.kadamba(v * 11 + rng.randi() % 5))
	var xfs := [[], [], []]
	var tries := 0
	var placed := 0
	while placed < count and tries < count * 10:
		tries += 1
		var p := Vector2(rng.randf_range(area.position.x, area.end.x), rng.randf_range(area.position.y, area.end.y))
		if avoid.has_point(p) or _blocks_camera(p):
			continue
		var sc := rng.randf_range(0.8, 1.25) * scale
		var y := s.ground_height(p.x, p.y)
		var xf := Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * sc), Vector3(p.x, y - 0.05, p.y))
		xfs[placed % 3].append(xf)
		if absf(p.x) < 20 and absf(p.y) < 10:
			s.add_obstacle(Vector3(p.x, 0, p.y), 0.45 * sc)
		placed += 1
	for v in 3:
		s.add_multi(variants[v], xfs[v], {"sway": 0.35, "outline": 0.03})


static func _scatter(s: Stage, rng: RandomNumberGenerator, builder_fn: Callable, count: int, area: Rect2, avoid: Rect2, opts := {}, solid := 0.0, cards: Array = []) -> void:
	var avail := _available(cards)
	if not avail.is_empty():
		_scatter_cards(s, rng, avail, count, area, avoid, opts.get("scale", 1.0), solid > 0.0)
		return
	var variants := []
	for v in 3:
		variants.append(builder_fn.call(v * 5 + rng.randi() % 9))
	var xfs := [[], [], []]
	var placed := 0
	var tries := 0
	while placed < count and tries < count * 10:
		tries += 1
		var p := Vector2(rng.randf_range(area.position.x, area.end.x), rng.randf_range(area.position.y, area.end.y))
		if avoid.has_point(p) or (solid > 0.0 and _blocks_camera(p)):
			continue
		var sc := rng.randf_range(0.75, 1.3)
		xfs[placed % 3].append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * sc), Vector3(p.x, s.ground_height(p.x, p.y), p.y)))
		if solid > 0.0:
			s.add_obstacle(Vector3(p.x, 0, p.y), solid * sc)
		placed += 1
	for v in 3:
		s.add_multi(variants[v], xfs[v], opts)



# --------------------------------------------------------------------------
# Illustrated cards (preferred when the environment art is present)
# --------------------------------------------------------------------------

static func _available(names: Array) -> Array:
	var out := []
	for n in names:
		if Art.env_manifest.cards.has(n):
			out.append(n)
	return out


static func _scatter_cards(s: Stage, rng: RandomNumberGenerator, names: Array, count: int, area: Rect2, avoid: Rect2, scale := 1.0, solid := true) -> void:
	var groups := {}
	var placed := 0
	var tries := 0
	while placed < count and tries < count * 12:
		tries += 1
		var p := Vector2(rng.randf_range(area.position.x, area.end.x), rng.randf_range(area.position.y, area.end.y))
		if avoid.has_point(p) or (solid and _blocks_camera(p)):
			continue
		var name: String = names[rng.randi() % names.size()]
		var sc := rng.randf_range(0.82, 1.2) * scale
		var y := s.ground_height(p.x, p.y) - 0.04
		if not groups.has(name):
			groups[name] = []
		groups[name].append([Vector3(p.x, y, p.y), sc, rng.randf() < 0.5])
		placed += 1
	for name in groups:
		s.add_cards(name, groups[name], {"collide": solid})


## Place one illustrated prop card, or fall back to a mesh.
static func _prop(s: Stage, card: String, pos: Vector3, fallback: Callable, opts := {}) -> void:
	if Art.env_manifest.cards.has(card):
		var o := opts.duplicate()
		s.add_card(card, pos, o)
	elif fallback.is_valid():
		var b: MeshGen.Builder = fallback.call()
		s.add_mesh(b, Transform3D(Basis(Vector3.UP, opts.get("rot", 0.0)).scaled(Vector3.ONE * opts.get("scale", 1.0)), pos))
		if opts.get("solid", 0.0) > 0.0:
			s.add_obstacle(pos, opts.solid)


## A round Vraja hut: sculpted Blender mud cottage with verandah, windows & thatch roof.
static func _hut(s: Stage, pos: Vector3, seed: int, radius := 1.6, wall_h := 1.5, rot := 0.0) -> void:
	if s.has_model("hut_vraja"):
		var sc := Vector3(radius, wall_h / 1.05, radius)
		var tints := [Color(1.0, 0.99, 0.96), Color(0.98, 0.94, 0.90), Color(1.0, 0.95, 0.89), Color(0.95, 0.92, 0.88)]
		var tint: Color = tints[absi(seed) % tints.size()]
		var mxf := Transform3D(Basis(Vector3.UP, rot).scaled(sc), pos)
		if s.add_model("hut_vraja", mxf, {"tint": tint, "outline": 0.022}):
			s.add_obstacle(pos, radius * 1.15 + 0.3)
			return
	var xf := Transform3D(Basis(Vector3.UP, rot), pos)
	if not Art.has_env("tex_mud_wall"):
		s.add_mesh(M.hut(seed, radius, wall_h), xf)
		s.add_obstacle(pos, radius + 0.3)
		return
	var reps := maxf(2.0, roundf(TAU * radius / 2.4))
	var wall := M.lathe_uv(PackedVector2Array([Vector2(radius + 0.08, 0.0), Vector2(radius, 0.15), Vector2(radius, wall_h * 0.5), Vector2(radius * 0.98, wall_h)]), 22, reps)
	s.add_mesh(wall, xf, {"tex": "tex_mud_wall", "uv": true, "outline": 0.022})
	if Art.has_env("tex_wall_band"):
		var band := M.lathe_uv(PackedVector2Array([Vector2(radius + 0.025, 0.12), Vector2(radius + 0.025, 0.12 + wall_h * 0.42)]), 22, maxf(2.0, roundf(TAU * radius / 1.7)))
		s.add_mesh(band, xf, {"tex": "tex_wall_band", "uv": true, "outline": 0.0})
	var roof := M.lathe_uv(PackedVector2Array([Vector2(radius * 1.35, wall_h - 0.15), Vector2(radius * 1.25, wall_h + 0.05),
		Vector2(radius * 0.7, wall_h + 0.9), Vector2(radius * 0.25, wall_h + 1.55), Vector2(0.02, wall_h + 1.85)]), 22, reps * 1.5)
	s.add_mesh(roof, xf, {"tex": "tex_thatch" if Art.has_env("tex_thatch") else "", "uv": true, "outline": 0.03})
	var cap := M.lathe(PackedVector2Array([Vector2(radius * 1.35, wall_h - 0.16), Vector2(0.0, wall_h - 0.16)]), 22, [Color(0.35, 0.25, 0.2), Color(0.35, 0.25, 0.2)])
	s.add_mesh(cap, xf, {"outline": 0.0})
	var door := M.box(Vector3(0.75, 1.15, 0.12), Color(0.24, 0.16, 0.14))
	s.add_mesh(door, xf * Transform3D(Basis(), Vector3(0, 0.6, radius - 0.02)), {"outline": 0.015})
	var lintel := M.box(Vector3(0.95, 0.12, 0.16), M.C_RED)
	s.add_mesh(lintel, xf * Transform3D(Basis(), Vector3(0, 1.22, radius)), {"outline": 0.015})
	s.add_obstacle(pos, radius + 0.3)


static func _clouds(s: Stage, rng: RandomNumberGenerator, count := 7) -> void:
	var avail := _available(["clouds_1", "clouds_2", "clouds_3", "clouds_4", "clouds_5"])
	for i in count:
		if avail.is_empty():
			return
		var name: String = avail[i % avail.size()]
		s.add_card(name, Vector3(-80 + i * 26 + rng.randf_range(-8, 8), rng.randf_range(14, 26), -110 + rng.randf_range(-15, 10)),
			{"ground": false, "keep_y": true, "scale": rng.randf_range(1.4, 2.4), "flip": rng.randf() < 0.5})

## Nothing tall may stand between the camera and the play floor.
static func _blocks_camera(p: Vector2) -> bool:
	return p.y > 4.5 and absf(p.x) < 16.0


static func _flowers(s: Stage, rng: RandomNumberGenerator, count: int, area: Rect2) -> void:
	var fl := _available(["flowers_1", "flowers_2", "flowers_3", "flowers_4"])
	if not fl.is_empty():
		_scatter_cards(s, rng, fl, count / 4, area, Rect2(), 1.0, false)
		return
	var cols := [Color(0.98, 0.85, 0.35), Color(1, 0.96, 0.92), Color(0.95, 0.55, 0.62), Color(0.75, 0.6, 0.95)]
	for c in cols.size():
		var xfs := []
		for i in count / cols.size():
			var p := Vector2(rng.randf_range(area.position.x, area.end.x), rng.randf_range(area.position.y, area.end.y))
			xfs.append(Transform3D(Basis(), Vector3(p.x, s.ground_height(p.x, p.y) + 0.06, p.y)))
		s.add_multi(M.blob(Vector3(0.07, 0.05, 0.07), 3, 5, cols[c], 0.1, c), xfs, {"outline": 0.008, "hatch": 0.0})


static func _far_hills(s: Stage, rng: RandomNumberGenerator, col := Color(0.6, 0.66, 0.55), z := -55.0, with_govardhana := false) -> void:
	_clouds(s, rng)
	if Art.env_manifest.cards.has("hills_far_1"):
		s.add_card("hills_far_2" if Art.env_manifest.cards.has("hills_far_2") else "hills_far_1", Vector3(0, -2.0, z - 30), {"ground": false, "keep_y": true, "scale": 1.5})
		s.add_card("hills_far_1", Vector3(rng.randf_range(-10, 10), -1.5, z), {"ground": false, "keep_y": true, "scale": 1.1, "flip": rng.randf() < 0.5})
		if with_govardhana and Art.env_manifest.cards.has("govardhana"):
			s.add_card("govardhana", Vector3(22, -1.0, z + 8), {"ground": false, "keep_y": true, "scale": 0.7})
		return
	for i in 9:
		var x := -70.0 + i * 17.0 + rng.randf_range(-4, 4)
		var r := rng.randf_range(9, 16)
		var b := M.blob(Vector3(r, r * rng.randf_range(0.25, 0.45), r * 0.6), 6, 14, col.lerp(Color(0.7, 0.72, 0.68), rng.randf() * 0.4), 0.2, i)
		s.add_mesh(b, Transform3D(Basis(), Vector3(x, -1.5, z + rng.randf_range(-6, 6))), {"outline": 0.06, "hatch": 0.0})
	if with_govardhana:
		s.add_mesh(M.hill(4, 14.0, 7.0), Transform3D(Basis(), Vector3(18, -1.0, z + 12)), {"outline": 0.06})


static func _grass_tufts(s: Stage, rng: RandomNumberGenerator, count: int, area: Rect2, avoid := Rect2()) -> void:
	_scatter(s, rng, func(sd): return M.grass_tuft(sd), count, area, avoid, {"sway": 1.2, "outline": 0.0, "hatch": 0.0}, 0.0, ["grass_1", "grass_2", "grass_3", "grass_4"])


static func _ambient_birds_day(s: Stage) -> void:
	s.fx("leaves", Vector3(0, 0, -2), {"ambient": true})


static func _river_path(x: float, z: float, z0: float, z1: float, width := 1.2) -> float:
	return 0.0


# --------------------------------------------------------------------------
# Gokula / Vrindavan village
# --------------------------------------------------------------------------

static func _village(s: Stage, opts: Dictionary, vrindavan: bool) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 21 if vrindavan else 11
	var path := func(x: float, z: float) -> float:
		var main := 1.0 - smoothstep(0.9, 1.9, absf(z - (1.2 + sin(x * 0.18) * 0.8)))
		var court := 1.0 - smoothstep(3.5, 5.5, Vector2(x + 1.0, z + 0.5).length())
		return clampf(maxf(main, court), 0.0, 1.0)
	_ground(s, {"river_z": -17.0, "river_w": 8.0, "path": path, "seed": rng.seed})
	s.bounds = Rect2(-17, -9, 34, 15)
	_far_hills(s, rng, Color(0.58, 0.66, 0.52), -55, vrindavan)

	# Nanda's house: a larger compound behind the courtyard
	_hut(s, Vector3(-5.0, 0, -5.5), 2, 2.3, 1.8)
	_hut(s, Vector3(-9.5, 0, -3.8), 5, 1.6, 1.5, 0.4)
	# neighbours
	var hut_spots := [Vector3(2.5, 0, -6.8), Vector3(7.5, 0, -7.4), Vector3(-13.5, 0, -6.5), Vector3(12.5, 0, -5.5), Vector3(-14.5, 0, 2.5), Vector3(14.5, 0, 3.0)]
	for i in hut_spots.size():
		_hut(s, hut_spots[i], i + 7, rng.randf_range(1.3, 1.7), 1.4, rng.randf() * TAU)
	# courtyard things
	_prop(s, "tulasi", Vector3(-1.0, 0, -2.2), func(): return M.tulasi_planter(), {"solid": 0.6})
	_prop(s, "churn", Vector3(-3.4, 0, -1.0), func(): return M.churn(), {"solid": 0.5})
	_prop(s, "pots", Vector3(-6.4, 0, -2.3), func(): return M.pot(0.3), {"solid": 0.6})
	# hanging butter pots (sikā) near the house
	var sika := func():
		var b := MeshGen.Builder.new()
		for i in 3:
			b.append(M.pot(0.3, M.C_CLAY, Color(0.98, 0.95, 0.85)), Transform3D(Basis(), Vector3(i * 0.7, 1.5 + (i % 2) * 0.3, 0)))
		return b
	_prop(s, "sika_pots", Vector3(-7.4, 0, -3.1), sika, {"solid": 0.5})
	# wooden mortar (ulūkhala) used in Damodara-lila
	_prop(s, "mortar", Vector3(1.8, 0, -1.6), func(): return M.lathe(PackedVector2Array([Vector2(0.35, 0), Vector2(0.3, 0.2), Vector2(0.24, 0.45), Vector2(0.32, 0.65), Vector2(0.0, 0.62)]), 10,
		[M.C_TRUNK, M.C_TRUNK, M.C_TRUNK.lightened(0.1), M.C_TRUNK.lightened(0.2), Color(0.3, 0.2, 0.15)]), {"solid": 0.4})
	# cart (śakaṭa)
	_prop(s, "cart", Vector3(-11.0, 0, 0.2), func(): return M.cart(), {"solid": 1.2})
	_prop(s, "haystack", Vector3(13.5, 0, -2.6), Callable(), {"solid": 0.9})
	_prop(s, "well", Vector3(-12.2, 0, -2.0), Callable(), {"solid": 0.8})
	# cow pen
	if Art.env_manifest.cards.has("fence_1"):
		for x in [7.0, 9.0, 11.0]:
			s.add_card("fence_1" if int(x) % 2 == 1 else "fence_2", Vector3(x, 0, -3.3))
		s.add_card("fence_2", Vector3(12.6, 0, -0.4))
	else:
		s.add_mesh(M.fence(6.0, 1), Transform3D(Basis(), Vector3(9.0, 0, -3.2)))
		s.add_mesh(M.fence(4.0, 2), Transform3D(Basis(Vector3.UP, PI * 0.5), Vector3(6.0, 0, -1.2)))
		s.add_mesh(M.fence(4.0, 3), Transform3D(Basis(Vector3.UP, PI * 0.5), Vector3(12.0, 0, -1.2)))
	if Art.env_manifest.cards.has("torana"):
		s.add_card("torana", Vector3(-5.0, 2.4, -3.2), {"ground": false, "keep_y": true, "scale": 0.8})
	if Art.env_manifest.cards.has("rangoli_1"):
		var rg := s.add_card("rangoli_1", Vector3(-1.0, 0.02, 0.6), {"ground": false, "keep_y": true})
		if rg:
			rg.rotation.x = -PI * 0.5
	# Courtyard oil lamps (dīpa-stambha) flanking Nanda's doorway
	if s.has_model("lamp_dipa"):
		for lx in [-6.8, -3.2]:
			s.add_model("lamp_dipa", Transform3D(Basis(), Vector3(lx, 0, -2.5)), {"outline": 0.018})
			s.fx("fire", Vector3(lx, 1.24, -2.5), {"ambient": true, "amount": 10, "size": 0.18, "width": 0.04, "depth": 0.04})
	# Gentle rising hearth smoke above Nanda's cottage
	s.fx("smoke", Vector3(-5.3, 3.6, -5.8), {"ambient": true})
	# Drifting golden pollen / sparkles around the tulasi altar
	s.fx("sparkle", Vector3(-1.0, 1.1, -2.2), {"ambient": true, "once": false, "amount": 6, "radius": 0.45})
	# twin arjuna trees beside the yard
	if Art.env_manifest.cards.has("peepal"):
		s.add_card("peepal", Vector3(4.6, 0, -3.4), {"scale": 0.85, "solid": 0.45})
		s.add_card("peepal", Vector3(6.1, 0, -3.1), {"scale": 0.8, "flip": true, "solid": 0.45})
	else:
		var twin := M.kadamba(41, 5.2)
		s.add_mesh(twin, Transform3D(Basis(), Vector3(4.6, 0, -3.4)), {"sway": 0.3, "outline": 0.03})
		s.add_mesh(twin, Transform3D(Basis(Vector3.UP, 1.5), Vector3(6.1, 0, -3.1)), {"sway": 0.3, "outline": 0.03})
		s.add_obstacle(Vector3(4.6, 0, -3.4), 0.45)
		s.add_obstacle(Vector3(6.1, 0, -3.1), 0.45)
	_scatter_trees(s, rng, 26, Rect2(-34, -16, 68, 4), Rect2())
	_scatter_trees(s, rng, 14, Rect2(-34, -12, 14, 22), Rect2())
	_scatter_trees(s, rng, 14, Rect2(20, -12, 14, 22), Rect2())
	_scatter_trees(s, rng, 10, Rect2(-30, 8, 60, 6), Rect2())
	_scatter(s, rng, func(sd): return M.bush(sd), 18, Rect2(-18, -10, 36, 20), Rect2(-12, -6, 26, 11), {"sway": 0.3}, 0.5, ["bush_1", "bush_2", "bush_3", "bush_4"])
	_grass_tufts(s, rng, 160, Rect2(-20, -10, 40, 20), Rect2(-7, -3, 12, 6))
	_flowers(s, rng, 80, Rect2(-20, -10, 40, 20))
	if vrindavan:
		_scatter(s, rng, func(sd): return M.lotus(), 8, Rect2(-20, -19, 40, 4), Rect2(), {"outline": 0.01}, 0.0, ["lotus_1", "lotus_2"])
	s.marks = {
		"center": Vector3(0, 0, 0), "camera": Vector3(-1, 0, 0),
		"courtyard": Vector3(-1.0, 0, 0.3), "home": Vector3(-5.0, 0, -2.8), "door": Vector3(-5.0, 0, -3.0),
		"churn": Vector3(-3.4, 0, -0.3), "tulasi": Vector3(-1.0, 0, -1.4), "mortar": Vector3(1.8, 0, -0.9),
		"butter_pots": Vector3(-6.5, 0, -2.0), "cart": Vector3(-10.0, 0, 1.6), "cowshed": Vector3(9.0, 0, -1.5),
		"pen_gate": Vector3(11.0, 0, 1.6), "twin_trees": Vector3(5.35, 0, -2.2), "gate": Vector3(15.0, 0, 1.2),
		"path_west": Vector3(-15.0, 0, 1.5), "path_east": Vector3(15.5, 0, 1.0), "yard_left": Vector3(-7.5, 0, 2.5),
		"yard_right": Vector3(3.5, 0, 1.5), "front": Vector3(0, 0, 4.5), "riverside": Vector3(-2.0, 0, -8.5),
		"neighbour": Vector3(2.5, 0, -4.4), "neighbour2": Vector3(7.0, 0, -5.2),
	}


# --------------------------------------------------------------------------
# Pastures of Vrindavan
# --------------------------------------------------------------------------

static func _pasture(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = opts.get("seed", 31)
	_ground(s, {"river_z": -12.0, "river_w": 9.0, "seed": rng.seed, "grass": Color(0.58, 0.7, 0.36), "grass2": Color(0.5, 0.66, 0.34)})
	s.bounds = Rect2(-17, -7.5, 34, 14)
	_far_hills(s, rng, Color(0.56, 0.64, 0.5), -50, true)
	if s.has_model("tree_kadamba") and s.add_model("tree_kadamba", Transform3D(Basis().scaled(Vector3.ONE * 0.78), Vector3(-6.2, 0, -5.2)), {"sway": 0.22, "outline": 0.025}):
		s.fx("sparkle", Vector3(-6.2, 3.3, -5.2), {"ambient": true, "once": false, "amount": 6, "radius": 1.7})
	else:
		var big := M.kadamba(77, 5.5)
		s.add_mesh(big, Transform3D(Basis(), Vector3(-6.0, 0, -3.5)), {"sway": 0.3, "outline": 0.03})
	s.add_obstacle(Vector3(-6.2, 0, -5.2), 0.55)
	_scatter_trees(s, rng, 30, Rect2(-36, -26, 72, 10), Rect2())
	_scatter_trees(s, rng, 12, Rect2(-34, -8, 14, 20), Rect2())
	_scatter_trees(s, rng, 12, Rect2(20, -8, 14, 20), Rect2())
	_scatter_trees(s, rng, 8, Rect2(-30, 7, 60, 6), Rect2())
	_scatter(s, rng, func(sd): return M.bush(sd), 22, Rect2(-18, -8, 36, 16), Rect2(-12, -5, 24, 10), {"sway": 0.3}, 0.5, ["bush_1", "bush_2", "bush_3", "bush_4"])
	_scatter(s, rng, func(sd): return M.rock(sd, 0.5), 8, Rect2(-18, -8, 36, 16), Rect2(-10, -4, 20, 8), {}, 0.45, ["rock_1", "rock_2", "rock_3"])
	if s.has_model("rock_boulder"):
		s.add_model("rock_boulder", Transform3D(Basis(Vector3.UP, 0.5).scaled(Vector3.ONE * 1.15), Vector3(5.2, s.ground_height(5.2, -3.4) - 0.05, -3.4)), {"outline": 0.022})
		s.add_obstacle(Vector3(5.2, 0, -3.4), 0.85)
	_grass_tufts(s, rng, 220, Rect2(-20, -8, 40, 18))
	_flowers(s, rng, 110, Rect2(-20, -8, 40, 18))
	_scatter(s, rng, func(sd): return M.lotus(), 10, Rect2(-24, -14, 48, 4), Rect2(), {"outline": 0.01}, 0.0, ["lotus_1", "lotus_2"])
	s.marks = {
		"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "meadow": Vector3(2, 0, 0.5), "kadamba": Vector3(-6.2, 0, -3.9),
		"riverbank": Vector3(0, 0, -6.6), "rock": Vector3(5, 0, -3), "grove_left": Vector3(-14, 0, 1), "grove_right": Vector3(14, 0, 1),
		"path_west": Vector3(-16, 0, 2), "path_east": Vector3(16, 0, 2), "front": Vector3(0, 0, 4.5), "herd": Vector3(6, 0, -1),
		"far_left": Vector3(-11, 0, -4), "far_right": Vector3(11, 0, -4),
	}


static func _yamuna(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = opts.get("seed", 51)
	_ground(s, {"river_z": -6.5, "river_w": 11.0, "seed": rng.seed, "grass": SAND.lerp(GRASS, 0.5), "grass2": SAND, "bump": 0.15, "sand": 0.1})
	s.bounds = Rect2(-17, -2.2, 34, 9)
	_far_hills(s, rng, Color(0.56, 0.64, 0.52), -45, false)
	if s.has_model("tree_kadamba") and s.add_model("tree_kadamba", Transform3D(Basis(Vector3.UP, 0.6).scaled(Vector3.ONE * 0.72), Vector3(-4.6, 0, -1.8)), {"sway": 0.22, "outline": 0.025}):
		s.fx("sparkle", Vector3(-4.6, 3.1, -1.8), {"ambient": true, "once": false, "amount": 6, "radius": 1.6})
	else:
		var kd := M.kadamba(13, 6.0)
		s.add_mesh(kd, Transform3D(Basis(), Vector3(-4.5, 0, -1.2)), {"sway": 0.3, "outline": 0.03})
	s.add_obstacle(Vector3(-4.6, 0, -1.8), 0.55)
	_scatter_trees(s, rng, 30, Rect2(-40, -24, 80, 8), Rect2())
	_scatter_trees(s, rng, 10, Rect2(-32, 2, 12, 12), Rect2())
	_scatter_trees(s, rng, 10, Rect2(20, 2, 12, 12), Rect2())
	_scatter(s, rng, func(sd): return M.lotus(), 16, Rect2(-20, -11, 40, 8), Rect2(-6, -6, 12, 4), {"outline": 0.01}, 0.0, ["lotus_1", "lotus_2"])
	_grass_tufts(s, rng, 100, Rect2(-20, 2, 40, 10))
	_flowers(s, rng, 50, Rect2(-20, 2, 40, 10))
	s.marks = {
		"center": Vector3(0, 0, 1.5), "camera": Vector3(0, 0, 0.5), "bank": Vector3(0, 0, 0.0), "kadamba": Vector3(-4.5, 0, 0.0),
		"kadamba_top": Vector3(-4.5, 3.6, -1.2), "water": Vector3(0, -0.3, -4.5), "shallows": Vector3(2.0, -0.2, -2.6),
		"far_water": Vector3(0, -0.3, -9.0), "left": Vector3(-12, 0, 2.5), "right": Vector3(12, 0, 2.5), "front": Vector3(0, 0, 5.0),
		"ghat": Vector3(4.0, 0, -0.8),
	}


static func _kaliya(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 61
	_ground(s, {"river_z": -6.0, "river_w": 12.0, "seed": rng.seed, "grass": Color(0.5, 0.52, 0.38), "grass2": Color(0.42, 0.44, 0.34), "bump": 0.2, "dry": 0.6, "tint": Color(0.78, 0.76, 0.7),
		"water": {"darkness": opts.get("poison", 1.0)}})
	s.bounds = Rect2(-16, -1.5, 32, 8)
	_far_hills(s, rng, Color(0.5, 0.52, 0.48), -42)
	if Art.env_manifest.cards.has("kadamba_2"):
		s.add_card("kadamba_2", Vector3(-3.0, 0, -0.8), {"scale": 0.9, "solid": 0.5})
	else:
		s.add_mesh(M.kadamba(17, 6.2), Transform3D(Basis(), Vector3(-3.0, 0, -0.8)), {"sway": 0.2, "outline": 0.03})
		s.add_obstacle(Vector3(-3.0, 0, -0.8), 0.5)
	# withered trees around the poisoned water
	var bare := _available(["tree_bare_1", "tree_bare_2"])
	for i in (0 if not bare.is_empty() else 8):
		var x := rng.randf_range(-16, 16)
		var z := rng.randf_range(-18, -14) if i % 2 == 0 else rng.randf_range(3, 8)
		var b := M.limb(Vector3.ZERO, Vector3(rng.randf_range(-0.5, 0.5), rng.randf_range(2.5, 3.5), 0), 0.18, 0.05, Color(0.35, 0.3, 0.28), 6, Vector3(0.3, 0, 0))
		b.append(M.limb(Vector3(0, 1.8, 0), Vector3(0.9, 2.6, 0.2), 0.07, 0.02, Color(0.35, 0.3, 0.28), 5))
		s.add_mesh(b, Transform3D(Basis(Vector3.UP, rng.randf() * TAU), Vector3(x, s.ground_height(x, z), z)))
	if not bare.is_empty():
		_scatter_cards(s, rng, bare, 10, Rect2(-24, -19, 48, 5), Rect2(), 1.0, false)
		_scatter_cards(s, rng, bare, 4, Rect2(-20, 2.5, 8, 4), Rect2(), 0.9, true)
		_scatter_cards(s, rng, bare, 4, Rect2(12, 2.5, 8, 4), Rect2(), 0.9, true)
	_scatter_trees(s, rng, 18, Rect2(-40, -30, 80, 8), Rect2(), "kadamba", 0.9)
	_scatter(s, rng, func(sd): return M.rock(sd, 0.6, Color(0.5, 0.48, 0.46)), 10, Rect2(-18, -2, 36, 10), Rect2(-8, -1, 16, 6), {}, 0.5, ["rock_1", "rock_2", "rock_3"])
	s.fx("smoke", Vector3(0, -0.3, -6), {"ambient": true, "color": Color(0.3, 0.4, 0.3, 0.5)})
	s.marks = {
		"center": Vector3(0, 0, 1.5), "camera": Vector3(0, 0, 0.5), "bank": Vector3(0, 0, 0.5), "kadamba": Vector3(-3.0, 0, 0.4),
		"kadamba_top": Vector3(-3.0, 3.8, -0.8), "pool": Vector3(1.0, -0.3, -5.5), "pool_near": Vector3(0.5, -0.2, -3.2),
		"left": Vector3(-11, 0, 2.5), "right": Vector3(11, 0, 2.5), "front": Vector3(0, 0, 5.0),
	}


static func _govardhana(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 71
	_ground(s, {"seed": rng.seed})
	s.bounds = Rect2(-16, -5, 32, 11)
	_far_hills(s, rng, Color(0.56, 0.62, 0.52), -55)
	if Art.env_manifest.cards.has("govardhana"):
		# the illustrated hill: a card that can be lifted like an umbrella
		var card := s.add_card("govardhana", Vector3(0, -0.4, -26.0), {"ground": false, "keep_y": true, "scale": 0.6})
		card.name = "Govardhana"
		s.set_meta("hill", card)
		_scatter_trees(s, rng, 20, Rect2(-36, -20, 18, 30), Rect2())
		_scatter_trees(s, rng, 20, Rect2(18, -20, 18, 30), Rect2())
		_scatter(s, rng, func(sd): return M.rock(sd, 0.7), 10, Rect2(-16, -8, 32, 4), Rect2(), {}, 0.6, ["rock_1", "rock_2", "rock_3"])
		_grass_tufts(s, rng, 180, Rect2(-20, -6, 40, 16))
		_flowers(s, rng, 90, Rect2(-20, -6, 40, 16))
		s.marks = {
			"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, -1), "hill": Vector3(0, 0, -5.0), "hill_top": Vector3(0, 6.0, -13.0),
			"foot": Vector3(0, 0, -4.2), "offering": Vector3(-2.5, 0, -2.0), "left": Vector3(-11, 0, 1.5), "right": Vector3(11, 0, 1.5),
			"front": Vector3(0, 0, 4.0), "under": Vector3(0, 0, -1.0),
		}
		return
	var hill := M.hill(9, 15.0, 9.0)
	var hill_node := s.add_mesh(hill, Transform3D(Basis(), Vector3(0, -1.0, -19.0)), {"outline": 0.05})
	hill_node.name = "Govardhana"
	s.set_meta("hill", hill_node)
	# trees on the hill
	var on_hill := []
	for i in 14:
		var a := rng.randf_range(0.2, PI - 0.2)
		var r := rng.randf_range(3.0, 9.0)
		on_hill.append(Transform3D(Basis().scaled(Vector3.ONE * 0.7), Vector3(cos(a) * r * 1.3, 7.0 - r * 0.55, -17.0 - sin(a) * r * 0.5)))
	var t := M.kadamba(3, 4.0)
	var tree_holder := Node3D.new()
	hill_node.add_child(tree_holder)
	for xf in on_hill:
		s.add_mesh(t, xf.translated(Vector3(0, 1.0, 19.0)), {"sway": 0.3, "outline": 0.03}, hill_node)
	_scatter_trees(s, rng, 20, Rect2(-36, -20, 18, 30), Rect2())
	_scatter_trees(s, rng, 20, Rect2(18, -20, 18, 30), Rect2())
	_scatter(s, rng, func(sd): return M.rock(sd, 0.7), 10, Rect2(-16, -8, 32, 4), Rect2(), {}, 0.6, ["rock_1", "rock_2", "rock_3"])
	_grass_tufts(s, rng, 180, Rect2(-20, -6, 40, 16))
	_flowers(s, rng, 90, Rect2(-20, -6, 40, 16))
	s.marks = {
		"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, -1), "hill": Vector3(0, 0, -5.0), "hill_top": Vector3(0, 8.0, -19.0),
		"foot": Vector3(0, 0, -4.2), "offering": Vector3(-2.5, 0, -2.0), "left": Vector3(-11, 0, 1.5), "right": Vector3(11, 0, 1.5),
		"front": Vector3(0, 0, 4.0), "under": Vector3(0, 0, -1.0),
	}


static func _talavana(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 81
	_ground(s, {"seed": rng.seed, "grass": Color(0.72, 0.68, 0.45), "grass2": Color(0.64, 0.62, 0.4), "dry": 0.75})
	s.bounds = Rect2(-16, -7, 32, 13)
	_far_hills(s, rng, Color(0.62, 0.62, 0.5), -50)
	var palms := []
	for i in 24:
		var p := Vector2(rng.randf_range(-24, 24), rng.randf_range(-18, 4))
		if absf(p.x) < 6 and absf(p.y) < 3:
			continue
		if p.y > -2.0 and absf(p.x) < 13.0:
			continue
		palms.append(p)
	var pcards := _available(["palm_1", "palm_2", "palm_3"])
	if not pcards.is_empty():
		var groups := {}
		for i in palms.size():
			var p: Vector2 = palms[i]
			if _blocks_camera(p):
				continue
			var n: String = pcards[i % pcards.size()]
			if not groups.has(n):
				groups[n] = []
			groups[n].append([Vector3(p.x, s.ground_height(p.x, p.y) - 0.05, p.y), rng.randf_range(0.85, 1.15), rng.randf() < 0.5])
		for n in groups:
			s.add_cards(n, groups[n])
		palms = palms.filter(func(p): return not _blocks_camera(p))
	var variants := [M.palm(1), M.palm(2), M.palm(3)]
	for i in (palms.size() if pcards.is_empty() else 0):
		var p: Vector2 = palms[i]
		s.add_mesh(variants[i % 3], Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(0.9, 1.2)), Vector3(p.x, s.ground_height(p.x, p.y), p.y)), {"sway": 0.25, "outline": 0.03})
		if absf(p.x) < 18 and absf(p.y) < 8:
			s.add_obstacle(Vector3(p.x, 0, p.y), 0.4)
	_grass_tufts(s, rng, 120, Rect2(-20, -8, 40, 16))
	_flowers(s, rng, 60, Rect2(-20, -8, 40, 16))
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "grove": Vector3(0, 0, -3), "left": Vector3(-10, 0, 2), "right": Vector3(10, 0, 2), "front": Vector3(0, 0, 4)}
	var i2 := 0
	for p in palms:
		if absf(p.x) < 16 and absf(p.y) < 7:
			s.marks["palm%d" % i2] = Vector3(p.x + 0.8, 0, p.y + 0.8)
			i2 += 1


static func _rasa(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 91
	_ground(s, {"river_z": -11.0, "river_w": 10.0, "seed": rng.seed, "grass": Color(0.6, 0.66, 0.45), "grass2": SAND, "bump": 0.1,
		"path": func(x, z): return 1.0 - smoothstep(5.0, 7.0, Vector2(x, z + 0.5).length()), "path_color": SAND})
	s.bounds = Rect2(-15, -6, 30, 12)
	_far_hills(s, rng, Color(0.4, 0.45, 0.55), -50, true)
	_scatter_trees(s, rng, 36, Rect2(-36, -30, 72, 16), Rect2())
	_scatter_trees(s, rng, 14, Rect2(-32, -8, 14, 20), Rect2())
	_scatter_trees(s, rng, 14, Rect2(18, -8, 14, 20), Rect2())
	# jasmine (mallika) bushes in bloom
	_scatter(s, rng, func(sd): return M.bush(sd + 100, 0.7, Color(0.36, 0.5, 0.34)), 26, Rect2(-16, -8, 32, 16), Rect2(-8, -7, 16, 13), {"sway": 0.2}, 0.5, ["bush_1", "bush_2", "bush_3", "bush_4"])
	_scatter(s, rng, func(sd): return M.lotus(Color(1, 0.95, 0.95)), 14, Rect2(-22, -15, 44, 6), Rect2(), {"outline": 0.01}, 0.0, ["lotus_1", "lotus_2"])
	s.fx("fireflies", Vector3(0, 0, -1), {"ambient": true})
	if Art.env_manifest.cards.has("moon"):
		s.add_card("moon", Vector3(10, 22, -70), {"ground": false, "keep_y": true, "scale": 0.9})
	s.marks = {"center": Vector3(0, 0, -0.5), "camera": Vector3(0, 0, -0.5), "circle": Vector3(0, 0, -0.5), "riverbank": Vector3(0, 0, -5),
		"left": Vector3(-11, 0, 1), "right": Vector3(11, 0, 1), "front": Vector3(0, 0, 4), "bower": Vector3(-9, 0, -4), "bower2": Vector3(9, 0, -4)}


static func _forest(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = opts.get("seed", 101)
	_ground(s, {"seed": rng.seed, "grass": Color(0.42, 0.58, 0.32), "grass2": Color(0.36, 0.5, 0.3)})
	s.bounds = Rect2(-16, -7, 32, 13)
	_far_hills(s, rng, Color(0.45, 0.55, 0.45), -40)
	_scatter_trees(s, rng, 60, Rect2(-40, -30, 80, 24), Rect2())
	_scatter_trees(s, rng, 26, Rect2(-36, -8, 18, 22), Rect2())
	_scatter_trees(s, rng, 26, Rect2(18, -8, 18, 22), Rect2())
	_scatter_trees(s, rng, 9, Rect2(-14, -6, 28, 11), Rect2(-5, -2, 10, 5))
	_scatter(s, rng, func(sd): return M.bush(sd, 1.0), 30, Rect2(-17, -8, 34, 16), Rect2(-4, -2, 8, 4), {"sway": 0.3}, 0.6, ["bush_1", "bush_2", "bush_3", "bush_4"])
	_grass_tufts(s, rng, 200, Rect2(-20, -8, 40, 16))
	_flowers(s, rng, 100, Rect2(-20, -8, 40, 16))
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "clearing": Vector3(0, 0, 0), "left": Vector3(-12, 0, 1), "right": Vector3(12, 0, 1),
		"front": Vector3(0, 0, 4), "back": Vector3(0, 0, -5), "cave": Vector3(8, 0, -5)}


static func _firelight(s: Stage, opts: Dictionary) -> void:
	_village(s, opts, true)
	s.bounds = Rect2(-8, -3, 16, 8)
	if not (s.has_model("fire_pit") and s.add_model("fire_pit", Transform3D(Basis(), Vector3(0, 0, 1.5)), {"outline": 0.02})):
		s.add_mesh(M.lathe(PackedVector2Array([Vector2(0.7, 0), Vector2(0.75, 0.15), Vector2(0.5, 0.2), Vector2(0.0, 0.18)]), 10,
			[M.C_STONE, M.C_STONE, Color(0.2, 0.15, 0.12), Color(0.2, 0.15, 0.12)]), Transform3D(Basis(), Vector3(0, 0, 1.5)))
	s.add_obstacle(Vector3(0, 0, 1.5), 0.8)
	s.fx("fire", Vector3(0, 0.15, 1.5), {"ambient": true})
	s.fx("smoke", Vector3(0, 1.0, 1.5), {"ambient": true})
	s.fx("fireflies", Vector3(0, 0.8, 0.5), {"ambient": true})
	s.marks["fire"] = Vector3(0, 0, 1.5)
	s.marks["teller"] = Vector3(0, 0, -0.2)
	s.marks["seat_l"] = Vector3(-1.8, 0, 2.0)
	s.marks["seat_r"] = Vector3(1.8, 0, 2.0)
	s.marks["seat_l2"] = Vector3(-1.4, 0, 3.0)
	s.marks["seat_r2"] = Vector3(1.4, 0, 3.0)
	s.marks["seat_front"] = Vector3(0.3, 0, 3.4)
	s.marks["camera"] = Vector3(0, 0, 1.2)


# --------------------------------------------------------------------------
# Cities: Mathura and Dvaraka
# --------------------------------------------------------------------------

static func _city(s: Stage, opts: Dictionary, sea: bool) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 121 if sea else 111
	var path := func(x: float, z: float) -> float:
		return 1.0 - smoothstep(4.0, 4.6, absf(z - 0.5))
	_ground(s, {"seed": rng.seed, "path": path, "path_color": Color(0.82, 0.76, 0.68), "path_tex": "tex_stone", "grass": Color(0.6, 0.66, 0.42),
		"river_z": -30.0 if sea else 999.0, "river_w": 40.0, "bump": 0.1})
	s.bounds = Rect2(-17, -3.5, 34, 8.5)
	var stone := Color(0.95, 0.9, 0.82) if sea else Color(0.9, 0.78, 0.66)
	var accent := Color(0.2, 0.5, 0.55) if sea else M.C_RED
	var sky_card := "city_dvaraka" if sea else "city_mathura"
	var ptex := "tex_marble" if sea else "tex_stone"
	var ptint := Color(1.0, 0.99, 0.96) if sea else Color(0.96, 0.86, 0.76)
	if Art.env_manifest.cards.has(sky_card):
		# the painted city as a backdrop, with sculpted Blender buildings in front
		s.add_card(sky_card, Vector3(0, -1.4, -58), {"ground": false, "keep_y": true, "scale": 0.27})
		_scatter_cards(s, rng, _available(["palm_1", "palm_2", "palm_3"] if sea else ["kadamba_1", "kadamba_3", "tamala_1", "ashoka", "mango"]), 9, Rect2(-30, -24, 60, 12), Rect2(-6, -24, 12, 12), 0.9, false)
		for x in [-15.0, 15.0]:
			if not (s.has_model("palace_tower") and s.add_model("palace_tower", Transform3D(Basis(), Vector3(x, 0, -7.8)), {"tint": ptint, "tex_override": ptex, "outline": 0.028})):
				var b := M.palace(5.0, 3.5, 2, int(x), stone, accent)
				s.add_mesh(b, Transform3D(Basis(), Vector3(x, 0, -7.5)), {"outline": 0.03, "tex": ptex})
			s.add_box_obstacle(Vector3(x, 0, -7.8), Vector2(5.4, 3.8))
	else:
		for i in 7:
			var x := -18.0 + i * 6.0
			if not (s.has_model("palace_tower") and s.add_model("palace_tower", Transform3D(Basis().scaled(Vector3.ONE * rng.randf_range(0.85, 1.15)), Vector3(x, 0, -8.0 - rng.randf_range(0, 2.0))), {"tint": ptint, "tex_override": ptex, "outline": 0.028})):
				var b := M.palace(rng.randf_range(4.0, 5.5), 3.5, 2 + rng.randi() % 2, i, stone, accent)
				s.add_mesh(b, Transform3D(Basis(), Vector3(x, 0, -8.0 - rng.randf_range(0, 2.0))), {"outline": 0.03})
			s.add_box_obstacle(Vector3(x, 0, -8.0), Vector2(5.0, 3.6))
		var main := M.palace(9.0, 5.0, 4, 99, stone.lightened(0.05), M.C_GOLD if sea else accent)
		s.add_mesh(main, Transform3D(Basis(), Vector3(4, 0, -17)), {"outline": 0.04})
	# Ceremonial gate
	if s.has_model("gate_arch") and s.add_model("gate_arch", Transform3D(Basis(), Vector3(-14.0, 0, 0.5)), {"tint": ptint, "tex_override": ptex, "outline": 0.024}):
		s.add_obstacle(Vector3(-15.65, 0, 0.5), 0.48)
		s.add_obstacle(Vector3(-12.35, 0, 0.5), 0.48)
	else:
		for sx in [-1, 1]:
			s.add_mesh(M.pillar(4.0, stone), Transform3D(Basis(), Vector3(-14.0 + sx * 1.6, 0, 0.5)))
			s.add_obstacle(Vector3(-14.0 + sx * 1.6, 0, 0.5), 0.4)
		s.add_mesh(M.box(Vector3(4.2, 0.6, 0.8), stone, accent), Transform3D(Basis(), Vector3(-14.0, 4.2, 0.5)))
	for i in 6:
		var lx := -12.5 + i * 5.0
		if s.has_model("lamp_dipa") and s.add_model("lamp_dipa", Transform3D(Basis(), Vector3(lx, 0, -3.6)), {"outline": 0.018}):
			s.fx("fire", Vector3(lx, 1.24, -3.6), {"ambient": true, "amount": 10, "size": 0.18, "width": 0.04, "depth": 0.04})
			s.add_obstacle(Vector3(lx, 0, -3.6), 0.34)
		else:
			s.add_mesh(M.lamp_post(), Transform3D(Basis(), Vector3(lx, 0, -3.6)))
	if s.has_model("arena_banner"):
		for bx in [-10.0, 10.0]:
			s.add_model("arena_banner", Transform3D(Basis(), Vector3(bx, 0, -4.4)), {"outline": 0.02, "sway": 0.25})
			s.add_obstacle(Vector3(bx, 0, -4.4), 0.4)
	_scatter(s, rng, func(sd): return M.palm(sd, 5.0) if sea else M.kadamba(sd), 8, Rect2(-34, 2, 14, 10), Rect2(), {"sway": 0.3, "outline": 0.03}, 0.0, ["palm_1", "palm_2", "palm_3"] if sea else ["kadamba_1", "kadamba_2", "tamala_1"])
	_scatter(s, rng, func(sd): return M.palm(sd, 5.0) if sea else M.kadamba(sd), 8, Rect2(20, 2, 14, 10), Rect2(), {"sway": 0.3, "outline": 0.03}, 0.0, ["palm_1", "palm_2", "palm_3"] if sea else ["kadamba_1", "kadamba_2", "tamala_1"])
	s.fx("sparkle", Vector3(0, 1.8, -2.5), {"ambient": true, "once": false, "amount": 8, "radius": 6.0})
	_far_hills(s, rng, Color(0.62, 0.66, 0.6), -60)
	s.marks = {"center": Vector3(0, 0, 0.5), "camera": Vector3(0, 0, 0.5), "gate": Vector3(-14, 0, 1.5), "street": Vector3(0, 0, 1.0),
		"palace": Vector3(4, 0, -3.0), "left": Vector3(-10, 0, 2), "right": Vector3(10, 0, 2), "front": Vector3(0, 0, 4.0),
		"shop": Vector3(-4, 0, -2.5), "shop2": Vector3(6, 0, -2.5)}
	if sea:
		s.marks["shore"] = Vector3(0, 0, -6)


static func _arena(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 131
	_ground(s, {"seed": rng.seed, "grass": Color(0.82, 0.72, 0.56), "grass2": Color(0.78, 0.68, 0.52), "bump": 0.05, "sand": 1.0})
	s.bounds = Rect2(-10, -4, 20, 9)
	# Tiered carved sandstone spectator stands with festival canopy awnings
	if s.has_model("arena_stands"):
		for k in 9:
			var a := PI + PI * (k + 0.5) / 9.0
			# Leave central sightline behind Kamsa's royal pavilion open
			if k == 4:
				continue
			var pos := Vector3(cos(a) * 14.2, 0.0, sin(a) * 10.6 - 2.6)
			# Model faces -Y in Blender (+Z in Godot); point toward arena center (0, 0, 0)
			var yaw := atan2(-pos.x, -pos.z)
			s.add_model("arena_stands", Transform3D(Basis(Vector3.UP, yaw), pos), {"tex_override": "tex_stone", "outline": 0.022})
	else:
		for tier in 3:
			var r := 13.0 + tier * 2.2
			for k in 12:
				var a := PI + PI * (k + 0.5) / 12.0
				var pos := Vector3(cos(a) * r, tier * 1.1, sin(a) * r * 0.7 - 3)
				var b := M.box(Vector3(3.6, 1.0, 1.8), Color(0.88, 0.8, 0.7), Color(0.75, 0.3, 0.22) if tier == 2 else Color(0.92, 0.86, 0.76))
				s.add_mesh(b, Transform3D(Basis(Vector3.UP, -a - PI * 0.5), pos), {"outline": 0.02})
	# Royal dais pedestal & pavilion for Kamsa
	if not (s.has_model("arena_dais") and s.add_model("arena_dais", Transform3D(Basis(), Vector3(0, 0, -14.2)), {"tex_override": "tex_stone", "outline": 0.022})):
		s.add_mesh(M.box(Vector3(6, 2.0, 4), Color(0.8, 0.68, 0.56)), Transform3D(Basis(), Vector3(0, 1.0, -14.2)))
	if not (s.has_model("palace_tower") and s.add_model("palace_tower", Transform3D(Basis(), Vector3(0, 2.15, -14.2)), {"tint": Color(0.95, 0.82, 0.72), "tex_override": "tex_stone", "outline": 0.026})):
		s.add_mesh(M.palace(5.0, 3.0, 2, 7, Color(0.85, 0.72, 0.6), M.C_RED), Transform3D(Basis(), Vector3(0, 2.0, -14.2)))
	s.add_box_obstacle(Vector3(0, 0, -14.2), Vector2(7.0, 5.0))
	for i in 8:
		var lx := -9 + i * 2.6
		if s.has_model("lamp_dipa") and s.add_model("lamp_dipa", Transform3D(Basis(), Vector3(lx, 0, -6.0)), {"outline": 0.018}):
			s.fx("fire", Vector3(lx, 1.24, -6.0), {"ambient": true, "amount": 10, "size": 0.18, "width": 0.04, "depth": 0.04})
			s.add_obstacle(Vector3(lx, 0, -6.0), 0.34)
		else:
			s.add_mesh(M.lamp_post(), Transform3D(Basis(), Vector3(lx, 0, -6.0)))
	# Blazing royal braziers flanking the center dais sightline
	if s.has_model("torch_brazier"):
		for bx in [-4.8, 4.8]:
			s.add_model("torch_brazier", Transform3D(Basis(), Vector3(bx, 0, -7.8)), {"outline": 0.02})
			s.fx("fire", Vector3(bx, 1.18, -7.8), {"ambient": true, "amount": 20, "size": 0.38, "width": 0.12, "depth": 0.12})
			s.add_obstacle(Vector3(bx, 0, -7.8), 0.5)
	if s.has_model("arena_banner"):
		for bx in [-10.5, -5.5, 5.5, 10.5]:
			s.add_model("arena_banner", Transform3D(Basis(Vector3.UP, 0.15 if bx < 0 else -0.15), Vector3(bx, 0, -7.2)), {"outline": 0.02, "sway": 0.28})
	_far_hills(s, rng, Color(0.62, 0.62, 0.58), -60)
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "pit": Vector3(0, 0, -1), "dais": Vector3(0, 4.2, -14.2),
		"gate": Vector3(-9, 0, 3), "left": Vector3(-6, 0, 0), "right": Vector3(6, 0, 0), "front": Vector3(0, 0, 3.5), "stands": Vector3(-7, 0, -4)}


static func _prison(s: Stage, opts: Dictionary) -> void:
	_ground(s, {"seed": 141, "grass": Color(0.42, 0.38, 0.36), "grass2": Color(0.38, 0.34, 0.33), "bump": 0.0, "path": func(x, z): return 1.0, "path_tex": "tex_stone", "tint": Color(0.62, 0.6, 0.64)})
	s.bounds = Rect2(-6, -3, 12, 6)
	var stone := Color(0.5, 0.46, 0.44)
	if s.has_model("prison_wall"):
		s.add_model("prison_wall", Transform3D(Basis(), Vector3(-4.0, 0, -4.0)), {"tex_override": "tex_stone", "outline": 0.022})
		s.add_model("prison_wall", Transform3D(Basis(), Vector3(4.0, 0, -4.0)), {"tex_override": "tex_stone", "outline": 0.022})
		s.add_model("prison_wall", Transform3D(Basis(Vector3.UP, PI * 0.5), Vector3(-7.6, 0, 0)), {"tex_override": "tex_stone", "outline": 0.022})
		s.add_model("prison_wall", Transform3D(Basis(Vector3.UP, -PI * 0.5), Vector3(7.6, 0, 0)), {"tex_override": "tex_stone", "outline": 0.022})
	else:
		s.add_mesh(M.box(Vector3(16, 6, 0.8), stone), Transform3D(Basis(), Vector3(0, 3, -4.0)), {"outline": 0.02})
		s.add_mesh(M.box(Vector3(0.8, 6, 10), stone), Transform3D(Basis(), Vector3(-7.5, 3, 0)), {"outline": 0.02})
		s.add_mesh(M.box(Vector3(0.8, 6, 10), stone), Transform3D(Basis(), Vector3(7.5, 3, 0)), {"outline": 0.02})
	# Arched iron-barred moonlight window + feathered moonlight shaft & dust motes
	if not (s.has_model("prison_window") and s.add_model("prison_window", Transform3D(Basis(), Vector3(0, 3.05, -3.12)), {"tex_override": "tex_stone", "outline": 0.02})):
		for i in 5:
			s.add_mesh(M.box(Vector3(0.08, 1.4, 0.08), Color(0.25, 0.22, 0.22)), Transform3D(Basis(), Vector3(-0.8 + i * 0.4, 3.1, -3.55)))
		s.add_mesh(M.box(Vector3(2.0, 1.4, 0.05), Color(0.75, 0.8, 1.0)), Transform3D(Basis(), Vector3(0, 3.1, -3.62)), {"outline": 0.0, "emission": 1.0})
	# Soft feathered moonlight shaft slanting gracefully from the arched window onto the stone floor
	var shaft_img := Image.create(32, 64, false, Image.FORMAT_RGBA8)
	for sy_i in 64:
		var v := float(sy_i) / 63.0
		var v_fade := smoothstep(0.0, 0.16, v) * (1.0 - smoothstep(0.32, 1.0, v))
		for sx_i in 32:
			var u := (float(sx_i) / 31.0 - 0.5) * 2.0
			var edge := 1.0 - smoothstep(0.45, 1.0, absf(u))
			shaft_img.set_pixel(sx_i, sy_i, Color(0.72, 0.82, 1.0, v_fade * edge * 0.20))
	var shaft_m := StandardMaterial3D.new()
	shaft_m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	shaft_m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	shaft_m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	shaft_m.cull_mode = BaseMaterial3D.CULL_DISABLED
	shaft_m.albedo_texture = ImageTexture.create_from_image(shaft_img)
	var shaft := MeshInstance3D.new()
	var sq := QuadMesh.new()
	sq.size = Vector2(2.6, 5.4)
	shaft.mesh = sq
	shaft.material_override = shaft_m
	shaft.position = Vector3(0, 1.55, -1.75)
	shaft.rotation = Vector3(-0.62, 0, 0)
	s.props.add_child(shaft)
	s.fx("sparkle", Vector3(0, 1.85, -1.8), {"ambient": true, "once": false, "amount": 10, "radius": 1.3})
	# Heavy iron-bound arched dungeon door
	if not (s.has_model("prison_door") and s.add_model("prison_door", Transform3D(Basis(), Vector3(5.3, 0, -3.45)), {"tex_override": "tex_stone", "outline": 0.02})):
		s.add_mesh(M.box(Vector3(1.6, 3.0, 0.3), Color(0.35, 0.25, 0.2)), Transform3D(Basis(), Vector3(5.5, 1.5, -3.45)), {"outline": 0.02})
	# Glowing iron fire braziers (warm contrast against cool moonlight!)
	for x in [-3.1, 3.1]:
		if not (s.has_model("torch_brazier") and s.add_model("torch_brazier", Transform3D(Basis(), Vector3(x, 0, -3.1)), {"outline": 0.018})):
			if not (s.has_model("lamp_dipa") and s.add_model("lamp_dipa", Transform3D(Basis(), Vector3(x, 0, -3.2)), {"outline": 0.018})):
				s.add_mesh(M.lamp_post(), Transform3D(Basis(), Vector3(x, 0, -3.2)))
		s.fx("fire", Vector3(x, 1.18, -3.1), {"ambient": true, "amount": 20, "size": 0.34, "width": 0.1, "depth": 0.1})
		s.add_obstacle(Vector3(x, 0, -3.1), 0.48)
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "cell": Vector3(0, 0, -1.5), "door": Vector3(5.3, 0, -2.5),
		"left": Vector3(-4, 0, 0.5), "right": Vector3(4, 0, 0.5), "front": Vector3(0, 0, 2.5), "window": Vector3(0, 4.2, -3.5)}


static func _hall(s: Stage, opts: Dictionary) -> void:
	_ground(s, {"seed": 151, "grass": Color(0.9, 0.84, 0.74), "grass2": Color(0.86, 0.78, 0.68), "bump": 0.0, "path_tex": "tex_marble", "sand": 0.0,
		"path": func(x, z): return 1.0, "path_color": Color(0.72, 0.28, 0.24)})
	s.bounds = Rect2(-8, -4, 16, 8)
	var stone := Color(0.95, 0.9, 0.82)
	if not (s.has_model("hall_wall") and s.add_model("hall_wall", Transform3D(Basis(), Vector3(0, 0, -7.0)), {"tex_override": "tex_marble", "outline": 0.02})):
		s.add_mesh(M.box(Vector3(24, 8, 0.8), stone), Transform3D(Basis(), Vector3(0, 4, -7)), {"outline": 0.02, "tex": "tex_marble"})
	var has_p := s.has_model("pillar_lotus")
	for i in 8:
		var x := -10.5 + i * 3.0
		if has_p:
			s.add_model("pillar_lotus", Transform3D(Basis().scaled(Vector3(1.0, 2.0, 1.0)), Vector3(x, 0, -4.8)), {"tex_override": "tex_marble", "outline": 0.02})
		else:
			s.add_mesh(M.pillar(6.0, stone), Transform3D(Basis(), Vector3(x, 0, -4.8)))
		s.add_obstacle(Vector3(x, 0, -4.8), 0.42)
	for i in 4:
		var pz := -2 + i * 2.5
		if has_p:
			s.add_model("pillar_lotus", Transform3D(Basis().scaled(Vector3(1.0, 2.0, 1.0)), Vector3(-9.5, 0, pz)), {"tex_override": "tex_marble", "outline": 0.02})
			s.add_model("pillar_lotus", Transform3D(Basis().scaled(Vector3(1.0, 2.0, 1.0)), Vector3(9.5, 0, pz)), {"tex_override": "tex_marble", "outline": 0.02})
		else:
			s.add_mesh(M.pillar(6.0, stone), Transform3D(Basis(), Vector3(-9.5, 0, pz)))
			s.add_mesh(M.pillar(6.0, stone), Transform3D(Basis(), Vector3(9.5, 0, pz)))
	# ornate royal lion-throne (siṁhāsana)
	if not (s.has_model("throne_royal") and s.add_model("throne_royal", Transform3D(Basis(), Vector3(0, 0, -5.5)), {"outline": 0.02})):
		s.add_mesh(M.box(Vector3(3, 0.5, 2), M.C_RED, M.C_RED.lightened(0.1)), Transform3D(Basis(), Vector3(0, 0.25, -5.5)))
		s.add_mesh(M.box(Vector3(1.6, 2.2, 0.4), M.C_GOLD), Transform3D(Basis(), Vector3(0, 1.4, -6.2)))
	s.add_box_obstacle(Vector3(0, 0, -5.5), Vector2(3.2, 2.2))
	for x in [-4.0, 4.0]:
		if not (s.has_model("lamp_dipa") and s.add_model("lamp_dipa", Transform3D(Basis(), Vector3(x, 0, -4.0)), {"outline": 0.018})):
			s.add_mesh(M.lamp_post(), Transform3D(Basis(), Vector3(x, 0, -4.0)))
		s.fx("fire", Vector3(x, 1.25, -4.0), {"ambient": true, "amount": 16, "size": 0.25, "width": 0.05, "depth": 0.05})
		s.add_obstacle(Vector3(x, 0, -4.0), 0.34)
	if s.has_model("arena_banner"):
		for bx in [-6.5, 6.5]:
			s.add_model("arena_banner", Transform3D(Basis(), Vector3(bx, 0, -6.0)), {"outline": 0.018, "sway": 0.18})
	s.fx("sparkle", Vector3(0, 2.8, -4.5), {"ambient": true, "once": false, "amount": 8, "radius": 3.5})
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, -0.5), "throne": Vector3(0, 0.5, -5.0), "before_throne": Vector3(0, 0, -3.0),
		"left": Vector3(-5, 0, 0), "right": Vector3(5, 0, 0), "front": Vector3(0, 0, 3.0), "door": Vector3(0, 0, 3.5)}


static func _kurukshetra(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 161
	_ground(s, {"seed": rng.seed, "grass": Color(0.72, 0.7, 0.5), "grass2": Color(0.66, 0.64, 0.46), "river_z": -10.0, "river_w": 7.0, "dry": 0.55})
	s.bounds = Rect2(-16, -5.5, 32, 11)
	var cols := [Color(0.92, 0.85, 0.7), Color(0.95, 0.78, 0.55), Color(0.85, 0.88, 0.95)]
	var tints := [Color(1.0, 0.98, 0.94), Color(1.0, 0.90, 0.78), Color(0.88, 0.94, 1.0)]
	for i in 10:
		var p := Vector3(rng.randf_range(-20, 20), 0, rng.randf_range(-21, -15.5))
		if absf(p.x) < 4 and p.z > -16:
			continue
		p.y = s.ground_height(p.x, p.z) - 0.08
		if not (s.has_model("tent_royal") and s.add_model("tent_royal", Transform3D(Basis(Vector3.UP, rng.randf_range(-0.3, 0.3)), p), {"tint": tints[i % 3], "outline": 0.022})):
			s.add_mesh(M.tent(cols[i % 3], [M.C_RED, Color(0.2, 0.45, 0.6), M.C_GOLD][i % 3]), Transform3D(Basis(), p), {"outline": 0.025})
	for i in 4:
		var x := -14.0 + i * 3.5
		var pos := Vector3(x, 0, 4.0 + (i % 2))
		if not (s.has_model("tent_royal") and s.add_model("tent_royal", Transform3D(Basis().scaled(Vector3.ONE * 0.82), pos), {"tint": Color(0.98, 0.96, 0.9), "outline": 0.022})):
			s.add_mesh(M.tent(Color(0.95, 0.92, 0.82), Color(0.4, 0.55, 0.3)), Transform3D(Basis().scaled(Vector3.ONE * 0.8), pos), {"outline": 0.025})
		s.add_obstacle(pos, 1.45)
	if s.has_model("arena_banner"):
		for bx in [-8.0, 8.0]:
			s.add_model("arena_banner", Transform3D(Basis(), Vector3(bx, 0, -4.5)), {"outline": 0.02, "sway": 0.3})
			s.add_obstacle(Vector3(bx, 0, -4.5), 0.38)
	if s.has_model("torch_brazier"):
		for fx in [-5.2, 5.2]:
			s.add_model("torch_brazier", Transform3D(Basis(), Vector3(fx, 0, -3.5)), {"outline": 0.018})
			s.fx("fire", Vector3(fx, 1.18, -3.5), {"ambient": true, "amount": 16, "size": 0.3, "width": 0.1, "depth": 0.1})
			s.add_obstacle(Vector3(fx, 0, -3.5), 0.45)
	_scatter_trees(s, rng, 10, Rect2(-36, -30, 72, 10), Rect2())
	_far_hills(s, rng, Color(0.6, 0.6, 0.55), -55)
	_grass_tufts(s, rng, 100, Rect2(-20, -6, 40, 14))
	_flowers(s, rng, 50, Rect2(-20, -6, 40, 14))
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "camp": Vector3(-10, 0, 2.0), "pond": Vector3(0, 0, -5),
		"left": Vector3(-12, 0, 0), "right": Vector3(12, 0, 0), "front": Vector3(0, 0, 3.5), "yadu_camp": Vector3(10, 0, -3)}


static func _heaven(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 171
	s.height_fn = Callable()
	s.bounds = Rect2(-10, -4, 20, 8)
	var cl := _available(["clouds_1", "clouds_2", "clouds_3", "clouds_4", "clouds_5"])
	if not cl.is_empty():
		for i in 26:
			var z := rng.randf_range(-40, 2)
			var x := rng.randf_range(-36, 36)
			if absf(x) < 8 and z > -6:
				continue
			s.add_card(cl[i % cl.size()], Vector3(x, rng.randf_range(-2.0, 1.5) + (-z) * 0.12, z), {"ground": false, "keep_y": true, "scale": rng.randf_range(0.5, 1.0), "flip": rng.randf() < 0.5})
	var has_cloud := s.has_model("cloud_puff")
	var ctints := [Color(1.0, 0.96, 0.92), Color(0.98, 0.92, 0.96), Color(0.93, 0.91, 1.0)]
	# Clean flat-bottomed cumulus cloud floor kept below y=0 so figures stand cleanly above
	for i in (14 if not cl.is_empty() else 36):
		var p := Vector3(rng.randf_range(-26, 26), rng.randf_range(-1.6, -1.05), rng.randf_range(-22, 6))
		var sc := rng.randf_range(1.4, 2.5)
		if has_cloud:
			s.add_model("cloud_puff", Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3(sc, sc * 0.65, sc * 0.9)), p), {"tint": ctints[i % 3], "outline": 0.018})
		else:
			s.add_mesh(M.blob(Vector3(sc, sc * 0.4, sc * 0.8), 5, 10, Color(1, 0.92, 0.84).lerp(Color(0.92, 0.84, 1.0), rng.randf()), 0.2, i), Transform3D(Basis(), p), {"outline": 0.03, "hatch": 0.0})
	# Ring of soft stepping clouds framing the lotus sanctuary
	for i in 12:
		var a := TAU * i / 12.0
		var r := rng.randf_range(2.8, 5.6)
		var p := Vector3(cos(a) * r, -0.78 if r > 4.2 else -0.92, sin(a) * r * 0.6 - 1.2)
		if has_cloud:
			s.add_model("cloud_puff", Transform3D(Basis(Vector3.UP, a + 0.5).scaled(Vector3(1.5, 0.85, 1.3)), p), {"tint": ctints[i % 3], "outline": 0.015})
		else:
			s.add_mesh(M.blob(Vector3(2.6, 0.7, 2.0), 5, 10, Color(1, 0.9, 0.84).lerp(Color(0.95, 0.88, 1.0), float(i % 3) / 3.0), 0.2, 200 + i), Transform3D(Basis(), p), {"outline": 0.025, "hatch": 0.0})
	if s.has_model("lotus_platform"):
		s.add_model("lotus_platform", Transform3D(Basis(), Vector3(0, -0.15, -4.0)), {"outline": 0.012})
	if Art.env_manifest.cards.has("sun"):
		s.add_card("sun", Vector3(-6, 9, -60), {"ground": false, "keep_y": true, "scale": 1.0})
	s.fx("sparkle", Vector3(0, 2.4, -3), {"ambient": true, "once": false, "amount": 16, "radius": 5.2})
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "lotus": Vector3(0, 0.45, -4), "left": Vector3(-6, 0, 0), "right": Vector3(6, 0, 0), "front": Vector3(0, 0, 3)}


static func _cave(s: Stage, opts: Dictionary) -> void:
	_ground(s, {"seed": 181, "grass": Color(0.42, 0.38, 0.36), "grass2": Color(0.35, 0.32, 0.31), "bump": 0.18, "path": func(x, z): return 1.0, "path_tex": "tex_dirt", "tint": Color(0.48, 0.44, 0.48)})
	s.bounds = Rect2(-7, -3, 14, 6)
	var rng := RandomNumberGenerator.new()
	rng.seed = 181
	if s.has_model("cave_rock"):
		for i in 11:
			var a := PI * i / 10.0
			var p := Vector3(cos(a) * 9.0, -0.25, -sin(a) * 6.0 + 0.8)
			var sc := rng.randf_range(1.15, 1.65)
			var yaw := atan2(-p.x, -p.z) + rng.randf_range(-0.4, 0.4)
			s.add_model("cave_rock", Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc * rng.randf_range(0.95, 1.25), sc)), p), {"tint": Color(1.75, 1.45, 1.25), "outline": 0.025})
	else:
		for i in 18:
			var a := PI * i / 17.0
			var p := Vector3(cos(a) * 9.0, 0, -sin(a) * 6.0 + 1.0)
			var r := rng.randf_range(1.8, 3.2)
			s.add_mesh(M.rock(i, r, Color(0.42, 0.38, 0.38)), Transform3D(Basis(), p), {"outline": 0.03})
	if s.has_model("cave_arch"):
		s.add_model("cave_arch", Transform3D(Basis().scaled(Vector3(1.12, 0.92, 1.15)), Vector3(0, -0.55, -2.5)), {"tint": Color(1.65, 1.38, 1.20), "outline": 0.028})
		s.add_model("cave_arch", Transform3D(Basis().scaled(Vector3(1.22, 1.02, 1.08)), Vector3(0, 0.25, -5.6)), {"tint": Color(1.55, 1.30, 1.15), "outline": 0.028})
	else:
		for i in 6:
			s.add_mesh(M.rock(i + 50, 3.0, Color(0.36, 0.33, 0.33)), Transform3D(Basis(Vector3.RIGHT, PI), Vector3(-10 + i * 4, 7.5, -3)), {"outline": 0.03})
	# Warm cavern campfire pit + flanking forged iron braziers
	if s.has_model("fire_pit"):
		s.add_model("fire_pit", Transform3D(Basis(), Vector3(-3.0, 0, -1.0)), {"outline": 0.02})
	s.fx("fire", Vector3(-3.0, 0.2, -1.0), {"ambient": true, "amount": 32, "size": 0.55})
	s.fx("smoke", Vector3(-3.0, 1.1, -1.0), {"ambient": true})
	s.add_obstacle(Vector3(-3.0, 0, -1.0), 0.78)
	if s.has_model("torch_brazier"):
		for bx in [3.4, -5.8]:
			s.add_model("torch_brazier", Transform3D(Basis(), Vector3(bx, 0, -2.6)), {"outline": 0.02})
			s.fx("fire", Vector3(bx, 1.18, -2.6), {"ambient": true, "amount": 18, "size": 0.32, "width": 0.1, "depth": 0.1})
			s.add_obstacle(Vector3(bx, 0, -2.6), 0.48)
	s.fx("sparkle", Vector3(0, 1.8, -1.8), {"ambient": true, "once": false, "amount": 10, "radius": 3.5})
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "back": Vector3(0, 0, -3), "left": Vector3(-5, 0, 0.5), "right": Vector3(5, 0, 0.5), "front": Vector3(0, 0, 2.5), "fire": Vector3(-3, 0, -0.2)}


static func _battlefield(s: Stage, opts: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 191
	_ground(s, {"seed": rng.seed, "grass": Color(0.72, 0.64, 0.48), "grass2": Color(0.66, 0.58, 0.44), "bump": 0.25, "dry": 0.85})
	s.bounds = Rect2(-16, -6, 32, 11)
	_far_hills(s, rng, Color(0.62, 0.56, 0.5), -45)
	_scatter(s, rng, func(sd): return M.rock(sd, 0.7), 14, Rect2(-20, -10, 40, 20), Rect2(-12, -5, 24, 9), {}, 0.6, ["rock_1", "rock_2", "rock_3"])
	if s.has_model("rock_boulder"):
		for rp in [Vector3(-11.5, 0, -4.5), Vector3(10.5, 0, -5.2)]:
			var p := Vector3(rp.x, s.ground_height(rp.x, rp.z) - 0.05, rp.z)
			s.add_model("rock_boulder", Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * 1.4), p), {"outline": 0.024})
			s.add_obstacle(rp, 1.0)
	if s.has_model("arena_banner"):
		for bx in [-9.0, 9.0]:
			s.add_model("arena_banner", Transform3D(Basis(), Vector3(bx, 0, -4.8)), {"outline": 0.02, "sway": 0.35})
	s.fx("smoke", Vector3(-8, 0, -6), {"ambient": true})
	s.fx("smoke", Vector3(9, 0, -7), {"ambient": true})
	s.marks = {"center": Vector3(0, 0, 0), "camera": Vector3(0, 0, 0), "left": Vector3(-10, 0, 0), "right": Vector3(10, 0, 0), "front": Vector3(0, 0, 3.5), "back": Vector3(0, 0, -4)}
