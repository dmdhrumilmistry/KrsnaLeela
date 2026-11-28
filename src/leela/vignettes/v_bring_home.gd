extends "res://src/leela/vignettes/_kit.gd"
## Yaśodā sends you to fetch Kṛṣṇa for His meal. He has other ideas.

const META := {"title": "Bring Kṛṣṇa to eat", "spot": "yasoda", "era": ["vrindavan"], "from": 11, "to": 39, "repeat": true}


func play() -> void:
	var y: Figure = cast["yasoda"]
	var k: Figure = krsna
	await begin(y)
	pose(y, "idle")
	await say(y, "{name}, the food is getting cold and Nanda Bābā won't eat a bite until his boys sit down beside him. Go and find my Kṛṣṇa!", "worried")
	await say(y, "He was here a moment ago. He's always here a moment ago.", "sad")
	var r := await seek_game(k, {"spots": ["cart+0.9,0.4", "cowshed+-2.4,1.4", "twin_trees+-0.4,-1.2", "path_east+-2,0.5", "neighbour2+-1.4,0.8"],
		"objective": "Find Kṛṣṇa and bring Him home to eat",
		"hint_lines": ["A calf is looking at something with great interest.", "You hear a flute - two notes - then nothing.", "Somebody has eaten all the berries off this bush."]})
	await say(k, "Oh! {name}. What a surprise. I was just… counting the cows. Very important.", "mischief")
	var c := await ask(k, "Do I really have to come in? We were right in the middle of a game.", [
		{"text": "Father is waiting and won't eat without You.", "aff": {"elders": 1},
			"reply": "…Bābā's waiting? Then I'm coming. He gets so hungry, and he'd never say so.", "reply_expr": "sad"},
		{"text": "There's fresh butter. Lots of it.", "aff": {"sakha": 1},
			"reply": "Why didn't you say that first?!", "reply_expr": "happy"},
		{"text": "Race you there!", "prema": 1,
			"reply": "You'll lose! …Go!", "reply_expr": "mischief"},
	])
	var run := c == 2
	await walk_all([[k, near(y, 1.0, 0.6)], [player, near(y, 2.0, 1.0)]], run)
	face(k, y)
	face(y, k)
	if run:
		await narrate("He wins, of course. He always wins. But only by a little bit, so you'll race Him again.")
	await say(y, "Look at You! Dust in Your hair, a leaf in Your ear… Sit. Eat. Then You can be dusty again.", "smile")
	pose(y, "hug")
	await wait(0.6)
	await say(y, "Thank you, {name}. You're the only one who ever finds Him. Here - take this for your trouble.", "happy")
	item("butter", 1)
	pose(y, "churn")
	await leave()
