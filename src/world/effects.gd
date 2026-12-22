class_name Effects
extends RefCounted
## Particle and light effects, all CPU particles so they run on WebGL2 and
## low-end phones alike.

static var _tex := {}


static func _soft_dot() -> Texture2D:
	if _tex.has("dot"):
		return _tex.dot
	var img := Image.create(32, 32, false, Image.FORMAT_RGBA8)
	for y in 32:
		for x in 32:
			var d := Vector2(x - 15.5, y - 15.5).length() / 15.5
			img.set_pixel(x, y, Color(1, 1, 1, clampf(1.0 - d, 0.0, 1.0) ** 1.6))
	_tex.dot = ImageTexture.create_from_image(img)
	return _tex.dot


static func _petal() -> Texture2D:
	if _tex.has("petal"):
		return _tex.petal
	var img := Image.create(32, 32, false, Image.FORMAT_RGBA8)
	for y in 32:
		for x in 32:
			var p := Vector2((x - 15.5) / 9.0, (y - 15.5) / 15.0)
			var inside := p.length() < 1.0
			var edge := p.length() > 0.8
			var c := Color(1, 1, 1, 1) if inside else Color(1, 1, 1, 0)
			if inside and edge:
				c = Color(0.55, 0.4, 0.4, 1)
			img.set_pixel(x, y, c)
	_tex.petal = ImageTexture.create_from_image(img)
	return _tex.petal


static func _streak() -> Texture2D:
	if _tex.has("streak"):
		return _tex.streak
	var img := Image.create(8, 64, false, Image.FORMAT_RGBA8)
	for y in 64:
		for x in 8:
			var a := (1.0 - absf(x - 3.5) / 3.5) * sin(PI * y / 63.0)
			img.set_pixel(x, y, Color(1, 1, 1, clampf(a, 0, 1)))
	_tex.streak = ImageTexture.create_from_image(img)
	return _tex.streak


static func _mat(tex: Texture2D, additive := false, billboard := true) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_texture = tex
	m.vertex_color_use_as_albedo = true
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES if billboard else BaseMaterial3D.BILLBOARD_DISABLED
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	if additive:
		m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	return m


static func _particles(tex: Texture2D, amount: int, life: float, additive := false) -> CPUParticles3D:
	var p := CPUParticles3D.new()
	var q := QuadMesh.new()
	q.size = Vector2(1, 1)
	q.material = _mat(tex, additive)
	p.mesh = q
	p.amount = amount
	p.lifetime = life
	p.local_coords = false
	return p


static func _gradient(cols: Array) -> Gradient:
	var g := Gradient.new()
	var offs := PackedFloat32Array()
	var cs := PackedColorArray()
	for i in cols.size():
		offs.append(float(i) / max(1, cols.size() - 1))
		cs.append(cols[i])
	g.offsets = offs
	g.colors = cs
	return g


static func _scale_curve(a: float, b: float, c: float) -> Curve:
	var cv := Curve.new()
	cv.add_point(Vector2(0, a))
	cv.add_point(Vector2(0.5, b))
	cv.add_point(Vector2(1, c))
	return cv


static func make(stage: Stage, kind: String, opts := {}) -> Node3D:
	var root := Node3D.new()
	root.name = "fx_" + kind
	var p: CPUParticles3D
	match kind:
		"dust":
			p = _particles(_soft_dot(), opts.get("amount", 24), 0.9)
			p.one_shot = true
			p.explosiveness = 0.9
			p.direction = Vector3.UP
			p.spread = 80
			p.initial_velocity_min = 0.5
			p.initial_velocity_max = 1.6
			p.gravity = Vector3(0, -1.5, 0)
			var ds: float = opts.get("scale", 1.0)
			p.scale_amount_min = 0.2 * ds
			p.scale_amount_max = 0.48 * ds
			p.scale_amount_curve = _scale_curve(0.5, 1.0, 1.4)
			p.color_ramp = _gradient([Color(0.86, 0.75, 0.6, 0.75), Color(0.86, 0.75, 0.6, 0.0)])
		"sparkle":
			p = _particles(_soft_dot(), opts.get("amount", 30), 1.4, true)
			p.one_shot = opts.get("once", true)
			p.explosiveness = 0.6 if p.one_shot else 0.0
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
			p.emission_sphere_radius = opts.get("radius", 0.6)
			p.direction = Vector3.UP
			p.spread = 180
			p.initial_velocity_min = 0.2
			p.initial_velocity_max = 1.0
			p.gravity = Vector3(0, 0.3, 0)
			p.scale_amount_min = 0.06
			p.scale_amount_max = 0.18
			p.color_ramp = _gradient([Color(1, 0.95, 0.7, 0), Color(1, 0.9, 0.6, 1), Color(1, 0.8, 0.5, 0)])
		"petals":
			# flowers showered by the demigods
			p = _particles(_petal(), opts.get("amount", 80), 6.0)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
			p.emission_box_extents = Vector3(opts.get("width", 10.0), 0.5, 5.0)
			p.position = Vector3(0, 7, 0)
			p.direction = Vector3.DOWN
			p.initial_velocity_min = 0.6
			p.initial_velocity_max = 1.2
			p.gravity = Vector3(0, -0.4, 0)
			p.angular_velocity_min = -120
			p.angular_velocity_max = 120
			p.scale_amount_min = 0.06
			p.scale_amount_max = 0.11
			p.hue_variation_min = -0.08
			p.hue_variation_max = 0.08
			p.color = opts.get("color", Color(0.98, 0.6, 0.62))
			p.color_ramp = _gradient([Color(1, 1, 1, 0), Color(1, 1, 1, 1), Color(1, 1, 1, 1), Color(1, 1, 1, 0)])
		"leaves":
			p = _particles(_petal(), 20, 5.0)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
			p.emission_box_extents = Vector3(12, 2, 6)
			p.position = Vector3(0, 4, 0)
			p.direction = Vector3(1, -0.3, 0)
			p.initial_velocity_min = 0.5
			p.initial_velocity_max = 1.4
			p.gravity = Vector3(0.2, -0.3, 0)
			p.angular_velocity_min = -90
			p.angular_velocity_max = 90
			p.scale_amount_min = 0.08
			p.scale_amount_max = 0.14
			p.color = Color(0.55, 0.68, 0.3)
		"rain":
			p = _particles(_streak(), opts.get("amount", 600), 0.9)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
			p.emission_box_extents = Vector3(18, 1, 12)
			p.position = Vector3(0, 9, 0)
			p.direction = Vector3(0.15, -1, 0)
			p.spread = 2
			p.initial_velocity_min = 14
			p.initial_velocity_max = 18
			p.gravity = Vector3(0, -10, 0)
			p.scale_amount_min = 0.25
			p.scale_amount_max = 0.45
			p.color = Color(0.8, 0.86, 0.95, 0.55)
			(p.mesh.material as StandardMaterial3D).billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y
		"fireflies":
			p = _particles(_soft_dot(), 40, 6.0, true)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
			p.emission_box_extents = Vector3(opts.get("width", 14.0), 1.5, 7)
			p.position = Vector3(0, 1.5, 0)
			p.direction = Vector3.UP
			p.spread = 180
			p.initial_velocity_min = 0.05
			p.initial_velocity_max = 0.3
			p.gravity = Vector3.ZERO
			p.scale_amount_min = 0.06
			p.scale_amount_max = 0.12
			p.color_ramp = _gradient([Color(0.9, 1, 0.5, 0), Color(0.9, 1, 0.5, 1), Color(0.9, 1, 0.5, 0), Color(0.9, 1, 0.5, 1), Color(0.9, 1, 0.5, 0)])
		"fire":
			p = _particles(_soft_dot(), opts.get("amount", 40), 0.9, true)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
			p.emission_box_extents = Vector3(opts.get("width", 0.3), 0.05, opts.get("depth", 0.3))
			p.direction = Vector3.UP
			p.spread = 10
			p.initial_velocity_min = 0.6
			p.initial_velocity_max = 1.6
			p.gravity = Vector3(0, 0.8, 0)
			p.scale_amount_min = 0.12 * opts.get("size", 1.0)
			p.scale_amount_max = 0.32 * opts.get("size", 1.0)
			p.scale_amount_curve = _scale_curve(1.0, 0.75, 0.15)
			p.color_ramp = _gradient([Color(1, 0.85, 0.4, 0.55), Color(1, 0.45, 0.12, 0.45), Color(0.7, 0.12, 0.08, 0.0)])
		"smoke":
			p = _particles(_soft_dot(), 30, 3.0)
			p.direction = Vector3.UP
			p.spread = 15
			p.initial_velocity_min = 0.5
			p.initial_velocity_max = 1.0
			p.gravity = Vector3(0.3, 0.2, 0)
			p.scale_amount_min = 0.6
			p.scale_amount_max = 1.2
			p.scale_amount_curve = _scale_curve(0.4, 1.0, 1.6)
			p.color_ramp = _gradient([Color(0.4, 0.35, 0.35, 0.0), Color(0.4, 0.35, 0.35, 0.45), Color(0.5, 0.45, 0.45, 0.0)])
		"splash":
			p = _particles(_soft_dot(), 40, 0.9)
			p.one_shot = true
			p.explosiveness = 0.95
			p.direction = Vector3.UP
			p.spread = 35
			p.initial_velocity_min = 2.5
			p.initial_velocity_max = 5.0
			p.gravity = Vector3(0, -9.8, 0)
			p.scale_amount_min = 0.1
			p.scale_amount_max = 0.25
			p.color = Color(0.85, 0.95, 1.0, 0.9)
		"light":
			# a column of light: a liberated soul rising and merging into Krsna
			p = _particles(_soft_dot(), 80, 2.0, true)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
			p.emission_sphere_radius = opts.get("radius", 0.8)
			p.direction = Vector3.UP
			p.spread = 8
			p.initial_velocity_min = 2.0
			p.initial_velocity_max = 4.0
			p.gravity = Vector3.ZERO
			p.scale_amount_min = 0.15
			p.scale_amount_max = 0.4
			p.color_ramp = _gradient([Color(1, 1, 0.85, 0), Color(1, 0.95, 0.7, 1), Color(1, 0.9, 0.6, 0)])
			if opts.has("to"):
				p.direction = (stage.resolve(opts.to) - stage.resolve(opts.get("from", Vector3.ZERO))).normalized()
			if not opts.get("ambient", false) and not opts.has("duration"):
				root.set_meta("duration", 2.5)
		"whirlwind":
			p = _particles(_soft_dot(), 160, 1.6)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_RING
			p.emission_ring_axis = Vector3.UP
			p.emission_ring_radius = 1.5
			p.emission_ring_inner_radius = 0.2
			p.emission_ring_height = 0.5
			p.direction = Vector3.UP
			p.initial_velocity_min = 3
			p.initial_velocity_max = 6
			p.orbit_velocity_min = 0.8
			p.orbit_velocity_max = 1.4
			p.radial_accel_min = 0.5
			p.radial_accel_max = 1.5
			p.gravity = Vector3.ZERO
			p.scale_amount_min = 0.3
			p.scale_amount_max = 0.8
			p.color_ramp = _gradient([Color(0.7, 0.6, 0.5, 0.0), Color(0.6, 0.5, 0.42, 0.6), Color(0.5, 0.45, 0.4, 0.0)])
		"hearts", "notes":
			var tex := Art.icon("heart" if kind == "hearts" else "music")
			p = _particles(tex, 8, 2.2)
			p.one_shot = opts.get("once", kind == "hearts")
			p.explosiveness = 0.4 if p.one_shot else 0.0
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
			p.emission_sphere_radius = 0.3
			p.direction = Vector3(0.3, 1, 0)
			p.spread = 25
			p.initial_velocity_min = 0.5
			p.initial_velocity_max = 1.0
			p.gravity = Vector3(0, 0.2, 0)
			p.scale_amount_min = 0.12
			p.scale_amount_max = 0.18
			p.color_ramp = _gradient([Color(1, 1, 1, 0), Color(1, 1, 1, 0.9), Color(1, 1, 1, 0)])
		"butter":
			p = _particles(_soft_dot(), 30, 1.0)
			p.one_shot = true
			p.explosiveness = 1.0
			p.direction = Vector3.UP
			p.spread = 60
			p.initial_velocity_min = 2
			p.initial_velocity_max = 4
			p.gravity = Vector3(0, -9, 0)
			p.scale_amount_min = 0.1
			p.scale_amount_max = 0.25
			p.color = Color(1.0, 0.97, 0.85)
		"glow":
			# soft aura (Krsna's effulgence, divine presence)
			p = _particles(_soft_dot(), 16, 2.0, true)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
			p.emission_sphere_radius = opts.get("radius", 0.6)
			p.position = Vector3(0, opts.get("height", 0.9), 0)
			p.gravity = Vector3.ZERO
			p.initial_velocity_min = 0.0
			p.initial_velocity_max = 0.15
			p.scale_amount_min = 0.25
			p.scale_amount_max = 0.5
			p.color_ramp = _gradient([Color(1, 0.9, 0.6, 0), Color(opts.get("color", Color(1, 0.9, 0.6)), 0.14), Color(1, 0.9, 0.6, 0)])
		"stars":
			p = _particles(_soft_dot(), 60, 3.0, true)
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
			p.emission_sphere_radius = opts.get("radius", 3.0)
			p.gravity = Vector3.ZERO
			p.initial_velocity_min = 0.1
			p.initial_velocity_max = 0.4
			p.scale_amount_min = 0.05
			p.scale_amount_max = 0.15
			p.color_ramp = _gradient([Color(0.8, 0.9, 1, 0), Color(0.9, 0.95, 1, 1), Color(0.8, 0.9, 1, 0)])
		_:
			push_warning("Effects: unknown kind " + kind)
			return null
	if opts.has("color") and kind != "petals" and kind != "glow":
		p.color = opts.color
	# The GL Compatibility renderer does not apply per-particle scale to
	# billboarded particles, so bake the intended size into the quad and keep
	# only the relative variation in scale_amount.
	var avg := (p.scale_amount_min + p.scale_amount_max) * 0.5
	if avg > 0.0 and p.mesh is QuadMesh:
		(p.mesh as QuadMesh).size = Vector2(avg, avg) if kind != "rain" else Vector2(avg * 0.25, avg)
		p.scale_amount_min /= avg
		p.scale_amount_max /= avg
	p.emitting = true
	root.add_child(p)
	if p.one_shot:
		p.finished.connect(root.queue_free)
	elif opts.has("duration"):
		root.set_meta("duration", opts.duration)
	return root


static func stop(root: Node) -> void:
	if not is_instance_valid(root):
		return
	var longest := 0.0
	for c in root.get_children():
		if c is CPUParticles3D:
			c.emitting = false
			longest = maxf(longest, c.lifetime)
		elif c is Light3D:
			c.queue_free()
	if root.is_inside_tree():
		var wr := weakref(root)
		root.get_tree().create_timer(longest + 0.1).timeout.connect(func():
			var o = wr.get_ref()
			if o:
				o.queue_free())
	else:
		root.queue_free()
