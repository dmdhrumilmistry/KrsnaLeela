extends "res://src/leela/vignettes/_kit.gd"
## A bumblebee buzzes round the gopīs, and Lalitā gives it a piece of her mind.

const META := {"title": "The bumblebee", "spot": "gopis", "era": ["viraha"], "from": 48, "to": 81, "repeat": false}


func play() -> void:
	var gp: Figure = cast["gopi_a"]
	await begin(gp)
	rename(gp, "Lalitā")
	var g2 := extra("gopi_b", near(gp, 1.3, -0.4), {"name": "Viśākhā", "face": gp})
	await narrate("A big black bumblebee is circling the gopīs' heads, humming, landing on their flowers, taking off again.")
	await say(gp, "You again! Go away. Did He send you? You're black like Him, and you flit from flower to flower like Him, and you're just as sweet-talking.", "angry")
	await say(g2, "Lalitā, it's just a bee…", "smile")
	await say(gp, "Ever since Uddhava came with His message, every bee looks like a messenger to me.", "sad")
	var c := await ask(gp, "{name}, you tell it. What message should we send back to Mathurā?", [
		{"text": "\"Come home. The cows won't eat.\"", "aff": {"cows": 1}},
		{"text": "\"We're not angry. Come home anyway.\"", "prema": 1},
		{"text": "\"Don't bother coming back - we're perfectly happy!\" (Nobody believes it.)", "aff": {"gopi": 1}},
		{"text": "\"We remember everything. Every single day.\"", "prema": 1, "aff": {"gopi": 1}},
	])
	match c:
		0: await say(g2, "That's true. They stand at the road all day. Even the bee should feel sorry for them.", "sad")
		1: await say(gp, "…We're not angry. We're never angry. That's the trouble.", "cry")
		2:
			pose(gp, "laugh")
			await say(gp, "Ha! Yes! Tell Him that! And tell Him we said it with a perfectly straight face.", "mischief")
			pose(gp, "idle")
		3: await say(g2, "Every single day. Even the days we try not to.", "bliss")
	emote(gp, "?")
	await narrate("The bee lands on Lalitā's hand, stays a moment, and flies off - northeast, toward Mathurā.")
	await quiz(g2, "Do you remember what Uddhava said when he left? About where Kṛṣṇa really is?", [
		"That He's in our hearts, always - we're never apart from Him", "That He'd come back next spring", "That He'd forgotten Vraja"], 0,
		"Yes. Uddhava said even great sages bow to the dust of our feet, because we never stop thinking of Him. Imagine that.",
		"No - he said Kṛṣṇa is always in our hearts. That we're never truly apart from Him.")
	await say(gp, "In our hearts. Well. I'd still rather have Him in the courtyard.", "smile")
	await leave()
