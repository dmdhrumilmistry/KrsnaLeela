extends Leela
## SB 10.68 — Sāmba's marriage; Balarāma and the plough at Hastināpura.

const INFO := {
	"remembrance": "Balarāma hooked the city with His plough, and the Kauravas learned who their elder was.",
}


func play() -> void:
	await open_card("A letter from Uddhava, read aloud in Nanda's courtyard — and the story of Sāmba is in it.")
	await scene("gokula", {"time": "evening", "music": "vraja_evening", "mood": "warm"})
	var nanda := actor("nanda", "courtyard", {"state": "sit"})
	var yas := actor("yasoda", "courtyard+1.6,0.4", {"state": "sit"})
	var p := me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await narrate("Uddhava, Kṛṣṇa's friend, writes to Vraja from time to time. A messenger has brought a long letter, and Nanda reads it slowly, with his finger beneath each word.")
	await say(nanda, "\"…Your Kṛṣṇa has a son, Sāmba, born of Jāmbavatī. He is bold and handsome. At a bride-choosing ceremony in Hastināpura, a Kuru princess called Lakṣmaṇā was to choose her husband…\"", "calm")
	await say(yas, "And did she choose?", "smile")
	var c := await ask(nanda, "Who do you think she wished to marry?", [
		{"text": "Sāmba, Kṛṣṇa's son.", "aff": {"gopi": 1}, "reply": "You read minds, {name}. She had set her heart on him.", "reply_expr": "smile"},
		{"text": "A Kuru prince.", "aff": {"elders": 1}, "reply": "Her family expected that, yes. But hearts do their own choosing.", "reply_expr": "smile"},
		{"text": "Nobody — she wanted to ride away.", "aff": {"forest": 1}, "reply": "Ha. Only a little.", "reply_expr": "happy"},
	])
	await scene("mathura", {"time": "noon", "music": "mathura", "mood": "gold", "vision": true})
	var sam := actor("krsna_prince", "center+-2,0", {"name": "Sāmba", "scale": 0.95, "state": "run"})
	var lak := actor("gopi_a", "center+0.5,0", {"name": "Lakṣmaṇā"})
	var kau := actor("king", "right+1,0", {"name": "Karṇa and the Kauravas", "state": "fight"})
	await narrate("Sāmba carries her off in his chariot, right through the ceremony. Six great Kuru warriors — Karṇa, Duryodhana and others — are furious. \"A boy!\" they cry. \"Fight him together!\"")
	var r := await play_game("dodge", {"hazard": "hail", "seconds": 7.0, "density": 0.6})
	await narrate("Sāmba fights bravely — but six against one is too many; they tie him and take him back to Hastināpura.")
	await scene("hall", {"time": "noon", "music": "dvaraka", "mood": "gold", "vision": true})
	var bal := actor("balarama_prince", "center", {"face": "front"})
	await narrate("The Yadus are ready to march. Balarāma stops them. \"I will go myself, with the brāhmaṇas and elders,\" He says. \"Let there be peace if it can be had.\"")
	await say(bal, "Hastināpura. Release the boy and the girl, and let there be a proper wedding.", "calm")
	await narrate("The Kauravas answer rudely: \"Your family ate from our hands! Don't give orders!\" Balarāma is silent for a moment. His eyes are red as a rose. He lays His plough against the ground beneath the city's wall.")
	var bc := await ask("", "What would you do if you were Balarāma?", [
		{"text": "Pull the whole city toward the Gaṅgā with the plough.", "aff": {"sakha": 1}},
		{"text": "Speak once more, gently.", "aff": {"elders": 1}},
		{"text": "Walk away.", "aff": {"forest": 1}},
	])
	var r2 := await play_game("tap", {"title": "Pull the plough", "hint": "Heave — tap tap tap!", "icon": "hand", "taps": 16, "seconds": 8.0, "sound": "drum_dha"})
	shake(0.4)
	sfx("rumble")
	await narrate("The ground shifts. The walls lean toward the river. The Kauravas run out in alarm and fall at His feet. \"Forgive us, Lord of strength! We did not know!\"")
	await say(bal, "I only wanted peace. Now bring the bride to her groom.", "smile")
	await narrate("Duryodhana gives a splendid dowry. Sāmba and Lakṣmaṇā are driven back to Dvārakā together, with elephants, horses and chariots.")
	await scene("gokula", {"time": "evening", "music": "vraja_evening", "mood": "warm"})
	nanda = actor("nanda", "courtyard", {"state": "sit"})
	yas = actor("yasoda", "courtyard+1.6,0.4", {"state": "sit"})
	p = me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(yas, "Balarāma, who played in my yard. He can pull a city with a plough, and still He comes to the door asking if there is milk.", "bliss")
	await quiz(nanda, "How did Balarāma bring the Kauravas to ask forgiveness?", ["He pulled the city with His plough", "He sang a song", "He called the army", "He wrote a letter"], 0,
		"The plough! Our ploughman-prince.", "The plough, {name}. He is a farmer at heart.")
	remember("A letter from Uddhava told of Sāmba and how Balarāma dragged Hastināpura with a plough. Yaśodā only said: He still wants milk.")
	await close_card()
