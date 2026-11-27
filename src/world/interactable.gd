class_name Interactable
extends Node3D
## Something the player can walk up to and use. Shows a bobbing lotus marker
## so the player can always see what is interactive.

var id := ""
var label := ""
var radius := 1.4
var icon := "hand"
var enabled := true:
	set(v):
		enabled = v
		if _marker:
			_marker.visible = v and show_marker
var show_marker := true
var follow: Node3D            # optional: track a moving figure
var _marker: Sprite3D
var _t := randf() * TAU


func _ready() -> void:
	_marker = Sprite3D.new()
	_marker.texture = Art.icon(icon)
	_marker.pixel_size = 0.0032
	_marker.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_marker.no_depth_test = true
	_marker.render_priority = 10
	_marker.modulate = Color(1, 1, 1, 0.92)
	_marker.position = Vector3(0, 2.2, 0)
	_marker.visible = enabled and show_marker
	add_child(_marker)


func _process(delta: float) -> void:
	_t += delta
	if follow and is_instance_valid(follow):
		global_position = follow.global_position
		_marker.position.y = follow.height_m() + 0.45 if follow.has_method("height_m") else 2.2
	_marker.position.y += sin(_t * 2.6) * 0.002
	_marker.scale = Vector3.ONE * (1.0 + 0.06 * sin(_t * 3.1))


func set_highlight(on: bool) -> void:
	if _marker:
		_marker.modulate = Color(1, 0.95, 0.7, 1.0) if on else Color(1, 1, 1, 0.92)
		_marker.pixel_size = 0.0042 if on else 0.0032
