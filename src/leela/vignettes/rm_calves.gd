extends "res://src/leela/vignettes/_kit.gd"
## Years later, the herd is full of the great-grandchildren of the calves He knew.

const META := {"title": "The new calves", "spot": "cows", "era": ["remembrance"], "from": 85, "to": 90, "repeat": true}


func play() -> void:
	var cw: Figure = cast["cow"]
	await begin(cw, -1.4, 1.0)
	var calf := extra("calf", near(cw, -0.9, 0.6), {"face": cw})
	var cn: String = flag("calf_name", "Dhavalī")
	sfx("calf_moo", 0.8)
	await narrate("A new calf has been born - a great-great-granddaughter of %s, the calf with the bell. She has the same wobbly knees, and the same habit of wandering off." % cn)
	var c := await ask("", "She needs a name.", [
		{"text": "Murali - \"little flute\".", "aff": {"forest": 1}},
		{"text": "%s, after her great-great-grandmother." % cn, "aff": {"cows": 1}},
		{"text": "Gopālī - she belongs to Gopāla.", "prema": 1},
	])
	await narrate("You tie a little bell around her neck - the same way you did, long ago, for her great-great-grandmother.")
	sfx("cow_bell", 0.8)
	emote(calf, "love")
	await quiz("me", "(How did He used to call the cows home?)", ["With His flute, and their names", "By ringing a gong", "By shouting very loudly"], 0,
		"(With His flute - and every cow's name. I'll teach her the tune.)",
		"(No - with His flute, and every cow's name. How could I forget?)")
	await narrate("She butts your hand, looking for milk, and you laugh - and somewhere down the lane, a child laughs exactly the same way.")
	await leave()
