extends Leela
## SB 10.14 - Brahmā's Prayers to Lord Kṛṣṇa.
## Read: https://vedabase.io/en/library/sb/10/14/
## The player, still half in the dream of ch 13, hears Brahmā pray - then
## wakes on the sandbank, where only a moment has passed.

const INFO := {
	"remembrance": "The creator of the universe asked to be born as a blade of grass in Vraja. I was born here already, and didn't even know how lucky I was.",
}


func play() -> void:
	await open_card("The creator of the universe is lying in the sand at a cowherd boy's feet - and he has a lot to say.")
	await scene("yamuna", {"vision": true, "time": "afternoon", "music": "kirtan", "mood": "gold"})
	var k := actor("krsna", "bank+0.4,0.4", {"face": -1})
	var br := actor("brahma", "bank+-1.4,0.9", {"face": 1, "state": "pray"})
	await cam("bank", 6.5, 0.01)
	await narrate("You're still dreaming - or almost awake. Somewhere close by, a deep old voice is praying, and it's shaking with tears.")
	await say(br, "I bow to You - dark as a fresh rain cloud, in cloth bright as lightning, guñjā berries at Your ears, a peacock feather in Your hair, a forest garland - with Your stick and horn and flute tucked under Your arm, and a lump of lunch in Your hand.", "bliss")
	await say(br, "Not even I can measure You. People who give up clever arguing, and simply listen to stories of You with love, win You easily. The clever ones only get tired.", "bliss")
	await say(br, "I tried to fool You with my little magic. I'm a spark trying to dazzle a bonfire. Whole universes drift through the pores of Your body like specks of dust through a window lattice.", "cry")
	await say(br, "Does a mother get angry when her baby kicks her from inside the womb? Then forgive me. I am Your child too.", "cry")
	await say(br, "You are the original Nārāyaṇa. I was born from the lotus that grew from Your navel - and I still didn't recognise You when You stood in front of me holding yogurt-rice.", "bliss")
	await say(br, "How lucky are the cowherds of Vraja! The Absolute Truth is their friend. Their cows and mothers fed You with their own milk. Even we gods, who rule the senses, are fortunate only because their eyes and ears get to drink You in.", "bliss")
	await say(br, "Let me be born anywhere in this forest - even as a blade of grass - so that one day the dust from the feet of these people might fall on me.", "cry")
	await think("A blade of grass… in Vraja… The creator of the universe wants to be grass in my village.")
	var c := await ask("", "If you could be anything in Vraja, what would you be?", [
		{"text": "The dust on the path where He walks.", "prema": 1},
		{"text": "A cow, so He'd call my name every evening.", "aff": {"cows": 1}},
		{"text": "His flute - so I'd always be at His lips.", "aff": {"gopi": 1}},
		{"text": "Exactly what I am. His friend.", "aff": {"sakha": 1}},
	])
	set_flag("vraja_wish", ["dust", "cow", "flute", "friend"][c])
	await say(br, "For people who don't love You, home is a prison and family are chains. For Your people, everything is love. I offer You this whole universe - though it was always Yours. Please, let me go.", "bliss")
	pose(br, "bow")
	await narrate("Brahmā walked around Kṛṣṇa three times, bowed down at His feet, and went back to his own world.")
	await vanish(br, 1.2)
	face(k, "front")
	await narrate("Kṛṣṇa watched him go. Then He looked down at the yogurt-rice still in His hand, and laughed.")

	# --- waking on the sandbank
	await scene("yamuna", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var sri := actor("sridama", "bank+-1.6,0.8", {"state": "sit", "face": 1})
	var sub := actor("subala", "bank+1.6,0.8", {"state": "sit", "face": -1})
	var st := actor("stoka", "bank+-1,1.8", {"state": "sit", "face": 1, "name": "Stoka-kṛṣṇa"})
	var p := me("bank+1,1.9", {"state": "sit", "face": -1})
	k = actor("krsna", "left", {"face": 1})
	var cs := [actor("calf", "left+-1,0.6"), actor("calf", "left+-2,1.2"), actor("calf", "left+-1.6,-0.4")]
	await cam("bank", 7.0, 0.01)
	await narrate("You blink. You're sitting on the sandbank, a half-eaten sweet in your hand. Nothing has changed. The river, the birds, your friends with their mouths full.")
	await walk_all([[k, "bank+0,0.2"], [cs[0], "kadamba+0.6,0.8"], [cs[1], "kadamba+-1,1.4"], [cs[2], "ghat+0.4,0.6"]])
	pose(sri, "cheer")
	await say(sri, "You're back already! That was quick! We haven't eaten a single bite without You. Come, sit, eat!", "happy")
	await narrate("For the boys, a whole year had passed in the blink of an eye.")
	pose(sri, "sit")
	pose(k, "sit")
	face(k, p)
	var c2 := await ask(k, "{name}… how long do you think I was gone?", [
		{"text": "Hardly a moment.", "aff": {"sakha": 1}, "reply": "Hardly a moment. Exactly.", "reply_expr": "smile"},
		{"text": "A whole year. I dreamed it.", "prema": 1, "reply": "Shh. Some dreams are only for you and Me.", "reply_expr": "mischief"},
		{"text": "Long enough for me to nearly eat Your share.", "aff": {"sakha": 1}, "reply": "Nearly! I knew it!", "reply_expr": "happy"},
	])
	if c2 == 1 and flag("brahma_year"):
		await think("He winked. So it wasn't just a dream.")
	await say(k, "I told you I'd give you something better than your sweet. Here - open your hand.", "smile")
	keepsake("sweet")
	emote(p, "love")
	await narrate("In your palm: a little sweet, still warm, that smells exactly like your mother's kitchen - and like something else, something you have no word for.")
	await say(k, "Now - on the way home, there's something I want to show you all.", "mischief")

	# --- the python skin and the walk home
	await scene("forest", {"time": "dusk", "music": "flute_call", "mood": "gold", "seed": 2})
	k = actor("krsna", "clearing+-1,0.6", {"face": 1})
	sri = actor("sridama", "clearing+1,1.2", {"face": 1})
	sub = actor("subala", "clearing+2,0.4", {"face": 1})
	var skin := actor("aghasura_head", "cave", {"face": -1, "scale": 3.4, "state": "defeated"})
	skin.set_tint(Color(0.75, 0.7, 0.6))
	p = me("clearing+0,2.4", {"face": 1})
	await cam("clearing+3,-1", 10.0, 0.01)
	await say(sub, "The python! Kṛṣṇa killed the giant python today and saved us all!", "happy")
	await narrate("Today - they say. They have no idea a year has gone by. And so, a year late, Vraja hears the story of Aghāsura as if it had happened that very morning.")
	await say(k, "{name}, play the way home with Me. Listen - then answer Me on your flute.", "happy")
	pose(k, "flute")
	var e := await play_game("echo", {"title": "The way home", "hint": "Kṛṣṇa plays a little tune on the lotus pads. Play it back to Him!", "rounds": 4, "start_len": 3})
	pose(k, "idle")
	if e.score >= 0.7:
		await say(k, "You're getting good. The cows will start following you instead of Me.", "happy")
		prema(1)
	else:
		await say(k, "Ha! Your flute and My flute are having an argument. They'll make up.", "mischief")

	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	k = actor("krsna", "path_west+3,0.6", {"face": 1, "state": "flute"})
	var g1 := actor("gopi_a", "neighbour+0,1", {"face": -1})
	var g2 := actor("gopi_b", "neighbour2+0,1", {"face": -1})
	var mom := actor("gopi_elder", "door+1,0.8", {"face": 1, "name": "Your mother"})
	p = me("path_west+4.4,1.4", {"face": 1})
	await cam("courtyard+-2,1", 10.0, 0.01)
	await narrate("Kṛṣṇa walks into the cow-pasture of Vraja playing His flute, wearing peacock feathers and forest flowers, and the gopīs come out to drink Him in with their eyes. The boys sing as they walk: \"Yaśodā's son killed the great serpent!\" \"No - Nanda's son did!\"")
	emote(g1, "love")
	emote(g2, "love")
	await walk(p, "door+2.4,1.2")
	pose(mom, "hug")
	pose(p, "hug")
	await narrate("Your mother hugs you at the door. Then she holds you at arm's length and looks at you, puzzled, as if you were someone she loved very much - and yet, somehow, not quite the same.")
	await say(mom, "Strange. All year you've been so… I don't know. Come inside. I made your favourite.", "bliss")
	await ask(mom, "", [
		{"text": "Hug her back, extra tight.", "aff": {"elders": 1}, "reply": "There. That's my {boy}. …Mostly.", "reply_expr": "bliss"},
		{"text": "\"Ma, I had the strangest dream today…\"", "prema": 1, "reply": "Dreams in the middle of the day! Tell me while you eat.", "reply_expr": "smile"},
		{"text": "\"All year? Ma, I only left this morning!\"", "aff": {"sakha": 1}, "reply": "Silly child. Of course you did. Of course…", "reply_expr": "surprised"},
	])
	pose(mom, "idle")
	pose(p, "idle")
	await narrate("King Parīkṣit once asked how the people of Vraja could love Kṛṣṇa, someone else's son, even more than their own. The sage answered: everyone loves their own self most of all, and everything else for the self's sake. And Kṛṣṇa is the Self of every self - the soul of all souls.")
	remember("The creator of the universe asked to be born as a blade of grass in Vraja. I was born here already, and didn't even know how lucky I was.")
	await close_card()
