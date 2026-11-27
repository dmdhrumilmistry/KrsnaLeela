extends Leela
## SB 10.83 — Draupadī meets Kṛṣṇa's queens; Kṛṣṇa's words to the gopīs.

const INFO := {
	"remembrance": "Queens told how they married Him, and then He sat among the gopīs and said what no king's court had ever heard: that He could not be farther from them than space is from a pot.",
}


func play() -> void:
	await open_card("The eclipse is past. Draupadī, queen of the Pāṇḍavas, sits with Kṛṣṇa's queens and asks a lovely question.")
	await scene("kurukshetra", {"time": "afternoon", "music": "story", "mood": "gold"})
	var dr := actor("draupadi", "camp+-1,0", {"state": "sit"})
	var rk := actor("rukmini", "camp+1,0", {"state": "sit"})
	var sb := actor("satyabhama", "camp+0,1.2", {"state": "sit"})
	var ga := actor("gopi_a", "camp+-2.6,1.4", {"state": "sit"})
	var p := me("camp+-1.6,2.4")
	pose(p, "sit")
	await cam("camp", 7.0, 0.01)
	await narrate("In the shade of a great tent, the Pāṇḍavas' wife sits with the wives of Kṛṣṇa. The gopīs of Vraja sit a little apart, listening. You, being just the right age to be forgotten by the grown-ups, find a corner among the cushions.")
	await say(dr, "Ladies, I have a question that has made me curious for years. Kṛṣṇa is God Himself — and yet He has married all of you. How did it come about? Tell me each of you.", "smile")
	await say(rk, "Dear Draupadī, I shall begin. My brother Rukmī wanted to give me to Śiśupāla, whom I could not bear. I sent a brāhmaṇa to Kṛṣṇa with a letter, just before the wedding.", "smile")
	var c := await ask(rk, "What do you think He did, {name}?", [
		{"text": "Raced to her chariot and carried her away.", "aff": {"sakha": 1}, "prema": 1, "reply": "Exactly. Right out of the crowd.", "reply_expr": "happy"},
		{"text": "Sent a messenger back.", "aff": {"elders": 1}, "reply": "He came Himself, on His fastest horses.", "reply_expr": "smile"},
		{"text": "Asked Balarāma to decide.", "aff": {"forest": 1}, "reply": "He asked no one. He simply came.", "reply_expr": "laugh"},
	])
	await say(sb, "Mine was a different tale. My father lost a jewel, the Syamantaka, and Kṛṣṇa was falsely blamed. He went into a cave, fought the bear king Jāmbavān for twenty-eight days, and returned with the jewel — and also with a bride, Jāmbavatī.", "happy")
	await say(sb, "My father felt so guilty for the false blame, he gave me to Kṛṣṇa, and the jewel with me.", "smile")
	var r := await play_game("memory", {"title": "Remember the queens' stories", "icons": ["keep_jewel", "keep_lotus", "keep_conch", "keep_garland", "keep_mirror"], "seconds": 45})
	await narrate("Others spoke in turn. Kālindī, the Yamunā's own daughter, who performed austerities by the river for Kṛṣṇa's sake. Mitravindā, who chose Him at her own bride-choosing. Satyā, who won Him by seeing Him tame seven fierce bulls. Bhadrā, His cousin. Lakṣmaṇā, who shot an arrow at a fish by looking in its reflection.")
	await say(ga, "(softly) Each story is a bright river. But to me they all run to the same sea.", "bliss")
	var d := await ask(dr, "{name}, you've been very quiet. Which story do you like best?", [
		{"text": "Rukmiṇī's — the letter and the horses.", "aff": {"gopi": 1}},
		{"text": "Satyabhāmā's — the jewel and the bear.", "aff": {"forest": 1}},
		{"text": "Kālindī's — she waited by the Yamunā.", "aff": {"gopi": 1}, "prema": 1},
	])
	await narrate("The last queens — sixteen thousand, who had been rescued from the demon Naraka's palace — said simply: we asked for nothing but the dust of His feet. He accepted each one, and each one, in her palace, knows Him as hers.")
	await say(dr, "Every one of you is beloved, and yet each loves Him differently. Thank you for telling me.", "bliss")
	# Part two: Kṛṣṇa's words to the gopīs
	await walk(p, "pond+-1,1")
	await scene("kurukshetra", {"time": "dusk", "music": "separation", "mood": "gold"})
	var k := actor("krsna_prince", "pond", {"state": "sit", "name": "Kṛṣṇa"})
	var gb := actor("gopi_b", "pond+-1.6,0.8", {"state": "sit"})
	var gc := actor("gopi_c", "pond+1.6,0.6", {"state": "sit"})
	var ga2 := actor("gopi_a", "pond+0,1.6", {"state": "sit"})
	p = me("pond+2.6,2.2")
	pose(p, "sit")
	await cam("pond", 6.0, 0.01)
	await narrate("In the evening, at the edge of the lake, Kṛṣṇa sits with the gopīs. He is quiet for a time, as He used to be when the cows were slow. You stay far enough away not to listen, close enough to see their faces.")
	await say(k, "Dear ones, did you think I forgot you? Not for a day.", "sad")
	await say(gb, "We thought of You through all the nights. We heard the flute in the wind.", "cry")
	await say(k, "I did not stay away by My own wish. But hear this: all things are made of five elements, and they are in all things and outside them. In the same way, I am in you, within you, and also beyond.", "smile")
	await say(k, "Space is inside every pot, and also around it. No pot can ever be without space. Just so, none of you can ever be without Me, nor I without you.", "calm")
	var e := await ask(k, "Does that seem like a good answer, {name}? You can tell Me if it doesn't.", [
		{"text": "It's a good answer. I'll remember it.", "aff": {"elders": 1}, "prema": 1, "reply": "Then your heart is a very fine pot.", "reply_expr": "smile"},
		{"text": "I'd still rather You were here.", "aff": {"sakha": 1}, "reply": "So would I, friend. So would I.", "reply_expr": "sad"},
		{"text": "(Say nothing, and just look at the water.)", "aff": {"gopi": 1}, "prema": 1, "reply": "That is the best answer of all.", "reply_expr": "bliss"},
	])
	await narrate("The gopīs dry their tears. Something has loosened in them — the ache has not gone, but it has become a warmth, like a lamp lit inside a house that was once dark.")
	await say(gc, "Kṛṣṇa, wherever You are, may our minds be with You. Even if our eyes cannot see You.", "bliss")
	await say(k, "They will be. And you will be with Me.", "smile")
	var ok := await quiz(k, "A small riddle for the road, {name}: how is Kṛṣṇa like space in a pot?", ["He is inside and outside everything", "He is empty", "He is a pot", "He is far away"], 0,
		"Inside and outside — you were listening.", "Inside and outside everything, {name}. Both near and far at once.")
	remember("I sat among the queens and listened to the stories of how Kṛṣṇa married each one. Then at the lake He told the gopīs He is always within them, like space in a pot.")
	await close_card()
