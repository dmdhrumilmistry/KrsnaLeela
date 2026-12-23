class_name Figure
extends Node3D
## An illustrated character standing in the 3D world: a cut-out rig drawn on
## camera-facing planes, animated by RigPose, with blinking, lip-flap while
## talking, emotes, a soft ground shadow and simple walking.

signal arrived

const UNIT := 0.0031          # metres per SVG unit
const ZSTEP := 0.004          # depth between layers
const RASTER := 0.85          # texture scale for world figures
const PAPER := preload("res://shaders/paper_figure.gdshader")
## Figures in long skirts or saris step with smaller strides.
const SKIRTED := ["yasoda", "rohini", "gopi_a", "gopi_b", "gopi_c", "gopi_elder", "player_gopi", "devaki", "rukmini",
	"satyabhama", "draupadi", "putana"]
const MOVE_STATES := ["walk", "run", "trot", "gallop", "strut"]

var rig_id := ""
var stage: Stage
var options := {}
var rig: Dictionary
var kind := "biped"
var state := "idle"
var facing := 1                # 1 = right, -1 = left
var speed := 2.2
var talking := false
var expr := {"eyes": "open", "mouth": "smile", "brows": "neutral"}
var size := 1.0
var display_name := ""
var bob_phase := randf() * 10.0

var _bb: Node3D               # yaw-to-camera billboard
var _flip: Node3D             # mirror for facing
var _root_joint: Node3D
var _joints := {}             # part name -> Node3D (joint)
var _quads: Array[MeshInstance3D] = []
var _layers := {}             # "eyes" -> MeshInstance3D
var _rest := {}               # part name -> rest rotation
var _t := 0.0
var _blink := 2.0
var _flap := 0.0
var _target := Vector3.INF
var _path: Array[Vector3] = []
var _shadow: MeshInstance3D
var _tint := Color.WHITE
var _flash := Color(1, 1, 1, 0)
var _glow_lift := 0.0
var _emote: Sprite3D
var _glow: Node3D
var _palette := {}
var _step_cd := 0.2
var _bounce := 0.0
var _stuck_t := 0.0
var _last_dist := INF


func collision_radius() -> float:
	return (0.48 if kind == "quadruped" else 0.35) * maxf(size, 0.4)


func _ready() -> void:
	size = options.get("scale", 1.0)
	speed = options.get("speed", 2.2)
	if options.has("state"):
		state = options.state
	if rig_id.begins_with("player"):
		_palette = Art.player_palette()
	build()
	if options.get("glow", false):
		set_glow(true)


func build() -> void:
	for c in get_children():
		c.queue_free()
	_joints.clear()
	_quads.clear()
	_layers.clear()
	rig = Art.rig(rig_id)
	kind = rig.get("kind", "biped")
	if rig_id in SKIRTED and not options.has("leg_scale"):
		options["leg_scale"] = 0.38
	if rig_id == "aghasura_head" and not options.has("jaw_scale"):
		options["jaw_scale"] = 0.32
	display_name = Art.display_name(rig_id)
	_bb = Node3D.new()
	add_child(_bb)
	_flip = Node3D.new()
	_bb.add_child(_flip)
	_root_joint = Node3D.new()
	_flip.add_child(_root_joint)
	_root_joint.scale = Vector3.ONE * size

	var parts: Array = rig.parts
	# parents first
	var placed := {}
	var guard := 0
	while placed.size() < parts.size() and guard < 64:
		guard += 1
		for p in parts:
			if placed.has(p.name):
				continue
			var parent_name: String = p.get("parent", "")
			if parent_name != "" and not placed.has(parent_name) and rig.by_name.has(parent_name):
				continue
			var joint := Node3D.new()
			joint.name = p.name
			var pos: Array = p.get("pos", [0, 0])
			joint.position = Vector3(pos[0], -pos[1], 0) * UNIT
			var parent_node: Node3D = _joints.get(parent_name, _root_joint)
			parent_node.add_child(joint)
			_joints[p.name] = joint
			_rest[p.name] = 0.0
			var tex := Art.part_texture(rig_id, p.name, RASTER, _palette)
			if tex:
				_quads.append(_make_quad(joint, tex, p.get("pivot", [0, 0]), int(p.get("z", 0))))
			placed[p.name] = true
	# expression layers ride on the head
	var head: Dictionary = rig.by_name.get("head", {})
	if not head.is_empty() and rig.has("layers"):
		var hz := int(head.get("z", 4))
		var order := {"eyes": 1, "brows": 2, "mouth": 1}
		for layer in rig.layers:
			var lj: Node3D = _joints.head
			var q := _make_quad(lj, null, head.get("pivot", [0, 0]), hz, 0.35 + order.get(layer, 1) * 0.1)
			_layers[layer] = q
		_apply_layers()

	# ground shadow
	_shadow = MeshInstance3D.new()
	var qm := QuadMesh.new()
	var w: float = (520.0 if kind == "quadruped" else 230.0) * UNIT * size
	qm.size = Vector2(w, w * 0.45)
	qm.orientation = PlaneMesh.FACE_Y
	_shadow.mesh = qm
	var sm := StandardMaterial3D.new()
	sm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	sm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	sm.albedo_texture = Effects._soft_dot()
	sm.albedo_color = Color(0.18, 0.12, 0.12, 0.38)
	_shadow.material_override = sm
	_shadow.position.y = 0.02
	add_child(_shadow)
	_update_pose(0.0)


func _make_quad(joint: Node3D, tex: Texture2D, pivot: Array, z: int, extra := 0.0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var qm := QuadMesh.new()
	mi.mesh = qm
	var mat := ShaderMaterial.new()
	mat.shader = PAPER
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("pivot", pivot)
	mi.set_meta("z", z + extra)
	joint.add_child(mi)
	_set_quad_tex(mi, tex)
	return mi


func _set_quad_tex(mi: MeshInstance3D, tex: Texture2D) -> void:
	var mat: ShaderMaterial = mi.material_override
	if tex == null:
		mi.visible = false
		return
	mi.visible = true
	mat.set_shader_parameter("tex", tex)
	mat.set_shader_parameter("tint", _tint)
	mat.set_shader_parameter("flash", _flash)
	mat.set_shader_parameter("glow_lift", _glow_lift)
	var w := tex.get_width() / RASTER
	var h := tex.get_height() / RASTER
	var pivot: Array = mi.get_meta("pivot")
	(mi.mesh as QuadMesh).size = Vector2(w, h) * UNIT
	# Root joints in 3D are not scaled per-axis so z offsets stay absolute
	var z: float = mi.get_meta("z")
	var depth := z * ZSTEP
	mi.position = Vector3(w * 0.5 - pivot[0], -(h * 0.5 - pivot[1]), 0) * UNIT
	# Children inherit parent depth through the joint chain; cancel it so draw
	# order is global.
	var acc := 0.0
	var n := mi.get_parent()
	while n and n != _root_joint:
		acc += (n as Node3D).position.z
		n = n.get_parent()
	mi.position.z = depth - acc


func _apply_layers() -> void:
	for layer in _layers:
		var val: String = expr.get(layer, "")
		if layer == "eyes" and _blink < 0.12 and val in ["open", "wide", "half"]:
			val = "closed"
		if layer == "mouth" and talking:
			val = ["open", "smile", "o", "open"][int(_flap * 9.0) % 4]
		var tex := Art.part_texture(rig_id, "layer:%s:%s" % [layer, val], RASTER, _palette)
		if tex == null and layer == "mouth":
			tex = Art.part_texture(rig_id, "layer:mouth:smile", RASTER, _palette)
		if tex == null and layer == "eyes":
			tex = Art.part_texture(rig_id, "layer:eyes:open", RASTER, _palette)
		var q: MeshInstance3D = _layers[layer]
		if not q.has_meta("cur") or q.get_meta("cur") != tex:
			q.set_meta("cur", tex)
			_set_quad_tex(q, tex)


func _process(delta: float) -> void:
	_t += delta
	# face the camera (cylindrical billboard)
	var cam := get_viewport().get_camera_3d()
	if cam:
		_bb.global_rotation = Vector3(0, cam.global_rotation.y, 0)
	_flip.scale.x = lerpf(_flip.scale.x, float(facing), 1.0 - exp(-delta * 18.0))
	# blinking & lip flap
	_blink -= delta
	if _blink < -0.0:
		_blink = randf_range(2.0, 5.0)
	if talking:
		_flap += delta
	if _layers.size() > 0:
		_apply_layers()
	# movement
	var dt := minf(delta, 0.05)
	if _target != Vector3.INF:
		var to := _target - global_position
		to.y = 0
		var dist := to.length()
		var step := speed * dt
		if dist <= step:
			var end_pos := Vector3(_target.x, global_position.y, _target.z)
			if stage and options.get("collide", false):
				end_pos = stage.constrain(end_pos, collision_radius())
			elif stage:
				end_pos.y = stage.ground_height(end_pos.x, end_pos.z)
			global_position = end_pos
			_stuck_t = 0.0
			_last_dist = INF
			if _path.is_empty():
				_target = Vector3.INF
				if state in MOVE_STATES:
					state = "idle"
				arrived.emit()
			else:
				_target = _path.pop_front()
		else:
			var d := to / maxf(dist, 0.0001)
			var np := global_position + d * step
			if stage and options.get("collide", false):
				np = stage.push_apart(np, self, collision_radius(), 0.42)
				np = stage.constrain(np, collision_radius())
			elif stage:
				np.y = stage.ground_height(np.x, np.z)
			var new_dist := Vector2(_target.x - np.x, _target.z - np.z).length()
			global_position = np
			_face_dir(d)
			if stage and options.get("collide", false):
				if new_dist < _last_dist - 0.015:
					_last_dist = new_dist
					_stuck_t = 0.0
				else:
					_stuck_t += dt
					if _stuck_t > 0.65:
						_stuck_t = 0.0
						_last_dist = INF
						if _path.is_empty():
							_target = Vector3.INF
							if state in MOVE_STATES:
								state = "idle"
							arrived.emit()
						else:
							_target = _path.pop_front()
	# footstep dust puffs (or water splash ripples in streams) & gentle stride SFX
	if state in MOVE_STATES and not Game.fast() and stage:
		_step_cd -= delta
		if _step_cd <= 0.0:
			_step_cd = 0.22 if state in ["run", "gallop"] else (0.28 if state == "trot" else 0.36)
			var wet := stage.in_water(global_position)
			if rig_id.begins_with("player"):
				var snd := "splash" if wet else ("step_dirt" if stage.location in ["mathura", "arena", "prison", "hall"] else "step_grass")
				Audio.sfx(snd, 0.20, randf_range(0.88, 1.16))
			stage.fx("splash" if wet else "dust", global_position + Vector3(0, 0.06, 0), {"amount": 5 if wet else 4})
	else:
		_step_cd = 0.12
	# playful squash-and-stretch bounce decay
	if _bounce > 0.001:
		_bounce = maxf(0.0, _bounce - delta * 3.8)
		var sq := sin(_bounce * PI * 2.0) * _bounce * 0.11
		_root_joint.scale = Vector3(size * (1.0 - sq * 0.6), size * (1.0 + sq), size)
	else:
		_root_joint.scale = Vector3.ONE * size
	_update_pose(delta)


func bounce(strength := 0.85) -> void:
	_bounce = clampf(strength, 0.2, 1.2)


func _face_dir(d: Vector3) -> void:
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		if absf(d.x) > 0.05:
			facing = 1 if d.x > 0 else -1
		return
	var right := cam.global_transform.basis.x
	var s := d.dot(right)
	if absf(s) > 0.05:
		facing = 1 if s > 0 else -1


func _update_pose(_delta: float) -> void:
	var p := RigPose.pose(kind, state, _t + bob_phase, options)
	var rot: Dictionary = p.rot
	for name in _joints:
		var j: Node3D = _joints[name]
		j.rotation.z = -float(rot.get(name, 0.0))
	var off: Vector2 = p.off
	_root_joint.position = Vector3(off.x, -off.y, 0) * UNIT * size
	_root_joint.rotation.z = -float(p.root_rot)
	# Dynamic shadow responds to vertical lift (hops, flight, rearing, resting)
	if _shadow and is_instance_valid(_shadow):
		var lift := maxf(0.0, -off.y)
		var rest := maxf(0.0, off.y)
		var s_fac := clampf(1.0 - lift * 0.0055 + rest * 0.0012, 0.55, 1.18)
		_shadow.scale = Vector3(s_fac, 1.0, s_fac)
		var sm := _shadow.material_override as StandardMaterial3D
		if sm:
			sm.albedo_color.a = clampf(0.38 - lift * 0.0032 + rest * 0.001, 0.14, 0.48)


# --------------------------------------------------------------------------
# API used by scripts
# --------------------------------------------------------------------------

func height_m() -> float:
	return float(rig.get("height", 430)) * UNIT * size


func head_position() -> Vector3:
	return global_position + Vector3(0, height_m() * 0.88, 0)


func set_state(s: String) -> void:
	state = s


func set_expr(e) -> void:
	if e is String:
		match e:
			"happy", "joy": expr = {"eyes": "happy", "mouth": "grin", "brows": "raised"}
			"smile": expr = {"eyes": "open", "mouth": "smile", "brows": "neutral"}
			"surprised", "shock": expr = {"eyes": "wide", "mouth": "o", "brows": "raised"}
			"sad": expr = {"eyes": "half", "mouth": "sad", "brows": "worried"}
			"worried", "afraid": expr = {"eyes": "wide", "mouth": "sad", "brows": "worried"}
			"angry": expr = {"eyes": "open", "mouth": "neutral", "brows": "angry"}
			"calm", "neutral": expr = {"eyes": "open", "mouth": "neutral", "brows": "neutral"}
			"sleep", "closed", "bliss": expr = {"eyes": "closed", "mouth": "smile", "brows": "neutral"}
			"mischief", "grin": expr = {"eyes": "half", "mouth": "grin", "brows": "raised"}
			"cry": expr = {"eyes": "closed", "mouth": "sad", "brows": "worried"}
			_: expr = {"eyes": "open", "mouth": "smile", "brows": "neutral"}
	elif e is Dictionary:
		expr.merge(e, true)


func face(dir: int) -> void:
	facing = 1 if dir >= 0 else -1


func face_toward(p: Vector3) -> void:
	_face_dir(p - global_position)


func walk_to(p, run := false, gait := "") -> void:
	var dest: Vector3 = stage.resolve(p) if stage else p
	if stage:
		dest = stage.constrain(dest, collision_radius() if options.get("collide", false) else 0.0) if not options.get("free", false) else dest
	_path.clear()
	_target = dest
	_stuck_t = 0.0
	_last_dist = INF
	state = gait if gait != "" else ("run" if run else "walk")
	await arrived


func stop() -> void:
	_target = Vector3.INF
	_path.clear()
	_stuck_t = 0.0
	_last_dist = INF
	if state in MOVE_STATES:
		state = "idle"


func is_moving() -> bool:
	return _target != Vector3.INF


func teleport(p) -> void:
	var dest: Vector3 = stage.resolve(p) if stage else p
	if is_nan(dest.x) or is_nan(dest.z) or is_inf(dest.x) or is_inf(dest.z):
		return
	global_position = dest
	if stage:
		global_position.y = stage.ground_height(global_position.x, global_position.z)


func set_tint(c: Color, dur := 0.0) -> void:
	if dur <= 0.0:
		_tint = c
		_push_material()
		return
	var tw := create_tween()
	tw.tween_method(func(v: Color): _tint = v; _push_material(), _tint, c, dur)


func flash(c := Color.WHITE, dur := 0.5) -> void:
	var tw := create_tween()
	tw.tween_method(func(v: float): _flash = Color(c.r, c.g, c.b, v); _push_material(), 0.9, 0.0, dur)


func _push_material() -> void:
	for q in _quads:
		var m: ShaderMaterial = q.material_override
		m.set_shader_parameter("tint", _tint)
		m.set_shader_parameter("flash", _flash)
		m.set_shader_parameter("glow_lift", _glow_lift)
	for k in _layers:
		var m: ShaderMaterial = _layers[k].material_override
		m.set_shader_parameter("tint", _tint)
		m.set_shader_parameter("flash", _flash)
		m.set_shader_parameter("glow_lift", _glow_lift)


func set_alpha(a: float) -> void:
	for q in _quads:
		(q.material_override as ShaderMaterial).set_shader_parameter("alpha", a)
	for k in _layers:
		(_layers[k].material_override as ShaderMaterial).set_shader_parameter("alpha", a)
	_shadow.visible = a > 0.5


func fade(to: float, dur := 0.6) -> void:
	var tw := create_tween()
	tw.tween_method(set_alpha, 1.0 if to < 0.5 else 0.0, to, dur)
	await tw.finished


func grow(to: float, dur := 1.0) -> void:
	var tw := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(_root_joint, "scale", Vector3.ONE * to, dur)
	tw.parallel().tween_property(_shadow, "scale", Vector3.ONE * to / maxf(size, 0.01), dur)
	size = to
	await tw.finished


func emote(kind_name: String, dur := 1.6) -> void:
	if _emote and is_instance_valid(_emote):
		_emote.queue_free()
	bounce(0.75)
	var icon: String = {"love": "heart", "heart": "heart", "!": "star", "?": "question", "music": "music", "idea": "lotus",
		"star": "star", "talk": "talk", "sad": "moon", "butter": "item_butter", "flower": "item_flower"}.get(kind_name, kind_name)
	_emote = Sprite3D.new()
	_emote.texture = Art.icon(icon)
	_emote.pixel_size = 0.004
	_emote.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_emote.no_depth_test = true
	_emote.render_priority = 8
	_emote.position = Vector3(0, height_m() + 0.35, 0)
	_emote.scale = Vector3.ZERO
	add_child(_emote)
	var e := _emote
	var tw := create_tween()
	tw.tween_property(e, "scale", Vector3.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(e, "position:y", e.position.y + 0.15, dur)
	tw.tween_property(e, "scale", Vector3.ZERO, 0.2)
	tw.tween_callback(e.queue_free)


func set_glow(on: bool, col := Color(0.6, 0.75, 1.0)) -> void:
	_glow_lift = 0.16 if on else 0.0
	_push_material()
	if on and _glow == null and stage:
		_glow = Effects.make(stage, "glow", {"radius": height_m() * 0.4, "height": height_m() * 0.5, "color": col})
		add_child(_glow)
	elif not on and _glow:
		_glow.queue_free()
		_glow = null


func joint(name: String) -> Node3D:
	return _joints.get(name)


## World position of a part's pivot (e.g. the hand for attaching things).
func joint_position(name: String) -> Vector3:
	var j: Node3D = _joints.get(name)
	return j.global_position if j else head_position()
