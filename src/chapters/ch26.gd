extends Leela
## SB 10.26 - Wonderful Kṛṣṇa: the cowherds question Nanda; Garga's words.
## Read: https://vedabase.io/en/library/sb/10/26/

const INFO := {
	"remembrance": "The grown-ups asked who He really was. Nanda only smiled and said: whoever He is, He is ours.",
}


func play() -> void:
	await open_card("Around the evening fire, the cowherd men cannot stop talking about one seven-year-old boy.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	var n := actor("nanda", "teller", {"face": 1, "state": "sit"})
	var u := actor("gopa_elder", "seat_l", {"face": 1, "state": "sit", "name": "Upananda"})
	var m2 := actor("gopa_elder", "seat_r", {"face": -1, "state": "sit", "name": "Old cowherd"})
	m2.set_tint(Color(0.92, 0.9, 0.86))
	var sd := actor("sridama", "seat_l2", {"face": 1, "state": "sit"})
	var p := me("seat_front")
	pose(p, "sit")
	await cam("fire", 6.5, 0.01)
	await narrate("A few days after the great storm, the cowherd men sit around the fire. Their voices are low. Upananda, Nanda's elder brother, speaks first.")
	await say(u, "Nanda, we have to talk about your boy. Think of everything He has done - and He's only seven!", "surprised")
	await say(m2, "Let's count. The children remember better than we do - {name}, help us.", "smile")
	await play_game("memory", {"title": "Remember His wonders", "icons": ["item_butter", "item_butter", "keep_rope", "keep_rope", "keep_lotus", "keep_lotus", "keep_stone", "keep_stone", "keep_horn", "keep_horn", "keep_bell", "keep_bell"], "seconds": 60.0})
	await say(u, "As a newborn, His eyes hardly open, He drank the life out of the witch Pūtanā. At three months, one kick of His tiny foot overturned a loaded cart.", "surprised")
	await say(m2, "At one year, the whirlwind demon carried Him up into the sky - and He strangled it. He dragged a mortar between two arjuna trees and pulled them both down by the roots.", "surprised")
	var c := await ask(u, "{name}, you were with Him in the pastures. What else?", [
		{"text": "He tore the crane demon Baka apart by the beak.", "aff": {"sakha": 1}},
		{"text": "He danced on Kāliya's heads and made the river clean.", "aff": {"forest": 1}},
		{"text": "He swallowed a forest fire - I was there!", "aff": {"sakha": 1}, "prema": 1},
	])
	await say(m2, "And the calf demon, and the ass demon in the palm forest, and Pralamba…", "surprised")
	await quiz(u, "And how old was He when He lifted Govardhana for seven days?", ["Five", "Seven", "Twelve", "Nobody knows"], 1,
		"Seven! Seven years old, holding up a mountain like a lotus flower.",
		"Seven, child! Only seven. Holding it like a lotus flower.")
	await say(u, "Nanda - how can a boy like this be born among simple cowherds like us? And why can none of us stop loving Him - and why does He love us so?", "worried")
	await say(m2, "We don't doubt Him. We doubt ourselves. Who is He?", "worried")

	# Nanda remembers Garga
	await say(n, "Listen, brothers. Put your doubts down. Let me tell you what Garga Muni said when he named Him.", "calm")
	await scene("gokula", {"time": "morning", "music": "story", "mood": "warm", "vision": true})
	var gm := actor("garga", "cowshed+-1.4,0.2", {"face": -1, "state": "sit"})
	var nn := actor("nanda", "cowshed+-3,0.4", {"face": 1, "state": "sit"})
	var yy := actor("yasoda", "cowshed+-3.6,1.2", {"face": 1, "state": "sit"})
	var kb := actor("krsna_baby", "cowshed+-2.4,1.0", {"face": 1, "state": "sit"})
	await cam("cowshed+-2,0.6", 6.0, 0.01)
	await narrate("Years ago, in a quiet cowshed so that no spy of Kaṁsa would know, the great sage Garga Muni, priest of the Yadus, had performed the naming ceremony.")
	await say(gm, "This child comes in every age. In earlier ages He came white, then red, then golden. Now He has come dark, like a rain cloud - so call Him Kṛṣṇa.", "calm")
	await say(gm, "Once He was born as the son of Vasudeva, so the wise also call Him Vāsudeva. He has many names and forms, for all His qualities and deeds. I know them; ordinary people don't.", "calm")
	await say(gm, "He will fill Gokula with joy. He will lift you out of every trouble. Long ago, when the world had no good rulers and thieves preyed on honest people, He came and protected the good. No enemy can defeat those who love Him.", "smile")
	await say(gm, "In His qualities, His beauty, His power and His fame, He is equal to Nārāyaṇa Himself. So, Nanda - raise Him with great care, and don't be astonished at anything He does.", "bliss")
	fx("sparkle", kb.head_position(), {"amount": 24})
	emote(kb, "love")

	await scene("firelight", {"time": "night", "music": "vraja_evening", "mood": "fire"})
	var n2 := actor("nanda", "teller", {"face": 1, "state": "sit"})
	var u2 := actor("gopa_elder", "seat_l", {"face": 1, "state": "sit", "name": "Upananda"})
	var m3 := actor("gopa_elder", "seat_r", {"face": -1, "state": "sit", "name": "Old cowherd"})
	m3.set_tint(Color(0.92, 0.9, 0.86))
	p = me("seat_front")
	pose(p, "sit")
	await cam("fire", 6.5, 0.01)
	await say(n2, "So I think: my son must be a portion of Nārāyaṇa. Who else would keep us all out of trouble so easily?", "smile")
	await say(u2, "Then our doubts are gone. Glory to Nanda - and to his wonderful son!", "happy")
	await narrate("The men bow to Nanda, and in their hearts to Kṛṣṇa. But their faces do not grow more distant or more solemn. If anything, they love Him even more.")
	var w := await ask(n2, "{name}. Will you think of Him differently now?", [
		{"text": "No. He's still Kṛṣṇa, who steals our lunch.", "aff": {"sakha": 1}, "prema": 1, "reply": "Good. Neither will I. To me He will always be my little Gopāla.", "reply_expr": "bliss"},
		{"text": "Maybe I'll bow to Him a bit more.", "aff": {"elders": 1}, "reply": "Bow as much as you like - He'll just pull you up to wrestle.", "reply_expr": "laugh"},
	])

	# Kṛṣṇa comes
	sfx("step_grass")
	var k := actor("krsna", "path_east", {"face": -1})
	await walk(k, "seat_front+1.2,0.4")
	face(k, p)
	pose(k, "sit")
	await narrate("Footsteps. Kṛṣṇa slips out of the dark, yawning, and sits down next to you by the fire, His shoulder against yours.")
	await say(k, "(whispering) Were they talking about Me? They were, weren't they. I could hear Father from the cowshed.", "mischief")
	var tell := await ask(k, "What did they say?", [
		{"text": "That You're like Nārāyaṇa.", "prema": 1, "reply": "Nārāyaṇa? Ha. Nārāyaṇa never gets scolded for stealing butter.", "reply_expr": "mischief"},
		{"text": "That You've killed a lot of demons for a seven-year-old.", "aff": {"sakha": 1}, "reply": "They keep turning up! What am I supposed to do, invite them for lunch?", "reply_expr": "laugh"},
		{"text": "Nothing. Grown-up talk.", "aff": {"elders": 1}, "reply": "Ohh, so you can keep secrets too. Good.", "reply_expr": "smile"},
	])
	if flag("damodara_secret"):
		await say(k, "You kept My secret once, you know - the day of the broken yogurt pot. I haven't forgotten.", "smile")
	await narrate("He is quiet for a moment, poking the fire with a stick.")
	var who := await ask(k, "{name}… who do you think I am?", [
		{"text": "My friend. That's all I need to know.", "aff": {"sakha": 2}, "prema": 1, "reply": "That's all I want you to know. Everything else just makes people stand further away.", "reply_expr": "bliss"},
		{"text": "The Lord of everything - playing cowherd.", "prema": 2, "reply": "Shh! If that gets out, nobody will let Me lose at wrestling anymore.", "reply_expr": "mischief"},
		{"text": "Mother Yaśodā's naughty son.", "aff": {"elders": 1}, "prema": 1, "reply": "That's the name I like best of all.", "reply_expr": "happy"},
		{"text": "I don't know. But I know I love You.", "prema": 2, "reply": "Then you know the most important thing. The rest can wait.", "reply_expr": "calm"},
	])
	set_flag("who_is_krsna", who)
	emote(k, "love")
	await narrate("The fire burns low. Somewhere, a calf calls for its mother, and Kṛṣṇa answers it with a soft little moo, and laughs.")
	remember("The elders asked Nanda who Kṛṣṇa really is. Then Kṛṣṇa sat by the fire with me and asked me the same question.")
	await close_card()
