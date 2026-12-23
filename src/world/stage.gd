class_name Stage
extends Node3D
## The 3D diorama every scene plays on: builds a location, owns the camera,
## sky, time of day, illustration grade, ambient effects and the figures.

signal interacted(id: String)

const TOON := preload("res://shaders/toon.gdshader")
const OUTLINE := preload("res://shaders/outline.gdshader")
const WATER := preload("res://shaders/water.gdshader")
const SKY := preload("res://shaders/sky.gdshader")
const GRADE := preload("res://shaders/grade.gdshader")

var camera: Camera3D
var env: Environment
var sky_mat: ShaderMaterial
var grade: ShaderMaterial
var grade_layer: CanvasLayer
var props: Node3D
var actors: Node3D
var fx_root: Node3D
var marks := {}
var bounds := Rect2(-18, -8, 36, 16)
var obstacles: Array[Vector3] = []          # Array of Vector3(x, z, radius)
var box_obstacles: Array[Rect2] = []
var interactables := {}      # id -> Interactable
var location := ""
var time_of_day := 0.3
var cam_target: Node3D
var cam_point := Vector3.ZERO
var cam_dist := 9.5
var cam_pitch := deg_to_rad(-14.0)
var cam_yaw := 0.0
var cam_offset := Vector3(0, 1.3, 0)
var _cam_pos := Vector3.ZERO
var _shake := 0.0
var _ambient: Array[Node] = []
var _mat_cache := {}
var water_mats: Array[ShaderMaterial] = []
var water_zones: Array[Rect2] = []
var _window_mats: Array[ShaderMaterial] = []
var _cam_lead := Vector3.ZERO


func _ready() -> void:
	props = Node3D.new()
	props.name = "Props"
	add_child(props)
	actors = Node3D.new()
	actors.name = "Actors"
	add_child(actors)
	fx_root = Node3D.new()
	fx_root.name = "FX"
	add_child(fx_root)

	camera = Camera3D.new()
	camera.fov = 32.0
	camera.near = 0.3
	camera.far = 400.0
	add_child(camera)
	camera.current = true

	env = Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	sky_mat = ShaderMaterial.new()
	sky_mat.shader = SKY
	sky.sky_material = sky_mat
	sky.radiance_size = Sky.RADIANCE_SIZE_32
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_DISABLED
	env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)

	grade_layer = CanvasLayer.new()
	grade_layer.layer = 0
	add_child(grade_layer)
	var rect := ColorRect.new()
	rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	grade = ShaderMaterial.new()
	grade.shader = GRADE
	rect.material = grade
	grade_layer.add_child(rect)
	apply_colour_grade()
	var defaults := {"tone_dark": Color("2f2228"), "tone_light": Color("fff3e0"), "wash": 0.22, "vignette": 0.3, "grain": 0.05,
			"saturation": 0.95, "dim": 0.0, "vision": 0.0, "flash": Color(1, 1, 1, 0)}
	for k in defaults:
		grade.set_shader_parameter(k, defaults[k])
	set_time(0.3)


## Show or hide the full-screen colour grade (see Game.colour_grade_enabled).
func apply_colour_grade() -> void:
	if grade_layer:
		grade_layer.visible = Game.colour_grade_enabled()


# --------------------------------------------------------------------------
# Building
# --------------------------------------------------------------------------

func clear() -> void:
	for root in [props, actors, fx_root]:
		for c in root.get_children():
			c.queue_free()
	marks.clear()
	obstacles.clear()
	box_obstacles.clear()
	interactables.clear()
	_ambient.clear()
	water_mats.clear()
	water_zones.clear()
	_window_mats.clear()
	cam_target = null
	cam_offset = Vector3(0, 1.3, 0)
	_cam_lead = Vector3.ZERO


func build(loc: String, opts := {}) -> void:
	clear()
	location = loc
	Locations.build(self, loc, opts)
	if opts.has("time"):
		set_time(_time_value(opts.time))
	cam_point = marks.get("camera", marks.get("center", Vector3.ZERO))
	_cam_pos = Vector3.INF


func _time_value(t) -> float:
	if t is float or t is int:
		return float(t)
	return {"dawn": 0.05, "morning": 0.25, "noon": 0.45, "afternoon": 0.6, "dusk": 0.78, "evening": 0.85, "night": 0.95, "moonlit": 1.0}.get(t, 0.3)


func toon_material(opts := {}) -> ShaderMaterial:
	var key := str(opts)
	if _mat_cache.has(key):
		return _mat_cache[key]
	var m := ShaderMaterial.new()
	m.shader = TOON
	m.set_shader_parameter("sway", opts.get("sway", 0.0))
	m.set_shader_parameter("emission", opts.get("emission", 0.0))
	m.set_shader_parameter("hatch_strength", opts.get("hatch", 0.35))
	m.set_shader_parameter("haze_amount", opts.get("haze", 1.0))
	m.set_shader_parameter("vcol_is_linear", opts.get("vcol_linear", false))
	if opts.has("rim"):
		m.set_shader_parameter("rim_strength", opts.rim)
	if opts.has("albedo"):
		m.set_shader_parameter("albedo", opts.albedo)
	var ow: float = opts.get("outline", 0.022)
	if ow > 0.0:
		var o := ShaderMaterial.new()
		o.shader = OUTLINE
		o.set_shader_parameter("width", ow)
		o.set_shader_parameter("sway", opts.get("sway", 0.0))
		m.set_meta("outline", o)
	_mat_cache[key] = m
	return m


var _model_scenes := {}
var _model_outlines := {}
const MODEL_DIR := "res://assets/models/"


func has_model(name: String) -> bool:
	return ResourceLoader.exists(MODEL_DIR + name + ".glb") or FileAccess.file_exists(MODEL_DIR + name + ".glb")


## Load a Blender-exported .glb model, apply toon + texture materials per slot,
## and attach averaged-normal ink outlines matching the rest of the diorama.
func add_model(name: String, xf := Transform3D.IDENTITY, opts := {}, parent: Node = null) -> Node3D:
	if not _model_scenes.has(name):
		var path := MODEL_DIR + name + ".glb"
		var res = load(path) if ResourceLoader.exists(path) else null
		_model_scenes[name] = res
	var scene: PackedScene = _model_scenes.get(name)
	if scene == null:
		return null
	var inst := scene.instantiate()
	inst.transform = xf
	var tint: Color = opts.get("tint", Color.WHITE)
	var ow: float = opts.get("outline", 0.022)
	var sway: float = opts.get("sway", 0.0)
	_style_model_tree(inst, name, tint, ow, sway, opts.get("tex_override", ""))
	(parent if parent else props).add_child(inst)
	return inst


func _style_model_tree(node: Node, model_name: String, tint: Color, ow: float, sway: float, tex_override: String) -> void:
	if node.has_meta("is_outline"):
		return
	var orig_children := node.get_children()
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mesh := mi.mesh
		if mesh:
			var sc := mesh.get_surface_count()
			for s in sc:
				var orig := mesh.surface_get_material(s)
				var mname := (orig.resource_name if orig else "toon").to_lower()
				var mopts := {"vcol_linear": true, "albedo": tint, "sway": sway, "outline": ow}
				var tex_name := ""
				var is_glow := false
				if mname == "emissive":
					mopts["emission"] = 1.0
					mopts["outline"] = 0.0
					mopts["albedo"] = Color.WHITE
				elif mname == "window_glow":
					is_glow = true
					mopts["emission"] = smoothstep(0.65, 0.90, time_of_day)
					mopts["outline"] = 0.0
					mopts["albedo"] = Color(0.28, 0.22, 0.20).lerp(Color(1.0, 0.88, 0.62), mopts["emission"])
					mopts["wg_key"] = true
				elif mname in ["mud_wall", "wall_band", "thatch", "stone", "marble", "wood"]:
					tex_name = tex_override if (tex_override != "" and mname in ["stone", "marble"]) else "tex_" + mname
					mopts["uv"] = true
				var mat := textured_material(tex_name, mopts) if (tex_name != "" and Art.has_env(tex_name)) else toon_material(mopts)
				if is_glow and not _window_mats.has(mat):
					_window_mats.append(mat)
				mi.set_surface_override_material(s, mat)
				if ow > 0.0 and mname != "emissive" and mname != "window_glow":
					var okey := "%s|%s|%d" % [model_name, mi.name, s]
					if not _model_outlines.has(okey):
						_model_outlines[okey] = _surface_outline_mesh(mesh, s)
					var om: ArrayMesh = _model_outlines[okey]
					if om:
						var ol := MeshInstance3D.new()
						ol.set_meta("is_outline", true)
						ol.mesh = om
						ol.material_override = mat.get_meta("outline") if mat.has_meta("outline") else null
						ol.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
						mi.add_child(ol)
	for ch in orig_children:
		_style_model_tree(ch, model_name, tint, ow, sway, tex_override)


func _surface_outline_mesh(mesh: Mesh, surface_idx: int) -> ArrayMesh:
	var arrays := mesh.surface_get_arrays(surface_idx)
	if arrays.is_empty():
		return null
	var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var idx: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
	if verts.is_empty() or idx.is_empty():
		return null
	var fn_by_pos := {}
	for i in range(0, idx.size(), 3):
		var a := verts[idx[i]]
		var b := verts[idx[i + 1]]
		var c := verts[idx[i + 2]]
		var fn := (c - a).cross(b - a)
		if fn.length_squared() < 1e-10:
			continue
		fn = fn.normalized()
		for k in 3:
			var p := verts[idx[i + k]]
			var key := Vector3i(roundi(p.x * 400.0), roundi(p.y * 400.0), roundi(p.z * 400.0))
			fn_by_pos[key] = fn_by_pos.get(key, Vector3.ZERO) + fn
	var n := PackedVector3Array()
	n.resize(verts.size())
	for i in verts.size():
		var p := verts[i]
		var key := Vector3i(roundi(p.x * 400.0), roundi(p.y * 400.0), roundi(p.z * 400.0))
		var svec: Vector3 = fn_by_pos.get(key, Vector3.UP)
		n[i] = svec.normalized() if svec.length_squared() > 1e-10 else Vector3.UP
	var out_arr := []
	out_arr.resize(Mesh.ARRAY_MAX)
	out_arr[Mesh.ARRAY_VERTEX] = verts
	out_arr[Mesh.ARRAY_NORMAL] = n
	out_arr[Mesh.ARRAY_INDEX] = idx
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, out_arr)
	return am


## Add a generated mesh with its ink outline twin.
func add_mesh(b: MeshGen.Builder, xf := Transform3D.IDENTITY, opts := {}, parent: Node = null) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = b.commit()
	var mat := textured_material(opts.tex, opts) if opts.has("tex") and Art.has_env(opts.tex) else toon_material(opts)
	mi.material_override = mat
	mi.transform = xf
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	(parent if parent else props).add_child(mi)
	if mat.has_meta("outline"):
		var ol := MeshInstance3D.new()
		ol.mesh = b.outline()
		ol.material_override = mat.get_meta("outline")
		ol.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.add_child(ol)
	return mi


## Many copies of one mesh (trees, grass) as two MultiMeshes (fill + ink).
func add_multi(b: MeshGen.Builder, xforms: Array, opts := {}) -> void:
	if xforms.is_empty():
		return
	var mat := toon_material(opts)
	var meshes := [[b.commit(), mat]]
	if mat.has_meta("outline"):
		meshes.append([b.outline(), mat.get_meta("outline")])
	for pair in meshes:
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = pair[0]
		mm.instance_count = xforms.size()
		for i in xforms.size():
			mm.set_instance_transform(i, xforms[i])
		var mmi := MultiMeshInstance3D.new()
		mmi.multimesh = mm
		mmi.material_override = pair[1]
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		props.add_child(mmi)


const CARD := preload("res://shaders/card.gdshader")
var _card_mats := {}


func _card_material(name: String, sway: float, tint := Color.WHITE) -> ShaderMaterial:
	var key := "%s|%.2f|%s" % [name, sway, tint]
	if _card_mats.has(key):
		return _card_mats[key]
	var m := ShaderMaterial.new()
	m.shader = CARD
	m.set_shader_parameter("tex", Art.env_texture(name))
	m.set_shader_parameter("sway", sway)
	m.set_shader_parameter("tint", tint)
	_card_mats[key] = m
	return m


## Quad mesh for an illustrated card, pivoted at its ground anchor.
func _card_mesh(name: String) -> QuadMesh:
	var info := Art.env_card(name)
	var tex := Art.env_texture(name)
	if tex == null:
		return null
	var w: float = info.get("w", 2.0)
	# Measure in the drawing's own units so the raster scale doesn't matter
	var sz: Array = info.get("size", [tex.get_width(), tex.get_height()])
	var px_w := float(sz[0])
	var px_h := float(sz[1])
	var h := w * px_h / px_w
	var anchor: Array = info.get("anchor", [px_w * 0.5, px_h])
	var q := QuadMesh.new()
	q.size = Vector2(w, h)
	# shift so the anchor point sits at the origin
	q.center_offset = Vector3((0.5 - anchor[0] / px_w) * w, (anchor[1] / px_h - 0.5) * h, 0)
	return q


## One illustrated card (tree, bush, prop) standing at `at`.
func add_card(name: String, at, opts := {}) -> MeshInstance3D:
	var q := _card_mesh(name)
	if q == null:
		return null
	var info := Art.env_card(name)
	var mi := MeshInstance3D.new()
	mi.mesh = q
	mi.material_override = _card_material(name, opts.get("sway", info.get("sway", 0.0)), opts.get("tint", Color.WHITE))
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var p := resolve(at)
	if opts.get("ground", true) and not (at is Vector3 and opts.get("keep_y", false)):
		p.y = ground_height(p.x, p.z) - 0.05
	mi.position = p
	var sc: float = opts.get("scale", 1.0)
	mi.scale = Vector3(sc * (-1.0 if opts.get("flip", false) else 1.0), sc, sc)
	(opts.get("parent", props) as Node).add_child(mi)
	var solid: float = opts.get("solid", info.get("solid", 0.0))
	if solid > 0.0:
		add_obstacle(p, solid * sc)
	return mi


## Many copies of a card as a MultiMesh. `items` = Array of [Vector3 pos, float scale, bool flip].
func add_cards(name: String, items: Array, opts := {}) -> void:
	var q := _card_mesh(name)
	if q == null or items.is_empty():
		return
	var info := Art.env_card(name)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = q
	mm.instance_count = items.size()
	for i in items.size():
		var it: Array = items[i]
		var sc: float = it[1]
		var b := Basis().scaled(Vector3(sc * (-1.0 if it[2] else 1.0), sc, sc))
		mm.set_instance_transform(i, Transform3D(b, it[0]))
		var solid: float = info.get("solid", 0.0)
		if solid > 0.0 and opts.get("collide", true):
			add_obstacle(it[0], solid * sc)
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = _card_material(name, opts.get("sway", info.get("sway", 0.0)), opts.get("tint", Color.WHITE))
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	props.add_child(mmi)


func textured_material(tex_name: String, opts := {}) -> ShaderMaterial:
	var key := "tex|" + tex_name + str(opts)
	if _mat_cache.has(key):
		return _mat_cache[key]
	var base := toon_material(opts)
	var m: ShaderMaterial = base.duplicate()
	var t := Art.env_texture(tex_name)
	if t:
		m.set_shader_parameter("tex", t)
		m.set_shader_parameter("use_tex", true)
		var metres: float = Art.env_manifest.textures.get(tex_name, {}).get("metres", 4.0)
		m.set_shader_parameter("tex_scale", 1.0 / metres)
		m.set_shader_parameter("tex_cylinder", opts.get("cylinder", false))
		m.set_shader_parameter("use_uv", opts.get("uv", false))
	if base.has_meta("outline"):
		m.set_meta("outline", base.get_meta("outline"))
	_mat_cache[key] = m
	return m


func add_water(center: Vector3, size: Vector2, opts := {}) -> MeshInstance3D:
	var pm := PlaneMesh.new()
	pm.size = size
	pm.subdivide_width = int(size.x / 2.0)
	pm.subdivide_depth = int(size.y / 2.0)
	var mi := MeshInstance3D.new()
	mi.mesh = pm
	var m := ShaderMaterial.new()
	m.shader = WATER
	m.set_shader_parameter("darkness", 0.0)
	for k in opts:
		m.set_shader_parameter(k, opts[k])
	mi.material_override = m
	mi.position = center
	props.add_child(mi)
	water_mats.append(m)
	water_zones.append(Rect2(center.x - size.x * 0.5, center.z - size.y * 0.5, size.x, size.y))
	return mi


## True when `p` sits over or right along a water surface (for splash ripples).
func in_water(p: Vector3, pad := 0.25) -> bool:
	var pt := Vector2(p.x, p.z)
	for wz in water_zones:
		if wz.grow(pad).has_point(pt):
			return true
	return false


func add_obstacle(pos: Vector3, r: float) -> void:
	if r <= 0.0 or is_nan(pos.x) or is_nan(pos.z) or is_inf(pos.x) or is_inf(pos.z):
		return
	var entry := Vector3(pos.x, pos.z, r)
	for existing in obstacles:
		if Vector2(existing.x - entry.x, existing.y - entry.y).length() < 0.08 and absf(existing.z - entry.z) < 0.08:
			return
	obstacles.append(entry)


## Register an axis-aligned rectangular solid collider on the XZ floor.
func add_box_obstacle(center: Vector3, size_xz: Vector2) -> void:
	if size_xz.x <= 0.0 or size_xz.y <= 0.0 or is_nan(center.x) or is_nan(center.z) or is_inf(center.x) or is_inf(center.z):
		return
	var half := size_xz * 0.5
	var rect := Rect2(center.x - half.x, center.z - half.y, size_xz.x, size_xz.y)
	for existing in box_obstacles:
		if existing.position.distance_to(rect.position) < 0.08 and existing.size.distance_to(rect.size) < 0.08:
			return
	box_obstacles.append(rect)


func mark(name: String) -> Vector3:
	if not marks.has(name):
		push_warning("Stage: unknown mark '%s' in %s" % [name, location])
		return marks.get("center", Vector3.ZERO)
	return marks[name]


func resolve(at) -> Vector3:
	if at is Vector3:
		return at
	if at is Vector2:
		return Vector3(at.x, ground_height(at.x, at.y), at.y)
	if at is Node3D:
		return at.global_position
	if at is String:
		if marks.has(at):
			return marks[at]
		# "mark+dx,dz" offsets, e.g. "courtyard+1.5,0"
		var plus := (at as String).find("+")
		var minus := (at as String).find("-")
		if minus > 0 and (plus < 0 or minus < plus):
			# "mark-2,1" means "mark+-2,1"
			at = (at as String).substr(0, minus) + "+" + (at as String).substr(minus)
			plus = minus
		if plus > 0:
			var base := mark(at.substr(0, plus))
			var parts := (at as String).substr(plus + 1).split(",")
			if parts.size() == 2:
				return base + Vector3(float(parts[0]), 0, float(parts[1]))
		return mark(at)
	return Vector3.ZERO


var height_fn := Callable()

func ground_height(x: float, z: float) -> float:
	if is_nan(x) or is_nan(z) or is_inf(x) or is_inf(z):
		return 0.0
	var h: float = height_fn.call(x, z) if height_fn.is_valid() else 0.0
	return 0.0 if (is_nan(h) or is_inf(h)) else h


func _clamp_to_bounds(p: Vector3, radius: float) -> Vector3:
	var pad_x := minf(maxf(radius, 0.0), maxf(bounds.size.x * 0.45, 0.0))
	var pad_z := minf(maxf(radius, 0.0), maxf(bounds.size.y * 0.45, 0.0))
	p.x = clampf(p.x, bounds.position.x + pad_x, bounds.end.x - pad_x)
	p.z = clampf(p.z, bounds.position.y + pad_z, bounds.end.y - pad_z)
	return p


## Keep a walker inside bounds and outside all circular & rectangular obstacles.
## Runs 4 relaxation iterations with post-pass bounds clamping so corners never
## push a walker through a neighboring obstacle or outside the playable floor.
func constrain(p: Vector3, radius := 0.35) -> Vector3:
	if is_nan(p.x) or is_nan(p.z) or is_inf(p.x) or is_inf(p.z):
		var c := bounds.get_center()
		return Vector3(c.x, ground_height(c.x, c.y), c.y)
	var r := maxf(radius, 0.0)
	p = _clamp_to_bounds(p, r)
	for _iter in 4:
		var moved := false
		for o in obstacles:
			var dx := p.x - o.x
			var dz := p.z - o.y
			var min_d: float = o.z + r
			var dsq := dx * dx + dz * dz
			if dsq < min_d * min_d:
				var d := sqrt(dsq)
				var nx := dx / d if d > 0.0005 else 1.0
				var nz := dz / d if d > 0.0005 else 0.0
				p.x = o.x + nx * min_d
				p.z = o.y + nz * min_d
				moved = true
		for rect in box_obstacles:
			var cx := clampf(p.x, rect.position.x, rect.end.x)
			var cz := clampf(p.z, rect.position.y, rect.end.y)
			var dx := p.x - cx
			var dz := p.z - cz
			var dsq := dx * dx + dz * dz
			if dsq < r * r:
				if dsq > 0.00001:
					var d := sqrt(dsq)
					p.x = cx + (dx / d) * r
					p.z = cz + (dz / d) * r
				else:
					# Point lies strictly inside box: push out along shortest face
					var dl := p.x - rect.position.x
					var dr := rect.end.x - p.x
					var dt := p.z - rect.position.y
					var db := rect.end.y - p.z
					var m := minf(minf(dl, dr), minf(dt, db))
					if m == dl:
						p.x = rect.position.x - r
					elif m == dr:
						p.x = rect.end.x + r
					elif m == dt:
						p.z = rect.position.y - r
					else:
						p.z = rect.end.y + r
				moved = true
		p = _clamp_to_bounds(p, r)
		if not moved:
			break
	p.y = ground_height(p.x, p.z)
	return p


## True when `p` sits inside bounds and clear of every obstacle by `radius`.
func is_clear(p: Vector3, radius := 0.35) -> bool:
	var r := maxf(radius, 0.0)
	if p.x < bounds.position.x + r or p.x > bounds.end.x - r or p.z < bounds.position.y + r or p.z > bounds.end.y - r:
		return false
	for o in obstacles:
		var dx := p.x - o.x
		var dz := p.z - o.y
		var min_d: float = o.z + r
		if dx * dx + dz * dz < min_d * min_d:
			return false
	for rect in box_obstacles:
		var cx := clampf(p.x, rect.position.x, rect.end.x)
		var cz := clampf(p.z, rect.position.y, rect.end.y)
		var dx := p.x - cx
		var dz := p.z - cz
		if dx * dx + dz * dz < r * r:
			return false
	return true


## True when no solid obstacle blocks the horizontal line segment from `a` to `b`.
func line_clear(a: Vector3, b: Vector3, pad := 0.1) -> bool:
	var p0 := Vector2(a.x, a.z)
	var p1 := Vector2(b.x, b.z)
	var seg := p1 - p0
	var len_sq := seg.length_squared()
	if len_sq < 0.0001:
		return true
	for o in obstacles:
		var c := Vector2(o.x, o.y)
		var t := clampf((c - p0).dot(seg) / len_sq, 0.0, 1.0)
		var closest := p0 + seg * t
		var r: float = maxf(o.z - pad, 0.1)
		if closest.distance_squared_to(c) < r * r:
			return false
	for rect in box_obstacles:
		var ex := rect.grow(-pad)
		if ex.size.x <= 0.0 or ex.size.y <= 0.0:
			ex = rect
		if _seg_hits_rect(p0, p1, ex):
			return false
	return true


## Exact 2D slab segment vs axis-aligned rectangle intersection test.
func _seg_hits_rect(p0: Vector2, p1: Vector2, r: Rect2) -> bool:
	var d := p1 - p0
	var tmin := 0.0
	var tmax := 1.0
	if absf(d.x) < 1e-6:
		if p0.x < r.position.x or p0.x > r.end.x:
			return false
	else:
		var inv_x := 1.0 / d.x
		var tx1 := (r.position.x - p0.x) * inv_x
		var tx2 := (r.end.x - p0.x) * inv_x
		if tx1 > tx2:
			var tmp := tx1
			tx1 = tx2
			tx2 = tmp
		tmin = maxf(tmin, tx1)
		tmax = minf(tmax, tx2)
		if tmin > tmax:
			return false
	if absf(d.y) < 1e-6:
		if p0.y < r.position.y or p0.y > r.end.y:
			return false
	else:
		var inv_y := 1.0 / d.y
		var ty1 := (r.position.y - p0.y) * inv_y
		var ty2 := (r.end.y - p0.y) * inv_y
		if ty1 > ty2:
			var tmp := ty1
			ty1 = ty2
			ty2 = tmp
		tmin = maxf(tmin, ty1)
		tmax = minf(tmax, ty2)
		if tmin > tmax:
			return false
	return true


## Soft elastic separation keeping walkers from stacking inside each other.
func push_apart(p: Vector3, self_node: Node3D, radius: float, strength := 0.45) -> Vector3:
	if actors == null or strength <= 0.0:
		return p
	var push := Vector2.ZERO
	for ch in actors.get_children():
		if not (ch is Figure) or ch == self_node or not is_instance_valid(ch):
			continue
		var other: Figure = ch
		if not other.visible:
			continue
		var dx := p.x - other.global_position.x
		var dz := p.z - other.global_position.z
		var min_d := (radius + other.collision_radius()) * 0.88
		var dsq := dx * dx + dz * dz
		if dsq < min_d * min_d:
			var d := sqrt(dsq)
			var nx := dx / d if d > 0.001 else 1.0
			var nz := dz / d if d > 0.001 else 0.0
			var overlap := min_d - d
			push.x += nx * overlap * strength
			push.y += nz * overlap * strength
	if push.length_squared() < 1e-6:
		return p
	push = push.limit_length(0.28)
	return Vector3(p.x + push.x, p.y, p.z + push.y)


# --------------------------------------------------------------------------
# Time of day & mood
# --------------------------------------------------------------------------

const TIMES := [
	# t, zenith, horizon, cloud, cloud_shade, disc, haze, sun_dir, tone_dark, tone_light, stars
	[0.0, Color("6f7fa8"), Color("f3b98f"), Color("ffe3cf"), Color("c99aa0"), Color("fff1d0"), Color("e9c2a8"), Vector3(-0.8, 0.25, -0.3), Color("3a2230"), Color("ffe6cf"), 0.0],
	[0.25, Color("8fb5c4"), Color("f6e1c3"), Color("fff7ec"), Color("d8c4bd"), Color("fff6dc"), Color("eddcc6"), Vector3(-0.5, 0.75, 0.35), Color("2f2228"), Color("fff3e0"), 0.0],
	[0.5, Color("7fb0c8"), Color("e8e6d3"), Color("ffffff"), Color("cfd3d6"), Color("fffbea"), Color("e3e2d2"), Vector3(-0.2, 0.95, 0.25), Color("26252c"), Color("fffbef"), 0.0],
	[0.7, Color("8aa4bd"), Color("f2d1a8"), Color("fff0dd"), Color("d6b1a4"), Color("ffe7b8"), Color("ecd2b5"), Vector3(0.55, 0.6, 0.35), Color("33222a"), Color("ffefd8"), 0.0],
	[0.8, Color("5d6c9a"), Color("f19e74"), Color("ffcfa8"), Color("b9787f"), Color("ffd39a"), Color("e6a98c"), Vector3(0.8, 0.25, 0.2), Color("38192a"), Color("ffd9bd"), 0.1],
	[0.9, Color("2a3157"), Color("7a5a7c"), Color("9a7f99"), Color("5d4a6b"), Color("f5eedb"), Color("6b5a7a"), Vector3(0.3, 0.7, 0.4), Color("140f22"), Color("c9c0e4"), 0.6],
	[1.0, Color("1d2b4d"), Color("56638f"), Color("8c96bb"), Color("4c5578"), Color("fbf6e6"), Color("56628c"), Vector3(-0.3, 0.8, 0.45), Color("0f1424"), Color("d4dcf2"), 1.0],
]


func set_time(t: float) -> void:
	time_of_day = clampf(t, 0.0, 1.0)
	var a: Array = TIMES[0]
	var b: Array = TIMES[TIMES.size() - 1]
	for i in TIMES.size() - 1:
		if t >= TIMES[i][0] and t <= TIMES[i + 1][0]:
			a = TIMES[i]
			b = TIMES[i + 1]
			break
	var f: float = 0.0 if b[0] == a[0] else (t - a[0]) / (b[0] - a[0])
	sky_mat.set_shader_parameter("zenith", a[1].lerp(b[1], f))
	sky_mat.set_shader_parameter("horizon", a[2].lerp(b[2], f))
	sky_mat.set_shader_parameter("ground", a[6].lerp(b[6], f))
	sky_mat.set_shader_parameter("cloud_color", a[3].lerp(b[3], f))
	sky_mat.set_shader_parameter("cloud_shade", a[4].lerp(b[4], f))
	sky_mat.set_shader_parameter("disc_color", a[5].lerp(b[5], f))
	var sun: Vector3 = (a[7] as Vector3).lerp(b[7], f).normalized()
	sky_mat.set_shader_parameter("disc_dir", Vector3(-sun.x * 0.6, maxf(sun.y * 0.45, 0.12), -1.0).normalized())
	sky_mat.set_shader_parameter("disc_size", 0.012 if t > 0.88 else 0.02)
	sky_mat.set_shader_parameter("stars", lerpf(a[10], b[10], f))
	RenderingServer.global_shader_parameter_set("sun_dir", sun)
	var haze: Color = a[6].lerp(b[6], f)
	RenderingServer.global_shader_parameter_set("haze_color", haze)
	RenderingServer.global_shader_parameter_set("time_of_day", t)
	RenderingServer.global_shader_parameter_set("world_light", world_light_at(t))
	grade.set_shader_parameter("tone_dark", a[8].lerp(b[8], f))
	grade.set_shader_parameter("tone_light", a[9].lerp(b[9], f))
	var night := smoothstep(0.82, 0.95, t)
	for wm in water_mats:
		wm.set_shader_parameter("deep", Color("2e5b73").lerp(Color("1a2747"), night))
		wm.set_shader_parameter("shallow", Color("6a9e9b").lerp(Color("3d5585"), night))
	var wglow := smoothstep(0.65, 0.90, t)
	for winm in _window_mats:
		if is_instance_valid(winm):
			winm.set_shader_parameter("emission", wglow)
			winm.set_shader_parameter("albedo", Color(0.28, 0.22, 0.20).lerp(Color(1.0, 0.88, 0.62), wglow))


## How much light falls on the world at time t (multiplies every material).
func world_light_at(t: float) -> Color:
	var keys := [[0.0, Color(0.95, 0.85, 0.82)], [0.2, Color(1, 0.98, 0.95)], [0.5, Color(1, 1, 1)], [0.68, Color(1, 0.96, 0.9)],
		[0.8, Color(1.0, 0.8, 0.68)], [0.88, Color(0.62, 0.6, 0.8)], [0.95, Color(0.46, 0.5, 0.78)], [1.0, Color(0.56, 0.62, 0.9)]]
	for i in keys.size() - 1:
		if t >= keys[i][0] and t <= keys[i + 1][0]:
			return (keys[i][1] as Color).lerp(keys[i + 1][1], (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))
	return Color.WHITE


func tween_time(to: float, dur := 2.0) -> void:
	var tw := create_tween()
	tw.tween_method(set_time, time_of_day, to, dur)
	await tw.finished


const MOODS := {
	"none": {"wash": 0.22, "saturation": 0.95, "vignette": 0.3},
	"warm": {"wash": 0.3, "saturation": 0.92, "vignette": 0.32, "tone_dark": Color("3b2026"), "tone_light": Color("ffe6c8")},
	"teal": {"wash": 0.4, "saturation": 0.85, "vignette": 0.35, "tone_dark": Color("1b2b33"), "tone_light": Color("d8efe8")},
	"violet": {"wash": 0.45, "saturation": 0.8, "vignette": 0.4, "tone_dark": Color("1d1330"), "tone_light": Color("e8d6f5")},
	"crimson": {"wash": 0.5, "saturation": 0.85, "vignette": 0.45, "tone_dark": Color("2a0c12"), "tone_light": Color("ffcdb5")},
	"gold": {"wash": 0.45, "saturation": 1.0, "vignette": 0.25, "tone_dark": Color("3d2410"), "tone_light": Color("fff1c2")},
	"storm": {"wash": 0.5, "saturation": 0.6, "vignette": 0.5, "tone_dark": Color("10161f"), "tone_light": Color("c3d0d8")},
	"sorrow": {"wash": 0.45, "saturation": 0.55, "vignette": 0.45, "tone_dark": Color("1c1a26"), "tone_light": Color("d9d6e6")},
	"moon": {"wash": 0.42, "saturation": 0.85, "vignette": 0.4, "tone_dark": Color("101633"), "tone_light": Color("e6ecff")},
	"fire": {"wash": 0.5, "saturation": 1.0, "vignette": 0.5, "tone_dark": Color("2b0d05"), "tone_light": Color("ffd27a")},
}


func set_mood(name: String, dur := 1.2) -> void:
	var m: Dictionary = MOODS.get(name, MOODS.none)
	for k in m:
		_tween_param(grade, k, m[k], dur)


## Tween a shader uniform through set_shader_parameter, so it works even where
## the shader isn't compiled (headless tests) and from an unset start value.
func _tween_param(mat: ShaderMaterial, key: String, to, dur: float) -> void:
	var from = mat.get_shader_parameter(key)
	if from == null or typeof(from) != typeof(to) or dur <= 0.0:
		mat.set_shader_parameter(key, to)
		return
	create_tween().tween_method(func(v): mat.set_shader_parameter(key, v), from, to, dur)


func set_vision(on: bool, dur := 1.0) -> void:
	_tween_param(grade, "vision", 1.0 if on else 0.0, dur)


func set_dim(v: float, dur := 0.35) -> void:
	_tween_param(grade, "dim", v, dur)


func flash(col := Color.WHITE, dur := 0.6) -> void:
	grade.set_shader_parameter("flash", Color(col.r, col.g, col.b, 0.9))
	_tween_param(grade, "flash", Color(col.r, col.g, col.b, 0.0), dur)


func set_water_dark(v: float, dur := 1.5) -> void:
	for wm in water_mats:
		_tween_param(wm, "darkness", v, dur)


# --------------------------------------------------------------------------
# Camera
# --------------------------------------------------------------------------

func follow(node: Node3D, dist := 9.5) -> void:
	cam_target = node
	cam_dist = dist


func focus(at, dist := 8.0, dur := 1.0) -> void:
	cam_target = null
	var p := resolve(at)
	var tw := create_tween().set_parallel(true).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(self, "cam_point", p, dur)
	tw.tween_property(self, "cam_dist", dist, dur)
	await tw.finished


func shake(amount := 0.3) -> void:
	_shake = maxf(_shake, amount)


func _process(delta: float) -> void:
	if cam_target and is_instance_valid(cam_target):
		var vel: Vector3 = cam_target.get_meta("move_vel", Vector3.ZERO)
		var want_lead := Vector3(clampf(vel.x * 0.28, -1.35, 1.35), 0.0, clampf(vel.z * 0.14, -0.5, 0.5))
		_cam_lead = _cam_lead.lerp(want_lead, 1.0 - exp(-delta * 3.0))
		cam_point = cam_point.lerp(cam_target.global_position + Vector3(0, 0.8, 0) + _cam_lead, 1.0 - exp(-delta * 4.5))
	else:
		_cam_lead = _cam_lead.lerp(Vector3.ZERO, 1.0 - exp(-delta * 3.0))
	var want := cam_point + cam_offset + Vector3(sin(cam_yaw), 0, cos(cam_yaw)) * cos(-cam_pitch) * cam_dist + Vector3(0, sin(-cam_pitch) * cam_dist, 0)
	if _cam_pos == Vector3.INF:
		_cam_pos = want
	_cam_pos = _cam_pos.lerp(want, 1.0 - exp(-delta * 6.0))
	var sh := Vector3.ZERO
	if _shake > 0.0:
		sh = Vector3(randf_range(-1, 1), randf_range(-1, 1), 0) * _shake
		_shake = maxf(0.0, _shake - delta * 1.5)
	camera.global_position = _cam_pos + sh
	camera.look_at(cam_point + cam_offset + sh * 0.5, Vector3.UP)


## World position -> screen position (for UI bubbles).
func to_screen(p: Vector3) -> Vector2:
	return camera.unproject_position(p)


# --------------------------------------------------------------------------
# Interactables
# --------------------------------------------------------------------------

func add_interactable(id: String, at, label := "", radius := 1.4, icon := "hand") -> Interactable:
	var it := Interactable.new()
	it.id = id
	it.label = label
	it.radius = radius
	it.icon = icon
	var p := resolve(at)
	if not (at is Vector3 and absf(p.y) > 0.001):
		p.y = ground_height(p.x, p.z)
	it.position = p
	props.add_child(it)
	interactables[id] = it
	return it


func remove_interactable(id: String) -> void:
	if interactables.has(id):
		var it = interactables[id]
		if it and is_instance_valid(it):
			it.queue_free()
		interactables.erase(id)


func nearest_interactable(p: Vector3, only: Array = []) -> Interactable:
	var best: Interactable = null
	var bd := INF
	for id in interactables:
		var it: Interactable = interactables[id]
		if it == null or not is_instance_valid(it):
			continue
		if not it.enabled or (not only.is_empty() and not only.has(id)):
			continue
		var target := it.global_position
		if it.follow and is_instance_valid(it.follow):
			target = it.follow.global_position
		var d := Vector2(p.x - target.x, p.z - target.z).length()
		if d < it.radius and d < bd:
			bd = d
			best = it
	return best


# --------------------------------------------------------------------------
# Figures
# --------------------------------------------------------------------------

func spawn(rig_id: String, at, opts := {}) -> Figure:
	var f := Figure.new()
	f.rig_id = rig_id
	f.stage = self
	f.options = opts
	actors.add_child(f)
	f.global_position = constrain(resolve(at), 0.0) if opts.get("snap", true) else resolve(at)
	if opts.has("face"):
		f.face_toward(resolve(opts.face))
	return f


# --------------------------------------------------------------------------
# Effects
# --------------------------------------------------------------------------

func fx(kind: String, at = null, opts := {}) -> Node3D:
	var n := Effects.make(self, kind, opts)
	if n == null:
		return null
	fx_root.add_child(n)
	if at != null:
		n.global_position = resolve(at)
	else:
		n.global_position = cam_point
	if opts.get("ambient", false):
		_ambient.append(n)
	if n.has_meta("duration"):
		var wr := weakref(n)
		get_tree().create_timer(n.get_meta("duration")).timeout.connect(func():
			var o = wr.get_ref()
			if o:
				Effects.stop(o))
	return n


func stop_fx(n: Node) -> void:
	if n and is_instance_valid(n):
		Effects.stop(n)
