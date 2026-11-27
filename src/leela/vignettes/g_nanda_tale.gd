extends "res://src/leela/vignettes/_kit.gd"
## Sitting with Nanda Bābā on his doorstep; he talks, and teaches you the horn.

const META := {"title": "Sit with Nanda Bābā", "spot": "elders", "era": ["gokula"], "from": 7, "to": 10, "repeat": true}


func play() -> void:
	var n: Figure = cast["nanda"]
	await begin(n, 1.2, 0.7)
	pose(n, "sit")
	pose(player, "sit")
	await say(n, "Sit, sit. An old cowherd needs someone to talk to who won't tell him to go and count the cows.", "smile")
	if chapter < 9:
		await say(n, "When I went to Mathurā to pay the king's taxes, my old friend Vasudeva found me. He said, \"Go home, Nanda, quickly. There may be trouble in Gokula.\"", "calm")
		await say(n, "And there was. How did he know? He has suffered so much under that cruel Kaṁsa — perhaps suffering makes a man wise.", "sad")
		await ask(n, "What do you think keeps my little son safe, {name}?", [
			{"text": "Lord Nārāyaṇa, Bābā.", "aff": {"elders": 1}, "reply": "Yes. Every morning I ask Him to. Every evening I thank Him.", "reply_expr": "bliss"},
			{"text": "All of us, watching over Him.", "aff": {"sakha": 1}, "reply": "Then keep watching, little guard.", "reply_expr": "smile"},
			{"text": "Mother Yaśodā's love.", "prema": 1, "reply": "…Ha. You may be wiser than Vasudeva.", "reply_expr": "happy"},
		])
	else:
		await say(n, "Did you see the sage Garga Muni who came, very quietly, to name the boys? Nobody was to know — Kaṁsa has spies everywhere.", "calm")
		await quiz(n, "He gave my son a name. Do you remember it? It means the one who draws everyone to Him.", ["Kṛṣṇa", "Balarāma", "Śrīdāmā", "Upananda"], 0,
			"Kṛṣṇa! And doesn't He draw us? I can't walk past Him without picking Him up.",
			"Ha, no — Kṛṣṇa! Balarāma is Rohiṇī's boy, the strong one.")
		await quiz(n, "And Garga said: in other ages He came white, and red, and yellow. This time He came…?", ["Dark, like a rain cloud", "Golden, like the sun", "Pale green, like young rice"], 0,
			"Dark as a monsoon cloud. That's what His name means too.",
			"No, no — dark! Look at Him. Dark as a monsoon cloud.")
	await say(n, "Now. Every cowherd must learn this. Hold the horn — like this — and blow, long and steady, so the cows hear it on the far pasture.", "smile")
	var r := await play_game("hold", {"title": "Blow the cowherd's horn", "hint": "Hold to blow, release to breathe. Keep the note steady inside the golden band.",
		"seconds": 10, "difficulty": 0.3, "icon": "keep_horn"})
	sfx("cow_moo", 0.8)
	if r.score >= 0.5:
		await say(n, "Listen — they're answering you! Ha ha! A born cowherd.", "happy")
		affinity("cows", 1)
	else:
		await say(n, "That sounded like a goose with a cold. The cows are laughing. Again tomorrow!", "mischief")
	pose(player, "idle")
	await leave()
