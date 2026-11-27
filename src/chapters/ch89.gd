extends Leela
## SB 10.89 — Bhṛgu's test; the brāhmaṇa's sons; Arjuna beyond the universe.

const INFO := {
	"remembrance": "Arjuna boasted he could save a child; it was Kṛṣṇa who took him past the darkness to a place where all the children are kept.",
}


func play() -> void:
	await open_card("The ghee-seller Dāmu is back, with a story so tall that the children make him swear to it three times.")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	var gh := actor("gopa_elder", "courtyard+1,0", {"name": "Ghee-seller Dāmu", "state": "talk"})
	var sri := actor("sridama", "courtyard+-1.6,0.6", {"state": "sit"})
	var ga := actor("gopi_a", "courtyard+0,1.8", {"state": "sit"})
	var p := me("courtyard+-0.6,1.4")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(gh, "First, a test. Once the sages gathered at a sacrifice and asked: which of the three great gods is greatest? They sent the sage Bhṛgu to find out.", "smile")
	await say(gh, "He went to Brahmā and was rude on purpose: no bow, no greeting. Brahmā grew angry, then calmed since Bhṛgu was his son. Then Śiva: Śiva rushed to embrace him; Bhṛgu pulled away, and Śiva grew furious, until Pārvatī calmed him.", "mischief")
	var c := await ask(gh, "And Viṣṇu? What do you think Bhṛgu did to Him, {name}?", [
		{"text": "Kicked Him on the chest!", "aff": {"sakha": 1}, "reply": "He did! Viṣṇu was sleeping with Lakṣmī, and Bhṛgu kicked Him right on the chest.", "reply_expr": "laugh"},
		{"text": "Bowed respectfully.", "aff": {"elders": 1}, "reply": "No, he did the opposite, on purpose.", "reply_expr": "mischief"},
		{"text": "Told Him a riddle.", "aff": {"forest": 1}, "reply": "No — something much ruder.", "reply_expr": "smile"},
	])
	await say(gh, "Viṣṇu rose and bowed to the sage. 'Forgive me, did my hard chest hurt your foot?' He rubbed the sage's foot. And Bhṛgu knew: here is the Lord who forgives. The sages praised Him as the greatest.", "bliss")
	await say(gh, "Now the real tale. In Dvārakā, a brāhmaṇa's wife gave birth, and the baby died at once. Again and again, nine times. The brāhmaṇa cried out at the king's door: 'A false king ruins the land!'", "worried")
	await scene("dvaraka", {"time": "afternoon", "music": "dvaraka", "mood": "gold", "vision": true})
	var arj := actor("arjuna", "street", {"state": "idle"})
	var br := actor("brahmana", "street+-2,0.6", {"name": "The grieving brāhmaṇa", "state": "cry"})
	var k := actor("krsna_prince", "palace", {"state": "idle"})
	await cam("street", 8.0, 0.01)
	await say(arj, "Brāhmaṇa, I am Arjuna. When the tenth child comes, I will guard him with my bow — and if I fail, I will enter the fire.", "angry")
	await narrate("When the tenth baby is about to be born, the brāhmaṇa runs to Arjuna. Arjuna builds a cage of arrows around the house, tighter than a shell. But the child is born, cries once, and disappears into the sky.")
	var r := await play_game("dodge", {"hazard": "debris", "seconds": 7.0, "density": 0.4})
	await say(arj, "…I failed.", "cry")
	var d := await ask("", "Arjuna has made a vow he cannot keep. What do you say to him?", [
		{"text": "Ask Kṛṣṇa for help.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Don't give up. Try again.", "aff": {"elders": 1}},
		{"text": "It's all right to be wrong.", "aff": {"gopi": 1}},
	])
	await narrate("Kṛṣṇa takes Arjuna in His chariot. They cross the seven oceans, the seven mountain ranges, the end of the world, the boundary beyond the sun, until the world is an endless darkness. Only Kṛṣṇa's disc lights the way.")
	await scene("heaven", {"time": "night", "music": "danger", "mood": "violet", "vision": true})
	fx("stars", "center", {"amount": 120})
	var kk := actor("krsna_prince", "center+-1,0", {"state": "idle", "glow": true})
	var aa := actor("arjuna", "center+1,0", {"state": "idle"})
	await cam("center", 8.0, 0.01)
	var h := await play_game("hold", {"title": "Hold steady through the darkness", "hint": "Hold the chariot steady", "seconds": 8.0, "difficulty": 0.5, "icon": "star"})
	await narrate("Then, a great light, brighter than a million suns. A vast palace, a serpent bed with a hundred thousand hoods, and on it a gigantic Person, blue as a cloud, adorned with jewels.")
	await say(kk, "Great Person, You brought the brāhmaṇa's children here. Now, give them back, please.", "smile")
	await narrate("The great Person smiles, says He took the children only because He longed to see the two of Them, and gives back all ten children, healthy and bright. Arjuna is astonished, and understands that any power anyone shows is only Kṛṣṇa's mercy.")
	var q := await ask("", "Arjuna bows to the vast Person and to Kṛṣṇa. What do you think he feels?", [
		{"text": "Humbled and amazed.", "aff": {"elders": 1}, "prema": 1},
		{"text": "Afraid.", "aff": {"forest": 1}},
		{"text": "More in love with Kṛṣṇa than ever.", "aff": {"gopi": 1}, "prema": 1},
	])
	await narrate("They return to Dvārakā. The brāhmaṇa receives his ten sons and is overjoyed. Arjuna's pride is gone, and in its place something quiet and true.")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	gh = actor("gopa_elder", "courtyard+1,0", {"name": "Ghee-seller Dāmu", "state": "talk"})
	sri = actor("sridama", "courtyard+-1.6,0.6", {"state": "sit"})
	p = me("courtyard+-0.6,1.4")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await quiz(gh, "Who actually returned the brāhmaṇa's sons?", ["Mahā-Viṣṇu, at Kṛṣṇa's request", "Arjuna", "Balarāma", "Śiva"], 0,
		"The great Person beyond the universe. And Kṛṣṇa asked Him with a smile.", "Mahā-Viṣṇu, {name}, the Lord beyond the darkness. Kṛṣṇa only had to ask.")
	await say(sri, "So Kṛṣṇa is the one who even the great Viṣṇu looks at with love! Of course. He's the boy who stole our butter.", "laugh")
	await say(gh, "And did Kṛṣṇa ever say a word about it? Not one. Arjuna told it all.", "smile")
	keepsake("lamp")
	remember("Dāmu told how Kṛṣṇa drove Arjuna beyond the darkness to bring back the brāhmaṇa's sons. I held the chariot steady in the dark.")
	await close_card()
