extends "res://src/leela/vignettes/_kit.gd"
## Kurukṣetra, the morning before the meeting. Mother Yaśodā can't keep still.

const META := {"title": "Mother can't wait", "spot": "yasoda", "era": ["kurukshetra"], "from": 82, "to": 82, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	await begin(y)
	await narrate("All of Vraja has come to Kurukṣetra for the sun-eclipse bathing — carts and cows and cowherds, camped among the tents of kings. Somewhere in this crowd are the Yadus from Dvārakā.")
	await say(y, "{name}! How do I look? No — don't answer. I look old. He'll see an old woman and not know me.", "worried")
	var c := await ask(y, "Will He know me, child?", [
		{"text": "He'll know you before He sees you, Mother.", "prema": 1,
			"reply": "…Before He sees me. Yes. He always knew my footsteps.", "reply_expr": "bliss"},
		{"text": "Let me comb your hair and put a flower in it.", "cost": {"flower": 1}, "aff": {"elders": 1},
			"reply": "Like I used to do for Him, when He'd let me catch Him. Gently, now.", "reply_expr": "smile"},
		{"text": "He'll run straight to you, the way He always did.", "aff": {"elders": 1},
			"reply": "He's a king now. Kings don't run. …Mine will. Mine will.", "reply_expr": "cry"},
	])
	await say(y, "And what do I bring Him? They say He has palaces of gold. What can a cowherd woman give a king?", "sad")
	var r := await play_game("offer", {"title": "A gift from Vraja", "need": 3, "items": [
		{"icon": "item_butter", "name": "Fresh butter from Vraja", "good": true},
		{"icon": "item_gunja", "name": "A guñjā necklace", "good": true},
		{"icon": "keep_feather", "name": "A peacock feather", "good": true},
		{"icon": "keep_jewel", "name": "A city jewel", "good": false},
		{"icon": "keep_conch", "name": "A war conch", "good": false}]})
	if r.get("score", 1.0) >= 0.8:
		await say(y, "Butter, guñjā, a feather. Yes. Not a king's gifts — a cowherd boy's. That's who I'm going to see.", "bliss")
	else:
		await say(y, "A jewel? No, no. He has jewels. What He doesn't have in Dvārakā is Vraja butter.", "smile")
	await say(y, "Stay near me today, {name}. If my knees give way when I see Him, somebody has to hold me up.", "smile")
	await leave()
