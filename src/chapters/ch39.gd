extends Leela
## SB 10.39 — Akrūra's vision; Kṛṣṇa leaves Vraja for Mathurā.
## The emotional turning point of the game: sets the flag "krsna_left".
## Read: https://vedabase.io/en/library/sb/10/39/

const INFO := {
	"remembrance": "We stood on the road until the flag on His chariot was gone, and then until the dust was gone too.",
}


func play() -> void:
	await open_card("The last night. Tomorrow, a chariot leaves for Mathurā.")

	# The news
	await scene("vrindavan", {"time": "night", "music": "story", "mood": "moon"})
	var k := actor("krsna", "courtyard+0.6,0", {"face": -1, "state": "sit"})
	var b := actor("balarama", "courtyard+1.6,0.2", {"face": -1, "state": "sit"})
	var ak := actor("akrura", "courtyard+-1,0.2", {"face": 1, "state": "sit"})
	var n := actor("nanda", "home+1,0.6", {"face": 1})
	var p := me("tulasi+-1.4,1.2")
	await cam("courtyard", 7.0, 0.01)
	await narrate("After supper Kṛṣṇa asks Akrūra about his journey, about their relatives, and why he has really come. \"My poor parents,\" He says. \"Because of Me they lost their sons and were thrown in prison.\"")
	await say(ak, "Kaṁsa knows everything now — Nārada told him. He has called You both to Mathurā, to see his bow sacrifice and his wrestling matches. But it is a trap. He means to kill You there.", "sad")
	await narrate("The two brothers look at each other — and laugh. Then they go and tell Nanda what the king has ordered.")
	var gc := actor("gopa_elder", "gate+-2,0.4", {"face": -1, "name": "Village crier"})
	sfx("drum_dha")
	await say(gc, "Hear, people of Vraja! By Nanda's order: gather your milk, your butter, your ghee and your best gifts! Yoke the carts! Tomorrow we go to Mathurā, to the king's festival!", "calm")
	await narrate("And Kṛṣṇa and Balarāma will go with them. In the chariot. To Mathurā.")
	var c := await ask("", "You heard it. Kṛṣṇa is leaving.", [
		{"text": "\"For a festival. He'll be back in a few days.\"", "aff": {"elders": 1}},
		{"text": "Your heart already knows it's not a few days.", "prema": 1},
		{"text": "Run to Him right now.", "aff": {"sakha": 1}},
	])

	# The gopīs' grief
	await scene("vrindavan", {"time": "night", "music": "separation", "mood": "sorrow"})
	var ga := actor("gopi_a", "neighbour+0,1.2", {"face": 1, "state": "cry"})
	var gb := actor("gopi_b", "neighbour+1.4,1.6", {"face": -1, "state": "cry"})
	var gcc := actor("gopi_c", "neighbour2+-1,1.6", {"face": -1})
	var ge := actor("gopi_elder", "tulasi+1,0.6", {"face": 1, "state": "sit"})
	p = me("neighbour+0.8,2.6")
	await cam("neighbour+0.8,1.4", 7.5, 0.01)
	await narrate("The news runs through the village like a fire through dry grass. The young gopīs turn pale. Some sit down where they stand. Bangles slip off thin wrists; hair comes loose; no one notices.")
	await say(ga, "O Creator! You have no mercy at all. You bring people together in love, and then — before their hopes are even half fulfilled — You tear them apart, like a child breaking his toys.", "cry")
	await say(gb, "And they call him Akrūra — \"not cruel\"! Who could be crueler? He's taking away the one we love more than our own lives.", "cry")
	await say(gcc, "The city women are clever and sweet-tongued. Once He's seen their smiles, why would He ever come back to us simple village girls?", "cry")
	await say(ga, "Remember how He used to come home at sunset, His curls grey with the dust of the herd, playing His flute — and look at us from the corner of His eyes?", "cry")
	var l := await ask("", g("The girls turn to you — even the boys loved Him. What do you remember?", "Your sakhīs turn to you. What do you remember?"), [
		{"text": "His laugh, when the flute squeaked.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "His hand lifting the hill over all of us.", "prema": 1},
		{"text": "The moonlit night by the river.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "You can't speak. You only cry.", "prema": 2},
	])
	for f in [ga, gb, gcc]:
		pose(f, "cry")
	await say(gcc, "Let's go to Him. Let's beg Him to stay. The elders won't stop Him — so we must.", "cry")
	await narrate("They cry out His names into the night: Govinda! Dāmodara! Mādhava!")

	# The last evening
	await scene("pasture", {"time": "moonlit", "music": "flute_call", "mood": "moon"})
	var k2 := actor("krsna", "kadamba+1,0.8", {"face": 1, "state": "sit"})
	p = me("meadow+1,2")
	await cam("kadamba+1.5,1.2", 7.0, 0.01)
	await narrate("Late that night, someone taps on your shutter. Kṛṣṇa — barefoot, a finger to His lips. He leads you out to the meadow, to the great kadamba tree where you have eaten a hundred lunches.")
	await walk(p, k2.global_position + Vector3(1.0, 0, 0.6))
	pose(p, "sit")
	face(k2, p)
	await say(k2, "I couldn't go without saying goodbye to you properly. Not with all of Vraja crying at the door.", "sad")
	var s1 := await ask(k2, "Are you angry with Me, {name}?", [
		{"text": "Yes! Why do You have to go?", "aff": {"sakha": 1}, "reply": "Because My mother and father are in chains in Mathurā, and Kaṁsa is hurting everyone. Someone has to stop him.", "reply_expr": "sad"},
		{"text": "No. I could never be angry with You.", "prema": 1, "reply": "That makes it harder, you know.", "reply_expr": "sad"},
		{"text": "Take me with You!", "aff": {"sakha": 1}, "prema": 1, "reply": "Who would look after the cows? Who would make Mother laugh? I need you here.", "reply_expr": "calm"},
	])
	await narrate("The two of you sit for a long while in the moonlight. A calf wanders over and lies down against your leg.")
	var gift_ids: Array = []
	var gifts: Array = []
	if "flute" in Game.keepsakes:
		gift_ids.append("flute")
		gifts.append({"text": "Give Him your little bamboo flute, to remember you.", "aff": {"sakha": 1}, "prema": 2})
	if "stone" in Game.keepsakes:
		gift_ids.append("stone")
		gifts.append({"text": "Give Him the Govardhana stone.", "prema": 2})
	gift_ids.append("sweet")
	gifts.append({"text": "Give Him the last laḍḍu you were saving.", "aff": {"sakha": 1}, "prema": 1})
	gift_ids.append("promise")
	gifts.append({"text": "Give Him nothing — just a promise to wait.", "prema": 2})
	var gift: String = gift_ids[await ask(k2, "", gifts)]
	set_flag("last_gift", gift)
	match gift:
		"flute":
			await say(k2, "Your squeaky flute? …I'll play it in Mathurā, and every time it squeaks I'll think of you.", "cry")
		"stone":
			await say(k2, "A piece of the hill… so I'll always have Vraja in My hand. Like that day.", "cry")
		"sweet":
			await narrate("He eats it before you've finished saying it's for Him. Then He laughs — and then He is crying and laughing at once.")
			keepsake("sweet")
		_:
			await say(k2, "That's the heaviest gift of all. Heavier than Govardhana.", "cry")
	await narrate("Then He reaches up to His crown.")
	if gift == "flute":
		await narrate("He takes His own flute from His sash and puts it in your hands, in place of yours. A trade, the way friends do.")
		keepsake("flute")
		await say(k2, "Now you have Mine and I have yours. Mine plays better. Yours squeaks more honestly.", "smile")
	elif not "feather" in Game.keepsakes:
		await narrate("He pulls out His own peacock feather and tucks it behind your ear.")
		keepsake("feather")
		await say(k2, "There. Now Vraja still has one of My feathers. Look after it.", "smile")
	else:
		await narrate("He takes His own flute from His sash, looks at it for a long moment, and puts it in your hands.")
		keepsake("flute")
		await say(k2, "Keep it for Me. A flute doesn't belong in a city of kings.", "smile")
	var last := await ask(k2, "{name}. Will you do one thing for Me while I'm gone?", [
		{"text": "Look after Mother Yaśodā.", "aff": {"elders": 2}, "reply": "Make her eat. She'll forget. Sit with her at sunset — that's the hardest hour.", "reply_expr": "cry"},
		{"text": "Look after the cows.", "aff": {"cows": 2}, "reply": "Call them by their names, the way I do. They'll come to you.", "reply_expr": "cry"},
		{"text": "Remember You. Every day.", "prema": 2, "reply": "Then I'll be here. Every day. That's a promise.", "reply_expr": "calm"},
	])
	set_flag("promise_to_krsna", last)
	await say(k2, "I'll come back. Tell them that. Tell everyone. I will come back.", "calm")
	await time("dawn", 3.0)

	# Dawn: the chariot
	await scene("vrindavan", {"time": "dawn", "music": "separation", "mood": "sorrow"})
	var k3 := actor("krsna", "gate+-2,0", {"face": -1})
	var b3 := actor("balarama", "gate+-1.2,0.6", {"face": -1})
	var ak3 := actor("akrura", "gate+-0.4,-0.4", {"face": 1})
	var y3 := actor("yasoda", "yard_right+-1,0.4", {"face": 1, "state": "cry"})
	var g1 := actor("gopi_a", "yard_right+0,1.4", {"face": 1, "state": "cry"})
	var g2 := actor("gopi_b", "yard_right+-2,1.6", {"face": 1, "state": "cry"})
	var g3 := actor("gopi_c", "yard_right+0.8,0.2", {"face": 1})
	var n3 := actor("nanda", "pen_gate+-1,0", {"face": 1})
	p = me("yard_right+-0.4,2.2")
	await cam("yard_right+3,0.8", 9.0, 0.01)
	await narrate("At sunrise Akrūra finishes his morning prayers and brings the chariot to the gate. Nanda and the cowherd men load their wagons with pots of ghee and yogurt to follow behind.")
	await narrate("The whole village has come. No one speaks. Kṛṣṇa climbs into the chariot beside Balarāma.")
	pose(k3, "wave")
	await narrate("He looks back at all of them. A glance, a smile, a lifted hand — and the gopīs' sobbing quiets, as if He had touched each one. He sends word to them: \"I will come back.\"")
	face(k3, p)
	emote(k3, "love")
	await say(k3, "{name}! Remember!", "cry")
	sfx("cow_bell")
	await walk(k3, "path_east+-1,0")
	walk(b3, "path_east+-1,0.6")
	walk(ak3, "path_east+-0.6,-0.4")
	fx("dust", "path_east", {"amount": 40})
	await narrate("The wheels turn. The chariot begins to move.")
	await play_game("tap", {"title": "Run after the chariot!", "hint": "Run! Run! Faster!", "icon": "aff_sakha", "taps": 400, "seconds": 7.0, "decay": 0.25, "sound": "step_grass"})
	remove(k3)
	remove(b3)
	remove(ak3)
	await walk(p, "path_east+-3,0.4", true)
	await narrate("You run until your chest burns. The dust from the wheels is in your mouth, your eyes. The chariot only grows smaller.")
	var d := fx("dust", "path_east+2,0", {"amount": 50, "radius": 3.0})
	await cam("path_east+2,0", 10.0, 2.0)
	await narrate("Behind you, the gopīs stand like figures in a painting, gazing down the road — while the flag on the chariot can still be seen, and then while the dust of its wheels can still be seen.")
	await wait(1.5)
	stop(d)
	music("")
	ambience("wind_loop", true)
	await caption("Then the dust settles too.", 3.2)
	await wait(1.0)
	await narrate("An empty road. A single peacock feather of dust, turning in the wind, and then not even that.")
	set_flag("krsna_left")
	var e := await ask("", "", [
		{"text": "Stand there until the sun is high.", "prema": 1},
		{"text": "Walk back and take Mother Yaśodā's hand.", "aff": {"elders": 2}},
		{"text": "Go and untie the cows. They haven't eaten.", "aff": {"cows": 2}},
	])
	ambience("wind_loop", false)

	# Akrūra's vision at the Yamunā
	await caption("At noon, on the bank of the Yamunā…", 2.6)
	await scene("yamuna", {"time": "noon", "music": "story", "mood": "teal", "vision": true, "seed": 41})
	var k4 := actor("krsna", "bank+3,0.6", {"face": -1, "state": "sit"})
	var b4 := actor("balarama", "bank+3.8,0.4", {"face": -1, "state": "sit"})
	var ak4 := actor("akrura", "shallows", {"snap": false, "face": -1})
	await cam("bank+1.5,0", 8.0, 0.01)
	await narrate("The chariot stops by the Yamunā. Kṛṣṇa and Balarāma rinse their hands and drink, and sit back in the chariot. Akrūra asks leave to bathe, and steps into the river chanting the Vedic hymns.")
	pose(ak4, "pray")
	await narrate("Under the water he sees — Kṛṣṇa and Balarāma. Standing in the river, right in front of him.")
	sfx("gasp")
	var kw := actor("krsna", "water+0,0", {"snap": false, "glow": true, "face": 1})
	kw.set_alpha(0.6)
	await wait(1.0)
	remove(kw)
	await narrate("He rushes out. They are sitting in the chariot, exactly where he left them, talking quietly. He goes back into the water, trembling…")
	await scene("heaven", {"time": "noon", "music": "kirtan", "mood": "violet", "vision": true})
	var vv := actor("krsna", "lotus", {"face": 1, "glow": true, "scale": 1.6})
	for i in 4:
		actor("demigod", "lotus+%d,%f" % [(i - 2) * 2 + (1 if i >= 2 else -1), 1.6 + (i % 2) * 0.6], {"face": vv, "state": "pray", "name": ["Nanda the attendant", "Sunanda", "Prahlāda", "Nārada"][i]})
	fx("light", "lotus", {"amount": 60})
	fx("sparkle", "center", {"amount": 80, "radius": 6.0})
	await cam("lotus", 9.0, 0.01)
	await narrate("…and this time the river opens into another world. Ananta Śeṣa, the thousand-hooded serpent, white as a mountain of snow. And resting upon Him, the Supreme Lord: dark as a rain cloud, in yellow silk, four-armed, holding a conch, a disc, a club and a lotus, the Kaustubha jewel on His chest.")
	await narrate("Around Him: His personal attendants, the Kumāras, Brahmā and Śiva, great sages, Prahlāda and Nārada — all singing His praise. And His energies, the goddess of fortune and others, serving Him.")
	await narrate("Akrūra trembles. Tears stream from his eyes. He bows down, joins his hands, and in a choked voice begins to pray.")

	# Vraja, evening
	await scene("vrindavan", {"time": "dusk", "music": "separation", "mood": "sorrow"})
	var y5 := actor("yasoda", "churn", {"face": 1, "state": "sit"})
	for i in 3:
		actor("cow" if i % 2 == 0 else "cow_brown", "pen_gate+%d,%d" % [i * 2 - 2, -1], {"face": -1})
	p = me("courtyard+0.6,1.2")
	await cam("courtyard", 8.0, 0.01)
	await narrate("In Vraja, sunset comes, the way it always does. The cows come home by themselves, lowing, looking back down the road for someone who isn't behind them. No flute.")
	if last == 0:
		await walk(p, y5.global_position + Vector3(0.8, 0, 0.6))
		pose(p, "sit")
		await say(y5, "Is it sunset already, {name}? Sit with me. Just sit.", "cry")
	elif last == 1:
		await narrate("You call the cows by their names, the way He did. Dhavalī comes first, and presses her head against you.")
	else:
		await narrate("You take out what He left you and hold it, and say His name very quietly — and for a moment, the evening is not quite so empty.")
	remember("At dawn Kṛṣṇa left for Mathurā in Akrūra's chariot. I ran after it until I couldn't breathe. We stood on the road until the flag was gone, and then until the dust was gone too. He said: I will come back.")
	await close_card()
