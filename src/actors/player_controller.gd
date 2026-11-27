class_name PlayerController
extends Node
## Lets the player walk their avatar around the stage with keys, gamepad,
## the touch joystick, or by tapping/clicking the ground, and use
## interactables with the action button.

signal used(id: String)

var figure: Figure
var stage: Stage
var ui: UI
var active := false
var only: Array = []          # restrict to these interactable ids (empty = all)
var speed := 3.2
var _focus: Interactable
var _tap_target := Vector3.INF


func _process(delta: float) -> void:
	if not active or figure == null or not is_instance_valid(figure):
		return
	if ui and ui.busy:
		figure.stop()
		return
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
		if to.length() < 0.15:
			_tap_target = Vector3.INF
		else:
			dir = to.normalized()
	if dir.length() > 0.1:
		if v.length() > 0.1:
			_tap_target = Vector3.INF
		var np := figure.global_position + dir.normalized() * speed * minf(dir.length(), 1.0) * delta
		figure.global_position = stage.constrain(np)
		figure._face_dir(dir)
		figure.state = "walk"
	elif figure.state == "walk":
		figure.state = "idle"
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


func _unhandled_input(e: InputEvent) -> void:
	if not active or (ui and ui.busy):
		return
	if e.is_action_pressed("interact"):
		_use()
		get_viewport().set_input_as_handled()
	elif (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventScreenTouch and e.pressed and not (ui and ui.touch.visible and e.position.x < get_viewport().get_visible_rect().size.x * 0.4)):
		var pos: Vector2 = e.position
		var hit := _ground_point(pos)
		if hit != Vector3.INF:
			# tapping right on an interactable uses it once we arrive
			var it := stage.nearest_interactable(hit, only)
			if it and figure.global_position.distance_to(it.global_position) < it.radius:
				_use()
			else:
				_tap_target = hit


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
		if ui:
			ui.show_prompt("")
		used.emit(id)


func set_active(on: bool) -> void:
	active = on
	if not on:
		if figure and is_instance_valid(figure) and figure.state == "walk":
			figure.state = "idle"
		_tap_target = Vector3.INF
		if ui:
			ui.show_prompt("")
		if _focus and is_instance_valid(_focus):
			_focus.set_highlight(false)
		_focus = null
