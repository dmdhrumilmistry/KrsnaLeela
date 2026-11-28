extends Leela
## SB 10.28 - Kṛṣṇa rescues Nanda Mahārāja from the abode of Varuṇa.
## Read: https://vedabase.io/en/library/sb/10/28/

const INFO := {
	"remembrance": "Nanda Baba went into the river before dawn and did not come up. Kṛṣṇa went down after him, all the way to the bottom of the sea.",
}


func play() -> void:
	await open_card("Ekādaśī. Nanda Mahārāja has fasted all day, and the night is almost over.")
	await scene("yamuna", {"time": "night", "music": "vraja_evening", "mood": "moon"})
	var n := actor("nanda", "bank+1,0.6", {"face": -1})
	var ge := actor("gopa_elder", "bank+3,1", {"face": -1, "name": "Sunanda"})
	var p := me("bank+2,2")
	await cam("bank+1,0.5", 7.0, 0.01)
	await narrate("Nanda Mahārāja has kept the Ekādaśī fast - no food, not even water, the whole of the eleventh day of the moon. He must break it on the twelfth, and to do that, he must first bathe.")
	await narrate("But very little of the night is left. So he walks down to the Yamunā in the dark, before the proper hour - at a time the scriptures say is not auspicious for bathing.")
	await say(n, "{name}, you came to hold my lamp? Good child. Wait here; I'll be quick.", "smile")
	var c := await ask(n, "", [
		{"text": "Baba, isn't it too early to bathe?", "aff": {"elders": 1}, "reply": "It is a little early. But the fast must be broken on time. Don't worry.", "reply_expr": "smile"},
		{"text": "I'll hold the lamp high so you can see.", "aff": {"elders": 1}, "reply": "Bless you.", "reply_expr": "smile"},
	])
	await walk(n, "shallows")
	sfx("splash", 0.6)
	await narrate("He wades in up to his chest and dips under the water…")
	await wait(0.6)
	shake(0.15)
	sfx("splash")
	fx("splash", "shallows", {"amount": 40})
	await vanish(n, 0.4)
	await narrate("…and does not come up.")
	sfx("heartbeat")
	await wait(0.8)
	await say(ge, "Nanda? NANDA!", "worried")
	await narrate("A servant of Varuṇa, the lord of the waters, has seized him for bathing at the forbidden hour and dragged him away to his master's kingdom under the sea.")

	# Searching at dawn
	await time("dawn", 2.0)
	music("danger")
	var g1 := actor("gopa_elder", "left+3,1", {"face": 1, "name": "Cowherd"})
	var g2 := actor("gopi_elder", "left+2,1.8", {"face": 1})
	await narrate("By dawn the whole village is on the riverbank, calling his name.")
	var r := await play_game("gather", {"label": "clue", "icon": "question", "count": 3, "objective": "Search the riverbank for Nanda",
		"spots": ["ghat+0.6,0.6", "kadamba+0.6,1.4", "right+-3,0.6"],
		"on_pick": func(i):
			await narrate(["His towel, still folded on the steps.", "His sandals under the kadamba tree, side by side.", "Nothing. Only ripples, and a heron staring at the water."][i - 1])})
	await say(ge, "Kṛṣṇa! Balarāma! Your father is gone - the river has taken him!", "cry")
	var k := actor("krsna", "right", {"face": -1})
	var b := actor("balarama", "right+0.8,0.6", {"face": -1})
	await walk(k, "bank+1.6,0.8", true)
	await narrate("Kṛṣṇa comes running. He looks at the water for one moment, and He knows exactly what has happened and where His father is.")
	face(k, p)
	var t := await ask(k, "{name}. Don't cry. I'm going to fetch him. Will you wait here and keep everyone calm?", [
		{"text": "Yes. Go - bring Baba home.", "aff": {"elders": 1}, "prema": 1, "reply": "Before the sun clears the trees. Promise.", "reply_expr": "calm"},
		{"text": "Let me come with You!", "aff": {"sakha": 1}, "reply": "Not this time - you'd need gills. Hold Mother Yaśodā's hand for Me.", "reply_expr": "smile"},
	])
	await walk(k, "shallows")
	fx("light", "shallows", {"amount": 30})
	sfx("splash")
	await vanish(k, 0.6)

	# Varuṇa's court
	await scene("yamuna", {"time": "night", "music": "dvaraka", "mood": "teal", "vision": true, "seed": 59})
	stage.set_water_dark(0.6)
	var va := actor("king", "bank+0,0.4", {"face": 1, "name": "Varuṇa, lord of the waters", "glow": true})
	var nn := actor("nanda", "bank+-2.4,0.8", {"face": 1, "state": "sit"})
	var k2 := actor("krsna", "left+3,1", {"face": 1, "glow": true})
	await cam("bank+-1,0.6", 7.0, 0.01)
	fx("fireflies", "bank", {"amount": 40, "color": Color(0.6, 0.9, 1.0)})
	await narrate("Deep beneath the waves, in the shining palace of Varuṇa, Kṛṣṇa walks in. Varuṇa sees Him and almost drops his crown.")
	await walk(k2, "bank+-1.2,0.6")
	pose(va, "bow")
	await say(va, "Today my life has become complete - the Lord Himself has come to my house! Whoever takes shelter of Your feet crosses this whole ocean of birth and death.", "bliss")
	await say(va, "One of my servants, a foolish one, didn't know his duty and brought Your father here. Please forgive us. Govinda, You love Your father - take him home.", "worried")
	pose(va, "idle")
	await walk(nn, k2.global_position + Vector3(-0.8, 0, 0.4))
	pose(k2, "hug")
	await say(nn, "My son! You came all the way down here - for me?", "cry")
	pose(k2, "idle")

	# Back home
	await scene("yamuna", {"time": "morning", "music": "victory", "mood": "gold"})
	var n3 := actor("nanda", "bank+0.6,0.6", {"face": 1})
	var k3 := actor("krsna", "bank+1.6,0.4", {"face": -1})
	var y3 := actor("yasoda", "bank+-0.6,1.2", {"face": 1})
	var g3 := actor("gopa_elder", "bank+3,1.4", {"face": -1, "name": "Sunanda"})
	var g4 := actor("gopa_elder", "bank+3.8,0.4", {"face": -1, "name": "Cowherd"})
	p = me("bank+2,2.2")
	await cam("bank+1,0.8", 7.5, 0.01)
	fx("splash", "shallows", {"amount": 30})
	await narrate("Before the sun clears the trees, Kṛṣṇa walks out of the river leading His father by the hand. Both of them perfectly dry.")
	pose(y3, "hug")
	await say(n3, "Brothers, you should have seen it! Palaces under the sea, gold and jewels everywhere. And the great Varuṇa - king of all the waters - bowing to my boy, folding his hands like a servant!", "surprised")
	pose(y3, "idle")
	await say(g3, "Then He really is the Supreme Lord.", "surprised")
	await say(g4, "If even Varuṇa bows to Him - do you think He might show us His own world? The place He really comes from?", "bliss")
	var w := await ask(g4, "{name}, what do you think His world looks like?", [
		{"text": "Like Vṛndāvana - only more so.", "aff": {"forest": 1}, "prema": 1},
		{"text": "Full of light, and no one ever gets old.", "aff": {"elders": 1}},
		{"text": "Wherever He is, that's His world.", "prema": 2},
	])
	await narrate("Kṛṣṇa hears their wish. He thinks: people wander up and down through so many worlds, chasing what they want, and never know where they are really going. Let My people see.")

	# Brahma-hrada
	await say(k3, "Come. All of you. To the lake called Brahma-hrada.", "calm")
	await scene("yamuna", {"time": "dawn", "music": "story", "mood": "violet", "seed": 53})
	var k4 := actor("krsna", "bank+0,0.6", {"face": 1})
	var n4 := actor("nanda", "bank+-1.4,1.2", {"face": 1})
	var g5 := actor("gopa_elder", "bank+1.6,1.2", {"face": -1, "name": "Sunanda"})
	p = me("bank+0.8,2.2")
	await cam("bank+0,1", 7.0, 0.01)
	await narrate("At the lake, He asks them to go under the water. One by one they dip beneath the surface…")
	var d := await ask("", "The water is dark and still. It's your turn.", [
		{"text": "Hold your breath and go under.", "prema": 1},
		{"text": "Take Kṛṣṇa's hand first.", "aff": {"sakha": 1}, "prema": 1},
	])
	sfx("splash")
	flash(Color(1, 0.97, 0.9))
	await scene("heaven", {"time": "noon", "music": "kirtan", "mood": "gold", "vision": true})
	var kk := actor("krsna", "lotus", {"face": 1, "glow": true, "scale": 1.3})
	for i in 4:
		actor("demigod", "lotus+%d,%f" % [(i - 2) * 2 + (1 if i >= 2 else -1), 1.6 + (i % 2) * 0.6], {"face": kk, "state": "pray", "name": "The Vedas"})
	fx("light", "lotus", {"amount": 60})
	fx("sparkle", "center", {"amount": 80, "radius": 6.0})
	await cam("lotus", 8.0, 0.01)
	await narrate("They come up - and they are not in the lake. They are standing in a world beyond all darkness: unlimited, conscious, eternal light, a place sages glimpse only in their deepest meditation.")
	await narrate("And in the middle of it - Kṛṣṇa. Their own Kṛṣṇa. The Vedas themselves, in person, stand around Him singing His praises.")
	await caption("The abode of the Absolute.", 3.0)

	await scene("yamuna", {"time": "morning", "music": "vraja_day", "mood": "gold", "seed": 53})
	var k5 := actor("krsna", "bank+0.4,0.6", {"face": -1})
	var n5 := actor("nanda", "bank+-1.6,1.2", {"face": 1})
	p = me("bank+1.4,1.8")
	face(p, k5)
	face(k5, p)
	await cam("bank+0.5,1", 6.5, 0.01)
	await narrate("And then they are standing in the lake again, dripping, blinking at each other, with Kṛṣṇa grinning at them from the bank.")
	await say(n5, "Did… did we all see that?", "surprised")
	var q := await ask(k5, "{name}! So? Which is better - that place, or Vṛndāvana?", [
		{"text": "Vṛndāvana. It has cows. And You get muddy.", "aff": {"cows": 1}, "prema": 2, "reply": "That's the right answer! Even I prefer it here. Up there, nobody steals butter.", "reply_expr": "laugh"},
		{"text": "That place! It was so beautiful!", "aff": {"elders": 1}, "reply": "It was, wasn't it? But look around - the river, the hill, Mother waiting with breakfast. You'll see.", "reply_expr": "smile"},
		{"text": "They're the same place, aren't they?", "prema": 2, "reply": "Shh. You weren't supposed to notice that.", "reply_expr": "mischief"},
	])
	set_flag("saw_spiritual_world")
	await quiz(k5, "Riddle! Why did Varuṇa's servant take Father?", ["He was hungry", "Father bathed at a forbidden hour", "He wanted to meet Me"], 1,
		"Right - too early, before the proper hour. But you know what? If he hadn't, Father wouldn't have seen a king bow to his naughty son.",
		"It was because he bathed at the forbidden hour, before dawn. Though… maybe the servant secretly wanted to meet Me too.")
	remember("Nanda Baba went into the river in the dark and didn't come up. Kṛṣṇa went down to the bottom of the sea and brought him back. Then He showed us His own world - and asked me if I liked Vṛndāvana better.")
	await close_card()
