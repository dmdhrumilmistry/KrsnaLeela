extends Node
## Entry point. Owns the Stage (3D world), the UI and the player controller,
## and routes between the title screen, character creation, the chapters and
## the interludes ("a day in Vraja") between them.

var stage: Stage
var ui: UI
var controller: PlayerController
var current: Leela
var _overlay: Control
var in_story := false


func _ready() -> void:
	add_to_group("main")
	stage = Stage.new()
	add_child(stage)
	ui = UI.new()
	add_child(ui)
	ui.stage_ref = stage
	controller = PlayerController.new()
	controller.stage = stage
	controller.ui = ui
	add_child(controller)
	get_tree().set_auto_accept_quit(true)

	var args := OS.get_cmdline_user_args()
	for a in args:
		if a.begins_with("--capture="):
			_capture_every(float(a.substr(10)))
	for a in args:
		if a.begins_with("--shot="):
			_shot(a.substr(7))
			return
		if a.begins_with("--chapter="):
			_debug_chapter(int(a.substr(10)))
			return
		if a == "--test-all":
			_test_all()
			return
		if a.begins_with("--vignette="):
			_debug_vignette(a.substr(11))
			return
	await _load_everything()
	if "--creator" in args:
		new_game()
	elif "--book" in args:
		close_overlay()
		Game.next_chapter = 26
		Game.completed = range(1, 26)
		open_book()


func _unhandled_input(e: InputEvent) -> void:
	if not in_story:
		return
	if e.is_action_pressed("cancel") and _overlay == null and not ui.busy:
		open_menu()
	elif e.is_action_pressed("book") and _overlay == null:
		open_book()


# --------------------------------------------------------------------------
# Screens
# --------------------------------------------------------------------------

## The loading screen rasterises every illustration and the core cast, then
## the title scene is built underneath it so shaders compile out of sight.
func _load_everything() -> void:
	var loader := LoadingScreen.new()
	loader.main = self
	ui.root.add_child(loader)
	await get_tree().process_frame
	await loader.run()
	title()
	for i in 4:
		await get_tree().process_frame
	await loader.fade_away()


func title() -> void:
	in_story = false
	ui.show_hud(false)
	ui.hide_dialogue()
	stage.build("vrindavan", {"time": "dusk"})
	stage.set_mood("warm", 0.01)
	var k := stage.spawn("krsna", "twin_trees+0.2,1.6", {"state": "flute"})
	k.face(1)
	var spots := [Vector3(2.2, 0, -0.6), Vector3(3.4, 0, 0.6), Vector3(-1.4, 0, -1.2)]
	var cow_states := ["graze", "nuzzle", "chew"]
	for i in 3:
		var c := stage.spawn(["cow", "calf", "cow_brown"][i], k.global_position + spots[i], {"state": cow_states[i]})
		c.face(-1 if i < 2 else 1)
	stage.focus(k.global_position + Vector3(-2.6, 0.2, 0), 8.0, 0.01)
	stage.fx("fireflies", k.global_position, {"ambient": true})
	stage.fx("notes", k.head_position(), {"once": false})
	Audio.music("title")
	Audio.ambience("birds_loop", true, 0.3)
	_show(TitleScreen.new())
	await ui.fade_in(1.0)


func _show(c: Control) -> void:
	if _overlay and is_instance_valid(_overlay):
		_overlay.queue_free()
	_overlay = c
	c.set("main", self)
	c.process_mode = Node.PROCESS_MODE_ALWAYS
	ui.root.add_child(c)
	ui.root.move_child(c, ui.root.get_child_count() - 2)  # under the fade


func close_overlay() -> void:
	if _overlay and is_instance_valid(_overlay):
		_overlay.queue_free()
	_overlay = null
	get_tree().paused = false


func new_game() -> void:
	Game.reset()
	_show(CharacterCreator.new())


func continue_game() -> void:
	Game.load_game()
	close_overlay()
	await ui.fade_out(0.6)
	play_story()


func start_after_creation() -> void:
	close_overlay()
	Game.save_game()
	await ui.fade_out(0.6)
	play_story()


func open_book() -> void:
	if _overlay:
		return
	var b := LeelaBook.new()
	_show(b)
	if in_story:
		get_tree().paused = true


func open_menu() -> void:
	if _overlay:
		return
	_show(PauseMenu.new())
	get_tree().paused = true


func to_title() -> void:
	close_overlay()
	Game.save_game()
	if current and is_instance_valid(current):
		current.queue_free()
	current = null
	await ui.fade_out(0.5)
	get_tree().paused = false
	get_tree().reload_current_scene()


# --------------------------------------------------------------------------
# Story loop
# --------------------------------------------------------------------------

func play_story() -> void:
	in_story = true
	ui.show_hud(true)
	while Game.next_chapter <= Game.CHAPTER_COUNT:
		var n := Game.next_chapter
		if n >= 6 and not Game.flag("interlude_%d" % n):
			await run_script(Interlude.new(), n)
			Game.set_flag("interlude_%d" % n)
			Game.day += 1
			Game.save_game()
		await run_chapter(n)
	await run_script(load("res://src/leela/ending.gd").new(), 0)
	to_title()


func run_chapter(n: int, replay := false) -> void:
	var sc := Game.chapter_script(n)
	if sc == null:
		push_warning("Chapter %d not written yet" % n)
		await ui.card("Chapter %d" % n, Catalog.title(n), "", Game.chapter_info(n).get("summary", ""), "Continue")
		Game.complete_chapter(n)
		return
	if not sc.can_instantiate():
		push_error("SCRIPT ERROR: chapter %d failed to compile" % n)
		print("CHAPTER_FAIL ", n)
		return
	var l: Leela = sc.new()
	l.chapter = n
	await run_script(l, n)
	if not replay:
		Game.complete_chapter(n)


func run_script(l: Leela, n: int) -> void:
	current = l
	l.chapter = n if l.chapter == 0 else l.chapter
	l.setup(self)
	add_child(l)
	await l.run()
	l.queue_free()
	current = null


func replay_chapter(n: int) -> void:
	close_overlay()
	if current and is_instance_valid(current):
		return
	in_story = true
	ui.show_hud(true)
	await run_chapter(n, true)


# --------------------------------------------------------------------------
# Debug / test entry points
# --------------------------------------------------------------------------

func _debug_chapter(n: int) -> void:
	if Game.profile.name == "":
		Game.profile.name = "Madhu"
	if "--gopi" in OS.get_cmdline_user_args():
		Game.profile.role = "gopi"
		Game.profile.name = "Mālatī"
	in_story = true
	ui.show_hud(true)
	if "--interlude" in OS.get_cmdline_user_args():
		await run_script(Interlude.new(), n)
	await run_chapter(n, true)
	print("CHAPTER_DONE ", n)
	if Game.autoplay:
		get_tree().quit()


func _debug_vignette(name: String) -> void:
	Game.profile.name = "Madhu"
	in_story = true
	ui.show_hud(true)
	var it := Interlude.new()
	it.force_vignette = name
	await run_script(it, 20)
	print("VIGNETTE_DONE ", name)
	if Game.autoplay:
		get_tree().quit()


func _test_all() -> void:
	Game.autoplay = true
	Game.profile.name = "Test"
	Engine.time_scale = 4.0
	in_story = true
	var from := 1
	var to := 90
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--from="):
			from = int(a.substr(7))
		if a.begins_with("--to="):
			to = int(a.substr(5))
		if a == "--gopi":
			Game.profile.role = "gopi"
	for n in range(from, to + 1):
		if n >= 6:
			await run_script(Interlude.new(), n)
			print("INTERLUDE_OK ", n)
		await run_chapter(n, true)
		print("CHAPTER_OK ", n)
	print("TEST_ALL_DONE")
	get_tree().quit()


func _capture_every(sec: float) -> void:
	var dir := "res://build/capture"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--capture-dir="):
			dir = a.substr(14)
	DirAccess.make_dir_recursive_absolute(dir)
	var i := 0
	while true:
		await get_tree().create_timer(sec).timeout
		await RenderingServer.frame_post_draw
		var img := get_viewport().get_texture().get_image()
		img.save_png("%s/f%03d.png" % [dir, i])
		i += 1


func _shot(spec: String) -> void:
	ui.show_hud(false)
	var bits := spec.split(":")
	var loc := bits[0]
	var t := bits[1] if bits.size() > 1 else "morning"
	stage.build(loc, {"time": t})
	var k := stage.spawn("krsna", "center")
	var y := stage.spawn("yasoda", stage.resolve("center") + Vector3(-1.5, 0, 0.5))
	var c := stage.spawn("cow", stage.resolve("center") + Vector3(2.5, 0, -0.5))
	k.state = bits[2] if bits.size() > 2 else "flute"
	y.face(1)
	# Optional 4th field shifts the camera sideways (e.g. for website art)
	var dx := float(bits[3]) if bits.size() > 3 else 0.0
	stage.focus(stage.resolve("center") + Vector3(dx, 0, 0), 9.5, 0.01)
	for i in 30:
		await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	DirAccess.make_dir_recursive_absolute("res://build/shots")
	img.save_png("res://build/shots/%s_%s.png" % [loc, t])
	print("saved shot ", loc)
	get_tree().quit()
