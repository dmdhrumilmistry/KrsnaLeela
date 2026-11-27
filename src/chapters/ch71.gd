extends Leela
## SB 10.71 — Uddhava's counsel; Kṛṣṇa goes to Indraprastha.

const INFO := {
	"remembrance": "Uddhava wrote that Kṛṣṇa chose to go, and the city of the Pāṇḍavas turned out with flowers to meet Him.",
}


func play() -> void:
	await open_card("Another letter from Uddhava — this time about wise counsel, a long chariot road, and a joyful welcome.")
	await scene("gokula", {"time": "evening", "music": "vraja_evening", "mood": "warm"})
	var nanda := actor("nanda", "courtyard", {"state": "sit"})
	var u := actor("uddhava", "courtyard+1.8,0.2", {"name": "Uddhava (visiting)", "state": "talk"})
	var p := me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(u, "Dear Nanda, I have come in person this time, to read to you what I could not put in a letter.", "smile")
	await say(u, "Kṛṣṇa asked me: 'Should I go to Indraprastha for the Pāṇḍavas' sacrifice, or first free the imprisoned kings?' I gave Him my opinion.", "calm")
	var c := await ask(u, "What would you have advised, {name}?", [
		{"text": "Do both — free the kings, then go.", "aff": {"elders": 1}, "prema": 1, "reply": "That is what I said! The sacrifice cannot be complete unless Jarāsandha is defeated, and defeating him frees the kings.", "reply_expr": "happy"},
		{"text": "Go to the sacrifice first.", "aff": {"sakha": 1}, "reply": "A kind thought. But the kings were waiting.", "reply_expr": "smile"},
		{"text": "Free the kings first, no matter what.", "aff": {"gopi": 1}, "reply": "The same compassion He has. Yes.", "reply_expr": "smile"},
	])
	await say(u, "Kṛṣṇa embraced me and said I had spoken as a true friend. Then He ordered the chariots. Come see the journey.", "bliss")
	await scene("dvaraka", {"time": "dawn", "music": "dvaraka", "mood": "gold", "vision": true})
	var k := actor("krsna_prince", "street", {"state": "walk"})
	actor("rukmini", "palace+-1,0", {"state": "idle"})
	actor("soldier", "left", {"state": "idle"})
	actor("soldier", "right", {"state": "idle"})
	await cam(k, 7.0, 0.01)
	await narrate("The conches blow. Queens, children and Kṛṣṇa's family are loaded into chariots. Elephants and horses, drums and trumpets. Kṛṣṇa Himself rides with Rukmiṇī at His side, crossing the land from the western sea to Indraprastha.")
	var r := await play_game("rhythm", {"title": "The chariot procession", "hint": "Keep the drums beating as the army marches!", "music": "dvaraka", "beats": 20, "icon": "music", "lanes": 1})
	await scene("hall", {"time": "noon", "music": "dvaraka", "mood": "gold", "vision": true})
	var yud := actor("king", "center+-1.5,0", {"name": "Yudhiṣṭhira", "state": "idle"})
	var bh := actor("arjuna", "center+2,0.4", {"name": "Bhīma", "state": "idle"})
	var kk := actor("krsna_prince", "door", {"state": "walk"})
	await narrate("At the gates of Indraprastha, the city of the Pāṇḍavas, the whole town comes out. Yudhiṣṭhira, the eldest, hears the news and almost loses his breath for joy.")
	await walk(kk, "center")
	await say(yud, "Kṛṣṇa! O Kṛṣṇa, how long we have waited! Now I understand why a house is blessed when You visit.", "cry")
	await say(kk, "Dear cousin. I am glad too. I have come to help you, and to help others who have been waiting for help.", "smile")
	await narrate("Draupadī, Subhadrā and all the Pāṇḍavas' household touch the feet of their elders and joyfully take their place. Kṛṣṇa is given a splendid palace to rest in, and the city feels, for weeks, like a festival.")
	var d := await ask("", "The Pāṇḍavas want to welcome Kṛṣṇa. What gift would you hand Him from Vraja?", [
		{"text": "Butter, wrapped in a banana leaf.", "aff": {"elders": 1}, "prema": 1},
		{"text": "A garland of forest flowers.", "aff": {"gopi": 1}},
		{"text": "My laughter.", "aff": {"sakha": 1}},
	])
	await scene("gokula", {"time": "evening", "music": "vraja_evening", "mood": "warm"})
	nanda = actor("nanda", "courtyard", {"state": "sit"})
	u = actor("uddhava", "courtyard+1.8,0.2", {"name": "Uddhava", "state": "talk"})
	p = me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await quiz(u, "Why did Kṛṣṇa want to go to Indraprastha and free the kings first?", ["Both goals could be served together", "He loves long journeys", "He was told to by Nārada", "Because He was bored"], 0,
		"Exactly. A sacrifice of love cannot start while others are suffering.", "Both goals could be served together, {name}.")
	await say(nanda, "And did He wear a crown at the gate?", "smile")
	await say(u, "A crown, Mahārāja. But I think He was thinking of a peacock feather.", "smile")
	remember("Uddhava came and read of Kṛṣṇa's long journey to Indraprastha. I said what I would give Him from Vraja.")
	await close_card()
