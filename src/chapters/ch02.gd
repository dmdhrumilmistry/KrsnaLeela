extends Leela
## SB 10.2 — Prayers by the Demigods for Lord Kṛṣṇa in the Womb.
## Read: https://vedabase.io/en/library/sb/10/2/
## Told by the fire: old Upananda, Nanda's elder brother, continues the story.

const INFO := {
	"remembrance": "The gods came through the prison walls to sing to a baby not yet born. I kept a little lamp burning for His mother.",
}

var upa: Figure
var nani: Figure
var sri: Figure
var lal: Figure
var sub: Figure


func _fire(m := "story") -> void:
	await scene("firelight", {"time": "night", "music": m, "mood": "fire"})
	upa = actor("gopa_elder", "teller", {"state": "sit", "name": "Upananda", "face": "fire"})
	nani = actor("gopi_elder", "teller+-1.6,0.2", {"state": "sit", "name": "Nānī", "face": "fire"})
	sri = actor("sridama", "seat_l", {"state": "sit", "face": "fire", "scale": 0.85})
	lal = actor("gopi_a", "seat_r", {"state": "sit", "face": "fire", "name": "Lalitā", "scale": 0.85})
	sub = actor("subala", "seat_l2", {"state": "sit", "face": "fire", "scale": 0.85})
	me("seat_front", {"state": "sit", "face": "fire"})
	await cam("fire", 6.0, 0.01)


func play() -> void:
	await open_card("Rohiṇī-mā has come to live at Nanda Bābā's house. Nobody says why.")
	await scene("gokula", {"time": "dusk", "music": "vraja_evening", "mood": "warm"})
	var ro := actor("rohini", "door+1.2,0.6", {"face": 1})
	ro.set_glow(true, Color(1.0, 0.85, 0.6))
	var p := me("courtyard+2,1.2")
	await cam("door", 8.0, 0.01)
	await narrate("A few weeks ago a gentle lady arrived in Gokula with almost nothing, and Nanda Bābā took her into his own house as family. Her name is Rohiṇī. These days she seems to shine a little, like a lamp behind a curtain.")
	await say(ro, "{name}! Would you help me? I left my water pot down by the path, and my back is tired tonight.", "smile")
	await explore("Fetch Rohiṇī-mā's water pot", {"pot": {"at": "yard_left+0,0.4", "label": "Pick up the water pot", "icon": "hand"}})
	pose(p, "carry")
	await walk(p, "door+2.4,0.8")
	pose(p, "idle")
	face(p, ro)
	await say(ro, "Thank you, little one. In Mathurā I had servants for this. Here I have something better — friends.", "bliss")
	await ask(ro, "", [
		{"text": "Why did you leave Mathurā?", "reply": "The king there is… not kind to our family. My husband Vasudeva stayed behind. I pray for him every night.", "reply_expr": "sad"},
		{"text": "Do you like Gokula?", "aff": {"gopi": 1}, "reply": "I love it. The cows, the butter, the singing… and the children who carry heavy pots for strangers.", "reply_expr": "happy"},
		{"text": "I'll carry your water every day!", "aff": {"elders": 1}, "reply": "Then I'll save you the first sweet of every batch. That's a promise.", "reply_expr": "happy"},
	])
	await say(ro, "Go — Upananda is telling stories at the fire tonight. Off you run.", "smile")

	await _fire()
	await say(upa, "Sit, sit. Nānī told you about the wedding, and the voice in the sky. Tonight — what came after.", "calm")
	await say(upa, "Kaṁsa made friends with the worst creatures alive. Their very names are frightening: Pūtanā… Baka… Tṛṇāvarta… Agha… Dhenuka… Keśī…", "worried")
	await say(sri, "Pūtanā! Baka! Tṛṇāvarta! Ha — they sound like sneezes.", "mischief")
	await say(nani, "Don't joke with those names, Śrīdāmā. Pray you never meet any of them.", "worried")
	await say(upa, "Many good families of the Yadus ran away from Mathurā to other kingdoms — and some came to quiet places where nobody would look for them.", "calm")
	await say(lal, "Like Rohiṇī-mā…", "surprised")
	await say(upa, "Shh. Listen.", "calm")

	# --- the seventh child
	await scene("prison", {"vision": true, "time": "night", "music": "story", "mood": "violet"})
	var d := actor("devaki", "cell+-0.6,0", {"face": 1, "state": "sit"})
	var ym := actor("demigod", "cell+1.6,0.4", {"name": "Yogamāyā", "face": -1, "glow": true})
	ym.set_glow(true, Color(1, 0.8, 1))
	await cam("cell", 7.0, 0.01)
	await narrate("After Kaṁsa had taken six of her sons, Devakī was expecting a seventh child — and this child was no ordinary baby. It was Ananta, the Lord's own serpent, coming as His elder brother.")
	await narrate("The Lord called Yogamāyā, His own mysterious power, and gave her a task.")
	await caption("\"Go to Gokula, to Nanda's house. Carry this child to Rohiṇī — and then be born yourself, as Yaśodā's daughter.\"", 3.5)
	await say(ym, "Oṁ. It will be done.", "bliss")
	pose(ym, "bow")
	await wait(0.6)
	fx("light", ym.head_position(), {"amount": 30})
	await vanish(ym)
	await narrate("The next morning the palace wept: poor Devakī had lost her seventh child. Only no child was lost at all.")
	expr(d, "sad")

	await _fire()
	var c := await ask(upa, "So — where do you think that seventh baby went?", [
		{"text": "Up to heaven, to the gods.", "reply": "A good guess. But the Lord had a much nearer place in mind.", "reply_expr": "smile"},
		{"text": "To Rohiṇī-mā — here, in Gokula!", "prema": 1, "reply": "…Some things, child, we don't say aloud while Kaṁsa has spies on every road.", "reply_expr": "mischief"},
		{"text": "Kaṁsa found him…", "reply": "No, no. Kaṁsa never even saw him. Not that one.", "reply_expr": "calm"},
	])
	if c == 1:
		await ask(nani, "Can you keep a secret as tight as a butter-pot lid, {name}?", [
			{"text": "Tighter. I won't tell anyone.", "aff": {"elders": 1}, "flag": "rohini_secret", "reply": "Good child.", "reply_expr": "smile"},
			{"text": "Can I tell my cow? She doesn't talk.", "aff": {"cows": 1}, "flag": "rohini_secret", "reply": "Ha! Your cow may know. Nobody else.", "reply_expr": "happy"},
		])

	# --- Devakī glows; Kaṁsa sees Viṣṇu everywhere
	await scene("prison", {"vision": true, "time": "night", "music": "story", "mood": "gold"})
	var v := actor("vasudeva", "cell+-1.2,0", {"face": 1})
	d = actor("devaki", "cell+0.2,0", {"face": -1})
	var ks := actor("kamsa", "door", {"face": -1})
	await cam("cell", 7.0, 0.01)
	await narrate("Then the Lord Himself entered Vasudeva's heart, and Vasudeva shone like the sun. From his heart the Lord passed into Devakī's, and she began to glow like the eastern sky when the full moon is about to rise.")
	v.set_glow(true, Color(1, 0.9, 0.6))
	await wait(0.6)
	d.set_glow(true, Color(1, 0.95, 0.8))
	fx("glow", d.head_position(), {"amount": 30})
	await walk(ks, "cell+2.4,0.4")
	expr(ks, "surprised")
	await say(ks, "She has never looked like this. He is in there. The one who will kill me.", "worried")
	await narrate("Kaṁsa wanted to kill her right then — but killing his own sister, while she was with child, would make him hated forever. So he waited. And from that day, whether he ate, slept or walked, he saw the Lord everywhere.")
	expr(ks, "angry")
	await say(ks, "Is that Him? Behind the pillar? In my soup?!", "angry")

	await _fire()
	pose(sri, "jump")
	await say(sri, "\"Is that Viṣṇu? Is THAT Viṣṇu?\" — I'm Kaṁsa! Ahh!", "mischief")
	pose(lal, "laugh")
	await ask("", "Śrīdāmā is hopping around the fire like a frightened king.", [
		{"text": "Jump out of the dark: \"Boo! I'm Viṣṇu!\"", "aff": {"sakha": 1}},
		{"text": "Play Kaṁsa too — check under the blankets!", "aff": {"sakha": 1}},
		{"text": "Laugh so hard you fall off your seat.", "aff": {"gopi": 1}},
	])
	pose(sri, "sit")
	pose(lal, "sit")
	await say(nani, "Enough, enough! Imagine thinking of the Lord every moment, and only with fear. What a waste of a wonderful thought.", "smile")
	await say(nani, "Here — I'll light a little ghee lamp for Devakī. {name}, keep it burning. The wind is cold tonight.", "calm")
	var r := await play_game("hold", {"title": "A lamp for Devakī", "hint": "Hold to shelter the flame — keep it steady inside the band as the wind gusts.", "seconds": 12.0, "difficulty": 0.35, "icon": "keep_lamp"})
	if r.score >= 0.6:
		await say(nani, "Steady as Devakī's heart. Well done.", "bliss")
		affinity("elders", 1)
	else:
		await say(nani, "It flickered — but it never went out. That's what matters.", "smile")

	# --- the demigods' prayers
	await scene("prison", {"vision": true, "time": "night", "music": "kirtan", "mood": "violet"})
	d = actor("devaki", "cell", {"face": 1, "state": "sit"})
	d.set_glow(true, Color(1, 0.95, 0.8))
	var br := actor("brahma", "left", {"face": 1, "state": "pray"})
	actor("demigod", "left+-1.6,0.6", {"name": "Lord Śiva", "face": 1, "state": "pray"})
	var nd := actor("narada", "right", {"face": -1, "state": "pray"})
	await cam("cell", 7.5, 0.01)
	await narrate("That night, unseen by the guards, the gods came through the prison walls: Brahmā and Śiva, Nārada with his vīṇā, and many more. They stood before Devakī and sang to the One inside her.")
	await say(br, "You are truth itself — true before the worlds began, true while they last, true after they end.", "bliss")
	await say(nd, "The body is a tree with two birds in it: one eats the fruits, sweet and bitter; the other just watches with love. You are that second bird.", "bliss")
	await say(br, "For those who hold on to Your feet, the whole ocean of this world shrinks to the size of a calf's hoofprint. They just step across.", "bliss")
	await say(br, "Mother, don't be afraid of Kaṁsa. Your son has come to protect everyone.", "smile")
	flower_rain(4.0)

	await _fire()
	await say(lal, "If I could walk through walls like the gods, I'd take Him something.", "happy")
	await say(nani, "What would you take, {name}? Choose three.", "smile")
	var o := await play_game("offer", {"title": "A gift for the One who is coming", "need": 3, "items": [
		{"icon": "item_flower", "name": "Wildflowers", "good": true},
		{"icon": "item_butter", "name": "Fresh butter", "good": true},
		{"icon": "lotus", "name": "A tulasī leaf", "good": true},
		{"icon": "keep_jewel", "name": "Kaṁsa's gold", "good": false},
		{"icon": "keep_stone", "name": "A sharp stone", "good": false}]})
	if o.score >= 0.6:
		await say(nani, "Flowers, butter, tulasī… The gods brought prayers. You brought what a Vraja child has. I think He'd like yours better.", "bliss")
		prema(1)
	else:
		await say(nani, "Hmm! Gold for the Lord who owns all the gold? Try a flower next time. He likes those.", "mischief")
	await narrate("On their way home the children pass Nanda Bābā's house. In one window a lamp is burning — and Rohiṇī is sitting beside it, softly shining.")
	await time("moonlit", 1.5)
	remember("The gods came through the prison walls to sing to a baby not yet born. I kept a little lamp burning for His mother.")
	await close_card()
