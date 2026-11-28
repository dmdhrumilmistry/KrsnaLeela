extends "res://src/leela/vignettes/_kit.gd"
## Decorating the cows: red paint on their horns, bells on their necks, flowers in their tails.

const META := {"title": "Decorate the cows", "spot": "cows", "era": ["vrindavan"], "from": 11, "to": 39, "repeat": true}


func play() -> void:
	var cw: Figure = cast["cow"]
	await begin(cw, -1.4, 1.0)
	sfx("cow_bell", 0.6)
	await narrate("The cows have been washed and are standing in the sun, drying, looking extremely pleased with themselves.")
	var c := await ask("", "How will you decorate her today?", [
		{"text": "Red paint on her horns, and gold tips.", "aff": {"elders": 1}},
		{"text": "A garland of marigolds round her neck.", "cost": {"flower": 1}, "aff": {"cows": 1}, "prema": 1},
		{"text": "Handprints in turmeric all over her sides.", "aff": {"sakha": 1}},
	])
	var shape := "lotus" if c != 2 else "footprints"
	var r := await play_game("trace", {"title": "Paint the cow", "shape": shape})
	if r.get("score", 1.0) >= 0.6:
		await narrate("When you've finished she looks like a festival walking. The calves keep stopping to stare at her.")
		affinity("cows", 1)
	else:
		await narrate("It's a little wobbly. She doesn't mind. Cows never mind.")
	emote(cw, "love")
	var k: Figure = krsna
	face(k, cw)
	await say(k, "Ooh, she's beautiful! {name}, she's going to be impossible now. She'll walk at the front of the herd all day.", "happy")
	await quiz(k, "Do you know why we decorate the cows?", ["Because they're our mothers - they feed all of Vraja", "So thieves can find them", "To scare away the crows"], 0,
		"Yes! Mother Yaśodā feeds Me, and the cows feed Mother Yaśodā. So they're everyone's mothers.",
		"No, silly - because they're our mothers! They feed all of Vraja.")
	await leave()
