extends "res://src/leela/vignettes/_kit.gd"
## Everyone in Vraja swears they still hear a flute at dusk. Do you?

const META := {"title": "The evening flute", "spot": "forest", "era": ["remembrance"], "from": 85, "to": 90, "repeat": true}


func play() -> void:
	var pk: Figure = cast["peacock"]
	await begin(pk, -1.6, 0.8)
	await narrate("The old people of Vraja all say the same thing, and the young people roll their eyes: at dusk, if you stand by the twin trees and keep very still, you can hear a flute.")
	var c := await ask("", "Will you listen?", [
		{"text": "Stand very still, eyes closed.", "prema": 1},
		{"text": "Play the old tune yourself, and see if anyone answers.", "aff": {"forest": 1}},
	])
	if c == 1:
		var r := await play_game("echo", {"title": "Play the old tune", "rounds": 3, "start_len": 3})
		if has_keep("flute"):
			await narrate("You play it on the squeaky little flute He cut for you, all those years ago. It still squeaks. You still love it.")
	else:
		await play_game("hold", {"title": "Keep very still", "hint": "Hold your breath and keep the marker in the golden band. Listen…", "seconds": 8, "difficulty": 0.2, "icon": "flute"})
	fx("notes", pk.global_position + Vector3(-1.0, 1.8, -0.6), {"once": true})
	sfx("peacock", 0.5)
	await wait(0.8)
	await narrate("And then — from very far off, or very close, it's hard to say — three notes. Then the peacock spreads its tail and begins to dance.")
	pose(pk, "dance")
	var d := await ask("", "Did you hear it?", [
		{"text": "I heard it. I'll always hear it.", "prema": 2},
		{"text": "Maybe it was the wind. But the peacock heard it too.", "aff": {"forest": 1}},
		{"text": "(Smile, and don't tell anyone.)", "prema": 1},
	])
	await think("He said He would never really leave Vraja. In the books, the story ended. Here, it never did.")
	pose(pk, "idle")
	await leave()
