extends "res://src/leela/vignettes/_kit.gd"
## The rains have come. Shelter under the kadamba with Kṛṣṇa and listen to the frogs.

const META := {"title": "Shelter from the rain", "spot": "forest", "era": ["vrindavan"], "from": 20, "to": 21, "repeat": false}


func play() -> void:
	var pk: Figure = cast["peacock"]
	var k: Figure = krsna
	await begin(pk, -1.8, 0.8)
	sfx("thunder", 0.6)
	var rain := fx("rain", "twin_trees", {"amount": 200, "radius": 10.0})
	ambience("rain_loop", true)
	await narrate("The sky goes dark all at once. Thunder rolls over Govardhana, and the first fat raindrops smack into the dust.")
	await walk(k, near(player, 1.0, 0.0), true)
	face(k, player)
	await say(k, "Under here! Quick — the twin trees keep us dry. Mostly.", "happy")
	pose(k, "sit")
	pose(player, "sit")
	sfx("peacock", 0.8)
	pose(pk, "dance")
	await narrate("The peacock goes wild with joy. Frogs start singing from every puddle — first one, then a hundred.")
	await say(k, "Listen to the frogs. All summer they were silent, like students who forgot their lessons. Now the rain comes and they all start chanting at once!", "mischief")
	var c := await ask(k, "What does the rain sound like to you, {name}?", [
		{"text": "Like a thousand tiny drums.", "aff": {"sakha": 1}},
		{"text": "Like the whole sky crying with happiness.", "prema": 1},
		{"text": "Like the cows will have sweet grass tomorrow.", "aff": {"cows": 1}},
	])
	match c:
		0: await say(k, "Drums! Then let's dance. …After it stops. I don't want to be a wet peacock.", "happy")
		1: await say(k, "Happy crying. Yes. That's what the clouds do. They give everything away and they're glad.", "bliss")
		2: await say(k, "Spoken like a true cowherd! Look at them — they're standing in it with their eyes closed. They love it.", "smile")
	await quiz(k, "Riddle! I'm made of water but I'm the colour of everything. I come out only when the sun and the rain are friends. What am I?", ["A rainbow", "A puddle", "A lotus"], 0,
		"A rainbow! Look — there, over the hill. Indra's bow, they call it.",
		"A rainbow! Look — over the hill!")
	stop(rain)
	ambience("rain_loop", false)
	await narrate("As quickly as it came, the rain moves on. Everything smells of wet earth and kadamba blossoms.")
	item("flower", 1)
	pose(k, "idle")
	pose(player, "idle")
	pose(pk, "idle")
	await leave()
