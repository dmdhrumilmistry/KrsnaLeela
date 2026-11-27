extends "res://src/leela/vignettes/_kit.gd"
## Kṛṣṇa can't decide where to take the cows today. You decide — then count them out.

const META := {"title": "Where shall we graze?", "spot": "krsna", "era": ["vrindavan"], "from": 16, "to": 39, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	var b: Figure = cast["balarama"]
	await begin(k)
	await say(k, "{name}! The cows are restless and I can't decide. Dādā wants one forest, Subala wants another, and Śrīdāmā wants whichever one has the most fruit.", "smile")
	var c := await ask(k, "Where shall we take the herd today?", [
		{"text": "Bhāṇḍīravana — the giant banyan, perfect for games.", "aff": {"sakha": 1}},
		{"text": "Kāmyavana — all those little lakes for the cows to drink.", "aff": {"cows": 1}},
		{"text": "Tālavana — now the palm grove is safe, the fruit is ours!", "aff": {"forest": 1}},
		{"text": "The slopes of Govardhana — the sweetest grass in Vraja.", "prema": 1},
	])
	match c:
		0:
			await say(k, "Bhāṇḍīra! Under that banyan there's room for every game ever invented. Losers carry winners on their backs!", "happy")
			await say(b, "Just make sure nobody strange joins the teams.", "calm")
		1:
			await say(k, "Kāmyavana. The cows will thank you — every lake there tastes different, and they want to try all of them.", "smile")
		2:
			await say(k, "Tālavana! Ever since Dādā shook out that donkey-demon, the palm fruits have been waiting for us. Mm. They smell like honey.", "happy")
			await say(b, "I'll shake the trees again. Gently, this time.", "mischief")
		3:
			await say(k, "Govardhana. He's the best of all of us who serve the cows — he gives them grass, and water, and caves to rest in. Good choice.", "bliss")
	await say(k, "Now, before we go — Mother counts them back in every evening, so we have to count them out. Ready? Don't blink!", "mischief")
	var r := await play_game("count", {"animal": "cow", "total": 6 + randi() % 4, "question": "How many cows went out to the pasture?"})
	if r.get("correct", true):
		await say(k, "Right! Not a single cow lost before we've even left. That's a good start.", "happy")
		affinity("cows", 1)
	else:
		await say(k, "Hmm, I counted differently… but I may have counted one twice. She was very pretty.", "mischief")
	await ask(k, "Will you walk with me at the front of the herd?", [
		{"text": "At the front, beside You.", "prema": 1, "reply": "Good. Then I'll have someone to talk to instead of the cows' tails.", "reply_expr": "happy"},
		{"text": "At the back, so no calf gets left behind.", "aff": {"cows": 1}, "reply": "The most important place. The slowest calf is always the one who needs a friend.", "reply_expr": "smile"},
	])
	await leave()
