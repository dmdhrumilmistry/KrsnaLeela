extends "res://src/leela/vignettes/_kit.gd"
## Churning with Mother Yaśodā while she sings about her son.

const META := {"title": "Churn with Mother", "spot": "yasoda", "era": ["gokula", "vrindavan"], "from": 6, "to": 39, "repeat": true}


func play() -> void:
	var y: Figure = cast["yasoda"]
	var older := chapter >= 12
	await begin(y, 1.6, 0.9)
	if older:
		await say(y, "♪ …and the calves run to Him faster than to their own mothers… ♪", "bliss")
	else:
		await say(y, "♪ …and when He wakes He looks for me first, before the sun… ♪", "bliss")
	await say(y, "Oh - {name}! Take the other end of the rope. Two pairs of arms make butter come twice as fast.", "smile")
	pose(player, "churn")
	var r := await play_game("tap", {"title": "Churn the yogurt", "hint": "Pull the rope in rhythm with Mother Yaśodā - tap, tap, tap!",
		"icon": "item_butter", "taps": 20, "seconds": 9.0, "sound": "drum_dha"})
	pose(player, "idle")
	if r.won:
		await say(y, "Look at it! Golden as a sunrise. You have good strong arms.", "happy")
		affinity("elders", 1)
	else:
		await say(y, "Slowly is fine. Butter can't be hurried - only boys can.", "smile")
	fx("butter", "churn", {"once": true})
	item("butter", 1)
	var topics := ["the day the cart broke", "how He grabs my braid when I feed Him", "how He laughs in His sleep"]
	if older:
		topics = ["how He comes home dusty with cow-dust", "how He plays His flute at the edge of the forest", "how all the gopīs complain and then come back for more"]
	var c := await ask(y, "What shall I sing about next?", [
		{"text": "Sing about %s." % topics[0], "aff": {"elders": 1}},
		{"text": "Sing about %s." % topics[1], "prema": 1},
		{"text": "Sing about %s." % topics[2], "aff": {"gopi": 1}},
	])
	await say(y, "♪ …%s… ♪" % topics[c].capitalize(), "bliss")
	await narrate("She sings and churns, and forgets she is working at all.")
	var d := await ask(y, "This lump is yours, {name}. Will you eat it now?", [
		{"text": "Thank you, Mother! (Eat it.)", "aff": {"elders": 1}, "reply": "Good. You're too thin. All of you are too thin.", "reply_expr": "smile"},
		{"text": "Put it in His pot instead. He'll be hungry later.", "cost": {"butter": 1}, "prema": 1,
			"reply": "You sweet thing. He will find it - He always finds it - and He'll never know it was yours. Or perhaps He will.", "reply_expr": "bliss"},
	])
	pose(y, "churn")
	await leave()
