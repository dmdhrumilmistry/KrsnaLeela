extends "res://src/leela/vignettes/_kit.gd"
## The gopīs, older now, still meet at the well — and still talk of Him.

const META := {"title": "The gopīs remember", "spot": "gopis", "era": ["remembrance"], "from": 85, "to": 90, "repeat": true}


func play() -> void:
	var gp: Figure = cast["gopi_a"]
	await begin(gp)
	rename(gp, "Lalitā")
	await say(gp, "{name}. Sit with us a while. We're doing what we always do — remembering.", "smile")
	await say(gp, "Each of us tells one moment. Just one. You can't repeat one somebody else has told. Your turn.", "calm")
	var c := await ask(gp, "", [
		{"text": "The time He stole the butter and blamed the monkeys.", "aff": {"gopi": 1}},
		{"text": "The way He looked back over His shoulder, every morning, leaving for the forest.", "prema": 1},
		{"text": "The moonlit night He danced with every one of %s at once." % g("you", "us"), "aff": {"gopi": 1}, "prema": 1},
		{"text": "The first time He called me by my name.", "prema": 2},
	])
	match c:
		0: await say(gp, "And the monkeys looked so guilty! Even they believed Him.", "happy")
		1: await say(gp, "Every morning. As if to say: I'm coming back. And He always did, at dusk.", "bliss")
		2: await say(gp, "Every one of us at once, and every one of us sure He was dancing with her alone. I still don't know how.", "bliss")
		3: await say(gp, "Ah. That one belongs only to you. You can tell it again whenever you like.", "smile")
	await quiz(gp, "Remember what He told us at Kurukṣetra? Where is He, always?", ["In every heart — in ours most of all", "In Dvārakā", "In the forest"], 0,
		"In every heart. In ours most of all. Some days I even believe it.",
		"In every heart, {name} — in ours most of all.")
	await say(gp, "Now let's sing. Something He liked. Loudly, so they can hear us in Dvārakā.", "happy")
	var r := await play_game("rhythm", {"title": "Sing for Him", "hint": "Clap in time with the gopīs' song.", "music": "kirtan", "beats": 20, "lanes": 1, "icon": "lotus"})
	await narrate("The song goes up over the village like smoke from the evening fires. Somewhere, a peacock answers.")
	await leave()
