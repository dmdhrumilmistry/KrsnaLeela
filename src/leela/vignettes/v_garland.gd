extends "res://src/leela/vignettes/_kit.gd"
## The gopīs teach you to make a forest garland — five kinds of flowers, the way He likes it.

const META := {"title": "Make a forest garland", "spot": "gopis", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": true}


func play() -> void:
	var gp: Figure = cast["gopi_b"]
	var k: Figure = krsna
	await begin(gp)
	rename(gp, "Viśākhā")
	await say(gp, "{name}, sit with me. I'm making a garland — a real one, five kinds of flowers. That's how He likes it.", "smile")
	await say(gp, "But I need more flowers. Bring me whatever's blooming around the yard.", "smile")
	await play_game("gather", {"label": "flowers", "icon": "item_flower", "count": 3, "objective": "Gather flowers for the garland",
		"spots": ["twin_trees+-1.6,-0.8", "yard_left+0.8,-0.8", "neighbour2+-1,1.6"]})
	await walk(player, near(gp, 1.2, 0.6))
	face(player, gp)
	item("flower", 1)
	var r := await play_game("offer", {"title": "Choose flowers for His garland", "need": 3, "items": [
		{"icon": "keep_kadamba", "name": "Kadamba", "good": true},
		{"icon": "lotus", "name": "Lotus", "good": true},
		{"icon": "item_flower", "name": "Jasmine", "good": true},
		{"icon": "keep_stone", "name": "A thorny twig", "good": false},
		{"icon": "keep_pot", "name": "A broken pot", "good": false}]})
	if r.get("score", 1.0) >= 0.8:
		await say(gp, "Perfect choices. You have a gopī's eye for flowers.", "happy")
		affinity("gopi", 1)
	else:
		await say(gp, "A thorny twig? Ha! Well, He wears thorns from the forest every day anyway.", "mischief")
	var c := await ask(gp, "It's finished. Who should wear it?", [
		{"text": "Kṛṣṇa, of course.", "prema": 1},
		{"text": "Mother Yaśodā.", "aff": {"elders": 1}},
		{"text": "You should, Viśākhā. You made most of it.", "aff": {"gopi": 1}},
	])
	match c:
		0:
			await walk_all([[player, near(k, 1.0, 0.6)], [gp, near(k, 2.0, 0.2)]])
			face(player, k)
			face(k, player)
			await narrate("Kṛṣṇa bows His head so you can reach. The garland settles over His shoulders and hangs down to His knees.")
			emote(k, "love")
			if not has_keep("garland") and earned(["gopi", "forest"], 8):
				await say(k, "It's beautiful. And because you made it with love — it should be yours.", "smile")
				await narrate("He lifts the garland off, still warm, and puts it around your neck instead. Viśākhā laughs and claps her hands.")
				keepsake("garland")
				remember("I made a garland of five kinds of flowers. Kṛṣṇa wore it, and then put it around my neck.")
			else:
				await say(k, "Now I smell like the whole forest. The bees will follow Me all day!", "happy")
		1:
			await say(gp, "Yes! She never thinks of herself. Go and put it on her — quietly, while she's churning.", "bliss")
		2:
			await say(gp, "Me? …Then I'll wear it until He sees it. And then — well. We'll see who it belongs to.", "bliss")
	await leave()
