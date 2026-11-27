extends "res://src/leela/vignettes/_kit.gd"
## Kṛṣṇa wants to give His mother a flower. Help Him choose — and pick it.

const META := {"title": "A flower for Mother", "spot": "krsna", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": false}


func play() -> void:
	var k: Figure = krsna
	var y: Figure = cast["yasoda"]
	await begin(k)
	await say(k, "{name}, come here — quietly. Mother has been churning since before the birds woke up. I want to give her a flower.", "smile")
	await say(k, "But which one? You're good at this. Go and find the best one in the village, and I'll keep her busy.", "mischief")
	var spots := {
		"kadamba": {"at": "twin_trees+-1.6,-0.8", "label": "A golden kadamba ball", "icon": "keep_kadamba"},
		"jasmine": {"at": "neighbour2+-1,1.6", "label": "White jasmine on the fence", "icon": "item_flower"},
		"marigold": {"at": "yard_left+0.8,-0.8", "label": "Orange marigolds", "icon": "item_flower"},
		"tulasi": {"at": "tulasi+0.6,0.6", "label": "A sprig of tulasī", "icon": "aff_forest"},
	}
	var pick := await explore("Find the perfect flower for Mother Yaśodā", spots)
	sfx("sparkle", 0.4)
	await walk(player, near(k, 1.1, 0.7))
	face(player, k)
	face(k, player)
	match pick:
		"kadamba":
			await say(k, "A kadamba! It smells like the first rain. She'll think of the forest — and of Me in the forest. Perfect.", "happy")
			affinity("forest", 1)
		"jasmine":
			await say(k, "Jasmine — white and sweet, like her. You chose with your heart, {name}.", "bliss")
			affinity("gopi", 1)
		"marigold":
			await say(k, "Marigolds! Bright as her laugh when she catches Me. She'll love it.", "happy")
			affinity("elders", 1)
		"tulasi":
			await say(k, "Tulasī? Oh — Mother would scold us both! Tulasī is for Lord Nārāyaṇa's feet, not for anyone's hair.", "surprised")
			await say(k, "But you thought of the holiest thing first. That's a good heart. Here — I picked a jasmine on the way. Just in case.", "smile")
			prema(1)
	var c := await ask(k, "Now — who gives it to her?", [
		{"text": "You give it, Kṛṣṇa. It's from You.", "aff": {"elders": 1}},
		{"text": "Let's give it together.", "prema": 1},
		{"text": "Put it in her hair while she's churning — secretly!", "aff": {"sakha": 1}},
	])
	await walk_all([[k, near(y, 0.9, 0.6)], [player, near(y, 1.9, 1.0)]])
	face(k, y)
	face(player, y)
	pose(y, "idle")
	face(y, k)
	if c == 2:
		await narrate("You both creep up behind her. Kṛṣṇa slips the flower into her braid… and she catches His wrist without even turning around.")
		await say(y, "Did You think a mother doesn't know her own son's footsteps?", "mischief")
	await say(y, "For me? Oh, my Lālā. My darling.", "bliss")
	pose(y, "hug")
	fx("hearts", y.head_position(), {"amount": 10, "once": true})
	await wait(0.8)
	await say(y, "And {name} helped You choose, I can tell. Come here, both of you — there's fresh butter.", "happy")
	item("butter", 1)
	pose(y, "churn")
	await leave()
