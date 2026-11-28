class_name Interlude
extends Leela
## "A day in Vraja" - played between chapters. You wake in the village and
## choose whom to spend the day with; each visit is a small vignette full of
## decisions, Kṛṣṇa's questions, games and chores. Your choices shape your
## bonds (affinities) and sometimes how later chapters greet you.

var force_vignette := ""

## Who can be visited in each era: spot -> [rig, mark, label, state]
const RESIDENTS := {
	"gokula": {"yasoda": ["yasoda", "churn", "Help Mother Yaśodā", "churn"], "krsna": ["krsna_baby", "courtyard", "Play with baby Kṛṣṇa", "crawl"],
		"sakhas": ["sridama", "yard_right", "Play with Śrīdāmā", "idle"], "gopis": ["gopi_a", "neighbour", "Visit the gopīs", "carry"],
		"elders": ["nanda", "door", "Sit with Nanda Bābā", "idle"], "cows": ["cow", "cowshed", "Tend the cows", "graze"]},
	"vrindavan": {"krsna": ["krsna", "courtyard+1,1", "Go to Kṛṣṇa", "idle"], "yasoda": ["yasoda", "churn", "Help Mother Yaśodā", "churn"],
		"sakhas": ["subala", "yard_right", "Join the cowherd boys", "idle"], "gopis": ["gopi_b", "neighbour", "Visit the gopīs", "carry"],
		"elders": ["nanda", "door", "Sit with Nanda Bābā", "idle"], "cows": ["cow", "cowshed", "Tend the cows", "graze"],
		"forest": ["peacock", "twin_trees", "Wander toward the forest", "idle"]},
	"mathura": {"elders": ["nanda", "street", "Sit with Nanda Bābā", "idle"], "sakhas": ["sridama", "left", "Walk with Śrīdāmā", "idle"],
		"krsna": ["krsna", "palace+0,2", "Look for Kṛṣṇa", "idle"]},
	"uddhava": {"yasoda": ["yasoda", "door", "Sit with Mother Yaśodā", "sit"], "gopis": ["gopi_a", "neighbour", "Go to the gopīs", "idle"],
		"sakhas": ["sridama", "yard_right", "Find your friends", "idle"], "cows": ["cow", "cowshed", "Tend the cows", "graze"]},
	"viraha": {"yasoda": ["yasoda", "door", "Sit with Mother Yaśodā", "sit"], "gopis": ["gopi_a", "neighbour", "Go to the gopīs", "idle"],
		"sakhas": ["sridama", "yard_right", "Find your friends", "idle"], "cows": ["cow", "cowshed", "Tend the cows", "graze"],
		"forest": ["peacock", "twin_trees", "Walk to the Yamunā", "idle"], "elders": ["nanda", "courtyard", "Sit with Nanda Bābā", "sit"]},
	"kurukshetra": {"krsna": ["krsna_prince", "yadu_camp", "Go to Kṛṣṇa", "idle"], "yasoda": ["yasoda", "camp", "Stay by Mother Yaśodā", "idle"],
		"gopis": ["gopi_a", "pond", "Walk with the gopīs", "idle"], "elders": ["nanda", "camp+2,0", "Sit with Nanda Bābā", "sit"]},
	"remembrance": {"yasoda": ["yasoda", "door", "Sit with Mother Yaśodā", "sit"], "gopis": ["gopi_a", "neighbour", "Go to the gopīs", "idle"],
		"sakhas": ["sridama", "yard_right", "Find your friends", "idle"], "cows": ["cow", "cowshed", "Tend the cows", "graze"],
		"forest": ["peacock", "twin_trees", "Walk to the Yamunā", "idle"]},
}


func play() -> void:
	var era := Game.era(chapter)
	if not RESIDENTS.has(era):
		era = "vrindavan"
	var loc := {"gokula": "gokula", "mathura": "mathura", "kurukshetra": "kurukshetra"}.get(era, "vrindavan")
	var sad := era in ["uddhava", "viraha"]
	await scene(loc, {"time": "morning", "music": "separation" if sad else ("vraja_morning" if Game.day % 2 == 0 else "vraja_day"),
		"mood": "sorrow" if sad else "warm"})
	ui.set_chapter_tag("Day %d" % Game.day)
	var who := {}
	for spot in RESIDENTS[era]:
		var r: Array = RESIDENTS[era][spot]
		var f := actor(r[0], r[1], {"state": r[3]})
		face(f, "center")
		who[spot] = f
	# Balarāma is always near his brother in Vṛndāvana
	if era == "vrindavan":
		var b := actor("balarama", "courtyard+2.4,1.4")
		face(b, "center")
		actor("sridama", "yard_right+1.4,0.6")
		actor("calf", "cowshed+-1.5,1.2", {"state": "graze"})
	me("center+0,2.5")
	await caption(_morning_line(era))

	var pool := Vignettes.eligible(chapter, era)
	if force_vignette != "":
		pool = [force_vignette]
	var visits := 2
	var done := []
	for visit in visits:
		var options := {}
		var by_spot := {}
		for name in pool:
			if name in done:
				continue
			var meta := Vignettes.meta(name)
			var spot: String = meta.get("spot", "")
			if who.has(spot) and not by_spot.has(spot):
				by_spot[spot] = name
		if by_spot.is_empty():
			break
		for spot in by_spot:
			var meta := Vignettes.meta(by_spot[spot])
			options[spot] = {"at": who[spot], "label": meta.get("title", RESIDENTS[era][spot][2]), "icon": "talk"}
		var obj := "How will you spend the morning?" if visit == 0 else "The sun is high. Where now?"
		var spot_id := await explore(obj, options)
		var vname: String = by_spot[spot_id]
		done.append(vname)
		await _run_vignette(vname, who)
		if visit == 0 and visits > 1:
			await time("noon", 1.5)
	await time("dusk", 2.0)
	await caption(_evening_line(era))
	Game.save_game()


func _run_vignette(name: String, who: Dictionary) -> void:
	var sc := Vignettes.script_of(name)
	if sc == null:
		return
	var v: Leela = sc.new()
	v.setup(main)
	v.chapter = chapter
	v.cast = cast
	v.player = player
	v.krsna = krsna if krsna else who.get("krsna")
	add_child(v)
	await v.play()
	ui.hide_dialogue()
	v.queue_free()
	if name not in Game.seen_vignettes:
		Game.seen_vignettes.append(name)
	controller.figure = player


func _morning_line(era: String) -> String:
	match era:
		"gokula": return "Morning in Gokula. Somewhere a churning rope creaks, and a baby laughs."
		"vrindavan": return ["Dawn in Vṛndāvana. The cows are lowing for their calves.", "Another morning. The peacocks are already dancing.", "Morning. Smoke from the hearths, and the smell of fresh butter."][Game.day % 3]
		"mathura": return "Morning at the cowherds' camp outside Mathurā."
		"uddhava", "viraha": return ["Morning in Vraja. The road to Mathurā is empty again.", "Another morning without Him. The cows still look toward the road.", "Morning. Everyone works quietly, and everyone is listening for a flute."][Game.day % 3]
		"kurukshetra": return "Morning at Kurukṣetra. Somewhere in this crowd of kings is our Kṛṣṇa."
	return "Morning in Vraja."


func _evening_line(era: String) -> String:
	match era:
		"uddhava", "viraha", "remembrance": return "Evening. Lamps are lit, and someone has news."
	return "Evening comes - and with it, a day Vraja will remember forever."
