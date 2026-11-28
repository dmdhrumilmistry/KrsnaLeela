extends Leela
## SB 10.21 - The gopīs glorify the song of Kṛṣṇa's flute (Veṇu-gīta).
## Read: https://vedabase.io/en/library/sb/10/21/

const INFO := {
	"remembrance": "The cows forgot to chew. The river forgot to flow. I forgot what I was doing - and that was the best part.",
}


func play() -> void:
	await open_card("An autumn morning. Somewhere in the forest, a bamboo flute begins to play.")
	if gopi():
		await _at_home()
	else:
		await _in_pasture()
	await _evening()


# A gopī hears the flute from the village and the girls sing of it together.
func _at_home() -> void:
	await scene("vrindavan", {"time": "morning", "music": "flute_call", "mood": "warm"})
	var ga := actor("gopi_a", "churn+0.6,0.4", {"face": 1, "state": "churn"})
	var gb := actor("gopi_b", "tulasi+1,0.2", {"face": -1})
	var gc := actor("gopi_c", "neighbour+0,1", {"face": -1, "state": "carry"})
	var p := me("courtyard+1.4,0.8")
	await cam("courtyard", 7.5, 0.01)
	await narrate("Kṛṣṇa has gone to the forest with Balarāma, the cowherd boys and the cows. The village is quiet, the work is waiting… and then, very faint, from far away - the flute.")
	sfx("chime", 0.5)
	fx("notes", "path_east", {"amount": 12})
	await narrate("The churning stops. The water pot is set down. Nobody says why.")
	pose(ga, "idle")
	await say(gb, "Sakhī… do you hear it?", "bliss")
	await say(ga, "I was going to say something about Him - and now I've forgotten what. Every time I start, He comes into my mind and my words run away.", "bliss")
	var c := await ask(gb, "{name}, you tell us. What does He look like, out there right now?", [
		{"text": "A peacock feather on His head, blue flowers at His ears…", "aff": {"gopi": 1}, "reply": "…and a garland swinging, and His yellow cloth like gold. Yes. Yes.", "reply_expr": "bliss"},
		{"text": "Walking ahead of the cows, leaving little footprints.", "aff": {"cows": 1}, "reply": "Footprints the earth will treasure. I'd like to be the dust He walks on.", "reply_expr": "bliss"},
		{"text": "Like a dancer on a stage, with the boys all around Him.", "aff": {"sakha": 1}, "reply": "And they sing His glories while He plays. Lucky, lucky boys.", "reply_expr": "smile"},
	])
	await walk(gc, "courtyard+-1,0.6")
	pose(gc, "idle")
	await say(gc, "And that flute - just a piece of bamboo! What did it do to deserve His lips? We'd give anything for that.", "mischief")
	await say(ga, "Its mother the river must be so proud - her lotuses standing up like hair on end. And the bamboo trees are weeping honey for joy.", "happy")
	await narrate("The girls hold one another and take turns, each telling what the flute does to the world.")
	var spots := {
		"cow": {"at": "cowshed+-1,1", "label": "Watch the cows", "icon": "aff_cows"},
		"river": {"at": "riverside+0,2", "label": "Look toward the river", "icon": "lotus"},
		"sky": {"at": "yard_right+2,0", "label": "Look at the sky", "icon": "sun"},
		"hill": {"at": "path_west+2,0", "label": "Look toward Govardhana", "icon": "star"},
	}
	var lines := {
		"cow": [gb, "Look at the cows left behind in the shed - ears straight up, drinking the sound. The calves stand with milk still in their mouths, forgetting to swallow. Their eyes are full of tears."],
		"river": [ga, "Even the Yamunā has stopped. She's curled into whirlpools, holding out lotuses in her waves, trying to touch His feet."],
		"sky": [gc, "See that one small cloud? It followed Him all the way to the forest just to hold its shade over His head, sprinkling tiny drops like flowers."],
		"hill": [gb, "And Govardhana gives Him everything - water, grass, caves, fruit. The hill is shivering with happiness, you can see the grass standing up."],
	}
	await explore_all("Look where the flute is reaching", spots, func(id):
		var l: Array = lines[id]
		await say(l[0], l[1], "bliss"))
	var sing := await ask("", "Your sakhīs look at you. It's your turn to say something.", [
		{"text": "\"The birds sit with their eyes shut, like sages, listening.\"", "aff": {"forest": 1}, "prema": 1},
		{"text": "\"Even the deer go to Him and just stare.\"", "aff": {"forest": 1}},
		{"text": "Say nothing. Just listen - you can't speak either.", "aff": {"gopi": 1}, "prema": 1},
	])
	if sing == 2:
		await say(gc, "You see? She's gone. The flute has taken another one.", "laugh")
	await narrate("You try to hum the tune you heard. It is hard - it keeps changing, like water.")
	var r := await play_game("echo", {"title": "Hum the flute's song", "rounds": 3, "start_len": 3})
	await say(ga, "That's it - that's the call He plays for the cows! You've stolen it from the wind.", "happy")
	await narrate("All morning they talk of nothing else, and the work somehow does itself.")


# A gopa is in the pasture and sees the world answer the flute.
func _in_pasture() -> void:
	await scene("pasture", {"time": "morning", "music": "flute_call", "mood": "warm"})
	var k := actor("krsna", "kadamba+1.2,0.6", {"face": 1, "state": "flute"})
	var b := actor("balarama", "kadamba+2.6,1.2", {"face": -1})
	var sd := actor("sridama", "meadow+1,1.2", {"face": -1})
	var cows: Array = []
	for i in 4:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 3, (i % 2) * 2 - 1], {"state": "graze"}))
	var calf := actor("calf", "herd+-1,2.2", {"state": "graze"})
	var pk := actor("peacock", "rock+0,0.8", {"face": -1})
	var p := me("meadow+2.6,2")
	await cam("meadow+-1,0", 9.0, 0.01)
	await narrate("Autumn in the forest: the lakes are clear and smell of lotuses, bees and birds hum in every bush. Kṛṣṇa leans against the kadamba, and lifts His flute to His lips.")
	fx("notes", k.head_position(), {"amount": 20})
	sfx("chime", 0.5)
	await narrate("And everything - everything - stops to listen.")
	for cw in cows:
		pose(cw, "idle")
		face(cw, k)
	pose(calf, "idle")
	face(calf, k)
	pose(pk, "dance")
	sfx("peacock")
	await say(sd, "{name}, look at the herd!", "surprised")
	var spots := {
		"cows": {"at": cows[1], "label": "Look at the cows", "icon": "aff_cows"},
		"calf": {"at": calf, "label": "Look at the calf", "icon": "aff_cows"},
		"river": {"at": "riverbank+2,1", "label": "Look at the river", "icon": "lotus"},
		"sky": {"at": "far_right+-1,2", "label": "Look up at the cloud", "icon": "sun"},
	}
	var lines := {
		"cows": "The cows have stopped chewing. Grass hangs from their mouths. Their ears point straight up, as if they were drinking the music through them.",
		"calf": "The calf stands frozen at her mother's udder, milk still in her mouth. Her big eyes are wet, and she does not swallow.",
		"river": "The river has stopped running. It turns in slow circles, pushing lotuses toward Kṛṣṇa's feet with its little waves.",
		"sky": "A single cloud has moved over Kṛṣṇa like an umbrella and drops a mist of tiny cool drops on Him - the way a friend fans a friend.",
	}
	await explore_all("See what the flute does", spots, func(id):
		await narrate(lines[id]))
	await narrate("A family of deer steps out of the trees - the does and the bucks - and stands looking at Kṛṣṇa, not afraid at all. The birds sit in the branches with their eyes closed.")
	pose(k, "idle")
	face(k, p)
	var c := await ask(k, "{name}! Why are you standing like a painted picture? Has the flute got you too?", [
		{"text": "It's got everyone - even the river!", "aff": {"forest": 1}, "reply": "The river is My friend. She always stops to say hello.", "reply_expr": "smile"},
		{"text": "Teach me to play like that!", "aff": {"sakha": 1}, "reply": "All right. But the secret isn't the fingers - it's who you're calling. Watch the lotus pads.", "reply_expr": "mischief"},
		{"text": "I wish I were that flute.", "prema": 1, "reply": "Ha! The flute is empty inside - that's why I can play it. Be empty of yourself, and see what happens.", "reply_expr": "calm"},
	])
	await say(k, "Repeat after Me. If you get it right, the cows will come.", "mischief")
	var r := await play_game("echo", {"title": "Kṛṣṇa's flute lesson", "rounds": 4, "start_len": 3})
	if r.get("score", 1.0) >= 0.5:
		sfx("cow_moo")
		for cw in cows:
			go(cw, p.global_position + Vector3(randf_range(-2, 2), 0, randf_range(-1, 1)))
		await say(k, "Look - they came to you! Even Dhavalī, who ignores everyone.", "happy")
	else:
		await say(k, "The cows are… confused. But the crows liked it!", "laugh")
	await narrate("Then Govardhana Hill sends its gifts: cool water in the rocks, soft grass for the cows, a cave for shade, wild fruit for the boys. The trees are dripping sap, as if weeping for joy.")
	await say(b, "Even the hill loves Him. Look how it gives - like a devotee.", "smile")


# Both paths meet at dusk, when the herd comes home.
func _evening() -> void:
	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	var k := actor("krsna", "gate+-1,0", {"face": -1, "state": "flute"})
	var b := actor("balarama", "gate+0.2,0.9", {"face": -1})
	var sd := actor("sridama", "gate+1.2,-0.4", {"face": -1})
	var ga := actor("gopi_a", "yard_right+-0.6,-0.4", {"face": 1})
	var gb := actor("gopi_b", "yard_right+-1.6,0.4", {"face": 1})
	for i in 3:
		actor("cow" if i % 2 == 0 else "cow_brown", "pen_gate+%d,%d" % [i * 2 - 2, -1], {"face": -1})
	var p := me("yard_right+1.4,0.8" if gopi() else "gate+-0.4,-0.9")
	await cam("yard_right+3,0", 9.0, 0.01)
	fx("dust", "gate", {"amount": 30})
	sfx("cow_bell")
	await narrate("At dusk the herd comes home in a cloud of golden dust. The flute is still playing.")
	emote(ga, "love")
	await say(ga, "Lucky are the eyes that see this. What else are eyes for?", "bliss")
	pose(k, "idle")
	await walk(k, p.global_position + Vector3(1.0, 0, 0.3))
	face(k, p)
	face(p, k)
	if gopi():
		await say(k, "{name}! I heard someone in the village was humming My cow-call all morning. The wind told Me.", "mischief")
	else:
		await say(k, "{name}, you followed every note today. Your ears were as tall as Dhavalī's.", "mischief")
	await narrate("From His waistband He pulls out a little bamboo flute - rough, uneven, still smelling of the forest.")
	var c := await ask(k, "I cut it this afternoon from the bamboo by the river. It mostly squeaks. Will you take it?", [
		{"text": "I'll keep it forever.", "prema": 1, "reply": "Then whenever you blow it, I'll hear. Even if I'm very far away.", "reply_expr": "calm"},
		{"text": "Only if You teach me to play it properly!", "aff": {"sakha": 1}, "reply": "Deal. Lesson one: don't blow so hard you scare the calves.", "reply_expr": "laugh"},
		{"text": "Will it ever sound like Yours?", "aff": {"forest": 1}, "reply": "No flute sounds like Mine. But yours will sound like you - and I'll know it anywhere.", "reply_expr": "smile"},
	])
	keepsake("flute")
	set_flag("has_flute_from_krsna")
	sfx("chime")
	fx("sparkle", p.head_position(), {"amount": 20})
	await narrate("You put it to your lips. It squeaks. Kṛṣṇa laughs so hard He has to lean on Balarāma, and somewhere in the pen a calf moos back.")
	remember("The flute made the cows forget to chew and the river forget to flow. That evening Kṛṣṇa gave me a little bamboo flute of my own. It mostly squeaks.")
	await close_card()
