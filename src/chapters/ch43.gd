extends Leela
## SB 10.43 — Kuvalayāpīḍa; the brothers enter the wrestling arena.
## Read: https://vedabase.io/en/library/sb/10/43/

const INFO := {
	"remembrance": "The elephant was as big as a hill. Kṛṣṇa treated him like a calf that wanted to play.",
}


func play() -> void:
	await open_card("Morning of the festival. The arena gate, a mahout, and an elephant that was given wine on purpose.")
	await scene("arena", {"time": "morning", "music": "mathura", "mood": "warm"})
	var k := actor("krsna", "gate+0,2")
	var b := actor("balarama", "gate+1.4,2.2")
	var s := actor("sridama", "gate+-1.4,2.6")
	var p := me("gate+0.2,3.2")
	await cam(k, 10.0, 0.01)
	await narrate("The sun is up. Drums and conches sound from the stands of Kaṁsa's wrestling arena, where the king has gathered the whole city for a festival of strongmen. The brothers, with {name} and Śrīdāmā, walk toward the gate. Nanda and the older cowherds have gone to find seats.")
	await say(k, "A lot of people. I hope they have saved space for cowherds.", "smile")
	var e := actor("kuvalayapida", "gate+0,-2.5", {"scale": 2.2, "name": "Kuvalayāpīḍa"})
	var m := actor("soldier", "gate+0.6,-1.2", {"name": "Mahout"})
	await narrate("But the gateway is blocked. A huge elephant, Kuvalayāpīḍa, as strong as ten thousand elephants, stands there with a mahout on his neck. Kaṁsa has had him made wild with drink, and he has been told to crush whoever tries to enter.")
	await say(m, "Move aside, children! The king's elephant needs the road. Move — or be trampled!", "angry")
	await say(k, "Mahout, move your elephant. We are going to see the festival. I'm warning you — if you don't, you and your elephant will meet Yamarāja, the lord of death.", "angry")
	sfx("rumble")
	shake(0.4)
	var c := await ask(k, "He doesn't listen. How do you feel, {name}?", [
		{"text": "Scared. Hold Kṛṣṇa's hand.", "aff": {"gopi": 1}, "prema": 1, "reply": "Stay close — I'll hold your hand for as long as you like. And then I'll go and play.", "reply_expr": "smile"},
		{"text": "Excited. This will be a story to tell!", "aff": {"sakha": 1}, "reply": "You'll have the best one in Vraja.", "reply_expr": "happy"},
		{"text": "Worried about Kṛṣṇa — He is just a boy!", "aff": {"elders": 1}, "reply": "That is how mothers think. It's very sweet. Don't worry.", "reply_expr": "smile"},
	])
	await narrate("Kṛṣṇa ties His yellow cloth tight around His waist, and arranges His curls. The elephant roars, raises his trunk — and charges. The brothers' friends scatter and shout for them to jump back.")
	await walk(k, "gate+0,0.6")
	var r := await play_game("dodge", {"hazard": "debris", "seconds": 9.0, "density": 0.7})
	if r.get("hits", 0) == 0:
		await say(s, "{name} didn't get a scratch! Watch out for Kṛṣṇa!", "surprised")
	await narrate("Kṛṣṇa slips between the elephant's legs, where the great animal can't see Him. He darts out on one side, then the other, slapping its flank like a child playing tag. The elephant swings his trunk, trumpets, snorts — and cannot catch Him.")
	go(k, "gate+-3,0.2", true)
	sfx("whoosh")
	await wait(0.7)
	await narrate("He runs a few paces, lets the trunk almost touch Him, and then — He seizes the elephant's tail and pulls him back like Garuḍa pulling a snake. Twenty-five paces, and the elephant stumbles after like a bull-calf.")
	await say(k, "Dada, did you see? He's getting dizzy!", "mischief")
	shake(0.3)
	await narrate("The elephant staggers. Kṛṣṇa strikes him with one hand, and the great beast falls on the ground. The mahout tumbles off. Kṛṣṇa takes hold of the tusk, and with a tug — the elephant, his strength finished, falls and is still.")
	await liberate(e)
	flash(Color(1, 0.95, 0.85))
	await say(b, "A fine pair of tusks, Kanhā. Take one — I'll take the other.", "happy")
	keepsake("horn")
	await narrate("Each brother now carries a tusk across his shoulder, like a club. Kṛṣṇa's arms and face are damp with perspiration and spattered with the elephant's dust, and He looks like a little lotus with drops of dew on it.")
	await say(k, "{name}, I'll let you choose the way we go in. Which one?", "smile")
	var d := await ask(k, "How should we walk into the arena?", [
		{"text": "Tall and proud, tusks high.", "aff": {"sakha": 1}, "reply": "Like Nanda's sons. Yes.", "reply_expr": "happy"},
		{"text": "Quietly, as if we belong there.", "aff": {"forest": 1}, "reply": "A quiet entrance is hardest to stop.", "reply_expr": "mischief"},
		{"text": "Dancing! A cowherd entrance.", "aff": {"gopi": 1}, "reply": "I'll do the dance if you do the drum.", "reply_expr": "mischief"},
	])
	await scene("arena", {"time": "morning", "music": "mathura", "mood": "gold"})
	k = actor("krsna", "gate+0,1", {"state": "walk"})
	b = actor("balarama", "gate+1.4,1.2")
	p = me("gate+0.2,2")
	var cn := actor("chanura", "pit+-3,0.5", {"name": "Cāṇūra"})
	var kam := actor("kamsa", "dais+0,0", {"name": "Kaṁsa"})
	await cam("center", 12.0, 1.0)
	await narrate("They walk in. The arena is full to the brim. And as the brothers step onto the sand, everyone looks — and everyone sees something different.")
	await narrate("The wrestlers see a thunderbolt. The common people see the best of men. The women see Cupid himself. The cowherds see their own dear one. The wicked kings see a ruler who punishes. His parents see their child. The foolish see nothing special. Kaṁsa sees Death. The yogīs see the Absolute Truth.")
	var seen := await ask("", "How does {name} see Him as He walks in?", [
		{"text": "As my friend and playmate.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "As my son, the child I love.", "aff": {"elders": 1}, "prema": 1},
		{"text": "As the beloved of my heart.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "As the Lord who holds the worlds.", "aff": {"forest": 1}, "prema": 1},
	])
	set_flag("saw_krsna_as", seen)
	remember("At the arena gate the elephant roared and Kṛṣṇa just laughed and pulled his tail. When He walked in carrying a tusk, everyone saw a different Kṛṣṇa, and I saw mine.")
	await close_card()
