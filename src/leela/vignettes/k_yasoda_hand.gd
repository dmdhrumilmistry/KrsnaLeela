extends "res://src/leela/vignettes/_kit.gd"
## After all these years, Yaśodā has His hand again - and isn't letting go.

const META := {"title": "Mother won't let go", "spot": "yasoda", "era": ["kurukshetra"], "from": 83, "to": 84, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	var k: Figure = krsna
	await begin(y)
	k.teleport(near(y, 3.5, -1.5))
	await walk(k, near(y, 1.0, 0.4))
	face(k, y)
	face(y, k)
	await narrate("Kṛṣṇa has slipped away from the kings again. He's sitting beside His mother, and she is holding His hand in both of hers, as if it might fly off.")
	await say(y, "{name}! Look - His hands are still soft. Kings' hands. But there's the little scar from the mortar rope. Do you see?", "bliss")
	await say(k, "Mā, You'll wear out My hand. I have another one, you know. You could hold that one for a while.", "mischief")
	await say(y, "Then I'll hold both. Hush.", "bliss")
	var c := await ask(k, "{name}, help Me. She's been feeding Me since sunrise. Tell her I'm full.", [
		{"text": "\"He's full, Mother.\" (He's not.)", "aff": {"sakha": 1}, "reply": "Traitor! …Thank you. …Is there more butter?", "reply_expr": "mischief"},
		{"text": "\"Feed Him more, Mother. He's thin.\"", "aff": {"elders": 1}, "reply": "{name}! You were supposed to be on My side!", "reply_expr": "surprised"},
		{"text": "\"Let her, Kṛṣṇa. She waited so long.\"", "prema": 1, "reply": "…You're right. I'll eat until she's tired of feeding Me. So - forever.", "reply_expr": "bliss"},
	])
	pose(y, "hug")
	fx("hearts", y.head_position(), {"amount": 10, "once": true})
	await narrate("She pulls Him close, crown and all, the way she used to pull a dusty little boy into her lap.")
	await say(y, "Every morning I churned butter, in case You came. Every single morning.", "cry")
	await say(k, "I know, Mā. I tasted every one.", "calm")
	await think("I believe Him. I don't know how, but I believe Him completely.")
	prema(1)
	pose(y, "idle")
	await leave()
