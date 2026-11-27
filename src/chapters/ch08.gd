extends Leela
## SB 10.8 — Lord Kṛṣṇa Shows the Universal Form Within His Mouth.
## Read: https://vedabase.io/en/library/sb/10/8/
## Garga Muni's secret naming in the cowshed; the brothers crawl, toddle and
## steal butter; the gopīs complain; Kṛṣṇa "eats dirt" and Yaśodā sees the
## cosmos in His mouth.

const INFO := {
	"remembrance": "I kept watch while He stole the butter. When His mother looked into His mouth she saw the whole universe — and then she simply kissed Him.",
}


func play() -> void:
	await open_card("A quiet sage comes to Gokula on a secret errand. And two little boys learn to crawl, walk… and steal.")
	await scene("gokula", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var cf := actor("calf", "cowshed+-1.4,1.2", {"state": "graze", "face": 1})
	actor("cow", "cowshed+0.6,0.4", {"state": "graze", "face": -1})
	var p := me("cowshed+-2.6,1.8", {"face": 1})
	await cam("cowshed", 7.0, 0.01)
	await narrate("You're in the cowshed early, brushing your favourite calf, when you hear voices. Nanda Bābā is bringing someone in here — of all places.")
	var n := actor("nanda", "cowshed+-6,1.2", {"face": 1})
	var gg := actor("garga", "cowshed+-7,0.6", {"face": 1})
	await walk_all([[n, "cowshed+-3.8,1.0"], [gg, "cowshed+-4.8,0.4"]])
	pose(n, "pray")
	await say(n, "Garga Muni, priest of the Yadus! Sages like you only travel to help householders like us. Please — my two boys have not had their naming ceremony. Who better than you?", "bliss")
	await say(gg, "Nanda, I am the Yadu family priest. Everyone knows it. If I name your sons, Kaṁsa will hear, and think: Vasudeva's friend… Devakī's eighth child… He may put it together.", "worried")
	await say(n, "Then do it secretly — here, in the cowshed. Not even my relatives will know.", "calm")
	face(gg, p)
	await say(gg, "Agreed. Though there seems to be a little cowherd here with ears as big as a calf's.", "mischief")
	var c := await ask(gg, "", [
		{"text": "I'll never tell — not even my calf.", "aff": {"elders": 1}, "flag": "garga_secret", "reply": "Good. A secret kept for the Lord is a kind of worship.", "reply_expr": "smile"},
		{"text": "What names will you give them?", "aff": {"elders": 1}, "reply": "Stay and listen. Quietly.", "reply_expr": "smile"},
		{"text": "Could you name my calf too?", "aff": {"cows": 1}, "reply": "Ha! This one? She's fair as moonlight — call her Gaurī.", "reply_expr": "happy"},
	])
	if c == 2:
		set_flag("calf_name", "Gaurī")
		emote(cf, "love")
		sfx("calf_moo", 0.6)
	var ro := actor("rohini", "cowshed+-5,1.8", {"face": 1})
	var y := actor("yasoda", "cowshed+-6,2.2", {"face": 1})
	var br := actor("balarama", "cowshed+-3.4,2.2", {"state": "sit", "scale": 0.55})
	var kb := actor("krsna_baby", "cowshed+-2.6,2.4", {"state": "sit"})
	await narrate("So in the straw and the sweet smell of the cows, with no music and no guests, Garga Muni softly chants and names the two boys.")
	await say(gg, "Rohiṇī's son: He will delight His family — so He is Rāma. He will be very strong — so He is Bala. And He draws two families together, so He is Saṅkarṣaṇa.", "calm")
	face(gg, kb)
	await say(gg, "This one has come in other ages in other colours — white, red and yellow. Now He has come dark. So — Kṛṣṇa. He was once Vasudeva's son too, so some will call Him Vāsudeva.", "bliss")
	expr(n, "surprised")
	await say(gg, "He has more names than I can count, for all the things He will do. He will fill Gokula with joy and carry you all through every danger. In His qualities He is equal to Nārāyaṇa. Raise Him with great care.", "bliss")
	await narrate("Then the sage leaves as quietly as he came, and Nanda stands in the cowshed for a long time, feeling like the luckiest man alive.")

	# --- crawling after the bells
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	y = actor("yasoda", "churn", {"state": "churn", "face": -1})
	ro = actor("rohini", "tulasi+-1.2,0.2", {"face": 1})
	kb = actor("krsna_baby", "courtyard+0.6,1.4", {"state": "crawl", "face": 1})
	br = actor("balarama", "courtyard+1.4,1.8", {"state": "crawl", "scale": 0.55, "face": 1})
	p = me("yard_right+1.2,1.4", {"face": -1})
	await cam("courtyard+1,1", 7.0, 0.01)
	await narrate("Months pass. Now the two brothers crawl all over Gokula, knees muddy, little bells on their ankles going ruṇu-jhuṇu.")
	await narrate("You have bells on your ankles too. And every time you walk, the two of them come crawling after you as fast as they can — sure that the jingling must be their mothers.")
	sfx("cow_bell", 0.4)
	await walk(p, "yard_right+3,1.8")
	go(kb, "yard_right+1.6,1.6")
	await walk(br, "yard_right+2.2,2.2")
	face(p, kb)
	expr(kb, "surprised")
	expr(br, "surprised")
	await narrate("They look up — and it isn't Mother at all. Their faces crumple.")
	await say(kb, "Ma…? MA!", "cry")
	await explore_all("Take each little one back to His mother", {
		"yasoda": {"at": y, "label": "Lead Kṛṣṇa to Yaśodā", "icon": "heart"},
		"rohini": {"at": ro, "label": "Lead Balarāma to Rohiṇī", "icon": "heart"},
	}, func(id):
		if id == "yasoda":
			await walk(kb, "churn+0.8,0.6")
			pose(y, "hug")
			await say(y, "Mud from head to toe! Come here, my muddy one.", "bliss")
			pose(y, "churn")
		else:
			await walk(br, "tulasi+-0.4,0.6")
			pose(ro, "hug")
			await say(ro, "Was the big {boy} too fast for you? There, there.", "bliss")
			pose(ro, "idle"))
	affinity("elders", 1)

	# --- walking, calves' tails
	await caption("A little later, they can walk…", 2.0)
	var cf2 := actor("calf", "yard_right+-1,1.2", {"face": 1})
	kb.teleport("yard_right+-1.8,1.2")
	pose(kb, "idle")
	var g1 := actor("gopi_a", "neighbour+0,1", {"face": 1})
	var g2 := actor("gopi_b", "neighbour+1.2,1.4", {"face": -1})
	await narrate("…and walking means grabbing the calves' tails. The calves take off running, and the boys get dragged through the mud, shrieking with laughter.")
	go(cf2, "yard_right+3,1.6", true)
	await walk(kb, "yard_right+2.2,1.6", true)
	pose(g1, "laugh")
	pose(g2, "laugh")
	await say(g1, "Look at Him go! I've forgotten my pots on the fire — I don't care!", "happy")
	await ask("", "The calf is dragging Kṛṣṇa across the yard!", [
		{"text": "Run and catch the calf!", "aff": {"elders": 1}},
		{"text": "Grab another calf's tail and race Him!", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Laugh with the gopīs.", "aff": {"gopi": 1}},
	])
	pose(g1, "idle")
	pose(g2, "idle")
	await narrate("Yaśodā and Rohiṇī can hardly do any housework anymore. Horns, fire, sharp thorns, dogs, monkeys — everything looks dangerous when your child is two.")
	remove(cf2)

	# --- the butter raid
	await scene("gokula", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	kb = actor("krsna_baby", "yard_left+1,1", {"face": 1})
	br = actor("balarama", "yard_left+0.2,1.4", {"scale": 0.7, "face": 1})
	var gc := actor("gopi_c", "neighbour+0.8,1.2", {"state": "churn", "face": -1, "name": "Gopī Prabhā"})
	p = me("yard_left+2,1.6", {"face": -1})
	await cam("yard_left+1,1", 6.0, 0.01)
	await say(kb, "{name}! Gopī Prabhā's house. She hung her butter from the ceiling so I can't reach. Ha!", "mischief")
	var c2 := await ask(kb, "You keep watch. Will you?", [
		{"text": "Yes! I'll be the lookout.", "aff": {"sakha": 1}, "flag": "butter_lookout", "reply": "Best lookout in Vraja!", "reply_expr": "happy"},
		{"text": "But that's stealing!", "aff": {"elders": 1}, "reply": "Is it stealing if she secretly wants me to take it? Watch her face when she catches me.", "reply_expr": "mischief"},
		{"text": "Only if I get some.", "aff": {"sakha": 1}, "reply": "Partner! Half for you — well, a quarter. Well, a lick.", "reply_expr": "mischief"},
	])
	await play_game("sneak", {"target": "neighbour", "watchers": [gc], "objective": "Sneak to Prabhā's door without being seen", "sight": 4.5})
	await narrate("Inside it's dark — but the jewels on Kṛṣṇa's little body glow like lamps. He turns over a mortar, stacks a plank on it, climbs on Balarāma's shoulders, and pokes a hole in the hanging pot with a stick.")
	sfx("butter_squelch")
	fx("butter", "neighbour", {"amount": 20})
	await narrate("Butter rains down. And from the windows, already waiting, come the monkeys.")
	kb.teleport("neighbour+0.6,1.4")
	br.teleport("neighbour+-0.2,1.6")
	face(kb, p)
	var c3 := await ask(kb, "Who gets the first lump?", [
		{"text": "The monkeys — they look hungriest.", "aff": {"forest": 1}, "reply": "Right! When they're full, they won't tell on us.", "reply_expr": "happy"},
		{"text": "Me! I kept watch!", "aff": {"sakha": 1}, "reply": "Fair! Open wide —", "reply_expr": "happy"},
		{"text": "Your big brother Balarāma.", "aff": {"elders": 1}, "prema": 1, "reply": "Dāu first. Always.", "reply_expr": "bliss"},
	])
	item("butter", 1)
	emote(kb, "butter")
	sfx("pot_break")
	await narrate("When everyone's full, the pot \"accidentally\" breaks. The thieves run.")

	# --- the complaint
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	y = actor("yasoda", "door+0.4,0.8", {"face": 1})
	kb = actor("krsna_baby", "door+1.2,1.0", {"face": 1})
	gc = actor("gopi_c", "door+3,1.2", {"face": -1, "name": "Gopī Prabhā"})
	g1 = actor("gopi_a", "door+3.8,0.6", {"face": -1})
	g2 = actor("gopi_b", "door+4.4,1.6", {"face": -1})
	p = me("door+2.4,2.4", {"face": -1})
	await cam("door+2,1", 7.0, 0.01)
	await say(gc, "Yaśodā! Your son lets our calves loose before milking time — and when we shout, He just smiles!", "angry")
	await say(g1, "He steals our yogurt and feeds it to the monkeys. If there's nothing to steal, He pinches our babies and runs away!", "angry")
	await say(g2, "He knows which pot has what inside, just by looking. In the dark, His jewels light the way. And when we catch Him, He calls US the thieves!", "angry")
	expr(kb, "worried")
	await narrate("Kṛṣṇa stands beside His mother with such a frightened, innocent face — big wet eyes, lip trembling — that the gopīs forget every word they came to say. They just stand there, gazing at Him.")
	expr(gc, "bliss")
	expr(g1, "bliss")
	await say(y, "And did any of you actually see Him do it?", "mischief")
	var c4 := await ask(y, "{name}? Were you anywhere near Prabhā's house today?", [
		{"text": "I kept watch for Him. I'm sorry, Ma.", "aff": {"elders": 1}, "prema": 1, "reply": "Honest child. …Was the butter good, at least?", "reply_expr": "mischief"},
		{"text": "Me? I was with the cows all day.", "aff": {"sakha": 1}, "reply": "Then why is there butter on your nose?", "reply_expr": "mischief"},
		{"text": "It was the monkeys, Ma. Definitely the monkeys.", "aff": {"forest": 1}, "reply": "The monkeys. Of course.", "reply_expr": "smile"},
	])
	pose(g1, "laugh")
	await narrate("Yaśodā only smiles. She can't bring herself to scold Him. And the gopīs go home secretly hoping He'll come again tomorrow.")

	# --- the mouthful of earth
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	kb = actor("krsna_baby", "yard_right+0.4,1.2", {"state": "sit", "face": -1})
	br = actor("balarama", "yard_right+1.6,1.6", {"scale": 0.7, "face": -1})
	var sri := actor("sridama", "yard_right+2.4,0.8", {"scale": 0.8, "face": -1})
	p = me("yard_right+3,2", {"face": -1})
	await cam("yard_right+1,1", 7.0, 0.01)
	await narrate("Another day, the children are playing in the dirt. Kṛṣṇa picks up a little handful of earth — and pops it in His mouth.")
	await say(sri, "He ate dirt! I'm telling Mother Yaśodā!", "surprised")
	await say(br, "Me too. He shouldn't eat dirt.", "calm")
	var c5 := await ask("", "Śrīdāmā and Balarāma run to tell. Kṛṣṇa looks at you.", [
		{"text": "Run with them — \"He ate dirt, Ma!\"", "aff": {"elders": 1}, "flag": "dirt_tattle"},
		{"text": "Stay with Kṛṣṇa.", "aff": {"sakha": 1}},
	])
	y = actor("yasoda", "yard_right+-3,1", {"face": 1})
	await walk(y, "yard_right+-0.6,1.2", true)
	pose(y, "hold")
	await say(y, "Naughty boy! Why are you eating dirt? Your friends say so — and your own brother!", "angry")
	await say(kb, "Ma, I didn't! They're lying!", "sad")
	face(kb, p)
	var c6 := await ask(kb, "{name} — tell her I didn't!", [
		{"text": "He didn't, Ma! …Probably.", "aff": {"sakha": 1}, "reply": "See? See?", "reply_expr": "happy"},
		{"text": "I can't lie to your mother, Kṛṣṇa.", "aff": {"elders": 1}, "reply": "Hmph. Then I'll prove it myself.", "reply_expr": "mischief"},
		{"text": "Just show her your mouth.", "prema": 1, "reply": "…All right. You asked for it.", "reply_expr": "mischief"},
	])
	await say(kb, "If you don't believe me, look! Look in my mouth!", "mischief")
	await say(y, "Open. Wide.", "angry")

	music("")
	flash(Color(0.6, 0.7, 1.0))
	mood("violet")
	fx("stars", kb.head_position(), {"amount": 100})
	sfx("sparkle")
	expr(y, "surprised")
	await caption("Sky. Every direction. Mountains, islands, oceans. The earth, wind and fire. The moon and stars.", 3.0)
	await caption("Time itself. Every mind, every body, every world — and in it, Vraja… and herself, holding her little boy, looking into His mouth.", 3.5)
	await think("I can't see what she sees. But I can see it shining in her eyes.")
	await say(y, "Is this a dream? A trick? Some power of my child…? Whoever You are, I bow to You — You who are beyond all thinking.", "surprised")
	await narrate("Then the Lord's sweet power, Yogamāyā, covers it all over like a soft cloth. Yaśodā forgets. She only sees her son, with a little dirt on His lip, and she pulls Him onto her lap.")
	mood("warm")
	music("vraja_evening")
	pose(y, "hug")
	expr(y, "bliss")
	await say(y, "My boy. My little dark boy.", "bliss")
	await walk(kb, "yard_right+1.6,1.4")
	face(kb, p)
	var ok := await quiz(kb, "Hey, {name}. That sage in the cowshed — he said I came in other colours before. Which ones?", ["White, red and yellow", "Green, blue and gold", "Only dark, always"], 0,
		"White, red and yellow! You do have ears like a calf.",
		"White, red and yellow — but dark is my favourite.")
	keepsake("pot")
	await narrate("Sages say that long ago Nanda and Yaśodā were Droṇa and Dharā, who begged Lord Brahmā for one thing only: to love the Lord as their own child. Now they had their wish — and no one in all the worlds was luckier.")
	remember("I kept watch while He stole the butter. When His mother looked into His mouth she saw the whole universe — and then she simply kissed Him.")
	await close_card()
