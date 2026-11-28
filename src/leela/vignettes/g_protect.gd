extends "res://src/leela/vignettes/_kit.gd"
## After Pūtanā: the elder gopīs bless the baby for protection, and you help.

const META := {"title": "Blessings for the baby", "spot": "yasoda", "era": ["gokula"], "from": 7, "to": 8, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	var k: Figure = krsna
	await begin(y)
	var el := extra("gopi_elder", near(k, -1.2, -0.6), {"name": "Grandmother Mukharā", "face": k})
	pose(y, "idle")
	await say(y, "{name}, you've heard what happened - that terrible woman, Pūtanā, who came here pretending to be kind.", "worried")
	await say(y, "He's safe. But my heart is still shaking. The old mothers say we must bless Him from head to toe. Will you help?", "sad")
	await say(el, "First, child, bring me the gentlest cow in the shed. We'll wave the tip of her tail around Him - nothing frightens evil spirits like a cow's blessing.", "calm")
	var cw: Figure = cast["cow"]
	await explore("Bring the gentlest cow", {"cow": {"at": cw, "label": "Lead the cow", "icon": "hand"}})
	sfx("cow_moo", 0.7)
	await walk_all([[cw, near(k, 1.6, -0.6)], [player, near(k, 1.4, 0.9)]])
	face(cw, k)
	await narrate("The old gopī waves the cow's tail around the baby, three times, murmuring. Kṛṣṇa tries very hard to grab it.")
	emote(k, "star")
	await say(el, "Now the marks. Paint a tilak on His forehead with this cow-dust paste while I say the names.", "calm")
	var r := await play_game("trace", {"title": "Paint His tilak", "shape": "tilak"})
	await say(el, "May Aja guard His feet, and Yajña His knees. May Acyuta guard His waist, Keśava His heart, Viṣṇu His arms, and Īśvara His head…", "calm")
	if r.get("score", 1.0) >= 0.6:
		await say(y, "Such a steady hand! It's perfect.", "smile")
	var c := await ask(el, "And you, little one. What blessing would you give Him?", [
		{"text": "\"May He always have friends to play with.\"", "aff": {"sakha": 1}, "reply": "A cowherd's blessing. Good.", "reply_expr": "smile"},
		{"text": "\"May He never, ever be far from His mother.\"", "prema": 1, "aff": {"elders": 1}, "reply": "…Yes. May it be so.", "reply_expr": "bliss"},
		{"text": "\"May He always be hungry for butter!\"", "aff": {"gopi": 1}, "reply": "Ha! That blessing, I think, has already been given.", "reply_expr": "mischief"},
	])
	if c == 1:
		expr(y, "cry")
		await narrate("Yaśodā turns away to wipe her eyes, smiling.")
	await narrate("Everyone knows, without saying it, that the baby they are protecting is the one who protects the whole world. Nobody minds. Love doesn't stop to think.")
	await leave()
