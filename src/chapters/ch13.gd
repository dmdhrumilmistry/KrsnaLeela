extends Leela
## SB 10.13 — The Stealing of the Boys and Calves by Brahmā.
## Read: https://vedabase.io/en/library/sb/10/13/
## The player is one of the stolen children: the year in Vraja is seen as a
## dream, in which Kṛṣṇa — wearing the player's own face — goes home in their
## place.

const INFO := {
	"remembrance": "For a whole year He went home in my place, and my mother loved me more than ever. I only learned it in a dream.",
}


func play() -> void:
	await open_card("A picnic on the sandbank. Kṛṣṇa sits in the middle like the heart of a lotus. Then the calves wander off — and Lord Brahmā decides to play a trick.")
	await scene("yamuna", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "bank+0,0.4", {"state": "sit", "face": 1})
	var sri := actor("sridama", "bank+-1.6,0.8", {"state": "sit", "face": 1})
	var sub := actor("subala", "bank+1.6,0.8", {"state": "sit", "face": -1})
	var st := actor("stoka", "bank+-1,1.8", {"state": "sit", "face": 1, "name": "Stoka-kṛṣṇa"})
	var p := me("bank+1,1.9", {"state": "sit", "face": -1})
	var cfs := [actor("calf", "kadamba+0.6,0.8", {"state": "graze"}), actor("calf", "kadamba+-1,1.4", {"state": "graze"}), actor("calf", "ghat+0.4,0.6", {"state": "graze"})]
	await cam("bank", 6.5, 0.01)
	await say(k, "Look at this place! Soft clean sand, lotuses smelling sweet, birds singing — this is where we eat today.", "happy")
	await narrate("The calves drink from the river and munch fresh grass. The boys sit in a ring around Kṛṣṇa — like petals around the heart of a lotus — each one wriggling to sit where He'll look at them.")
	await narrate("Their plates are leaves, flowers, strips of bark, flat stones. Kṛṣṇa's flute is tucked in His belt, His horn and stick beside Him, and in His fingers He holds a lump of yogurt-rice with a bit of fruit pickle.")
	await say(sri, "Ugh, Subala's mother sent bitter gourd again!", "mischief")
	await say(sub, "Trade you for your sweet?", "happy")
	pose(sub, "laugh")
	face(k, p)
	var c := await ask(k, "{name}, what did your mother pack? Trade with Me?", [
		{"text": "My sweet for a bite of Your yogurt-rice!", "aff": {"sakha": 1}, "prema": 1, "reply": "Done! …Mm. Your mother makes the best sweets in Vraja. Don't tell Mine.", "reply_expr": "happy"},
		{"text": "You can have it all, Kṛṣṇa.", "prema": 1, "reply": "All? Then I'll give you something better later. Remember I said that.", "reply_expr": "bliss"},
		{"text": "No way. Last time You ate everything!", "aff": {"sakha": 1}, "reply": "Ha! Then I'll steal it when you aren't looking.", "reply_expr": "mischief"},
	])
	await narrate("High above the clouds, the gods are watching in wonder: the Lord who accepts the offerings of every great sacrifice is sitting in the sand, eating the cowherd boys' leftovers and laughing.")

	# --- the calves wander
	for cf in cfs:
		go(cf, "left+-2,0")
	await wait(0.8)
	pose(st, "idle")
	await say(st, "The calves! Where did the calves go?!", "worried")
	pose(sri, "idle")
	pose(sub, "idle")
	await say(k, "Sit, sit. Keep eating. I'll find them Myself.", "calm")
	await ask(k, "", [
		{"text": "Let me come with You!", "aff": {"sakha": 1}, "reply": "No — eat. I'll be back before you finish that bite.", "reply_expr": "smile"},
		{"text": "All right. I'll save You some.", "prema": 1, "reply": "Save Me the best bit. I'll know if you don't.", "reply_expr": "mischief"},
	])
	pose(k, "idle")
	await narrate("And off He goes into the forest, still holding His lump of yogurt-rice, searching the hills and caves and thickets.")
	await walk(k, "left")
	remove(k)
	for cf in cfs:
		remove(cf)

	# --- Brahmā
	music("")
	await wait(0.6)
	var br := actor("brahma", "far_water+0,0", {"face": 1, "snap": false})
	br.global_position.y = 3.0
	br.set_alpha(0.0)
	await br.fade(0.6, 1.2)
	await narrate("Lord Brahmā, the creator, had watched Kṛṣṇa free everyone from Aghāsura. He couldn't believe a little cowherd boy could do such a thing. \"Let me test Him,\" he thought.")
	flash(Color(1, 1, 1))
	sfx("whoosh")
	mood("violet")
	await say(sub, "{name}? Why is everything so… white…", "surprised")
	var outs := [sri, sub, st, p]
	for f in outs:
		(f as Figure).fade(0.0, 1.5)
	await wait(1.6)
	await caption("…", 2.0)

	# --- the dream-year
	await scene("vrindavan", {"vision": true, "time": "dusk", "music": "flute_call", "mood": "gold"})
	var mom := actor("gopi_elder", "door+1.2,0.6", {"face": 1, "name": "Your mother"})
	var twin := actor(Game.player_rig(), "path_east+-1,0.8", {"face": -1, "name": pname()})
	twin.set_glow(true, Color(0.6, 0.75, 1.0))
	var tc := actor("calf", "path_east+0,1.4", {"face": -1})
	await cam("courtyard+2,1", 9.0, 0.01)
	await narrate("You are dreaming. You know you're dreaming, because you can see yourself — walking home at sunset, with your calf, your stick, your flute, your lunch bag, even the feather in your hair.")
	await walk_all([[twin, "door+2.6,1.2"], [tc, "door+3.6,1.8"]])
	await narrate("Your mother hears your flute and runs out. She holds you, and kisses you, and doesn't want to let go. She has never loved you this much.")
	await walk(mom, "door+2,1")
	pose(mom, "hug")
	pose(twin, "hug")
	await wait(0.8)
	pose(mom, "idle")
	pose(twin, "idle")
	await narrate("Then the dream-you turns its head — and looks straight at you. And winks.")
	face(twin, "front")
	await say(twin, "Shh. Your mother's love is sweet, {name}. I'm keeping your place warm.", "mischief")
	var c2 := await ask(twin, "", [
		{"text": "Kṛṣṇa?! Is that You?", "prema": 1, "reply": "Who else could be you better than Me?", "reply_expr": "happy"},
		{"text": "Give her an extra hug from me.", "aff": {"elders": 1}, "reply": "Every night. Two hugs.", "reply_expr": "bliss"},
		{"text": "Don't eat all my sweets!", "aff": {"sakha": 1}, "reply": "No promises.", "reply_expr": "mischief"},
	])
	await narrate("When the boys and calves vanished, Kṛṣṇa simply became all of them — every boy, every calf, exactly as they were: their bodies and voices, sticks and flutes, ornaments and lunch bags, their names, their habits, their games.")
	await narrate("For one whole year, He went home as each of them. The mothers nursed their boys with overflowing love; the cows licked their calves and fed them. Without knowing why, all Vraja loved its own children as much as it loved Kṛṣṇa.")

	# --- the cows at Govardhana
	await scene("govardhana", {"vision": true, "time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var b := actor("balarama", "foot+-2,1.2", {"face": 1})
	var kk := actor("krsna", "foot+-0.6,1.6", {"face": -1})
	var gm := actor("gopa_elder", "left+2,0.4", {"face": 1, "name": "Cowherd man"})
	await cam("foot", 10.0, 0.01)
	await narrate("Almost a year later, the grown cows are grazing high on Govardhana Hill when they spot their calves far below. They charge down the rocky slope — tails high, milk streaming — and lick and nurse calves far too old for milk.")
	var count := await play_game("count", {"animal": "cow", "total": 7, "rows": 3, "question": "How many cows came charging down the hill?"})
	await say(gm, "Stop, you silly beasts! — Oh. Oh, my son…", "angry")
	pose(gm, "hug")
	await narrate("The cowherd men run after them, angry — but when they reach their own boys, the anger melts. They hug them, smell their heads, and can hardly bear to go back to work.")
	await say(b, "Brother, what is this? Everyone loves these boys the way they love You. Even I do. These aren't gods, or sages… They're all You. Aren't they?", "surprised")
	await say(kk, "Yes, Dāu. Brahmā took the real ones. So I'm all of them.", "smile")

	# --- Brahmā returns
	await scene("yamuna", {"vision": true, "time": "afternoon", "music": "story", "mood": "violet"})
	br = actor("brahma", "front+-2,0", {"face": 1})
	var b1 := actor("sridama", "bank+-1.6,0.8", {"face": -1})
	var b2 := actor("subala", "bank+1.6,0.8", {"face": -1})
	var b3 := actor("stoka", "bank+0,1.6", {"face": -1, "name": "Stoka-kṛṣṇa"})
	var b4 := actor(Game.player_rig(), "bank+1,2.2", {"face": -1, "name": pname()})
	var cc := actor("calf", "kadamba+0.6,0.8", {"state": "graze"})
	await cam("bank", 8.0, 0.01)
	await narrate("By Brahmā's clock, only a moment had passed. He came back — and found Kṛṣṇa playing with the boys and calves, exactly as before.")
	await say(br, "But… they're asleep in my cave. I left them there myself. So which ones are real? These — or those?", "surprised")
	var m := await play_game("memory", {"title": "Brahmā's puzzle", "hint": "Brahmā can't tell the boys apart. Can you match the pairs?", "icons": ["aff_sakha", "aff_cows", "keep_flute", "keep_horn", "keep_feather", "keep_bell"], "seconds": 60})
	await narrate("He tried to puzzle it out until his four heads spun. He had tried to cover the Lord with his own magic — and got covered by it himself, like fog trying to hide the sun.")
	music("kirtan")
	flash(Color(0.7, 0.8, 1.0))
	sfx("conch")
	for f in [b1, b2, b3, b4, cc]:
		(f as Figure).set_tint(Color(0.55, 0.65, 1.0), 1.0)
		(f as Figure).set_glow(true, Color(0.6, 0.75, 1.0))
	fx("stars", "bank", {"amount": 80})
	await narrate("Then every boy and every calf turned blue as a rain cloud, in yellow silk, with four arms holding conch, disc, club and lotus, crowned, jeweled, garlanded with tulasī — and every one of them was being worshipped by all the beings of the universe, by time and nature themselves, and by countless Brahmās.")
	pose(br, "kneel")
	await narrate("Brahmā stood there silent and stiff as a clay doll in front of a village shrine.")
	await wait(0.6)
	for f in [b1, b2, b3, b4, cc]:
		await vanish(f as Figure, 0.3)
	mood("warm")
	await narrate("Then Kṛṣṇa lifted the curtain of His Yogamāyā. Brahmā woke as if from death, and saw — Vṛndāvana. Trees, birds, the river. And one dark cowherd boy, all alone, holding a lump of yogurt-rice, still searching for His calves and His friends.")
	kk = actor("krsna", "bank+0.4,0.4", {"face": -1})
	await walk(br, "bank+-1.2,0.8")
	pose(br, "bow")
	fx("sparkle", br, {"amount": 30, "color": Color(1, 0.85, 0.3)})
	await narrate("Brahmā jumped down from his swan and fell at the boy's feet like a golden rod, washing them with tears. He rose, and fell again, and rose, and fell — and then, trembling, with folded hands, he began to pray.")
	set_flag("brahma_year")
	remember("For a whole year He went home in my place, and my mother loved me more than ever. I only learned it in a dream.")
	await close_card()
