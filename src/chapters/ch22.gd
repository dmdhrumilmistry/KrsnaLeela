extends Leela
## SB 10.22 - Kṛṣṇa steals the garments of the unmarried gopīs; the trees'
## generosity. Told with modesty: only heads above water, and the weight of the
## scene is on the gopīs' surrender and Kṛṣṇa's promise.
## Read: https://vedabase.io/en/library/sb/10/22/

const INFO := {
	"remembrance": "A whole winter month of cold dawns and plain rice, for one promise from a boy in a kadamba tree.",
}


func play() -> void:
	await open_card("Mārgaśīrṣa, the first month of winter. Before sunrise, a line of girls walks to the river, singing.")
	if gopi():
		await _vow_gopi()
	else:
		await _vow_gopa()
	await _trees()


# ---------------------------------------------------------------------------
# The gopī keeps the vow with her friends.
func _vow_gopi() -> void:
	await scene("yamuna", {"time": "dawn", "music": "vraja_morning", "mood": "teal"})
	var ga := actor("gopi_a", "bank+-1.2,1.0", {"face": 1})
	var gb := actor("gopi_b", "bank+0.2,1.4", {"face": -1})
	var gc := actor("gopi_c", "bank+1.4,0.8", {"face": -1})
	var p := me("bank+-0.4,2.4")
	await cam("bank+0,1", 7.5, 0.01)
	await narrate("For this whole month the unmarried girls of Vraja keep a vow. They eat only plain rice and dal cooked without spices. Every morning before sunrise they take each other's hands, call each other by name, and walk to the Yamunā singing about Kṛṣṇa.")
	await say(ga, "{name}, come - hold my hand, it's freezing! Sing loud and you won't feel it.", "happy")
	var r := await play_game("rhythm", {"title": "Singing to the river", "hint": "Keep the dawn song steady as you walk.", "music": "kirtan", "beats": 16, "icon": "music", "lanes": 1})
	await narrate("On the riverbank they shape a little goddess out of wet sand - Kātyāyanī, the Lord's own energy, whom the elders also call Durgā.")
	await say(gb, "You make her face, {name}. You have the steadiest hands.", "smile")
	await play_game("trace", {"title": "Shape the goddess from river sand", "shape": "lotus"})
	await say(gc, "Now flowers - fresh ones, with the dew still on them.", "smile")
	await play_game("gather", {"label": "flower", "icon": "item_flower", "count": 4, "objective": "Gather flowers for Kātyāyanī",
		"spots": ["kadamba+1,1.2", "left+3,0", "ghat+1,1.6", "right+-3,0.4"]})
	item("flower", 1)
	await narrate("They offer sandalwood, lamps, fruit, fresh leaves, incense and garlands. Then each girl joins her palms and whispers the same prayer.")
	await say(ga, "Mother Kātyāyanī, please - make the son of Nanda my husband.", "bliss", {"name": "The gopīs"})
	var pr := await ask("", "It is your turn to pray.", [
		{"text": "\"Mother, give me Nanda's son. Nothing else.\"", "prema": 1, "aff": {"gopi": 1}},
		{"text": "\"Let me serve Him every day of my life.\"", "prema": 1},
		{"text": "Pray silently, eyes closed, thinking only of Him.", "aff": {"gopi": 1}, "prema": 1},
	])
	set_flag("katyayani_vow")
	await caption("Thirty cold dawns. Thirty plain meals. One prayer.", 3.0)

	# The last day
	await scene("yamuna", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var heads: Array = []
	var xs := [-1.6, -0.2, 1.2, 2.6]
	var rigs := ["gopi_a", "gopi_b", "gopi_c", Game.player_rig()]
	for i in 4:
		var f := actor(rigs[i], Vector3(xs[i], 0, -3.2 - (i % 2) * 0.5), {"snap": false, "face": -1})
		_sink(f)
		heads.append(f)
	player = heads[3]
	player.display_name = pname()
	await cam(Vector3(-1.0, 1.2, -2.0), 9.5, 0.01)
	fx("splash", Vector3(0.5, -0.2, -3.2), {"amount": 20})
	sfx("splash")
	await narrate("On the last morning of the vow the girls leave their clothes folded on the bank, as always, and play in the river, splashing and singing about Kṛṣṇa.")
	var k := actor("krsna", Vector3(-4.2, 2.8, -0.6), {"snap": false, "state": "sit", "face": 1})  # on a low branch of the kadamba
	k.set_alpha(0.0)
	await appear(k, 0.6)
	sfx("laugh_child")
	await narrate("Then someone laughs from above. Up in the kadamba tree sits Kṛṣṇa - and over His shoulder, every one of their clothes.")
	var hg: Figure = heads[0]
	await say(hg, "Kṛṣṇa!", "surprised")
	await say(k, "Good morning! You all look so tired from your vow. I'm not joking - come and take your clothes. One at a time, or all together, as you like.", "mischief")
	await narrate("The girls burst into giggles - and stay exactly where they are, up to their necks in the cold water, shivering.")
	var reply := await ask("", "What do you call out to Him?", [
		{"text": "\"Dear son of Nanda, we're freezing! Please give them back!\"", "aff": {"gopi": 1}},
		{"text": "\"We are Your servants. We'll do whatever You say.\"", "prema": 2},
		{"text": "\"Give them back or we'll tell the king!\"", "aff": {"elders": 1}},
	])
	if reply == 2:
		await say(k, "The king? Go ahead! I'm not afraid of any king.", "laugh")
	else:
		await say(k, "My servants? Then do as I say.", "smile")
	await say(k, "If you really are Mine, come with a smile and each take her own. Otherwise - I'll just keep them.", "mischief")
	await narrate("This is His test. Not of their bodies - of their hearts: will they give up everything, even their shyness, for Him?")
	await cam(Vector3(-4.5, 6.5, -3.0), 9.0, 1.4)  # look up at the tree and sky, away from the water
	await caption("They did as He asked.", 2.5)
	await narrate("Kṛṣṇa told them gently that bathing unclothed during a sacred vow was a small fault toward the gods; to set it right, they should bow with joined palms raised above their heads. They bowed, and He gave each girl back her cloth, pleased with their simple love.")

	# The promise
	await scene("yamuna", {"time": "morning", "music": "flute_call", "mood": "gold"})
	var k2 := actor("krsna", "kadamba+1,0.6", {"face": 1})
	var g1 := actor("gopi_a", "bank+1,0.6", {"face": -1})
	var g2 := actor("gopi_b", "bank+2,1.2", {"face": -1})
	var g3 := actor("gopi_c", "bank+0.4,1.6", {"face": -1})
	var p2 := me("bank+1.6,2.2")
	face(p2, k2)
	await cam("bank+0,1", 7.0, 0.01)
	await narrate("Dressed again, the girls still do not leave. They stand on the bank, looking at Him shyly, unable to go.")
	await say(k2, "I know why you worshiped Kātyāyanī all month. I know what you prayed for.", "calm")
	await say(k2, "A heart given to Me can never be lost to anything smaller - the way roasted grain can never sprout again. Go home now. Your wish is granted. When autumn comes, you'll spend the nights with Me.", "smile")
	fx("sparkle", k2.head_position(), {"amount": 30})
	sfx("chime")
	var c := await ask(k2, "{name}, you made the goddess's face. Was the month very hard?", [
		{"text": "Every dawn was cold. Every dawn was worth it.", "prema": 1, "reply": "I felt each one. I was counting them too.", "reply_expr": "calm"},
		{"text": "Not hard at all - we sang the whole way.", "aff": {"gopi": 1}, "reply": "I know. I heard you every morning from My bed. Mother had to tell Me to stop humming.", "reply_expr": "mischief"},
		{"text": "Will autumn really come?", "prema": 1, "reply": "Autumn always comes. And I keep My promises.", "reply_expr": "smile"},
	])
	await narrate("The girls walk home slowly, glancing back at every step, thinking of nothing but His feet.")


func _sink(f: Figure) -> void:
	# Only heads above the water.
	var pos := f.global_position
	pos.y = -0.35 - f.height_m() * 0.7
	f.global_position = pos


# ---------------------------------------------------------------------------
# The gopa helps the girls and keeps the cows while the vow ends.
func _vow_gopa() -> void:
	await scene("vrindavan", {"time": "dawn", "music": "vraja_morning", "mood": "teal"})
	var ga := actor("gopi_a", "yard_left+1,0", {"face": 1})
	var gb := actor("gopi_b", "yard_left+2,0.6", {"face": 1})
	var gc := actor("gopi_c", "yard_left+0,0.8", {"face": 1})
	var p := me("door+1.6,1.4")
	await cam("courtyard+-2,0.5", 8.0, 0.01)
	await narrate("All this month you have woken in the dark to the same sound: the unmarried girls of the village walking hand in hand to the Yamunā, calling each other by name, singing about Kṛṣṇa.")
	await narrate("They are keeping a vow to the goddess Kātyāyanī: plain unspiced rice and dal, a bath in the icy river before sunrise, and worship of a little goddess shaped from sand.")
	await walk(p, "yard_left+2,1.8")
	await say(gb, "{name}! You're up. Will you help us? We need fresh flowers before the sun is up - the ones with dew still on them.", "smile")
	var h := await ask("", "", [
		{"text": "Of course! I know where the best jasmine grows.", "aff": {"gopi": 1}},
		{"text": "What are you praying for, anyway?", "aff": {"elders": 1}},
	])
	if h == 1:
		await say(ga, "That's between us and the goddess. …All right - we're praying for the son of Nanda. Now go, before you make us blush!", "mischief")
	await play_game("gather", {"label": "flower", "icon": "item_flower", "count": 4, "objective": "Gather dewy flowers for the girls' worship",
		"spots": ["tulasi+0.6,0.8", "neighbour+1,1", "twin_trees+-1,0", "path_west+2,0"]})
	await say(gc, "Thank you, little brother of Vraja. The goddess will smile on you too.", "happy")
	await narrate("Every morning for thirty mornings you bring them flowers. Every morning you hear them singing all the way down to the river.")
	await caption("The last day of the month.", 2.5)

	await scene("pasture", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "meadow+-1,0.4", {"face": 1})
	var sd := actor("sridama", "meadow+1.6,1", {"face": -1})
	for i in 4:
		actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 2, (i % 2) * 2 - 1], {"state": "graze"})
	actor("calf", "herd+0,2", {"state": "graze"})
	p = me("meadow+0.4,1.8")
	face(p, k)
	await cam("meadow", 8.0, 0.01)
	await say(k, "{name}, today the girls' vow ends. I have a promise to keep down at the river.", "mischief")
	await say(k, "Will you stay here and mind the herd? Some things belong only to the ones who asked for them.", "calm")
	var c := await ask(k, "", [
		{"text": "Go - I'll keep every cow right here.", "aff": {"cows": 1}, "prema": 1, "reply": "I knew I could trust you. Not one tail out of place!", "reply_expr": "happy"},
		{"text": "Can't I come?", "aff": {"sakha": 1}, "reply": "Not this time. This is the girls' day. You'll have plenty of your own, I promise.", "reply_expr": "smile"},
	])
	await walk(k, "path_west", true)
	remove(k)
	await narrate("You sit with the herd. Far off, from the direction of the river, you hear splashing - then laughter - then the girls' voices calling out, half scolding, half delighted.")
	var w := await ask("", "The calves are restless at the noise.", [
		{"text": "Play your flute to calm them.", "aff": {"cows": 1}},
		{"text": "Count the cows, twice, to be sure.", "aff": {"cows": 1}},
		{"text": "Lie in the grass and wonder what He promised.", "prema": 1},
	])
	if w == 0 and flag("has_flute_from_krsna"):
		await narrate("You blow the little bamboo flute He gave you. It squeaks. The calves, used to this by now, settle down.")
	await play_game("count", {"animal": "cow", "total": 6, "question": "How many cows came past the rock?"})
	await narrate("Later, the girls come up the path from the river, walking slowly, looking back at every step. Their faces are shining as if the sun had risen inside them.")
	var g1 := actor("gopi_b", "path_west+1,0", {"face": 1})
	await walk(g1, "meadow+-1.2,1.4")
	face(g1, p)
	await say(g1, "{name}… the vow is finished. He knew what we prayed for, all along. And He promised - when autumn comes.", "bliss")
	await walk(g1, "path_east")
	remove(g1)
	var k2 := actor("krsna", "path_west", {"face": 1})
	await walk(k2, "meadow+-0.6,1.2")
	face(k2, p)
	await say(k2, "Every cow still here? You're a better cowherd than Me. Today, that's true.", "smile")


# ---------------------------------------------------------------------------
# Later in the summer: the boys rest under a tree and Kṛṣṇa praises the trees.
func _trees() -> void:
	await caption("Some time later, on a hot day far from the village…", 2.6)
	await scene("forest", {"time": "noon", "music": "forest", "mood": "warm", "seed": 111})
	var k := actor("krsna", "clearing+-0.6,-0.6", {"face": 1, "state": "idle"})
	var b := actor("balarama", "clearing+-1.8,-0.8", {"face": 1, "state": "sit"})
	var sd := actor("sridama", "clearing+1.2,0", {"face": -1, "state": "sit"})
	var sb := actor("subala", "clearing+1.8,-1", {"face": -1, "state": "sit"})
	var st := actor("stoka", "clearing+0.6,1", {"face": -1, "state": "sit"})
	var p := me("clearing+-1.2,1.2")
	if not gopi():
		pose(p, "sit")
	await cam("clearing", 7.0, 0.01)
	if gopi():
		await narrate("You have come out to the far pasture with a water jar for the boys. The sun is fierce; they have all crowded into the shade of one big spreading tree.")
	else:
		await narrate("The boys have taken the cows far from Vṛndāvana. The sun is fierce; they all crowd into the shade of one great spreading tree.")
	await say(k, "Stoka-kṛṣṇa, Aṁśu, Śrīdāmā, Subala, Arjuna, Viśāla, Vṛṣabha, Ojasvī, Devaprastha, Varūthapa - look up! Look at this tree.", "smile")
	await say(k, "Wind, rain, heat and frost - it bears them all, and still it shelters us. Its leaves, flowers, fruit, shade, roots, bark, wood, sap, even its ash - all of it is for others. No one who comes to a tree goes away empty-handed.", "calm")
	await say(k, "That's a life worth living. Whatever we have - our breath, our wealth, our cleverness, our words - should be for the good of others.", "calm")
	var c := await ask(k, "{name}, if you were a tree, what would you give?", [
		{"text": "Shade - for tired cowherds.", "aff": {"sakha": 1}, "reply": "Then I'll always nap under you.", "reply_expr": "happy"},
		{"text": "Fruit - sweet ones, for everybody.", "aff": {"forest": 1}, "reply": "And I'd steal the first one, of course.", "reply_expr": "mischief"},
		{"text": "Flowers - for Your garland.", "aff": {"gopi": 1}, "prema": 1, "reply": "Then I'd wear you every day.", "reply_expr": "smile"},
		{"text": "Wood - even if it meant being cut.", "prema": 1, "reply": "That's the hardest gift. Only a real friend gives that one.", "reply_expr": "calm"},
	])
	await quiz(k, "So - who does a tree turn away?", ["Thieves", "No one", "People who don't say thank you"], 1,
		"No one! Not even the woodcutter. Be like that.",
		"No one at all! A tree even shades the woodcutter. Be like that.")
	await narrate("Then they drive the cows down to the Yamunā, let them drink the sweet clear water, and drink too. And then - all at once - every boy remembers how hungry he is.")
	await say(st, "Kṛṣṇa… Balarāma… we're STARVING.", "sad")
	await say(k, "Starving? Hm. I have an idea…", "mischief")
	remember(g("Thirty mornings I picked flowers for the girls' vow, then kept the herd while Kṛṣṇa kept His promise at the river.", "Thirty cold dawns at the river, praying to Kātyāyanī - and Kṛṣṇa in the kadamba tree, promising us the autumn."))
	await close_card()
