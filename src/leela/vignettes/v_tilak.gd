extends "res://src/leela/vignettes/_kit.gd"
## Kṛṣṇa paints a tilak on your forehead with red earth from the hills — and you paint His.

const META := {"title": "Paint a tilak", "spot": "krsna", "era": ["vrindavan"], "from": 14, "to": 39, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	await begin(k, 1.0, 0.6)
	await say(k, "{name}, hold still. I found the best red earth on the hillside — look at the colour! Today you're getting a proper tilak.", "mischief")
	await say(k, "But Me first. You paint Mine. Steady hands — if it's crooked, Dādā will laugh at Me all day.", "smile")
	var r := await play_game("trace", {"title": "Paint Kṛṣṇa's tilak", "shape": "tilak"})
	if r.get("score", 1.0) >= 0.6:
		await say(k, "Straight as a flute! I'll wear it all day.", "happy")
		affinity("sakha", 1)
	else:
		await say(k, "It's… a little bit like a river. A winding river. I like rivers.", "mischief")
	var c := await ask(k, "Now yours. What shall I paint on you?", [
		{"text": "A tilak just like Yours.", "prema": 1},
		{"text": "A little lotus.", "aff": {"forest": 1}},
		{"text": "Dots, like a peacock's feather.", "aff": {"sakha": 1}},
		{"text": "Surprise me.", "aff": {"gopi": 1}},
	])
	await narrate("He dips one fingertip in the red paste and paints, tongue between His teeth, very serious, like an artist in a king's court.")
	await wait(0.6)
	emote(k, "star")
	if c == 3:
		await say(k, "Done. It's a cow. …It's a very small cow. You'll see.", "mischief")
	else:
		await say(k, "Done! Oh, it's good. I'm very talented.", "happy")
	if has_keep("mirror"):
		await say(k, "Have you still got the little mirror? Look — isn't it the best tilak in Vraja?", "smile")
		await me_say("The very best.")
	elif earned(["sakha", "forest"], 6):
		await say(k, "Wait — you can't see it! Here. Mother gave Me this from her old box. She said I could give it to someone I like.", "smile")
		await narrate("He presses a little round mirror into your hand — polished bronze, warm from His pocket. In it you see your own forehead, and the red mark of His finger.")
		keepsake("mirror")
		remember("Kṛṣṇa painted a tilak on my forehead, then gave me a little mirror so I could see His work.")
		prema(1)
	else:
		await say(k, "You can't see it, can you? Go and look in the Yamunā. One day I'll find you a mirror. A real one.", "smile")
	await leave()
