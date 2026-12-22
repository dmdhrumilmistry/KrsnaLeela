class_name PlayerController
extends Node
## Lets the player walk their avatar around the stage with keys, gamepad,
## the touch joystick, or by tapping/clicking the ground (with a lotus ripple
## indicator and automatic interaction on arrival), plus mouse-wheel zoom and
## NPC proximity glances.

signal used(id: String)

var figure: Figure
var stage: Stage
var ui: UI
var active := false
var only: Array = []          # restrict to these interactable ids (empty = all)
var speed := 3.4
var _focus: Interactable
var _tap_target := Vector3.INF
var _pending_use := ""
var _ripple: MeshInstance3D
var _ripple_mat: StandardMaterial3D
var _ripple_t := 0.0


func _process(delta: float) -> void:
	if not active or figure == null or not is_instance_valid(figure):
		return
	if ui and ui.busy:
		figure.stop()
		return
	# animate click/tap ripple
	if _ripple and is_instance_valid(_ripple):
		_ripple_t += delta
		var k := clampf(_ripple_t / 0.55, 0.0, 1.0)
		var sc := lerpf(0.3, 1.35, k)
		_ripple.scale = Vector3(sc, 1.0, sc)
		_ripple_mat.albedo_color.a = (1.0 - k) * 0.85
		if k >= 1.0:
			_ripple.queue_free()
			_ripple = null

	var v := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	if ui and ui.touch.visible and ui.touch.vector.length() > 0.1:
		v = ui.touch.vector
	var cam := stage.camera
	var right := cam.global_transform.basis.x
	right.y = 0
	right = right.normalized()
	var fwd := -cam.global_transform.basis.z
	fwd.y = 0
	fwd = fwd.normalized()
	var dir := right * v.x - fwd * v.y
	if dir.length() < 0.1 and _tap_target != Vector3.INF:
		var to := _tap_target - figure.global_position
		to.y = 0
		if to.length() < 0.18:
			_tap_target = Vector3.INF
		else:
			dir = to.normalized()
	if dir.length() > 0.1:
		if v.length() > 0.1:
			_tap_target = Vector3.INF
			_pending_use = ""
		var np := figure.global_position + dir.normalized() * speed * minf(dir.length(), 1.0) * delta
		figure.global_position = stage.constrain(np)
		figure._face_dir(dir)
		figure.state = "walk"
	elif figure.state == "walk":
		figure.state = "idle"

	# Subtle living NPCs: idle villagers turn to greet the player as you walk close
	if stage and stage.actors:
		for ch in stage.actors.get_children():
			if ch is Figure and ch != figure and not ch.is_moving() and ch.state == "idle":
				var dist := Vector2(ch.global_position.x - figure.global_position.x, ch.global_position.z - figure.global_position.z).length()
				if dist < 3.0 and dist > 0.1:
					ch.face_toward(figure.global_position)

	# nearest interactable
	var it := stage.nearest_interactable(figure.global_position, only)
	if it != _focus:
		if _focus and is_instance_valid(_focus):
			_focus.set_highlight(false)
		_focus = it
		if _focus:
			_focus.set_highlight(true)
		if ui:
			ui.show_prompt(_focus.label if _focus else "")
	# Auto-activate if the player clicked directly onto this interactable
	if _pending_use != "" and _focus and _focus.id == _pending_use:
		_pending_use = ""
		_tap_target = Vector3.INF
		_use()


func _spawn_ripple(pos: Vector3) -> void:
	if _ripple and is_instance_valid(_ripple):
		_ripple.queue_free()
	if stage == null:
		return
	_ripple = MeshInstance3D.new()
	var qm := QuadMesh.new()
	qm.size = Vector2(1.0, 1.0)
	qm.orientation = PlaneMesh.FACE_Y
	_ripple.mesh = qm
	_ripple_mat = StandardMaterial3D.new()
	_ripple_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_ripple_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_ripple_mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	_ripple_mat.albedo_texture = Interactable._get_ring_tex()
	_ripple_mat.albedo_color = Color(1.0, 0.94, 0.72, 0.85)
	_ripple_mat.render_priority = 3
	_ripple.material_override = _ripple_mat
	_ripple.position = Vector3(pos.x, stage.ground_height(pos.x, pos.z) + 0.05, pos.z)
	_ripple_t = 0.0
	stage.fx_root.add_child(_ripple)


func _unhandled_input(e: InputEvent) -> void:
	if not active or (ui and ui.busy):
		return
	# Gentle mouse-wheel camera zoom while exploring
	if e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP:
			stage.cam_dist = clampf(stage.cam_dist - 0.65, 6.2, 13.5)
			get_viewport().set_input_as_handled()
			return
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			stage.cam_dist = clampf(stage.cam_dist + 0.65, 6.2, 13.5)
			get_viewport().set_input_as_handled()
			return
	if e.is_action_pressed("interact"):
		_use()
		get_viewport().set_input_as_handled()
	elif (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventScreenTouch and e.pressed and not (ui and ui.touch.visible and e.position.x < get_viewport().get_visible_rect().size.x * 0.4)):
		var pos: Vector2 = e.position
		var hit := _ground_point(pos)
		if hit != Vector3.INF:
			_spawn_ripple(hit)
			var it := stage.nearest_interactable(hit, only)
			if it and figure.global_position.distance_to(it.global_position) < it.radius:
				_use()
			elif it:
				_tap_target = it.global_position
				_pending_use = it.id
			else:
				_tap_target = hit
				_pending_use = ""


func _ground_point(screen: Vector2) -> Vector3:
	var cam := stage.camera
	var o := cam.project_ray_origin(screen)
	var d := cam.project_ray_normal(screen)
	if absf(d.y) < 0.001:
		return Vector3.INF
	var t := -(o.y - figure.global_position.y) / d.y
	if t < 0:
		return Vector3.INF
	return o + d * t


func _use() -> void:
	if _focus and is_instance_valid(_focus) and _focus.enabled:
		var id := _focus.id
		Audio.sfx("ui_click", 0.5)
		if figure and is_instance_valid(figure):
			figure.bounce(0.75)
		if ui:
			ui.show_prompt("")
		used.emit(id)


func set_active(on: bool) -> void:
	active = on
	if not on:
		if figure and is_instance_valid(figure) and figure.state == "walk":
			figure.state = "idle"
		_tap_target = Vector3.INF
		_pending_use = ""
		if _ripple and is_instance_valid(_ripple):
			_ripple.queue_free()
			_ripple = null
		if ui:
			ui.show_prompt("")
		if _focus and is_instance_valid(_focus):
			_focus.set_highlight(false)
		_focus = null
