extends Leela
## SB 10.36 — The slaying of Ariṣṭa, the bull demon; Nārada tells Kaṁsa the
## truth, and Kaṁsa sends Akrūra.
## Read: https://vedabase.io/en/library/sb/10/36/

const INFO := {
	"remembrance": "A bull as big as a hill charged into the village, and Kṛṣṇa waited for him with His arm on a friend's shoulder.",
}


func play() -> void:
	await open_card("Evening in Vraja. The ground starts to shake — something enormous is coming.")
	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	var y := actor("yasoda", "churn", {"face": 1})
	var ga := actor("gopi_a", "neighbour+0,1", {"face": 1})
	var gb := actor("gopi_b", "tulasi+1,0.4", {"face": -1})
	var cows: Array = []
	for i in 4:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "cowshed+%f,%f" % [-i * 1.6, (i % 2) * 1.4], {"face": -1}))
	var k := actor("krsna", "yard_right+1,0", {"face": -1})
	var sd := actor("sridama", "yard_right+2,0.6", {"face": -1})
	var p := me("courtyard+1.6,1.2")
	await cam("courtyard+2,0", 9.0, 0.01)
	await narrate("The cows are home, the lamps are being lit. Then — a bellow so deep it rattles the pots on the shelves.")
	sfx("rumble")
	shake(0.5)
	music("danger")
	mood("crimson")
	var ar := actor("arista", "gate", {"face": -1, "scale": 1.6})
	fx("dust", "gate", {"amount": 60, "radius": 3.0})
	await narrate("Through the gate comes a bull — but no bull was ever this big. His hump is like a mountain, and clouds seem to cling around it. His horns are sharp as spears, and his hooves rip up the earth. It is Ariṣṭa, a demon sent by Kaṁsa.")
	pose(ar, "charge")
	for cw in cows:
		pose(cw, "run")
		go(cw, "path_west", true)
	pose(ga, "scared")
	pose(gb, "scared")
	await say(ga, "Govinda! Govinda, save us!", "cry")
	await play_game("dodge", {"hazard": "debris", "seconds": 8.0, "density": 0.5})
	var c := await ask("", "Everyone is running. What do you do?", [
		{"text": "Pull Mother Yaśodā behind the cowshed wall.", "aff": {"elders": 2}},
		{"text": "Run to stand beside Kṛṣṇa.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Herd the frightened calves out of the way.", "aff": {"cows": 2}},
	])
	if c == 0:
		await walk(p, y.global_position + Vector3(0.6, 0, 0.6), true)
		await say(y, "Where's my son? WHERE is my son?", "worried")
	elif c == 1:
		await walk(p, k.global_position + Vector3(-0.8, 0, 0.6), true)
	else:
		await play_game("herd", {"animal": "calf", "count": 2, "pen": "cowshed", "objective": "Get the calves into the shed"})
	await say(k, "Don't be afraid! Stay back, everyone.", "calm")
	face(k, ar)
	await say(k, "You! Fool! Scaring My cows and My people? I'm right here — I'm the one who deals with troublemakers like you.", "angry")
	sfx("drum_dha")
	await narrate("Kṛṣṇa slaps His arms with His palms — CRACK — and the sound makes the demon wild with rage. And then, calmly, Kṛṣṇa rests one arm on Śrīdāmā's shoulder and waits.")
	walk(sd, k.global_position + Vector3(0.6, 0, 0.2))
	await say(sd, "(very quietly) Kṛṣṇa… he's REALLY big.", "worried")
	pose(ar, "charge")
	sfx("rumble")
	await walk(ar, k.global_position + Vector3(2.0, 0, 0), true)
	pose(k, "fight")
	shake(0.6)
	sfx("whoosh")
	await narrate("Ariṣṭa paws the ground, lowers his horns and charges. Kṛṣṇa seizes him by both horns and throws him back eighteen steps — like one elephant shoving another.")
	ar.teleport(k.global_position + Vector3(6.0, 0, 0))
	await narrate("The bull staggers up, sweating, snorting, and charges again.")
	var h := await play_game("hold", {"title": "Hold the gate!", "hint": "Help Śrīdāmā keep the gate shut behind Kṛṣṇa so the cows stay safe!", "seconds": 8.0, "difficulty": 0.6, "icon": "aff_cows"})
	await walk(ar, k.global_position + Vector3(1.6, 0, 0), true)
	shake(0.8)
	sfx("thunder")
	await narrate("This time Kṛṣṇa catches the horns, knocks him down with His foot, and wrings him out like a wet cloth. He pulls off one horn and strikes him with it — until the demon lies still.")
	await liberate(ar, k)
	mood("gold")
	music("victory")
	flower_rain(5.0)
	pose(k, "idle")
	await narrate("The demigods rain flowers. Kṛṣṇa walks back into the village with Balarāma, the gopīs' eyes following Him like bees.")
	await walk(p, k.global_position + Vector3(1.0, 0, 0.8))
	face(k, p)
	var q := await ask(k, "{name}, be honest — was he really a bull?", [
		{"text": "No. Bulls don't have eyes like that.", "aff": {"cows": 1}, "reply": "Right. Our bulls are gentle. That one only wore the shape.", "reply_expr": "calm"},
		{"text": "Whatever he was, You weren't afraid at all.", "prema": 1, "reply": "Why be afraid? I had My arm on Śrīdāmā. Nothing's scary with a friend there.", "reply_expr": "smile"},
		{"text": "Can I keep the other horn?", "aff": {"sakha": 1}, "reply": "Ha! The horn went back where he came from. Use your buffalo horn instead.", "reply_expr": "laugh"},
	])

	# Nārada and Kaṁsa — a vision of Mathurā
	await caption("Far away, in Mathurā…", 2.4)
	await scene("hall", {"time": "night", "music": "mathura", "mood": "crimson", "vision": true})
	var ks := actor("kamsa", "throne", {"face": 1, "state": "sit"})
	var na := actor("narada", "before_throne+2,0.6", {"face": -1})
	await cam("before_throne", 7.0, 0.01)
	await narrate("In Mathurā, in the palace of Kaṁsa, the cruel king, the sage Nārada — who wanders everywhere playing his vīṇā and singing of the Lord — has come to visit.")
	await say(na, "King, you have been deceived. The baby girl you tried to kill was Yaśodā's daughter. Kṛṣṇa is the son of Devakī. And Balarāma is Rohiṇī's son. Vasudeva hid them both with Nanda in Vraja, out of fear of you. They are the ones who killed your demons.", "calm")
	pose(ks, "fight")
	await say(ks, "VASUDEVA! I will cut him down myself!", "angry")
	await say(na, "Why kill the father? It is his sons who will be your death.", "calm")
	await narrate("Kaṁsa throws Vasudeva and Devakī back into iron chains. He sends the horse-demon Keśī to Vraja. He calls his wrestlers Cāṇūra and Muṣṭika and orders an arena built. He tells his elephant keeper to station the mad elephant Kuvalayāpīḍa at the arena gate. And he announces a bow sacrifice, to begin on the fourteenth day of the moon.")
	var ak := actor("akrura", "before_throne+-2,0.6", {"face": 1})
	await say(ks, "Akrūra, my friend — you are a generous man. Take your chariot to Vraja. Bring me Nanda's two boys, for the festival. Bring the cowherds with their gifts. And then… we'll see.", "mischief")
	await say(ak, "A clever plan, my king. But results are in the hands of fate. …I will go.", "sad")
	await narrate("Akrūra bows and leaves. Inside, his heart is pounding — not with fear, but with a joy he dares not show. He is going to see Kṛṣṇa.")

	await scene("vrindavan", {"time": "night", "music": "vraja_evening", "mood": "moon"})
	var k2 := actor("krsna", "courtyard+0.6,0.4", {"face": -1, "state": "sit"})
	p = me("courtyard+-0.6,0.8")
	pose(p, "sit")
	await cam("courtyard", 6.0, 0.01)
	await narrate("Back in Vraja, Kṛṣṇa sits with you on the cool courtyard step, looking at the moon. For a long time He says nothing.")
	var w := await ask(k2, "{name}… if one day I had to go somewhere far away, would you remember Me?", [
		{"text": "You're not going anywhere. Don't joke like that.", "aff": {"sakha": 1}, "reply": "(He laughs, but it is a small laugh.) No. Of course not. Silly question.", "reply_expr": "sad"},
		{"text": "Every day. Every hour.", "prema": 2, "reply": "Then I'll never really be far.", "reply_expr": "calm"},
		{"text": "I'd follow You.", "prema": 1, "aff": {"sakha": 1}, "reply": "I know you would. …Let's not talk about it. Look at the moon.", "reply_expr": "smile"},
	])
	set_flag("krsna_asked_remember", w)
	remember("A bull as big as a hill charged into Vraja and Kṛṣṇa waited for him with His arm on Śrīdāmā's shoulder. That night He asked me if I would remember Him, if He ever went away.")
	await close_card()
