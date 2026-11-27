extends "res://src/leela/vignettes/_kit.gd"
## Every morning, Yaśodā still churns fresh butter — in case He comes home today.

const META := {"title": "Butter, in case He comes", "spot": "yasoda", "era": ["uddhava", "viraha", "remembrance"], "from": 46, "to": 90, "repeat": true}


func play() -> void:
	var y: Figure = cast["yasoda"]
	await begin(y, 1.3, 0.7)
	await narrate("Mother Yaśodā is sitting in her doorway with the churning pot between her knees. Her hair is grey at the temples now. Her hands have not slowed at all.")
	await say(y, "{name}. Help me, child. My arms get tired sooner these days.", "sad")
	await say(y, "He likes it fresh — not yesterday's, never yesterday's. If He comes today and there's no fresh butter, what will He think of His mother?", "worried")
	pose(player, "churn")
	var r := await play_game("tap", {"title": "Churn for Him", "hint": "Pull the rope with Mother Yaśodā — steady and strong.", "icon": "item_butter", "taps": 18, "seconds": 9.0, "sound": "drum_dha"})
	pose(player, "idle")
	fx("butter", y.global_position + Vector3(0.4, 0.6, 0.3), {"once": true})
	if r.won:
		await say(y, "Look. Golden. Just how He likes it.", "bliss")
	else:
		await say(y, "It'll come. Butter always comes, if you wait.", "calm")
	var c := await ask(y, "Do you think He'll come today, {name}?", [
		{"text": "Maybe today, Mother. The crows were cawing at the gate this morning.", "aff": {"elders": 1},
			"reply": "Were they? That means a guest! …They said that yesterday too. Never mind. Today, maybe.", "reply_expr": "smile"},
		{"text": "He's here, Mother. He never really left. I feel Him everywhere.", "prema": 1,
			"reply": "…Yes. When I churn, I feel Him pulling at my sari, the way He did. Every single time.", "reply_expr": "bliss"},
		{"text": "(Don't answer. Just sit close to her.)", "aff": {"elders": 1}, "prema": 1,
			"reply": "You're a good child. You're all good children.", "reply_expr": "sad"},
	])
	await say(y, "Here. Take a little. You've grown so thin. Everyone in Vraja has grown thin.", "sad")
	item("butter", 1)
	var d := await ask("", "The butter is in your hand.", [
		{"text": "Eat it, to make her happy.", "aff": {"elders": 1}},
		{"text": "Put it back in His pot. For when He comes.", "cost": {"butter": 1}, "prema": 1},
	])
	if d == 1:
		await narrate("She watches you do it, and doesn't say anything. She doesn't need to.")
	await leave()
