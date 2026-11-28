extends "res://src/leela/vignettes/_kit.gd"
## Lunch with the cowherd boys: open your bundles, trade, and watch out for blue hands.

const META := {"title": "Share lunch with the boys", "spot": "sakhas", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": false}


func play() -> void:
	var su: Figure = cast["subala"]
	var sd: Figure = cast["sridama"]
	var k: Figure = krsna
	await begin(su)
	pose(su, "sit")
	pose(sd, "sit")
	pose(player, "sit")
	await say(su, "Lunch! Open your bundles - let's see who has the best mother.", "happy")
	await say(sd, "Mine's sent yogurt-rice with ginger. And a mango pickle that could wake the dead.", "happy")
	var c := await ask(su, "What will you trade, {name}?", [
		{"text": "My butter for Śrīdāmā's mango pickle.", "cost": {"butter": 1}, "aff": {"sakha": 1}},
		{"text": "Nothing - I'll share mine with everyone.", "prema": 1},
		{"text": "Keep it all for myself. I'm starving!", "aff": {"elders": 1}},
	])
	match c:
		0: await say(sd, "Deal! Careful - the pickle bites back.", "mischief")
		1: await say(su, "Then I'll share mine too. Now it's a feast!", "happy")
		2: await say(su, "Fair. You did carry Śrīdāmā halfway across the meadow yesterday.", "smile")
	await walk(k, near(player, -1.0, -0.2))
	face(k, player)
	pose(k, "sit")
	await narrate("Kṛṣṇa arrives, sits down in the middle of everyone, and somehow has food from every bundle in His hands at once.")
	await quiz(su, "Quick, {name} - where does Kṛṣṇa always sit at lunch?", [
		"Right in the middle, with all of us around Him like lotus petals", "On the highest rock", "Next to the food"], 0,
		"Yes! In the middle. Wherever He sits, that's the middle.",
		"In the middle! With all of us around Him, like petals around a lotus. Wherever He sits becomes the middle.")
	await say(k, "Mm! Whose is this? Śrīdāmā, your mother's pickle is a weapon. {name}, taste this - it's from Subala's house.", "happy")
	var d := await ask(k, "Open your mouth!", [
		{"text": "(Open your mouth.)", "prema": 1},
		{"text": "\"Only if You taste mine first!\"", "aff": {"sakha": 1}},
	])
	if d == 1:
		await narrate("He takes a bite from your hand, makes a face of pure delight, and then feeds you from His. Everyone cheers, for no reason at all.")
	else:
		await narrate("He pops it into your mouth. It's the best thing you've ever tasted - though later, you can never remember what it was.")
	item("butter", 1)
	pose(k, "idle")
	pose(su, "idle")
	pose(sd, "idle")
	pose(player, "idle")
	await leave()
