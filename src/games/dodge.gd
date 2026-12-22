extends MiniGame
## 3D: things fall around you; a growing dark shadow on the ground shows where
## each will land about a second ahead. Step out of the shadows!
## params: hazard ("debris" | "fire" | "hail" | "embers", default "debris"),
##   seconds (default 20), density (default 1.0 = about one per second),
##   objective
## Move with the stick / keys / tapping the ground (controller as in herd).
## result: hits, score = 1 - 0.15 * hits (min 0), won (score >= 0.5)

const WARN := 1.05          # seconds of telegraph
const RADIUS := 1.05        # impact radius in metres

var _hits := 0
var _live: Array = []       # {pos, t, shadow, sprite}
var _mat_cache := {}


func _autoplay() -> Dictionary:
	return {"hits": 0, "score": 1.0, "won": true}


func _play() -> Dictionary:
	var stage := leela.stage
	if leela.player == null:
		leela.me("center")
	var player := leela.player
	var c := leela.controller
	c.figure = player
	c.only = ["__none__"]
	c.set_active(true)
	leela.follow(player)
	var kind: String = params.get("hazard", "debris")
	var seconds: float = params.get("seconds", 20.0)
	var gap := 1.0 / maxf(0.2, float(params.get("density", 1.0)))
	var obj: String = params.get("objective", "Dodge the falling %s - leave the shadows!" % kind)
	leela.ui.set_objective(obj)
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var t := 0.0
	var next := 0.8
	var stun := 0.0
	var orig_speed := c.speed
	var last_pos := player.global_position
	while t < seconds or not _live.is_empty():
		await get_tree().process_frame
		var dt := minf(get_process_delta_time(), 0.05)
		t += dt
		var pp := player.global_position
		var vel := (pp - last_pos) / maxf(dt, 0.001)
		vel.y = 0.0
		last_pos = pp
		if t < seconds:
			next -= dt
			if next <= 0.0:
				next = gap * rng.randf_range(0.6, 1.2)
				# aim near the player, often a bit ahead of where they are heading
				var off := Vector3(rng.randf_range(-3.5, 3.5), 0, rng.randf_range(-2.5, 2.5))
				if rng.randf() < 0.5:
					off = vel.limit_length(4.5) * WARN * rng.randf_range(0.5, 0.95) + off * 0.35
				_spawn_hazard(kind, stage.constrain(pp + off, 0.35))
		for h in _live.duplicate():
			h.t += dt
			var k: float = h.t / WARN
			var sh: MeshInstance3D = h.shadow
			var sp: Sprite3D = h.sprite
			var ground_y: float = h.ground_y
			if is_instance_valid(sh):
				var s := lerpf(0.25, 1.0, minf(k, 1.0)) * RADIUS * 2.0
				sh.scale = Vector3(s, s, 1)
				var warn_pulse := 0.12 if k > 0.72 and int(h.t * 18.0) % 2 == 0 else 0.0
				var sm := sh.material_override as StandardMaterial3D
				sm.albedo_color = Color(0.45, 0.08, 0.05, lerpf(0.18, 0.58, minf(k, 1.0)) + warn_pulse) if k > 0.65 else Color(0.08, 0.04, 0.03, lerpf(0.12, 0.45, minf(k, 1.0)))
			if is_instance_valid(sp):
				sp.position.y = lerpf(ground_y + 7.0, ground_y + 0.45, minf(k * k, 1.0))
			if k >= 1.0:
				_live.erase(h)
				var hit_dist := Vector2(pp.x - h.pos.x, pp.z - h.pos.z).length()
				_impact(stage, kind, Vector3(h.pos.x, ground_y, h.pos.z))
				if is_instance_valid(sh):
					sh.queue_free()
				if is_instance_valid(sp):
					sp.queue_free()
				if hit_dist < RADIUS * 0.82 and stun <= 0.0:
					_hits += 1
					stun = 1.05
					player.flash(Color(1, 0.45, 0.3), 0.5)
					player.emote("?", 1.0)
					stage.shake(0.35)
					Audio.sfx("gasp", 0.6)
					c.speed = orig_speed * 0.45
					leela.ui.set_objective("%s  (stumbles: %d)" % [obj, _hits])
		if stun > 0.0:
			stun -= dt
			if stun <= 0.0:
				c.speed = orig_speed
	for h in _live:
		if is_instance_valid(h.shadow):
			h.shadow.queue_free()
		if is_instance_valid(h.sprite):
			h.sprite.queue_free()
	_live.clear()
	c.speed = orig_speed
	c.set_active(false)
	leela.ui.set_objective("")
	var score := maxf(0.0, 1.0 - 0.15 * _hits)
	Audio.sfx("success" if score >= 0.5 else "chime", 0.6)
	return {"hits": _hits, "score": score, "won": score >= 0.5}


func _spawn_hazard(kind: String, at: Vector3) -> void:
	var stage := leela.stage
	var gy := stage.ground_height(at.x, at.z)
	var shadow := MeshInstance3D.new()
	var q := QuadMesh.new()
	q.size = Vector2(1, 1)
	shadow.mesh = q
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(0.08, 0.04, 0.03, 0.1)
	m.albedo_texture = _disc_texture()
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	shadow.material_override = m
	shadow.rotation_degrees = Vector3(-90, 0, 0)
	stage.fx_root.add_child(shadow)
	shadow.global_position = Vector3(at.x, gy + 0.05, at.z)
	var sp := Sprite3D.new()
	var tex := {"debris": "keep_stone", "fire": "sun", "hail": "keep_jewel", "embers": "star"}
	sp.texture = Art.icon(tex.get(kind, "keep_stone"))
	sp.pixel_size = 0.006
	sp.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	sp.modulate = {"fire": Color(1, 0.55, 0.3), "hail": Color(0.7, 0.9, 1.0), "embers": Color(1, 0.6, 0.25)}.get(kind, Color.WHITE)
	stage.fx_root.add_child(sp)
	sp.global_position = Vector3(at.x, gy + 7.0, at.z)
	_live.append({"pos": at, "ground_y": gy, "t": 0.0, "shadow": shadow, "sprite": sp})


func _impact(stage: Stage, kind: String, at: Vector3) -> void:
	var fx_kind: String = {"hail": "splash", "embers": "sparkle", "fire": "sparkle"}.get(kind, "dust")
	stage.fx(fx_kind, at + Vector3(0, 0.2, 0))
	Audio.sfx("pot_break" if kind == "debris" else "whoosh", 0.35, randf_range(0.9, 1.2))
	if kind == "debris":
		stage.shake(0.08)


## Soft round alpha texture so the shadow is a disc, not a square.
func _disc_texture() -> Texture2D:
	if _mat_cache.has("disc"):
		return _mat_cache.disc
	var g := Gradient.new()
	g.set_color(0, Color.WHITE)
	g.set_color(1, Color(1, 1, 1, 0))
	g.add_point(0.78, Color.WHITE)
	var t := GradientTexture2D.new()
	t.gradient = g
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(1.0, 0.5)
	t.width = 128
	t.height = 128
	_mat_cache["disc"] = t
	return t
