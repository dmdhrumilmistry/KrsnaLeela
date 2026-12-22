class_name Portrait
extends Control
## Large illustrated bust of a speaker, drawn from the same rig as the 3D
## figure but at portrait resolution, breathing, blinking and talking.

const SCALE := 1.32          # svg units -> pixels (at 720p)
const RASTER := 2.4

var rig_id := ""
var rig: Dictionary
var kind := "biped"
var state := "idle"
var talking := false
var expr := {"eyes": "open", "mouth": "smile", "brows": "neutral"}
var mirrored := false
var _root: Node2D
var _flip: Node2D
var _joint_root: Node2D
var _joints := {}
var _layers := {}
var _t := randf() * 10.0
var _blink := 2.0
var _flap := 0.0
var _palette := {}


func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	# draw behind the dialogue box and other UI on the same layer
	z_index = -40


func setup(id: String, mirror := false) -> void:
	rig_id = id
	mirrored = mirror
	_palette = Art.player_palette() if id.begins_with("player") else {}
	for c in get_children():
		c.queue_free()
	_joints.clear()
	_layers.clear()
	rig = Art.rig(id)
	kind = rig.get("kind", "biped")
	_root = Node2D.new()
	add_child(_root)
	_flip = Node2D.new()
	_root.add_child(_flip)
	_flip.scale = Vector2(-1 if mirror else 1, 1)
	_joint_root = Node2D.new()
	_flip.add_child(_joint_root)
	var s := SCALE * _fit_scale()
	_joint_root.scale = Vector2(s, s) / RASTER
	var placed := {}
	var guard := 0
	while placed.size() < rig.parts.size() and guard < 64:
		guard += 1
		for p in rig.parts:
			if placed.has(p.name):
				continue
			var parent_name: String = p.get("parent", "")
			if parent_name != "" and not placed.has(parent_name) and rig.by_name.has(parent_name):
				continue
			var j := Node2D.new()
			var pos: Array = p.get("pos", [0, 0])
			j.position = Vector2(pos[0], pos[1]) * RASTER
			(_joints.get(parent_name, _joint_root) as Node2D).add_child(j)
			_joints[p.name] = j
			var tex := Art.part_texture(rig_id, p.name, RASTER, _palette)
			if tex:
				var sp := Sprite2D.new()
				sp.texture = tex
				sp.centered = false
				var pv: Array = p.get("pivot", [0, 0])
				sp.offset = -Vector2(pv[0], pv[1]) * RASTER
				sp.z_index = int(p.get("z", 0))
				sp.z_as_relative = true
				j.add_child(sp)
			placed[p.name] = true
	var head: Dictionary = rig.by_name.get("head", {})
	if not head.is_empty():
		for layer in rig.get("layers", {}):
			var sp := Sprite2D.new()
			sp.centered = false
			var pv: Array = head.get("pivot", [0, 0])
			sp.offset = -Vector2(pv[0], pv[1]) * RASTER
			sp.z_index = int(head.get("z", 4)) + (2 if layer == "brows" else 1)
			sp.z_as_relative = true
			_joints.head.add_child(sp)
			_layers[layer] = sp
	_apply_layers()
	_layout()


## Children and adults should fill the bust frame similarly.
func _fit_scale() -> float:
	var h: float = rig.get("height", 430.0)
	if kind != "biped":
		return clampf(430.0 / h, 0.45, 1.0) * 0.9
	return clampf(470.0 / h, 0.8, 1.5)


func _layout() -> void:
	if _root == null:
		return
	# feet at the origin; place so the head sits in the upper part of the frame
	var h: float = rig.get("height", 430.0) * SCALE * _fit_scale()
	# the control's top sits 40px above the screen; keep the crown ~50px below
	# the screen edge and let the dialogue box hide the legs
	_root.position = Vector2(size.x * 0.5, h + 90.0 if kind == "biped" else h * 1.05 + 60.0)


func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED:
		_layout()


var _pop := 0.0


func set_expr(e) -> void:
	var prev := str(expr)
	if e is String:
		var f := Figure.new()
		f.set_expr(e)
		expr = f.expr
		f.free()
	elif e is Dictionary:
		expr.merge(e, true)
	if str(expr) != prev:
		_pop = 1.0
	_apply_layers()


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
		(_layers[layer] as Sprite2D).texture = tex


func _process(delta: float) -> void:
	if _joint_root == null:
		return
	_t += delta
	_blink -= delta
	if _blink < 0.0:
		_blink = randf_range(2.0, 5.0)
	if talking:
		_flap += delta
	_apply_layers()
	var st := state
	if talking and st == "idle":
		st = "talk"
	var p := RigPose.pose(kind, st, _t, {})
	for name in _joints:
		(_joints[name] as Node2D).rotation = float(p.rot.get(name, 0.0))
	if _pop > 0.001:
		_pop = maxf(0.0, _pop - delta * 4.2)
	var hop := sin(_pop * PI) * 10.0 * _pop
	_joint_root.position = (p.off as Vector2) * SCALE * 0.5 - Vector2(0, hop)
	_joint_root.rotation = float(p.root_rot)
