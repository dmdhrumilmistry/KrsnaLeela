extends Leela
## SB 10.54 — The marriage of Kṛṣṇa and Rukmiṇī.
## Read: https://vedabase.io/en/library/sb/10/54/

const INFO := {
	"remembrance": "Rukmī got half a haircut and Dvārakā got a wedding. Kṛṣṇa forgave the brother for His wife's sake.",
}


func play() -> void:
	await open_card("Nanda reads Uddhava's next letter at the firelight: the chase, the haircut, and a wedding to remember.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	var n := actor("nanda", "teller", {"name": "Nanda"})
	var y := actor("yasoda", "seat_l")
	var s := actor("sridama", "seat_r")
	var g := actor("gopi_b", "seat_l2")
	var p := me("seat_front")
	await cam(n, 8.0, 0.01)
	await narrate("Nanda has the second letter from Uddhava. He taps it against his palm. The children press close; they have been waiting for it all week.")
	await say(n, "\"After carrying Rukmiṇī off, Kṛṣṇa was chased by the kings. Ask the children how this ends.\"", "smile")
	var c := await ask(n, "How do you think the chase went, {name}?", [
		{"text": "Balarāma and the Yadus drove the kings back.", "aff": {"sakha": 1}, "prema": 1, "reply": "Exactly. The Yadu army, led by Balarāma, held the road like a dam.", "reply_expr": "happy"},
		{"text": "Kṛṣṇa fought them all alone.", "aff": {"forest": 1}, "reply": "He did fight, but Balarāma and the army fought alongside Him.", "reply_expr": "smile"},
		{"text": "The kings caught up.", "aff": {"elders": 1}, "reply": "They did. And then wished they hadn't.", "reply_expr": "mischief"},
	])
	await scene("battlefield", {"vision": true, "time": "afternoon", "music": "battle", "mood": "storm"})
	var k := actor("krsna_prince", "center+0,0")
	var rk := actor("rukmini", "center+-1.5,1.2", {"name": "Rukmiṇī", "state": "scared"})
	var jar := actor("jarasandha", "back+0,0", {"name": "Jarāsandha"})
	var bl := actor("balarama_prince", "right+0,1")
	await cam("center", 12.0, 0.01)
	await narrate("The kings pour rain on the Yadus like clouds on a mountain. Rukmiṇī, afraid for Kṛṣṇa, looks at His face with frightened eyes. He smiles.")
	await say(k, "Do not be afraid, Princess. In a moment these armies will be gone.", "smile")
	await say(rk, "…Are you sure?", "worried")
	var r := await play_game("dodge", {"hazard": "hail", "seconds": 8.0, "density": 0.6})
	await narrate("Balarāma and the Yadus break the kings' lines. Their chariots fall. Jarāsandha and the others flee, tired and shamed. They go back to Śiśupāla, who sits dazed, a bridegroom without a bride, and hears Jarāsandha, who lost to Kṛṣṇa seventeen times, tell him: 'Luck comes and goes, friend. Your time will turn.'")
	await narrate("But Rukmī, her brother, will not go home. He has sworn not to enter Kuṇḍina again without killing Kṛṣṇa and bringing his sister back. He drives after the chariot alone.")
	var rm := actor("sisupala", "back+1,-2", {"name": "Rukmī"})
	await say(rm, "Stop, you cowherd! Stop! I am Rukmī, and I will not be mocked by a cattle-herd! Fight me!", "angry")
	await narrate("Kṛṣṇa breaks his bow, and every bow he picks up, and smashes his other weapons one by one. Rukmī, with nothing left, leaps down and rushes at Kṛṣṇa with his sword up — Kṛṣṇa shatters the sword and shield with His arrows, and raises His own sword to finish him.")
	await say(rk, "Lord! Please, don't kill my brother! He is a fool, but he is my brother. Spare him, for my sake!", "cry")
	var d := await ask("Nanda", "{name}, what would you have Kṛṣṇa do?", [
		{"text": "Spare him, as Rukmiṇī asks.", "aff": {"elders": 1}, "prema": 1, "reply": "Nanda looks pleased. It is what Kṛṣṇa did.", "reply_expr": "happy"},
		{"text": "Let him go, but teach him a lesson.", "aff": {"sakha": 1}, "reply": "That was Kṛṣṇa's plan too.", "reply_expr": "smile"},
		{"text": "Whatever Kṛṣṇa thinks best.", "aff": {"forest": 1}, "reply": "Wise, little one.", "reply_expr": "smile"},
	])
	await narrate("Kṛṣṇa lowers the sword. Instead He ties Rukmī to the chariot with his own cloth, and with the sword shaves his hair — beard, moustache, and head — in odd patches, leaving some and removing some. Rukmī sits bound and ashamed, a laughing-stock.")
	await say(bl, "That's enough, Kṛṣṇa. Let him go. You should not shame a family member so.", "calm")
	await say(bl, "Sister, do not be sad. Rukmī reaps what he sowed. Each of us gets back the actions of our own hands.", "calm")
	await say(rk, "Dear brother, thank you.", "calm")
	await scene("dvaraka", {"vision": true, "time": "evening", "music": "dvaraka", "mood": "gold"})
	var kd := actor("krsna_prince", "palace+-1,1.5")
	var rd := actor("rukmini", "palace+1,1.5", {"name": "Rukmiṇī"})
	await cam("center", 11.0, 0.01)
	await narrate("In Dvārakā there is a festival such as the sea has never seen. Every house is hung with banners, mango leaves, and bananas. The streets are sprinkled with sandalwood water. Brāhmaṇas chant. The bride and bridegroom are bathed, dressed in silk, and led under a canopy.")
	var rr := await play_game("rhythm", {"title": "Dvārakā's wedding drums", "hint": "Join the wedding band!", "music": "dvaraka", "beats": 20, "icon": "aff_gopi", "lanes": 1})
	await narrate("The citizens bring gifts: cows, horses, silks. Men and women dance in the streets. The kings who came as guests are astonished: here is the Lord of Lakṣmī, bringing Lakṣmī home.")
	var q := await quiz("Nanda", "Why did Kṛṣṇa not kill Rukmī?", ["Because Rukmiṇī asked Him not to", "Because He was tired", "Because Rukmī escaped"], 0,
		"Yes. A husband's love honours his wife's wishes, even when her brother is a fool.",
		"Because Rukmiṇī begged for her brother's life.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	n = actor("nanda", "teller", {"name": "Nanda"})
	y = actor("yasoda", "seat_l")
	p = me("seat_front")
	await say(y, "She is a fortunate girl. May He be gentle to her.", "smile")
	await say(n, "He will be, Yaśodā. He is gentle with everyone who calls Him.", "smile")
	await ask(y, "Yaśodā looks at the fire. \"Do you think He ever tells His wife about us?\"", [
		{"text": "I'm sure He does.", "aff": {"gopi": 1}, "prema": 1, "reply": "I hope so. I hope she knows His mother in Vraja.", "reply_expr": "smile"},
		{"text": "I wonder what He tells her.", "aff": {"elders": 1}, "reply": "Probably something about butter.", "reply_expr": "mischief"},
	])
	remember("Nanda read us Uddhava's letter of the wedding. Rukmī got half a haircut. Kṛṣṇa remembered a bride's love for her brother.")
	await close_card()
