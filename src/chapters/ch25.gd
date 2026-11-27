extends Leela
## SB 10.25 — Lord Kṛṣṇa lifts Govardhana Hill.
## Read: https://vedabase.io/en/library/sb/10/25/

const INFO := {
	"remembrance": "For seven days the sky fell, and a seven-year-old boy held up a mountain with one hand, smiling at us.",
}

const LIFT_SCALE := 0.5

var _hill_home := Transform3D.IDENTITY


func play() -> void:
	await open_card("The king of heaven has noticed that no one is worshiping him.")

	# Indra's anger — a vision
	await scene("heaven", {"time": "noon", "music": "danger", "mood": "storm", "vision": true})
	var ind := actor("indra", "lotus+0,1", {"face": 1, "scale": 1.3})
	await cam(ind, 6.0, 0.01)
	await narrate("High above the clouds, Indra, king of the demigods and lord of rain, has seen the cowherds feed his offerings to a hill.")
	await say(ind, "These forest people have grown fat and proud! They throw away my sacrifice on the word of a chattering child who thinks himself wise.", "angry")
	await say(ind, "Sāṁvartaka clouds — you who drown the worlds at the end of time — go to Vraja! Destroy their pride and their cattle. I will follow on Airāvata with the winds.", "angry")
	sfx("thunder")
	flash(Color(0.8, 0.85, 1.0))
	shake(0.4)

	# The storm hits Vraja
	await scene("vrindavan", {"time": "afternoon", "music": "danger", "mood": "storm", "ambience": ["rain_loop", "wind_loop"]})
	var rain := fx("rain", "center", {"amount": 400, "radius": 18.0})
	var y := actor("yasoda", "home+1,1", {"face": 1, "state": "scared"})
	var n := actor("nanda", "courtyard+1,0", {"face": 1})
	var ga := actor("gopi_a", "neighbour+0,1.2", {"face": -1, "state": "scared"})
	var gel := actor("gopi_elder", "tulasi+1.6,0.6", {"face": -1})
	var cows: Array = []
	for i in 4:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "cowshed+%d,%d" % [-i * 1.6, (i % 2) * 1.4], {"face": -1, "state": "run"}))
	var calf := actor("calf", "yard_right+1,1", {"face": -1})
	var p := me("courtyard+-1,1.6")
	await cam("courtyard+1,0", 10.0, 0.01)
	sfx("thunder")
	shake(0.5)
	await narrate("The sky turns black at midday. Rain falls in columns as thick as pillars, with hail, and a wind that bends the trees flat. Lightning, thunder, lightning. The paths become rivers; you can no longer tell the high ground from the low.")
	await play_game("dodge", {"hazard": "hail", "seconds": 10.0, "density": 0.6})
	var c := await ask("", "Everyone is screaming. What do you grab first?", [
		{"text": "The little calf, shivering by the wall.", "aff": {"cows": 2}},
		{"text": "The old gopī's hand — she can't see the path.", "aff": {"elders": 2}},
		{"text": "Run for Kṛṣṇa!", "prema": 1, "aff": {"sakha": 1}},
	])
	if c == 0:
		await walk(p, calf.global_position + Vector3(-0.6, 0, 0.4), true)
		pose(p, "carry")
		await narrate("You scoop her up. She is soaked and trembling and very heavy.")
	elif c == 1:
		await walk(p, gel.global_position + Vector3(-0.6, 0, 0.4), true)
		await say(gel, "Bless you, child. Take me to Nanda's boy. He'll know what to do.", "worried")
	var k := actor("krsna", "gate+-1,0", {"face": -1})
	var b := actor("balarama", "gate+-0.2,0.8", {"face": -1})
	await walk(k, "yard_right+2,0.4")
	for cw in cows:
		go(cw, k.global_position + Vector3(randf_range(0.8, 2.6), 0, randf_range(-1.2, 1.2)))
	await narrate("The cows run to Kṛṣṇa and huddle around His feet, ducking their heads, trying to cover their calves with their bodies.")
	walk_all([[n, k.global_position + Vector3(-1.4, 0, 0.6)], [y, k.global_position + Vector3(-2.2, 0, 1.2)], [ga, k.global_position + Vector3(-1.0, 0, 1.6)]])
	await say(n, "Kṛṣṇa! Indra is angry — save the cows! Save us all!", "worried")
	await say(ga, "You love those who love You. Please — there's nowhere else to go!", "cry")
	await narrate("Kṛṣṇa looks at His people, drenched and shaking. He knows exactly whose doing this is. Indra thinks himself the master of the world — that pride must be broken. And these are His own family; He has promised to protect those who take shelter of Him.")
	pose(p, "idle")
	await walk(p, k.global_position + Vector3(-0.6, 0, 1.2))
	face(k, p)
	var t := await ask(k, "{name}. Do you trust Me?", [
		{"text": "With my whole life.", "prema": 2, "reply": "Then follow Me — and bring everyone.", "reply_expr": "calm"},
		{"text": "Yes — but what can You do against the sky?", "aff": {"elders": 1}, "reply": "Watch. Come — everyone, to Govardhana!", "reply_expr": "mischief"},
		{"text": "Always. Let's go!", "aff": {"sakha": 1}, "prema": 1, "reply": "That's My {sakha}. Everyone, to the hill!", "reply_expr": "happy"},
	])
	stop(rain)

	# The lifting
	await scene("govardhana", {"time": "afternoon", "music": "danger", "mood": "storm", "ambience": ["rain_loop", "wind_loop"]})
	var hill: Node3D = stage.get_meta("hill")
	_hill_home = hill.transform
	var rain2 := fx("rain", "center", {"amount": 400, "radius": 18.0})
	var k2 := actor("krsna", "under+0,0", {"face": 1})
	var b2 := actor("balarama", "under+-2.6,1.4", {"face": 1})
	var n2 := actor("nanda", "left+3,0.6", {"face": 1})
	var y2 := actor("yasoda", "left+2.2,1.4", {"face": 1})
	var g1 := actor("gopi_a", "left+4,1.8", {"face": 1})
	var g2 := actor("gopi_b", "right+-3,1.4", {"face": -1})
	var ge2 := actor("gopa_elder", "right+-2,0.4", {"face": -1})
	var sd := actor("sridama", "right+-4,0.2", {"face": -1})
	var st := actor("stoka", "right+-4.6,1.6", {"face": -1})
	var herd: Array = []
	for i in 5:
		herd.append(actor("cow" if i % 2 == 0 else "cow_brown", "front+%d,%d" % [i * 2 - 4, 1], {"face": 1}))
	p = me("front+0.6,0")
	await cam("hill", 14.0, 0.01)
	sfx("thunder")
	shake(0.4)
	await narrate("At the foot of Govardhana, Kṛṣṇa — seven years old — walks up to the hill, as if He were going to pick a flower.")
	await cam(k2, 7.0, 1.0)
	await say(k2, "Hold on, Govardhana. Today you become an umbrella.", "mischief")
	pose(k2, "lift")
	sfx("rumble")
	shake(0.8)
	await narrate("He slips one hand under the great hill — and lifts it. The way a child lifts a mushroom out of the grass.")
	await _lift(hill, k2, 3.0)
	fx("dust", "under", {"amount": 60, "radius": 6.0})
	fx("light", k2.head_position() + Vector3(0, 1.0, 0), {"amount": 20})
	music("victory")
	await cam(Vector3(0, 2.6, 0.5), 15.0, 1.5)
	await caption("Giridhārī — the lifter of the hill.", 3.0)
	await say(k2, "Mother! Father! Everyone of Vraja — come under! Bring the cows, the carts, everything. Don't be afraid — this hill won't fall. I'm holding it. Your rescue was arranged long ago.", "happy")
	music("kirtan")
	walk_all([[n2, "under+-2,0.6"], [y2, "under+-1.2,1.4"], [g1, "under+-3,1.8"], [g2, "under+2.4,1.6"], [ge2, "under+3,0.4"], [sd, "under+1.8,0.4"], [st, "under+3.4,1.8"]])
	await play_game("herd", {"animal": "calf", "count": 3, "pen": "under", "objective": "Lead the calves in under the hill, out of the hail"})
	for i in herd.size():
		go(herd[i], "under+%f,%f" % [-4.0 + i * 2.0, -0.6 + (i % 2) * 0.8])
	await narrate("Under the hill it is dry. The rain drums on the stone above like a thousand drums, but not a drop gets through.")
	stop(rain2)
	var rain_edge := fx("rain", "front+0,2", {"amount": 200, "radius": 14.0})

	# Propping it up
	await say(sd, "Everyone! Get your herding sticks! We'll help hold it up!", "happy")
	await narrate("The cowherd boys wedge their long sticks against the underside of the hill, straining with all their might, absolutely sure they are helping.")
	pose(sd, "hold")
	pose(st, "hold")
	await walk(p, "under+1,1")
	pose(p, "hold")
	var h := await play_game("hold", {"title": "Prop up Govardhana!", "hint": "Hold your stick steady against the rock — don't let it slip!", "seconds": 10.0, "difficulty": 0.5, "icon": "keep_stone"})
	pose(p, "idle")
	face(k2, p)
	expr(k2, "mischief")
	var q := await ask(k2, "{name}! Thank goodness you came — My arm was getting SO tired. …Who's really holding it up, do you think?", [
		{"text": "Us, of course! Look at my stick!", "aff": {"sakha": 2}, "reply": "Ha! Yes, you. Don't let go now — if you let go, it might fall!", "reply_expr": "laugh"},
		{"text": "You are. We're just leaning on our sticks.", "prema": 1, "reply": "Shh. Don't tell Śrīdāmā. He's so proud of his stick.", "reply_expr": "mischief"},
		{"text": "Both of us. Your hand and our love.", "prema": 2, "reply": "Now that's the real answer. Love holds up more than hills.", "reply_expr": "bliss"},
	])
	set_flag("govardhana_stick", q)

	# Seven days
	await caption("The first day.", 2.0)
	await say(y2, "Gopāla, You haven't eaten anything. Here — a little butter…", "worried")
	await say(k2, "Mother, I'm not hungry, truly. Feed the little ones. I'm happy just looking at all of you.", "smile")
	var d1 := await ask("", "Kṛṣṇa won't eat. What can you give Him instead?", [
		{"text": "Sing Him a song about the cows.", "aff": {"cows": 1}, "prema": 1},
		{"text": "Tell Him the story of the fire He swallowed.", "aff": {"sakha": 1}},
		{"text": "Just sit at His feet and look at Him.", "prema": 1},
	])
	await say(k2, ["Moo-oo! That's My favourite song. Again!", "And then I opened My mouth like THIS… careful, I'll drop the hill laughing!", "You're looking at Me the way the calves do. I like it."][d1], "happy")
	await caption("The third day.", 2.0)
	await narrate("Nobody is hungry. Nobody is tired. Nobody even feels the cold. All of Vraja simply sits and gazes at Him — His smile, His raised arm, His little finger under the mountain — and the days go by like moments.")
	await quiz(k2, "{name}, riddle! What's bigger than this hill, but fits inside a cowherd's heart?", ["The sky", "Mother Yaśodā's love", "Balarāma's appetite"], 1,
		"Right! Mother's love. It even fits inside Me.",
		"Ha! Close — but it's Mother Yaśodā's love. Look at her — she hasn't blinked in three days.")
	emote(y2, "love")
	await caption("The fifth day.", 2.0)
	await say(k2, "{name}, come closer. Can I ask you something?", "calm")
	var d5 := await ask(k2, "If I set this hill down right now — would you be afraid?", [
		{"text": "Not if You're here.", "prema": 1, "reply": "Then you understand the whole secret of Vraja.", "reply_expr": "bliss"},
		{"text": "Yes! Please don't!", "aff": {"elders": 1}, "reply": "Don't worry. I'd never drop anything you love.", "reply_expr": "smile"},
		{"text": "I'd catch it with my stick.", "aff": {"sakha": 1}, "reply": "My brave {sakha}! I believe you'd try.", "reply_expr": "laugh"},
	])
	await caption("The seventh day.", 2.0)
	await cam("hill", 16.0, 1.5)
	await narrate("Far above, Indra has watched for seven days as his storms broke against one child's hand. At last he understands. His pride is gone. He calls back his clouds.")
	stop(rain_edge)
	ambience("rain_loop", false)
	ambience("wind_loop", false)
	await time("morning", 2.0)
	mood("gold")
	music("victory")
	await say(k2, "It's over! The wind has stopped, the rivers are going down. Everyone come out — take your cows, your carts, your children. Slowly!", "happy")
	walk_all([[n2, "left+3,0.6"], [y2, "front+-1.4,0.6"], [g1, "left+4,1.8"], [g2, "right+-3,1.4"], [ge2, "right+-2,0.4"], [sd, "front+2.4,0.6"], [st, "front+3,1.4"], [p, "front+0.6,0.6"]])
	for i in herd.size():
		go(herd[i], "front+%d,%d" % [i * 2 - 4, 1])
	await wait(0.6)
	await narrate("And while everyone watches, Kṛṣṇa sets Govardhana back down exactly where it was, as gently as a mother laying down a sleeping child.")
	await _lift(hill, k2, 2.5, true)
	pose(k2, "idle")
	sfx("rumble", 0.4)

	# Celebration
	await cam("under+0,2", 10.0, 1.0)
	walk_all([[y2, k2.global_position + Vector3(-0.8, 0, 0.5)], [n2, k2.global_position + Vector3(-1.6, 0, 0.2)], [b2, k2.global_position + Vector3(0.9, 0, 0.6)]], true)
	pose(y2, "hug")
	await narrate("Then everyone rushes to Him: some embrace Him, some bow at His feet. The gopīs bless Him with yogurt and unbroken barley. Mother Yaśodā, Mother Rohiṇī, Nanda and Balarāma hold Him and bless Him with tears in their eyes.")
	sfx("conch")
	flower_rain(6.0)
	await narrate("In the sky the demigods blow conches, beat drums and shower flowers, and the heavenly singers sing of the boy who held up a hill.")
	pose(y2, "idle")
	await walk(p, k2.global_position + Vector3(1.1, 0, 1.0))
	face(k2, p)
	await narrate("Kṛṣṇa bends down and picks up a small smooth stone that fell from the hill — warm, as if it had been sitting in the sun, not the storm.")
	keepsake("stone")
	await say(k2, "For you. A piece of My umbrella. If you're ever afraid, hold it and remember these seven days.", "smile")
	var last := await ask(k2, "So — shall we go back to the cows?", [
		{"text": "Yes! The cows have been waiting a whole week!", "aff": {"cows": 1}},
		{"text": "First, let Mother Yaśodā feed You!", "aff": {"elders": 1}, "prema": 1},
	])
	if last == 1:
		await say(y2, "Seven days without a crumb! Come home this instant, Giridhārī.", "happy")
	await narrate("Soon Kṛṣṇa is herding cows with His friends as if nothing had happened — and the gopīs go home singing about the day He lifted the hill.")
	remember("For seven days the sky fell, and a seven-year-old boy held up Govardhana with one hand. We propped it with our sticks. He let us think we were helping.")
	await close_card()


## Lift the hill over Kṛṣṇa's raised hand (or set it back home).
func _lift(hill: Node3D, k: Figure, dur: float, down := false) -> void:
	var to := _hill_home
	if not down:
		# The hill is the illustrated Govardhana card (or, without art, a mesh).
		# Rest the bottom of its earthy underside on Kṛṣṇa's raised hand.
		var mi := hill as MeshInstance3D
		var aabb: AABB = mi.get_aabb() if mi else AABB(Vector3(-30, -5.6, 0), Vector3(60, 33.75, 0))
		var hand_y := k.global_position.y + k.height_m() * 1.3
		var pos := Vector3(k.global_position.x, hand_y - 0.05 - aabb.position.y * LIFT_SCALE, k.global_position.z - 0.25)
		to = Transform3D(Basis().scaled(Vector3.ONE * LIFT_SCALE), pos)
	if Game.fast():
		hill.transform = to
		return
	var tw := create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(hill, "transform", to, dur)
	await tw.finished
