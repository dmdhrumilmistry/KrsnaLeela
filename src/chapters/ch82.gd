extends Leela
## SB 10.82 - Kurukṣetra: Kṛṣṇa and Balarāma meet the people of Vṛndāvana.
## Reads: Game.keepsakes, flag "message_to_krsna" ("come_home"/"we_are_well"/"silent_love"), flag "krsna_left".

const INFO := {
	"remembrance": "The sun went dark at noon, and when it came back, so did He - standing in front of me, saying my name.",
}

const KEEP_LINES := {
	"rope": "the rope that was two fingers too short",
	"feather": "the peacock feather you picked up for Me",
	"flute": "the flute you once held for Me while I tied My dhotī",
	"ball": "the ball you threw that went into the Yamunā",
	"stone": "the little smooth stone you gave Me for luck",
}


func play() -> void:
	await open_card("Kurukṣetra. The sun will go dark at noon. All of Vraja has walked for weeks to be here.")
	await scene("kurukshetra", {"time": "morning", "music": "story", "mood": "warm"})
	var nanda := actor("nanda", "center+-1,0", {"state": "walk"})
	var yas := actor("yasoda", "center+0.6,0.4", {"state": "walk"})
	var roh := actor("rohini", "center+1.6,0", {"state": "walk"})
	var sri := actor("sridama", "center+-2.4,0.8", {"state": "walk"})
	var ga := actor("gopi_a", "left+1,0", {"state": "walk"})
	var gb := actor("gopi_b", "left+2.2,0.4", {"state": "walk"})
	var p := me("front+0,-1")
	await cam("center", 9.0, 0.01)
	await narrate("Months of walking in bullock carts. Dust on every face. Yaśodā has not slept; her eyes keep searching every passing chariot, though she knows the Yadu camp is far on the other side of the great plain.")
	await say(sri, "Look at the crowds! Kings from every land, sages in every colour of robe. All here for the eclipse. And somewhere among them… the Yadus.", "surprised")
	if flag("krsna_left"):
		await say(nanda, "Our Kṛṣṇa left us when {name} was still small. It's been years, and still - I can see Him at every turn of the road.", "sad")
	await say(yas, "{name}, my child, hold my hand. The crowd is big and I don't want to lose even one more of mine.", "worried")
	await walk(p, "center+0.6,0.4")
	await time("noon", 1.0)
	mood("sorrow")
	await narrate("At the middle of the day, the sun goes black. A ring of fire hangs in a dark sky. Birds fall silent. The people of Kurukṣetra bow in the water of the sacred lake, and give gifts, and chant.")
	sfx("temple_bell")
	var c := await ask(nanda, "In the dark, Nanda squeezes your shoulder. \"What shall we ask for, {name}?\"", [
		{"text": "To see Kṛṣṇa again.", "aff": {"sakha": 1}, "prema": 1, "reply": "That is what my heart is asking too.", "reply_expr": "sad"},
		{"text": "For everyone here to be well.", "aff": {"elders": 1}, "reply": "A true child of Vraja.", "reply_expr": "smile"},
		{"text": "Nothing. Just to be here.", "aff": {"forest": 1}, "prema": 1, "reply": "Quiet and full. Yes.", "reply_expr": "bliss"},
	])
	mood("warm")
	await narrate("Light returns - and with it, a sound: horses, drums, conches. A column of chariots coming across the plain, with banners of gold. From one chariot a figure stands, dark as a monsoon cloud, with a yellow cloth, and a garland of forest flowers.")
	await cam("yadu_camp", 9.0, 1.5)
	var k := actor("krsna_prince", "yadu_camp", {"state": "idle"})
	var b := actor("balarama_prince", "yadu_camp+-1.8,0.2", {"state": "idle"})
	await say(ga, "Kṛṣṇa…", "cry")
	# The seek game: find Him in the crowd
	remove(k)
	remove(b)
	await narrate("The crowd closes in. A hundred chariots, thousands of people. In all that dust, where is He?")
	var r := await play_game("seek", {"who": "krsna_prince", "spots": ["camp", "pond", "yadu_camp", "left", "right"], "hint_lines": ["Maybe near the camps.", "He loves water - try the pond.", "Look where the Yadus gather.", "Could He be at the edge of the crowd?", "Try the other side."]})
	k = actor("krsna_prince", "yadu_camp+0,0", {"state": "idle"})
	b = actor("balarama_prince", "yadu_camp+-1.8,0.2", {"state": "idle"})
	await cam("yadu_camp", 8.0, 0.8)
	# Nanda and Yaśodā
	await walk_all([[nanda, "yadu_camp+-1,1"], [yas, "yadu_camp+0.6,1.2"], [roh, "yadu_camp+-2.8,1.1"]], true)
	face(k, yas)
	face(b, roh)
	await say(yas, "My Gopāla.", "cry")
	pose(k, "idle")
	await walk(k, "yadu_camp+0.4,1.2", true)
	pose(k, "hug")
	pose(yas, "hug")
	await say(k, "Ma. Mā! I came as soon as I could.", "cry")
	await narrate("The King of Dvārakā falls at His mother's feet, and she lifts Him as she did when He was a baby, and holds Him to her chest so tightly that there is no room left for any royal robe between them. Tears wet her blouse; tears wet His crown.")
	pose(roh, "hug")
	await say(b, "Mother Rohiṇī! Bābā! It is Dāū. I have not forgotten.", "happy")
	await walk(nanda, "yadu_camp+-1.4,0.6")
	await say(nanda, "My boys. My two boys. Look at you - big kings. And still our sons.", "bliss")
	await say(k, "Bābā, forgive Us for being so long away. We were busy with kings and wars - but We were never gone.", "sad")
	# The gopīs
	await narrate("Behind them, at a short distance, stand the gopīs. They do not run. They do not speak. Years of waiting settle on their faces like a sunrise.")
	await walk(ga, "yadu_camp+2.2,1")
	face(k, ga)
	await say(ga, "(She says nothing. Her eyes say it all.)", "bliss")
	await narrate("Kṛṣṇa glances at them, and the gopīs glance back. They take Him in through their eyes, then through their hearts, and then embrace Him there, where no one can ever separate them again.")
	var d := await ask("", "Everyone around you is silent. What do you do?", [
		{"text": "Hold back and let them have their moment.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "Run to Kṛṣṇa!", "aff": {"sakha": 1}},
		{"text": "Stand by Yaśodā and keep her hand.", "aff": {"elders": 1}},
	])
	# Krsna finds the player
	await narrate("And then, over His mother's shoulder, Kṛṣṇa's eyes fall on you. His face changes. He smiles the smile that is only ever for one person at a time.")
	await walk(p, "yadu_camp+1.2,1.4")
	face(k, p)
	face(p, k)
	await cam(k, 5.0, 1.2)
	await say(k, "{name}.", "smile")
	await say(k, "You have grown. You were up to My elbow. Look at you now.", "happy")
	var heard := false
	for id in KEEP_LINES:
		if Game.keepsakes.has(id):
			await say(k, "I remember so many things. You gave Me " + KEEP_LINES[id] + " - do you still have it?", "mischief")
			heard = true
			break
	if not heard:
		await say(k, "I remember how you used to follow Me through the tall grass, quiet as a calf, and never once give Me away to Mother.", "mischief")
	var e := await ask(k, "I want to ask you something only an old friend could ask: are you happy, {name}?", [
		{"text": "Yes, because I live in Vraja, where You were.", "aff": {"elders": 1}, "prema": 1, "reply": "Then I am happy too. Vraja is where My heart stays.", "reply_expr": "bliss"},
		{"text": "I missed You every single day.", "aff": {"gopi": 1}, "prema": 1, "reply": "I know. I felt it in Dvārakā: a sweet, quiet pull, like a flute from far away.", "reply_expr": "bliss"},
		{"text": "I was angry that You left.", "aff": {"sakha": 1}, "reply": "You may be. I will not argue. I left to do what must be done, but I never left My heart.", "reply_expr": "sad"},
	])
	if flag("message_to_krsna", "") == "come_home":
		await say(k, "And you sent Me a message once: 'come home'. I heard you. I'm here, aren't I? For a while, at least.", "smile")
	elif flag("message_to_krsna", "") == "we_are_well":
		await say(k, "You sent word that you were all well. It was the best news I had that year, even though it made Me miss you more.", "smile")
	elif flag("message_to_krsna", "") == "silent_love":
		await say(k, "You sent Me no words at all, just your silence. I could hear every bit of it.", "bliss")
	var f := await ask(k, "Now tell Me: when you remember Me, what do you see first?", [
		{"text": "The way You laughed with butter on Your face.", "aff": {"sakha": 1}, "prema": 1, "reply": "Ha! Mother still says I never washed it off.", "reply_expr": "laugh"},
		{"text": "The way You looked at the cows when You played.", "aff": {"cows": 1}, "prema": 1, "reply": "They are my best friends. Take care of them for Me.", "reply_expr": "smile"},
		{"text": "The flute in the dusk.", "aff": {"forest": 1}, "prema": 1, "reply": "I still play it, you know. Every evening. Very softly.", "reply_expr": "bliss"},
	])
	var ok := await quiz(k, "A riddle, like old times: what grows bigger the more you give it away, and never runs out?", ["Love", "Butter", "A river", "A story"], 0,
		"Love. You have not changed.", "Love, {name}! Butter is close, but it runs out, I have checked.")
	await say(k, "Come. Sit between Mother and Me, and tell Me everything: how is the calf with the white forehead? Does Sridama still lose at wrestling? Is the Yamunā still blue?", "happy")
	pose(p, "sit")
	await say(p, "(You sit, and begin. It takes a very long time, and no one is in a hurry.)", "smile")
	set_flag("met_krsna_kurukshetra")
	prema(1)
	remember("At Kurukṣetra, in the dust of a thousand chariots, Kṛṣṇa found me. He said my name, and asked if I was happy, and I told Him everything.")
	await close_card()
