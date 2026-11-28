extends "res://src/leela/vignettes/_kit.gd"
## Before the boys go out with the herd, Yaśodā has a few words - and a lunch - for you.

const META := {"title": "Mother's worries", "spot": "yasoda", "era": ["vrindavan"], "from": 16, "to": 39, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	await begin(y)
	pose(y, "idle")
	await say(y, "{name}, come here. You're going to the forest with the herd today?", "worried")
	await say(y, "Every day I hear another story. A crane as big as a hill, a snake as long as a road, a donkey with iron hooves… and every evening He comes home laughing as if it was nothing.", "sad")
	var c := await ask(y, "Tell me honestly. Is He safe out there?", [
		{"text": "Nothing can hurt Him, Mother. I've seen it.", "prema": 1,
			"reply": "Everybody tells me that. And still my heart runs out after Him the moment He goes.", "reply_expr": "bliss"},
		{"text": "We all watch over Him. Every one of us.", "aff": {"sakha": 1},
			"reply": "Then watch twice as hard today. For me.", "reply_expr": "smile"},
		{"text": "I'll bring Him home before the sun sets. I promise.", "aff": {"elders": 1},
			"reply": "Before the cows come home - not after. Promise me.", "reply_expr": "worried"},
	])
	await quiz(y, "And if He steps on a thorn - what do you do?", ["Sit Him down and pull it out gently", "Tell Him to walk it off", "Run home to fetch me"], 0,
		"Good. Gently, and blow on it after. He pretends it doesn't hurt, but it does.",
		"No, no - sit Him down and pull it out, gently. Then blow on it. He'll pretend it doesn't hurt.")
	await narrate("She dips her little finger in the kajal pot and puts a tiny black dot on your cheek.")
	await say(y, "There. That's so no evil eye falls on you either. You're one of my children too, you know.", "bliss")
	emote(player, "love")
	await say(y, "And this is lunch - rice, yogurt, a little pickle, and a lump of butter. For you. Not for Him. …Well. Share it.", "smile")
	item("butter", 1)
	await ask("", "Mother Yaśodā is watching you, waiting.", [
		{"text": "Touch her feet before you go.", "aff": {"elders": 1}},
		{"text": "Hug her.", "prema": 1},
	])
	pose(y, "churn")
	await leave()
