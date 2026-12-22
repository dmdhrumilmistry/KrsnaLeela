class_name Interactable
extends Node3D
## Something the player can walk up to and use. Shows a bobbing lotus marker,
## a soft pulsing ground ring, and a crisp floating world label when focused.

var id := ""
var label := ""
var radius := 1.4
var icon := "hand"
var enabled := true:
	set(v):
		enabled = v
		if _marker:
			_marker.visible = v and show_marker
		if _ring:
			_ring.visible = v and show_marker
		if _tag and not v:
			_tag.visible = false
var show_marker := true
var follow: Node3D            # optional: track a moving figure
var _marker: Sprite3D
var _ring: MeshInstance3D
var _ring_mat: StandardMaterial3D
var _tag: Label3D
var _base_y := 2.2
var _highlight := 0.0
var _focused := false
var _t := randf() * TAU

static var _ring_tex: Texture2D


static func _get_ring_tex() -> Texture2D:
	if _ring_tex:
		return _ring_tex
	var sz := 64
	var img := Image.create(sz, sz, false, Image.FORMAT_RGBA8)
	var c := (sz - 1) * 0.5
	for y in sz:
		for x in sz:
			var r := Vector2(x - c, y - c).length() / c
			var band := exp(-pow((r - 0.78) / 0.09, 2.0))
			var inner := clampf(1.0 - r / 0.78, 0.0, 1.0) * 0.18
			var a := clampf(band * 0.92 + inner, 0.0, 1.0)
			if r > 0.98:
				a = 0.0
			img.set_pixel(x, y, Color(1.0, 0.92, 0.62, a))
	_ring_tex = ImageTexture.create_from_image(img)
	return _ring_tex


func _ready() -> void:
	_marker = Sprite3D.new()
	_marker.texture = Art.icon(icon)
	_marker.pixel_size = 0.0032
	_marker.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_marker.no_depth_test = true
	_marker.render_priority = 10
	_marker.modulate = Color(1, 1, 1, 0.92)
	_marker.position = Vector3(0, _base_y, 0)
	_marker.visible = enabled and show_marker
	add_child(_marker)

	# Soft pulsing ground ring so players immediately see what can be interacted with
	_ring = MeshInstance3D.new()
	var qm := QuadMesh.new()
	qm.size = Vector2(radius * 0.95, radius * 0.95)
	qm.orientation = PlaneMesh.FACE_Y
	_ring.mesh = qm
	_ring_mat = StandardMaterial3D.new()
	_ring_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_ring_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_ring_mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	_ring_mat.albedo_texture = _get_ring_tex()
	_ring_mat.albedo_color = Color(1.0, 0.88, 0.55, 0.35)
	_ring_mat.render_priority = 2
	_ring.material_override = _ring_mat
	_ring.position.y = 0.04
	_ring.visible = enabled and show_marker
	add_child(_ring)

	if label != "":
		_tag = Label3D.new()
		_tag.text = label
		_tag.font = Art.fonts.body
		_tag.font_size = 38
		_tag.pixel_size = 0.0046
		_tag.outline_size = 8
		_tag.modulate = Color("fff5e2")
		_tag.outline_modulate = Color("3b2622")
		_tag.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		_tag.no_depth_test = true
		_tag.render_priority = 11
		_tag.position = Vector3(0, _base_y + 0.42, 0)
		_tag.visible = false
		add_child(_tag)


func _process(delta: float) -> void:
	_t += delta
	_highlight = lerpf(_highlight, 1.0 if _focused else 0.0, 1.0 - exp(-delta * 10.0))
	if follow and is_instance_valid(follow):
		global_position = follow.global_position
		_base_y = follow.height_m() + 0.45 if follow.has_method("height_m") else 2.2
	# Oscillate cleanly around _base_y (no cumulative drift)
	var bob := sin(_t * 2.8) * 0.065
	if _marker:
		_marker.position.y = _base_y + bob + _highlight * 0.08
		_marker.pixel_size = lerpf(0.0032, 0.0043, _highlight)
		var pulse := 1.0 + 0.06 * sin(_t * 3.4) + 0.12 * _highlight
		_marker.scale = Vector3.ONE * pulse
		_marker.modulate = Color(1, 1, 1, 0.90).lerp(Color(1.0, 0.96, 0.72, 1.0), _highlight)
	if _ring:
		var rpulse := 1.0 + 0.06 * sin(_t * 2.6) + 0.22 * _highlight
		_ring.scale = Vector3(rpulse, 1.0, rpulse)
		_ring.rotation.y = _t * (0.45 if _focused else 0.18)
		_ring_mat.albedo_color = Color(1.0, 0.88, 0.55, lerpf(0.28, 0.78, _highlight))
	if _tag:
		_tag.visible = enabled and show_marker and _highlight > 0.05
		_tag.position.y = _base_y + 0.44 + bob * 0.5 + _highlight * 0.12
		_tag.modulate.a = _highlight
		_tag.outline_modulate.a = _highlight


func set_highlight(on: bool) -> void:
	_focused = on
	if on and enabled:
		Audio.sfx("ui_hover", 0.16, 1.15)
