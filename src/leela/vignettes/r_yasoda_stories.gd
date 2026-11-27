extends "res://src/leela/vignettes/_kit.gd"
## Yaśodā wants to hear about the things her son did in the forest, where she couldn't see.

const META := {"title": "Tell Mother a story", "spot": "yasoda", "era": ["uddhava", "viraha", "remembrance"], "from": 46, "to": 90, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	await begin(y, 1.3, 0.7)
	pose(player, "sit")
	await say(y, "{name}, sit. Tell me something about Him. Something from the forest — I was never there. I only ever saw Him leave in the morning and come home at dusk.", "sad")
	var c := await ask(y, "", [
		{"text": "The day He swallowed the forest fire, and told us all to close our eyes.", "aff": {"sakha": 1}},
		{"text": "How He called every cow by name, and they all came running.", "aff": {"cows": 1}},
		{"text": "How He always ate the lunch from your bundle first — He said it was the best.", "prema": 1},
		{"text": "How He would stop under the kadamba and play, and the peacocks danced.", "aff": {"forest": 1}},
	])
	match c:
		0:
			await say(y, "Swallowed a fire! And I gave Him a scolding that night for getting soot on His face. Oh, if I'd known…", "cry")
			await say(y, "No. I'm glad I didn't know. A mother shouldn't know everything.", "smile")
		1:
			await say(y, "By name! Every one! He never remembered to bring His shawl home, but He remembered thousands of cows.", "bliss")
		2:
			await say(y, "Mine first? …He said that? The rascal. He told me Rohiṇī's was the best.", "cry")
			await say(y, "He said whatever made each of us happy. That was always His way.", "bliss")
		3:
			await say(y, "I used to hear it from here. I'd stop whatever I was doing and stand very still. The milk boiled over a hundred times.", "bliss")
	await quiz(y, "Now you tell me — what did He always ask for first, when He came home in the evening?", ["Me — His Mā", "Butter", "His bed"], 0,
		"Me. Even before butter. Ha! Even before butter.",
		"No… it was me. \"Mā!\" from all the way down the lane. Then butter.")
	await say(y, "Come again tomorrow. Tell me another one. I want to hear all of them, one every day, until He comes back.", "smile")
	pose(player, "idle")
	await leave()
