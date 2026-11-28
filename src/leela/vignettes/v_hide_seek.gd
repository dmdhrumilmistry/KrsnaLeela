extends "res://src/leela/vignettes/_kit.gd"
## Hide-and-seek: find Kṛṣṇa - then try to hide from Him.

const META := {"title": "Hide-and-seek", "spot": "krsna", "era": ["vrindavan"], "from": 11, "to": 39, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	var b: Figure = cast["balarama"]
	await begin(k)
	await say(k, "Hide-and-seek! I hide, you seek. Dādā, cover {name}'s eyes!", "mischief")
	await walk(b, near(player, 0.7, 0.2))
	face(b, player)
	await say(b, "One… two… three… I'm not peeking. Four…", "smile")
	var hints := ["Something giggles - and stops giggling very suddenly.", "A trail of tiny buttery handprints… leading nowhere.",
		"A peacock is staring very hard at one particular spot.", "You smell fresh butter on the breeze."]
	hints.shuffle()
	var r := await seek_game(k, {"spots": ["cowshed+-2.2,1.2", "cart+0.9,0.4", "twin_trees+0.6,-1.2", "butter_pots+0.8,0.6", "neighbour2+-1.4,0.8"],
		"objective": "Find Kṛṣṇa!", "hint_lines": hints})
	var tries: int = r.get("tries", 1)
	if tries <= 2:
		await say(k, "Already?! How did you know? Nobody finds Me that fast. Not even Mother. …Well, Mother does.", "surprised")
		prema(1)
	else:
		await say(k, "Found at last! I nearly fell asleep. I was about to come and find you instead.", "mischief")
	await walk(k, near(player, -1.0, 0.2))
	face(k, player)
	var c := await ask(k, "Your turn to hide. I'll count to ten - where will you go?", [
		{"text": "Inside the big grain basket by the cowshed.", "aff": {"cows": 1}},
		{"text": "Up in the twin trees, flat on a branch.", "aff": {"forest": 1}},
		{"text": "Right behind Mother Yaśodā.", "aff": {"elders": 1}},
		{"text": "Right behind Kṛṣṇa Himself - He'll never look there.", "prema": 1},
	])
	await narrate("You run, hide, hold your breath. Kṛṣṇa says \"ten!\" - and doesn't even look around.")
	match c:
		0: await say(k, "The grain basket! It's sneezing. Grain baskets don't sneeze, {name}.", "happy")
		1: await say(k, "In the tree! Your foot is hanging down. It's a very recognisable foot.", "happy")
		2: await say(k, "Behind Mother! Clever - but she's smiling at nothing, and Mother never smiles at nothing.", "mischief")
		3:
			await say(k, "…Behind Me? That's the one place I can't see.", "surprised")
			await say(k, "But I can always feel who's close to Me. Found you!", "bliss")
	pose(k, "laugh")
	sfx("laugh_child", 0.7)
	await say(b, "He always finds everyone. It's not fair. Tomorrow I'm hiding in the Yamunā.", "mischief")
	pose(k, "idle")
	await leave()
