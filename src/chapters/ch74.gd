extends Leela
## SB 10.74 - The first worship, and Śiśupāla's end.

const INFO := {
	"remembrance": "Insults heard in silence, and at the end a light that went straight into Him.",
}


func play() -> void:
	await open_card("A tired Yadu soldier arrives at Nanda's gate with news from the great Rājasūya sacrifice.")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	var s := actor("soldier", "gate+0,1", {"name": "Yadu messenger", "state": "idle"})
	var nanda := actor("nanda", "courtyard", {"state": "sit"})
	var p := me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await walk(s, "courtyard+1.4,0.5")
	await say(s, "Mahārāja, forgive my dust. I come from Indraprastha. I was told: tell Nanda first. The sacrifice is done, and something extraordinary happened at it.", "smile")
	await scene("hall", {"time": "noon", "music": "mathura", "mood": "gold", "vision": true})
	var k := actor("krsna_prince", "center+-2.5,0", {"state": "sit"})
	var yud := actor("king", "center+0.5,-1", {"name": "Yudhiṣṭhira", "state": "idle"})
	var sis := actor("sisupala", "center+3,0.5", {"state": "idle"})
	actor("narada", "left", {"state": "idle"})
	await cam("center", 9.0, 0.01)
	await narrate("The hall is full of kings, sages and grandfathers. Before the sacrifice can begin, a question: who should be honoured first? Sahadeva, the wise young Pāṇḍava, answers at once: it should be Kṛṣṇa.")
	var c := await ask("", "A guest of honour should be the best of all. Who, in your heart, deserves the first offering?", [
		{"text": "Kṛṣṇa, obviously.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "The eldest king present.", "aff": {"elders": 1}},
		{"text": "The strongest warrior.", "aff": {"forest": 1}},
	])
	await narrate("The sages cry \"Sādhu!\" Yudhiṣṭhira washes Kṛṣṇa's feet and sprinkles the water on his head. Flowers fall from the sky.")
	flower_rain(3.0)
	await narrate("But Śiśupāla - Kṛṣṇa's cousin, and a king of Cedi - leaps to his feet, red with anger.")
	await say(sis, "A cowherd! A mere cowherd, honoured above great kings! A crow in a temple of swans!", "angry")
	await say(sis, "He has no family and no clan! He steals butter and robs the poor!", "angry")
	var insults := [0]
	var r := await play_game("catch", {"title": "Offer flowers faster than the insults", "item": "item_flower", "bad": "heart", "count": 6, "seconds": 12.0})
	await narrate("Śiśupāla goes on and on. Kṛṣṇa does not answer. He is silent, like a lion ignoring a jackal. Some kings cover their ears and walk out. The Pāṇḍavas and their allies rise with weapons, and Bhīma stands ready to fight. Śiśupāla draws his sword.")
	await say(k, "Please be calm, friends, and lower your weapons. I will answer him Myself.", "calm")
	var d := await ask(k, "{name}, tell Me: what would you do with someone who shouts at you without end?", [
		{"text": "Listen, as You did.", "aff": {"elders": 1}, "prema": 1, "reply": "Listening is half of love.", "reply_expr": "smile"},
		{"text": "Shout back.", "aff": {"sakha": 1}, "reply": "I know the feeling. But I made a promise.", "reply_expr": "mischief"},
		{"text": "Walk away and play flute.", "aff": {"forest": 1}, "reply": "Not bad!", "reply_expr": "laugh"},
	])
	await narrate("The disc Sudarśana flies from His hand like a small sun, and in one clean stroke the king's head falls. Everyone gasps. Then everyone sees: from Śiśupāla's body a bright light rises and slips into Kṛṣṇa's own feet.")
	await liberate(sis, k)
	await say(k, "He thought of Me every day, even with hatred. Nothing else was in his mind. So he came to Me.", "calm")
	await narrate("Yudhiṣṭhira completes the sacrifice. Everyone bathes in the river, and kings take their leave with praise on their lips. The Pāṇḍavas bid Kṛṣṇa goodbye, reluctantly.")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	s = actor("soldier", "courtyard+1.4,0.5", {"name": "Yadu messenger", "state": "talk"})
	nanda = actor("nanda", "courtyard", {"state": "sit"})
	p = me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await quiz(s, "What did Kṛṣṇa do while Śiśupāla insulted Him?", ["Stayed silent and held His friends back", "Shouted back", "Left the hall", "Fought at once"], 0,
		"Silent, like a lion ignoring a jackal, until Śiśupāla drew his sword.", "He stayed silent and held His friends back, {name}.")
	await say(nanda, "Even an enemy, thinking of Him, finds Him. Then what of us, who love Him?", "bliss")
	remember("A Yadu soldier told us how Śiśupāla fell after his insults, and his light entered Kṛṣṇa. Nanda said we should love Him more, not less.")
	await close_card()
