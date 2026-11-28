extends "res://src/leela/vignettes/_kit.gd"
## Who can make the baby laugh? Try your funniest faces.

const META := {"title": "Make the baby laugh", "spot": "krsna", "era": ["gokula"], "from": 6, "to": 10, "repeat": true}

const FACES := [
	["Puff out your cheeks like a bullfrog.", "You puff up, bigger and bigger, and let it all out - pbbbt!"],
	["Moo like a cow who has lost her calf.", "\"Mooooo?\" you ask, looking around very worriedly."],
	["Hide your face, then pop out: \"Here I am!\"", "You vanish behind your hands… and pop out: \"Here I am!\""],
	["Waddle like a duck, quacking.", "You waddle round in a circle, flapping your elbows. Quack. Quack."],
]


func play() -> void:
	var k: Figure = krsna
	await begin(k, 1.1, 0.6)
	var toddler := chapter >= 9
	pose(k, "sit")
	expr(k, "calm")
	await narrate("Kṛṣṇa is sitting in the dust of the courtyard, looking at you with enormous, very serious eyes.")
	await think("I wonder if I can make Him laugh.")
	var favourite := randi() % FACES.size()
	var laughed := false
	var tried := []
	for attempt in 3:
		var opts := []
		for i in FACES.size():
			opts.append({"text": FACES[i][0], "locked": i in tried})
		var pick := await ask("", "Which funny face?" if attempt == 0 else "Try another one!", opts)
		tried.append(pick)
		await narrate(FACES[pick][1])
		if pick == favourite or attempt == 2:
			laughed = true
			break
		match attempt:
			0:
				expr(k, "surprised")
				await narrate("He stares at you. Then He tries to copy you - and gets it completely wrong - and looks very proud of Himself.")
			1:
				expr(k, "calm")
				await narrate("He blinks, slowly, like a little king who is not impressed.")
	expr(k, "happy")
	pose(k, "laugh")
	sfx("laugh_child")
	fx("hearts", k.head_position(), {"amount": 14, "once": true})
	await narrate("And then it happens: He laughs. Not a little laugh - His whole body laughs, His toes curl, and He falls over sideways in the dust.")
	if toddler:
		await say(k, "Again! Again!", "happy")
	else:
		await say(k, "Aah-gaa! Aaa!", "happy")
	prema(1)
	var c := await ask("", "His laugh is the best sound in Gokula.", [
		{"text": "Do it again - ten times more.", "aff": {"sakha": 1}},
		{"text": "Run and tell everyone you made Him laugh.", "aff": {"gopi": 1}},
		{"text": "Just sit and watch Him laughing.", "prema": 1},
	])
	if c == 1:
		var gp: Figure = cast["gopi_a"]
		rename(gp, "Mālatī")
		face(gp, k)
		await say(gp, "I heard it from my kitchen! Whatever you did, {name}, do it again tomorrow - I'll leave my door open.", "bliss")
	pose(k, "crawl")
	await leave()
