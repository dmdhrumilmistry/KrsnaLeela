extends Leela
## SB 10.10 - The Deliverance of the Yamala-arjuna Trees.
## Read: https://vedabase.io/en/library/sb/10/10/
## Continues straight on from ch 9: Dāmodara, tied to the mortar, crawls
## between the twin arjuna trees.

const INFO := {
	"remembrance": "Tied to a mortar, He pulled down two great trees, and two shining brothers stepped out, free at last.",
}


func _rise(f: Figure, h: float, dur: float) -> void:
	var tw := create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(f, "global_position:y", f.global_position.y + h, 0.01 if Game.fast() else dur)
	await tw.finished


func play() -> void:
	await open_card("Kṛṣṇa is tied to a heavy wooden mortar - and He is looking very hard at the twin arjuna trees.")
	await scene("gokula", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var kb := actor("krsna_baby", "mortar+0.3,0.5", {"state": "sit", "face": 1})
	var y := actor("yasoda", "churn", {"state": "churn", "face": -1})
	var p := me("yard_right+0.6,1.8", {"face": -1})
	await cam("mortar+2,1.5", 8.0, 0.01)
	await narrate("Mother Yaśodā has gone back to her housework. Her little Dāmodara sits tied to the big mortar, and He doesn't look sorry at all. He's looking across the yard at two enormous arjuna trees.")
	await walk(p, "mortar+1.4,1.2")
	face(p, kb)
	face(kb, p)
	if flag("damodara_secret"):
		await say(kb, "{name}! You kept My secret about the monkeys. Can you keep another one?", "mischief")
	else:
		await say(kb, "{name}! Come here. Closer. I'll tell you a secret.", "mischief")
	await say(kb, "Those two trees aren't really trees. They're two brothers. They've been standing there for a very, very long time.", "smile")
	await ask(kb, "", [
		{"text": "Brothers? How do you know?", "aff": {"elders": 1}, "reply": "My friend Nārada told Me. Well - I was there. Sort of. Listen…", "reply_expr": "smile"},
		{"text": "Can I help them?", "prema": 1, "reply": "You can help Me help them. That's even better.", "reply_expr": "happy"},
		{"text": "Kṛṣṇa, you're tied to a mortar.", "aff": {"sakha": 1}, "reply": "Exactly. That's the best part.", "reply_expr": "mischief"},
	])

	# --- vision: the sons of Kuvera
	await scene("yamuna", {"vision": true, "time": "afternoon", "music": "story", "mood": "violet"})
	var nk := actor("demigod", "shallows+-1,0.6", {"name": "Nalakūvara", "face": 1, "state": "dance"})
	var mg := actor("demigod", "shallows+0.6,0.8", {"name": "Maṇigrīva", "face": -1, "state": "laugh"})
	var h1 := actor("gopi_a", "shallows+2,1.2", {"name": "Heavenly maiden", "face": -1, "state": "dance"})
	var h2 := actor("gopi_b", "shallows+-2.4,1.2", {"name": "Heavenly maiden", "face": 1, "state": "dance"})
	h1.set_tint(Color(0.9, 0.85, 1.0))
	h2.set_tint(Color(0.9, 0.85, 1.0))
	await cam("shallows", 8.0, 0.01)
	await narrate("Long ago, on the slopes of Mount Kailāsa, the two sons of Kuvera, the god of wealth, were playing in the Mandākinī river. They were rich and handsome - and drunk on wine and pride. They had thrown off their clothes and their good manners along with them.")
	var nd := actor("narada", "left+2,0", {"face": 1})
	await walk(nd, "bank+-3,0.6")
	await narrate("Then the sage Nārada passed by, playing his vīṇā. The maidens, ashamed, quickly covered themselves. But the two brothers just stood there and stared, too proud to care.")
	pose(h1, "scared")
	pose(h2, "scared")
	pose(nk, "idle")
	pose(mg, "idle")
	await say(nd, "Nothing blinds a person like money - not beauty, not birth, not learning. These two have forgotten their bodies will one day be ashes.", "calm")
	await say(nd, "A poor man knows how others feel when they are hungry. These two need to stand still for a while. Let them be trees - trees stand without clothes and feel no shame.", "calm")
	await say(nd, "But by my blessing, they will remember everything. And after a hundred years of the gods, they will see Lord Vāsudeva face to face - and be free.", "bliss")
	flash(Color(0.9, 1.0, 0.8))
	sfx("chime")
	await vanish(nk, 0.6)
	await vanish(mg, 0.6)
	await narrate("So the proud brothers became a pair of arjuna trees - standing side by side in a cowherd's courtyard in Gokula, waiting.")

	# --- the pull
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	kb = actor("krsna_baby", "mortar+0.3,0.5", {"state": "crawl", "face": 1})
	var sri := actor("sridama", "twin_trees+2.4,1.4", {"scale": 0.85, "face": -1})
	p = me("mortar+1.4,1.2", {"face": 1})
	await cam("twin_trees+-2,1", 8.0, 0.01)
	await say(kb, "Nārada is My dear friend. If he said they'd see Me, then they'll see Me.", "smile")
	await narrate("And off He crawls, dragging the heavy mortar bumping along behind Him, straight toward the two trees.")
	await walk(kb, "twin_trees+0,0.3")
	await narrate("He wriggles through the narrow gap between the trunks. But the big mortar can't fit - it turns sideways and gets stuck fast across the two trees.")
	face(kb, p)
	await say(kb, "{name}, help Me pull! When I say - PULL!", "mischief")
	pose(p, "fight")
	var r := await play_game("tap", {"title": "Pull!", "hint": "Pull with Kṛṣṇa - tap tap tap as fast as you can!", "icon": "keep_rope", "taps": 24, "seconds": 8.0, "sound": "drum_dha"})
	pose(p, "idle")
	if not r.won:
		await say(kb, "Ha! Never mind - watch.", "mischief")
	sfx("thunder")
	shake(0.9)
	flash(Color(1, 1, 0.9))
	fx("leaves", "twin_trees", {"amount": 60})
	fx("dust", "twin_trees", {"amount": 40})
	await narrate("With one tug of His little belly, the trees shake from root to crown - and come crashing down with a sound like thunder, roots and all.")
	pose(sri, "scared")
	pose(p, "scared")
	await wait(0.8)
	pose(sri, "idle")
	pose(p, "idle")

	# --- the two shining beings
	music("kirtan")
	var a1 := actor("demigod", "twin_trees+-1.2,-0.2", {"name": "Nalakūvara", "face": -1, "glow": true})
	var a2 := actor("demigod", "twin_trees+1.2,-0.2", {"name": "Maṇigrīva", "face": -1, "glow": true})
	a1.set_glow(true, Color(1, 0.8, 0.4))
	a2.set_glow(true, Color(1, 0.8, 0.4))
	await appear(a1)
	await appear(a2)
	kb.teleport("twin_trees+0,1.4")
	pose(kb, "sit")
	await narrate("Out of the fallen trunks step two shining figures, bright as fire. They fold their hands and bow their heads before the little boy tied to the mortar.")
	pose(a1, "bow")
	pose(a2, "bow")
	await say(a1, "Kṛṣṇa, You are the master of time and of everything that moves. You came as the fish, the tortoise, the boar - and now as a child of the cowherds.", "bliss")
	await say(a2, "We are servants of Nārada's servants. Let our tongues speak only of You, our ears hear of You, our hands work for You, our minds rest at Your feet, and our eyes see Your devotees.", "bliss")
	pose(a1, "pray")
	pose(a2, "pray")
	await say(kb, "Nārada's curse was a gift. You were blind with pride, and he gave you eyes. When a pure devotee looks at you, the darkness goes, like night when the sun comes up.", "smile")
	await say(kb, "Go home now. You'll love Me always, and you'll never fall again.", "bliss")
	await narrate("They walk around Him in a circle, bow once more - and rise up into the sky like two sparks.")
	go(a1, "twin_trees+-1.2,-1")
	_rise(a1, 6.0, 2.0)
	await _rise(a2, 6.0, 2.0)
	remove(a1)
	remove(a2)
	music("vraja_day")
	await walk(p, "twin_trees+1.6,1.8")
	face(kb, p)
	var ok := await quiz(kb, "So tell Me - why did Nārada make them trees?", ["To punish them forever", "Because he was angry", "To cure their pride - it was a kindness"], 2,
		"Yes! Even his curses are blessings. That's how My devotees are.",
		"No - it was a kindness. A sage's scolding is sweeter than a king's gift.")
	set_flag("saw_yaksas")

	# --- the grown-ups come running
	var n := actor("nanda", "courtyard", {"face": 1})
	var upa := actor("gopa_elder", "courtyard+-1,1", {"name": "Upananda", "face": 1})
	y = actor("yasoda", "churn+1,0.6", {"face": 1})
	await walk_all([[n, "twin_trees+-2.6,1.2"], [upa, "twin_trees+-3.4,0.4"], [y, "twin_trees+-1.6,2.0"]], true)
	await say(n, "The trees! Both of them! There's no wind, no storm - what knocked them down?", "surprised")
	await say(sri, "Kṛṣṇa did it! He pulled the mortar and - CRASH!", "happy")
	var c := await ask(upa, "{name}? You saw it too?", [
		{"text": "Yes! He pulled them down with the mortar!", "aff": {"sakha": 1}, "reply": "With the mortar. A child who can barely walk. Hm.", "reply_expr": "smile"},
		{"text": "Two shining men came out of the trees and prayed to Him!", "prema": 1, "reply": "Shining men… You children and your stories.", "reply_expr": "surprised"},
		{"text": "Ask Kṛṣṇa. He knows everything.", "aff": {"elders": 1}, "reply": "Ask Him? He's busy chewing the rope.", "reply_expr": "happy"},
	])
	await say(upa, "And yet… Pūtanā, the cart, the whirlwind, now this. Strange things keep happening around this boy.", "worried")
	await narrate("Most of the elders couldn't believe it; they loved Him too much to imagine Him doing anything so huge. A few weren't so sure. Nanda only smiled - and untied his son.")
	pose(n, "hold")
	await walk(y, "twin_trees+-0.4,1.8", true)
	pose(y, "hug")
	await say(y, "I tied You up - and the trees nearly fell on You! Forgive Your foolish mother.", "cry")
	pose(n, "idle")

	await explore_all("Look around the fallen trees", {
		"trunks": {"at": "twin_trees+0,-0.4", "label": "Touch the fallen trunks", "icon": "hand"},
		"mortar": {"at": "twin_trees+0.6,0.6", "label": "Look at the mortar", "icon": "question"},
		"krsna": {"at": kb, "label": "Go to Kṛṣṇa", "icon": "heart"},
	}, func(id):
		if id == "trunks":
			fx("sparkle", "twin_trees", {"amount": 12})
			await think("The bark is still warm - and it smells of something sweet, like a temple after the lamps are lit.")
		elif id == "mortar":
			await think("Not a scratch on it. And the rope around His waist is exactly as long as it needs to be.")
		else:
			face(kb, player)
			await say(kb, "Shh. Don't tell them about the shining men. They'd only worry.", "mischief"))
	remember("Tied to a mortar, He pulled down two great trees, and two shining brothers stepped out, free at last.")
	await close_card()
