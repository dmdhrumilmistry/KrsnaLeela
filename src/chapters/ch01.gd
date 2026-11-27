extends Leela
## SB 10.1 — The Advent of Lord Kṛṣṇa: Introduction.
## Read: https://vedabase.io/en/library/sb/10/1/
## Told by the fire in Gokula: Nānī tells the children what is happening in
## far-away Mathurā — a story that has not finished yet.

const INFO := {
	"remembrance": "Nānī said the Lord had promised to come. I fell asleep wondering which door He would knock on.",
}

var nani: Figure
var sri: Figure
var lal: Figure
var sub: Figure


## Rebuild the circle around the fire (after a vision).
func _fire(m := "story") -> void:
	await scene("firelight", {"time": "night", "music": m, "mood": "fire"})
	nani = actor("gopi_elder", "teller", {"state": "sit", "name": "Nānī", "face": "fire"})
	sri = actor("sridama", "seat_l", {"state": "sit", "face": "fire", "scale": 0.85})
	lal = actor("gopi_a", "seat_r", {"state": "sit", "face": "fire", "name": "Lalitā", "scale": 0.85})
	sub = actor("subala", "seat_l2", {"state": "sit", "face": "fire", "scale": 0.85})
	me("seat_front", {"state": "sit", "face": "fire"})
	await cam("fire", 6.0, 0.01)


func play() -> void:
	await open_card("A winter night in Gokula. Nānī has a story — and she says it isn't finished yet.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	nani = actor("gopi_elder", "teller", {"state": "sit", "name": "Nānī", "face": "fire"})
	sri = actor("sridama", "seat_l", {"state": "sit", "face": "fire", "scale": 0.85})
	lal = actor("gopi_a", "seat_r", {"state": "sit", "face": "fire", "name": "Lalitā", "scale": 0.85})
	sub = actor("subala", "seat_l2", {"state": "sit", "face": "fire", "scale": 0.85})
	var p := me("fire+-5,1.5")
	await cam("fire", 7.0, 0.01)
	await narrate("Gokula, long ago — a village of cowherds on the bank of the Yamunā. The cows are asleep, the stars are out, and the children have crept to the fire where old Nānī sits wrapped in her shawl.")
	await say(nani, "There you are, {name}! The fire is hungry, and so am I for a little company. Bring some sticks, and I'll tell you a story.", "smile")
	await play_game("gather", {"label": "dry stick", "icon": "hand", "count": 3, "objective": "Gather sticks for the fire",
		"spots": ["fire+-4,-1.5", "fire+4.5,0.5", "fire+-2.5,2.6"]})
	sfx("whoosh", 0.4)
	fx("sparkle", "fire", {"amount": 20, "color": Color(1, 0.7, 0.3)})
	await walk(p, "seat_front")
	pose(p, "sit")
	face(p, "fire")
	await cam("fire", 6.0, 1.0)
	await say(sri, "Is it a story about demons, Nānī? A really big one?", "happy")
	await say(nani, "About a king worse than any demon. And about the One who is coming to stop him. It's happening right now, children — up the river, in Mathurā.", "calm")
	await say(lal, "Right now? While we're sitting here?", "surprised")
	await say(nani, "Right now. But first you must hear how it began. Close your eyes…", "calm")

	# --- Mother Earth goes to Brahmā
	await scene("heaven", {"vision": true, "music": "story", "mood": "violet"})
	var earth := actor("surabhi", "center+-2,0.5", {"name": "Mother Earth", "face": 1})
	var br := actor("brahma", "lotus", {"face": -1})
	var siva := actor("demigod", "lotus+2.2,0.4", {"name": "Lord Śiva", "face": -1})
	await cam("center", 7.5, 0.01)
	await narrate("Long ago the earth grew heavy — not with mountains, but with proud kings and their armies, who cared nothing for the gentle and the weak.")
	await narrate("So Mother Earth took the shape of a cow, and with tears running down her face she went to Lord Brahmā, the grandfather of the universe.")
	emote(earth, "sad")
	await say(earth, "Grandfather, I cannot carry them any longer. Help me.", "cry")
	await say(br, "Come. We will go together to the One who can.", "calm")
	await walk_all([[br, "right+1,0"], [siva, "right+2,0.8"], [earth, "right+-0.5,0.6"]])
	fx("light", "right+0,0", {"amount": 30})
	await narrate("On the shore of the Ocean of Milk, Brahmā sat very still and prayed. And in the silence of his heart he heard the Lord's voice.")
	await caption("\"I already know. I will come Myself, among the Yadus.\"", 3.0)
	await say(br, "Ananta, the Lord's own serpent, will come first, as His elder brother. Yogamāyā, His own power, will come too. Go home, Earth — be patient.", "bliss")
	emote(earth, "love")

	# --- back to the fire: a prediction
	await _fire()
	await say(nani, "So — the Lord promised to be born on earth. Where do you think He would choose to be born?", "mischief")
	var c := await ask(nani, "", [
		{"text": "In a golden palace, as a great king's son.", "reply": "That's where everybody looks for Him! Clever of Him not to be there.", "reply_expr": "smile"},
		{"text": "In a cowherd village — like ours!", "aff": {"elders": 1}, "reply": "Ha! Wouldn't that be something. Keep that thought, little one…", "reply_expr": "mischief"},
		{"text": "In Mathurā, among the Yadus — like the voice said.", "prema": 1, "reply": "You were listening! Yes — at least, that is where the story begins.", "reply_expr": "happy"},
	])
	set_flag("ch1_guess_village", c == 1)
	await say(nani, "Now — in Mathurā lived a lovely princess named Devakī. And on the day of this story, she was getting married to a good, honest man named Vasudeva.", "smile")
	await say(nani, "Her brother drove the wedding chariot himself. His name was Kaṁsa.", "worried")
	await say(sub, "Why are you making that face, Nānī?", "worried")
	await say(nani, "You'll see. First — a wedding needs drums! Śrīdāmā, {name}, give me a good beat on those pots.", "happy")
	pose(sri, "cheer")
	var r := await play_game("rhythm", {"title": "The wedding drums", "hint": "Beat the drum in time as the wedding procession sets out!", "music": "mathura", "beats": 20, "icon": "music", "lanes": 1})
	pose(sri, "sit")
	if r.score >= 0.6:
		await say(nani, "Wonderful! Just like the kettledrums of Mathurā!", "happy")
		affinity("sakha", 1)
	else:
		await say(nani, "A little wobbly — but every wedding has an uncle who drums like that.", "mischief")

	# --- the voice from the sky
	await scene("mathura", {"vision": true, "time": "afternoon", "music": "mathura", "mood": "gold"})
	var v := actor("vasudeva", "street+-0.8,0", {"face": 1})
	var d := actor("devaki", "street+0.4,0.2", {"face": 1})
	var ks := actor("kamsa", "street+2.4,0", {"state": "hold", "face": -1})
	actor("soldier", "left+1,0", {"face": 1})
	actor("soldier", "left+2,0.8", {"face": 1})
	await cam("street", 7.5, 0.01)
	await narrate("Conches and bugles sounded. King Devaka gave his daughter a dowry fit for a goddess: four hundred elephants in gold, ten thousand horses, eighteen hundred chariots, two hundred maidservants.")
	await say(ks, "Make way! My sister rides today!", "happy")
	music("")
	sfx("thunder")
	shake(0.3)
	flash(Color(0.8, 0.85, 1.0))
	await say("A voice from the sky", "Foolish Kaṁsa! The eighth child of this girl you are driving will be your death.", "")
	expr(ks, "angry")
	pose(ks, "fight")
	music("danger")
	await narrate("In an instant the smiling brother was gone. Kaṁsa seized Devakī by her hair and raised his sword.")
	pose(d, "scared")
	expr(d, "cry")

	await _fire("danger")
	pose(lal, "scared")
	await say(lal, "No! His own sister?!", "cry")
	await say(nani, "Hush. What do you think Vasudeva did then?", "calm")
	var c2 := await ask(nani, "", [
		{"text": "He drew his own sword and fought Kaṁsa.", "reply": "He could have. But blood on a wedding day helps no one.", "reply_expr": "calm"},
		{"text": "He grabbed Devakī and ran.", "reply": "Where to? Kaṁsa's soldiers were everywhere.", "reply_expr": "calm"},
		{"text": "He spoke to Kaṁsa — gently, wisely.", "aff": {"elders": 1}, "prema": 1, "reply": "Yes! Sometimes the bravest thing is a calm voice.", "reply_expr": "happy"},
	])
	pose(lal, "sit")

	await scene("mathura", {"vision": true, "time": "dusk", "music": "story", "mood": "crimson"})
	v = actor("vasudeva", "street+-0.8,0", {"face": 1, "state": "pray"})
	d = actor("devaki", "street+-2,0.3", {"face": 1, "state": "kneel", "expr": "cry"})
	ks = actor("kamsa", "street+1.6,0", {"state": "fight", "face": -1, "expr": "angry"})
	await cam("street", 7.0, 0.01)
	await say(v, "Brother, everyone praises you as a hero. Will a hero kill a woman — his own sister — on her wedding day?", "worried")
	await say(v, "This body dies one day for everyone. The soul just changes bodies, like a traveller moving from one house to the next. Don't stain yours with this.", "calm")
	await say(ks, "Words! The voice said she will bear my death.", "angry")
	await narrate("Kaṁsa would not listen. So Vasudeva thought hard. If he could only save Devakī now — perhaps no eighth child would ever come; perhaps Kaṁsa would die first. Who knows what the Lord will arrange?")
	await say(v, "Then hear this. It isn't Devakī you fear — it's her children. I will bring you every child she bears. You have my word.", "calm")
	await narrate("Kaṁsa knew Vasudeva had never told a lie in his life. Slowly, he lowered his sword.")
	pose(ks, "idle")
	pose(d, "pray")

	await _fire()
	await say(sri, "He'd hand over his own babies?", "surprised")
	await say(nani, "He had given his word. Vasudeva's word was like a mountain — it never moved.", "calm")
	await ask(nani, "Could you keep a promise that hard, {name}?", [
		{"text": "If I gave my word — yes. Even then.", "aff": {"elders": 1}, "reply": "Then you'll understand Vasudeva better than most grown-ups do.", "reply_expr": "smile"},
		{"text": "I'd trust the Lord to find another way.", "prema": 1, "reply": "And He did, child. He always does.", "reply_expr": "bliss"},
		{"text": "I don't know… it's too sad.", "aff": {"gopi": 1}, "reply": "That's an honest answer. Honest is good.", "reply_expr": "smile"},
	])

	# --- Kīrtimān, Nārada, the prison
	await scene("prison", {"vision": true, "time": "night", "music": "story", "mood": "sorrow"})
	v = actor("vasudeva", "cell+-0.8,0", {"face": 1})
	d = actor("devaki", "cell+-1.8,0.2", {"face": 1, "state": "sit"})
	ks = actor("kamsa", "right", {"face": -1})
	var nd := actor("narada", "door+-1,0.8", {"face": -1})
	await cam("center", 7.5, 0.01)
	await narrate("When their first son, Kīrtimān, was born, Vasudeva carried him to Kaṁsa himself — exactly as he had promised.")
	await say(ks, "Such honesty! Take him back. It's the eighth I want, not the first.", "smile")
	await narrate("But then the sage Nārada came to the palace, playing his vīṇā. He told Kaṁsa that the gods themselves were being born among the Yadus — and reminded Kaṁsa that in another life he had been the demon Kālanemi, killed by Lord Viṣṇu.")
	await say(nd, "Watch carefully, King. Any of them could be the one.", "calm")
	await narrate("Nārada wanted the Lord to come quickly — and nothing would bring Him faster than Kaṁsa's cruelty.")
	expr(ks, "angry")
	sfx("rumble")
	await narrate("Kaṁsa threw Vasudeva and Devakī into prison in iron chains. He even locked up his own father, King Ugrasena, and took the throne. One by one, six of Devakī's babies were taken away, and none came back.")
	pose(d, "cry")
	remove(nd)

	# --- back home
	await _fire("story")
	pose(sub, "scared")
	await say(sub, "Nānī… will the Lord really come? Even into a prison?", "sad")
	await say(nani, "He promised Brahmā. And He has never broken a promise either.", "bliss")
	var c4 := await ask("", "The fire crackles. Everyone is quiet.", [
		{"text": "Hold Nānī's hand.", "aff": {"elders": 1}},
		{"text": "Whisper a prayer for Devakī.", "prema": 1},
		{"text": "Ask: \"When? When will He come?\"", "aff": {"sakha": 1}},
	])
	if c4 == 0:
		await say(nani, "Your hands are cold, little one. There. Better.", "smile")
	elif c4 == 1:
		await say(nani, "Wherever she is, I think she heard that.", "bliss")
	else:
		await say(nani, "Soon, I think. The air feels like it does before a long rain…", "calm")
	await say(nani, "Somewhere very close, a seventh child is on the way — but that's tomorrow's story. Off to bed, all of you!", "mischief")
	await narrate("The children scatter home through the dark. Overhead the stars of Vraja are bright, as though they too are waiting for someone.")
	await time("moonlit", 2.0)
	remember("Nānī said the Lord had promised to come. I wondered which door He would knock on.")
	await close_card()
