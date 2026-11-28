extends "res://src/leela/vignettes/_kit.gd"
## A private moment with Kṛṣṇa at Kurukṣetra. He wants all the village news.

const META := {"title": "Village news for Kṛṣṇa", "spot": "krsna", "era": ["kurukshetra"], "from": 83, "to": 84, "repeat": false}


func play() -> void:
	var k: Figure = krsna
	await begin(k)
	await narrate("He is taller now, crowned, with a king's jewels at His throat. But when He sees you, His face does exactly what it did when you were small.")
	await say(k, "{name}! Come here. Quickly - before another king wants to talk to Me about taxes.", "happy")
	var cn: String = flag("calf_name", "")
	if cn != "":
		await say(k, "Tell Me first - %s. The calf with the bell. Is she still alive? Does she still wander off?" % cn, "calm")
	else:
		await say(k, "Tell Me first - the calf with the bell, the one who always wandered off. Is she still alive?", "calm")
	await ask(k, "", [
		{"text": "She's old now, and slow - but she still wanders, and she still comes back.", "aff": {"cows": 1},
			"reply": "Good. Good. Tell her I'm glad. Tell her I said she was always My favourite. Don't tell the others.", "reply_expr": "bliss"},
		{"text": "She has calves of her own now. They all wander off too.", "aff": {"cows": 1}, "prema": 1,
			"reply": "Ha! A whole family of wanderers. She taught them well.", "reply_expr": "happy"},
	])
	await say(k, "Now. Gossip. Everything. Who's quarrelling, who's married, whose cow ate whose sari?", "mischief")
	var c := await ask(k, "", [
		{"text": "Subala's cow had twins, and he named them after You and Balarāma.", "aff": {"sakha": 1}},
		{"text": "The gopīs still hang their butter pots high - out of habit.", "aff": {"gopi": 1}},
		{"text": "The peacocks stopped dancing after You left. They started again last rains.", "aff": {"forest": 1}},
		{"text": "Nothing's changed, Kṛṣṇa. We just miss You.", "prema": 1},
	])
	match c:
		0: await say(k, "Twins! Named after us! Does the Balarāma one push the Kṛṣṇa one around? It does, doesn't it.", "happy")
		1: await say(k, "Out of habit! Ha ha! Tell them to keep doing it. I might come back for practice.", "mischief")
		2: await say(k, "They started again? Then the rains were good. And someone must have been kind to them.", "smile")
		3: await say(k, "…Nothing's changed. That's the best news anyone has given Me in years.", "bliss")
	await say(k, "In Dvārakā, everyone wants something from Me. In Vraja, nobody ever wanted anything - except Me. Do you know how rare that is?", "calm")
	await leave()
