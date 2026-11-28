extends Leela
## SB 10.38 - Akrūra's arrival in Vṛndāvana.
## Read: https://vedabase.io/en/library/sb/10/38/

const INFO := {
	"remembrance": "A stranger from Mathurā rolled in the dust of Kṛṣṇa's footprints, weeping. I did not yet know why he had come.",
}


func play() -> void:
	await open_card("A chariot from Mathurā is on the road to Vraja. The man driving it is dreaming with his eyes open.")
	await scene("pasture", {"time": "afternoon", "music": "story", "mood": "gold", "seed": 38})
	var ak := actor("akrura", "path_east+-1,0", {"face": -1})
	await cam(ak, 7.0, 0.01)
	await narrate("Akrūra, a noble elder of the Yadu clan, set out from Mathurā at dawn on King Kaṁsa's errand. But all day long, as his horses trot toward Vraja, he has not thought of Kaṁsa once.")
	await say(ak, "What did I ever do, to be allowed this? I'm a worldly man, tangled in my own senses. And yet today I will see His feet - the feet that great yogīs only dream of.", "bliss", {"name": "Akrūra (to himself)"})
	await say(ak, "Even a log drifting in a river sometimes reaches the shore. Even Kaṁsa, His enemy, has done me this kindness without knowing it.", "smile", {"name": "Akrūra (to himself)"})
	var dr := actor("calf", "far_right+-1,1", {"face": -1, "name": "Deer"})
	dr.set_tint(Color(0.95, 0.82, 0.62))
	go(dr, "far_left", true)
	await narrate("A herd of deer bounds across the road, passing on his right. A good omen.")
	await say(ak, "Yes - I will see Him. His curling hair, His smile, His reddish lotus eyes… I'll leap down and fall at His feet. Maybe He'll put His hand on my head. Maybe He'll call me \"uncle\". …But what if He thinks I'm Kaṁsa's man? No - He sees every heart. He'll know.", "bliss", {"name": "Akrūra (to himself)"})

	# The footprints
	await scene("pasture", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	for i in 3:
		actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 2, (i % 2)], {"face": -1})
	var p := me("meadow+-2,1.6")
	var ak2 := actor("akrura", "path_east", {"face": -1})
	await cam("meadow+1,1", 9.0, 0.01)
	if gopi():
		await narrate("You are walking home from the river at sunset with your water pot when a chariot rattles into the pasture and stops.")
	else:
		await narrate("You are the last one bringing the stragglers home at sunset when a chariot rattles into the pasture and stops.")
	await walk(ak2, "meadow+2,0.6")
	await narrate("A man in city clothes climbs down. He stares at the ground - at the footprints in the dust, where Kṛṣṇa walked the herd home an hour ago.")
	await say(ak2, "The lotus… the barleycorn… the elephant goad… These are His. This is the dust of my Master's feet!", "cry")
	pose(ak2, "lie")
	await narrate("And the stranger throws himself down and rolls in the dust, tears running down his face, his whole body trembling.")
	var c := await ask("", "A grown man from the city, rolling in cow-dust.", [
		{"text": "Run to help him - is he hurt?", "aff": {"elders": 1}},
		{"text": "Watch quietly. He knows exactly what he's doing.", "prema": 1},
		{"text": "Kneel and touch the footprints too.", "prema": 2},
	])
	await walk(p, ak2.global_position + Vector3(-1.2, 0, 0.6))
	pose(ak2, "kneel")
	await say(ak2, "Child - do you live in Vraja? Forgive me. Are these Kṛṣṇa's footprints? Where can I find Him?", "bliss")
	await quiz(ak2, "You'd know them anywhere, I'm sure. Which mark is on His sole?", ["A lotus", "A cow's hoof", "A peacock feather"], 0,
		"Yes - the lotus, the flag, the thunderbolt… You've seen them every day. How lucky you are.",
		"(gently) Look again - a lotus! And a flag, and a thunderbolt. You walk beside them every day, don't you?")
	await me_say("He's gone to the milking-place with Balarāma. Come - I'll show you.")
	set_flag("guided_akrura")

	# The meeting
	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	var k := actor("krsna", "cowshed+-1,1", {"face": -1})
	var b := actor("balarama", "cowshed+0,1.6", {"face": -1})
	for i in 3:
		actor("cow" if i % 2 == 0 else "cow_brown", "cowshed+%d,%d" % [1 + i, -1], {"face": -1})
	var ak3 := actor("akrura", "yard_right+-1,1", {"face": 1})
	p = me("yard_right+-2,1.8")
	await cam("cowshed+-3,1", 8.5, 0.01)
	await narrate("There they are, on their way to milk the cows, freshly bathed and garlanded: Kṛṣṇa in yellow, dark as a rain cloud; Balarāma in blue, fair as the moon. Like an emerald mountain and a silver one, lighting up the dusk.")
	await walk(ak3, k.global_position + Vector3(-1.4, 0, 0.2))
	pose(ak3, "bow")
	await narrate("Akrūra falls flat before Them like a stick. He tries to speak, and cannot - only tears.")
	await walk(k, ak3.global_position + Vector3(0.8, 0, 0))
	pose(ak3, "idle")
	pose(k, "hug")
	await narrate("Kṛṣṇa lifts him up with His own hand and embraces him.")
	await say(k, "Uncle Akrūra! Welcome to Vraja!", "happy")
	pose(k, "idle")
	await say(b, "Come, come home with Us. You've come such a long way.", "smile")
	walk_all([[k, "courtyard+1,0"], [b, "courtyard+2,0.2"], [ak3, "courtyard+1.6,0.8"], [p, "courtyard+0,1.4"]])
	await narrate("Balarāma seats him on a fine seat, washes his feet, brings him milk with honey, gives him a cow, and massages his tired feet with His own hands. Then comes a feast.")
	var y := actor("yasoda", "home+1,1", {"face": 1})
	await say(y, "{name}, quickly, help me serve our guest - the best of everything!", "happy")
	await play_game("offer", {"title": "Serve the guest", "need": 4, "items": [
		{"icon": "item_butter", "name": "Fresh butter", "good": true},
		{"icon": "keep_sweet", "name": "Laḍḍus", "good": true},
		{"icon": "keep_rice", "name": "Sweet rice", "good": true},
		{"icon": "keep_garland", "name": "Flower garland", "good": true},
		{"icon": "keep_stone", "name": "A pebble", "good": false},
		{"icon": "keep_horn", "name": "A buffalo horn", "good": false},
	]})
	affinity("elders", 1)
	await narrate("After the meal they bring him fragrant spices, perfume and garlands. Akrūra looks as if every wish of his life has come true at once.")
	var n := actor("nanda", "courtyard+3,0", {"face": -1, "state": "sit"})
	await say(n, "Tell me, Akrūra, how do you all live in Mathurā, with Kaṁsa on the throne? You must be like sheep kept by a butcher.", "sad")
	await say(n, "He killed his own sister's babies before her eyes, while she wept. If he could do that, what must his subjects suffer?", "sad")
	await narrate("Akrūra opens his mouth to answer - and then glances at Kṛṣṇa, and closes it again.")
	var w := await ask("", "Something in his face makes your stomach turn cold.", [
		{"text": "Look at Kṛṣṇa.", "prema": 1},
		{"text": "Look at Mother Yaśodā.", "aff": {"elders": 1}},
	])
	face(k, p)
	if w == 0:
		await narrate("Kṛṣṇa is already looking at you. He smiles - but it is the smile He wore by the courtyard step, under the moon, when He asked if you would remember Him.")
	else:
		await narrate("Yaśodā is laughing, refilling the guest's cup, knowing nothing. Behind her, Kṛṣṇa catches your eye, and puts a finger to His lips.")
	var q := await ask(k, "{name}… go home now. It's late. I'll see you tomorrow?", [
		{"text": "Tomorrow, at the pasture. Like always.", "aff": {"sakha": 1}, "reply": "…Like always.", "reply_expr": "sad"},
		{"text": "Why is he here, Kṛṣṇa?", "prema": 1, "reply": "Tomorrow. Everything tomorrow. Tonight, just sleep.", "reply_expr": "calm"},
		{"text": "Can I stay a little longer?", "prema": 1, "aff": {"elders": 1}, "reply": "A little. Sit by Me.", "reply_expr": "smile"},
	])
	if q == 2:
		walk(p, k.global_position + Vector3(0.7, 0, 0.5))
		await narrate("You sit by Him in the lamplight, your shoulder against His, while the grown-ups talk in low voices about a city you have never seen.")
	remember("A man from Mathurā rolled in the dust of Kṛṣṇa's footprints, weeping. I led him to the milking-place. Kṛṣṇa embraced him like family - and that night He told me to go home and sleep, and wouldn't say why.")
	await close_card()
