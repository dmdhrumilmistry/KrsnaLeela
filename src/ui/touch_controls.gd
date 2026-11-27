class_name TouchControls
extends Control
## On-screen joystick and action button for phones and tablets. The joystick
## vector is read by the player controller; the action button triggers the
## "interact" action.

var vector := Vector2.ZERO
var _base: TextureRect
var _knob: TextureRect
var _action: TextureButton
var _touch_id := -1
var _center := Vector2.ZERO
const RADIUS := 90.0


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_base = TextureRect.new()
	_base.texture = Art.ui_texture("joystick_base")
	_base.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_base.size = Vector2(200, 200)
	_base.modulate.a = 0.55
	_base.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_base)
	_knob = TextureRect.new()
	_knob.texture = Art.ui_texture("joystick_knob")
	_knob.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_knob.size = Vector2(96, 96)
	_knob.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_knob)
	_action = TextureButton.new()
	_action.texture_normal = Art.ui_texture("action_button")
	_action.ignore_texture_size = true
	_action.stretch_mode = TextureButton.STRETCH_KEEP_ASPECT_CENTERED
	_action.size = Vector2(130, 130)
	_action.modulate.a = 0.85
	_action.button_down.connect(func(): _press(true))
	_action.button_up.connect(func(): _press(false))
	add_child(_action)
	resized.connect(_layout)
	_layout()


func _layout() -> void:
	var vs := get_viewport_rect().size if is_inside_tree() else Vector2(1280, 720)
	_center = Vector2(150, vs.y - 160)
	_base.position = _center - _base.size * 0.5
	_knob.position = _center - _knob.size * 0.5
	_action.position = Vector2(vs.x - 180, vs.y - 300)


func _press(down: bool) -> void:
	var ev := InputEventAction.new()
	ev.action = "interact"
	ev.pressed = down
	Input.parse_input_event(ev)


func _input(e: InputEvent) -> void:
	if not visible:
		return
	if e is InputEventScreenTouch:
		if e.pressed and _touch_id == -1 and e.position.x < get_viewport_rect().size.x * 0.4 and e.position.y > get_viewport_rect().size.y * 0.35:
			_touch_id = e.index
			_center = e.position
			_base.position = _center - _base.size * 0.5
			_update(e.position)
		elif not e.pressed and e.index == _touch_id:
			_touch_id = -1
			vector = Vector2.ZERO
			_layout()
	elif e is InputEventScreenDrag and e.index == _touch_id:
		_update(e.position)


func _update(p: Vector2) -> void:
	var d := (p - _center).limit_length(RADIUS)
	vector = d / RADIUS
	_knob.position = _center + d - _knob.size * 0.5
