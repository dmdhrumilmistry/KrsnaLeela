extends "res://src/leela/vignettes/_kit.gd"
## Milking with Nanda Bābā: the old cowherd's lessons, one pail at a time.

const META := {"title": "Milk the cows with Nanda", "spot": "elders", "era": ["vrindavan"], "from": 11, "to": 39, "repeat": true}


func play() -> void:
	var n: Figure = cast["nanda"]
	var cw: Figure = cast["cow"]
	await begin(n)
	await say(n, "{name}! Good. The cows have been waiting and so have I. Bring the pail - let's see if your hands have learned anything.", "smile")
	await walk_all([[n, near(cw, -1.4, 0.6)], [player, near(cw, -0.6, 1.2)]])
	face(n, cw)
	face(player, cw)
	await cam(cw, 6.0, 0.8)
	var c := await ask(n, "First lesson. Before you milk her, what do you do?", [
		{"text": "Let her calf drink first.", "aff": {"cows": 1}, "reply": "Yes! The calf first, always. What's left is the cow's gift to us.", "reply_expr": "happy"},
		{"text": "Speak to her and stroke her neck.", "prema": 1, "reply": "Good. A cow gives her milk to a friend, not to a stranger.", "reply_expr": "smile"},
		{"text": "Just start milking - the pails are waiting.", "aff": {"elders": 1}, "reply": "Ho! Try that and you'll get a hoof in your pail. Patience, child.", "reply_expr": "mischief"},
	])
	pose(player, "kneel")
	var r := await play_game("tap", {"title": "Milk the cow", "hint": "Squeeze in a steady rhythm - tap, tap, tap!", "icon": "aff_cows", "taps": 20, "seconds": 9.0, "sound": "splash"})
	pose(player, "idle")
	sfx("cow_moo", 0.6)
	if r.won:
		await say(n, "A full pail! Foam on top like a cloud. She likes you.", "happy")
		affinity("cows", 1)
	else:
		await say(n, "Half a pail and half on your feet. That's how I started too.", "smile")
	await say(n, "You know, my son can milk a cow faster than any man in Vraja - and then He drinks it straight from the pail. Every time.", "mischief")
	await ask(n, "What will we do with this pail?", [
		{"text": "Make yogurt for tomorrow's butter.", "aff": {"elders": 1}, "reply": "Spoken like a sensible cowherd.", "reply_expr": "smile"},
		{"text": "Give it to the families who have no cows.", "aff": {"gopi": 1}, "reply": "My heart likes that one. Take it to the house by the river.", "reply_expr": "bliss"},
		{"text": "Hide it somewhere Kṛṣṇa can find it.", "prema": 1, "reply": "Ha! Anywhere you put it, He'll find it. Leave it by the door.", "reply_expr": "happy"},
	])
	await leave()
