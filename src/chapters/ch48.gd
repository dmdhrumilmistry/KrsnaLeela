extends Leela
## SB 10.48 — Kṛṣṇa pleases His devotees (Trivakrā, Akrūra).
## Read: https://vedabase.io/en/library/sb/10/48/

const INFO := {
	"remembrance": "A promise to a hunchbacked woman, a visit to an uncle's house — Kṛṣṇa keeps every promise, even the small ones.",
}


func play() -> void:
	await open_card("A Yadu messenger rides into the village with dust on his boots, and news that begins: \"He keeps His promises.\"")
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var m := actor("soldier", "courtyard", {"name": "Yadu messenger"})
	var y := actor("yasoda", "courtyard+-2,0.8")
	var s := actor("sridama", "courtyard+2,0.8")
	var gp := actor("gopi_b", "courtyard+0.2,2")
	var p := me("courtyard+-1,1.8")
	await cam(m, 8.0, 0.01)
	await narrate("Months after Uddhava went back, a messenger from the Yadu court of Mathurā comes into the courtyard of Nanda's house. Yaśodā brings him water. The children gather round, because messengers always carry news.")
	await say(m, "I come from Mathurā, with Kṛṣṇa's love. He is well. He wants me to tell you what He did the week after the festival.", "smile")
	await say(y, "Does He eat? Does He sleep? Does He still like butter?", "worried")
	await say(m, "He eats everything He is given, Mā — and yes, He asks for butter.", "happy")
	await say(y, "Hah! I knew it.", "bliss")
	var guess := await ask(m, "Before I tell you — what do you think Kṛṣṇa did first, once He was free to do whatever He liked?", [
		{"text": "Went straight to the palace.", "aff": {"elders": 1}, "reply": "No, He did not go to the palace.", "reply_expr": "smile"},
		{"text": "Kept a promise to someone.", "aff": {"sakha": 1}, "prema": 1, "reply": "Right! You know Him well.", "reply_expr": "happy"},
		{"text": "Went looking for butter.", "aff": {"cows": 1}, "reply": "Ha. Eventually. But first, something else.", "reply_expr": "mischief"},
	])
	await scene("mathura", {"vision": true, "time": "evening", "music": "story", "mood": "gold"})
	var k := actor("krsna_prince", "center+-1,1.5")
	var u := actor("uddhava", "center+1,1.5")
	var t := actor("gopi_c", "shop+0,1", {"name": "Trivakrā"})
	await cam("center", 9.0, 0.01)
	await narrate("Kṛṣṇa, with Uddhava beside Him, walks to the home of Trivakrā — the woman He straightened on the day He entered Mathurā. Her house is full of lamps and incense, and a bed spread with silk.")
	await say(t, "My Lord! Come in! Sit, here, on the best seat. I have waited, as You said I should.", "bliss")
	await say(k, "I came, as I promised. It was a small promise, but I kept it.", "smile")
	await say(t, "Stay with me a while, dear one. Don't go! Please don't leave me alone tonight.", "cry")
	var c := await ask("Yadu messenger", "What would you have done in Kṛṣṇa's place?", [
		{"text": "Stayed a little to keep her happy.", "aff": {"gopi": 1}, "reply": "He gave her a little time, and a lot of love.", "reply_expr": "smile"},
		{"text": "Said, \"Another day, I have work.\"", "aff": {"elders": 1}, "reply": "He said something like that, with such sweetness she did not feel refused.", "reply_expr": "smile"},
		{"text": "Brought her to Vraja.", "aff": {"sakha": 1}, "reply": "A lovely thought. But her home was in Mathurā, so He stayed and promised again.", "reply_expr": "smile"},
	])
	await narrate("Kṛṣṇa blessed her, gave her the happiness she wished for, and then left her, with her whole heart still smiling.")
	await narrate("Next the brothers go to the house of Akrūra, the uncle who came to Vraja to fetch them. He receives them with joy.")
	var a := actor("akrura", "palace+-1,1", {"name": "Akrūra"})
	remove(t)
	await say(a, "Lord! It is a blessing that You came to my house. You and Balarāma have ended Kaṁsa and lifted the earth's burden, and now You honour my house with Your feet. I am the luckiest man in Mathurā.", "cry")
	var r := await play_game("offer", {"title": "Welcome Kṛṣṇa to Akrūra's house", "items": [
		{"icon": "keep_lotus", "name": "Lotus flowers", "good": true},
		{"icon": "keep_lamp", "name": "A lamp", "good": true},
		{"icon": "keep_garland", "name": "A garland", "good": true},
		{"icon": "keep_ball", "name": "A rough dice game", "good": false},
		{"icon": "keep_horn", "name": "A war horn", "good": false}], "need": 3})
	await say(k, "Uncle, you are like a father and a teacher to Us, and We depend on you. The Pāṇḍavas, My aunt Kuntī's sons, live in Hastināpura now under Dhṛtarāṣṭra, and I hear they are not treated fairly. Go and see them. See how things are in Hastināpura, and bring Me news.", "smile")
	await narrate("That is how Kṛṣṇa honours devotees: with His time, with His presence, and with an errand that makes them feel important.")
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	m = actor("soldier", "courtyard", {"name": "Yadu messenger"})
	y = actor("yasoda", "courtyard+-2,0.8")
	p = me("courtyard+-1,1.8")
	await say(y, "He kept His promise to Trivakrā? Then He will keep His promise to me. 'I will come.' He said it, you know.", "cry")
	await say(m, "He will come. I don't know when. But I never heard Him say something and not mean it.", "smile")
	var q := await quiz(m, "Quick quiz, {name}: who did Kṛṣṇa send Akrūra to visit?", ["The Pāṇḍavas in Hastināpura", "The king of Dvārakā", "Jarāsandha"], 0,
		"Yes — the sons of Pāṇḍu, His aunt Kuntī's children.",
		"The Pāṇḍavas in Hastināpura — Kuntī's sons. Dvārakā wasn't built yet.")
	remember("A Yadu messenger told us that Kṛṣṇa kept His promise to Trivakrā and visited Akrūra. Yaśodā asked whether He still likes butter. He does.")
	await close_card()
