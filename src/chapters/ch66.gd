extends Leela
## SB 10.66 — Pauṇḍraka, the false Vāsudeva.

const INFO := {
	"remembrance": "Someone wore a costume and called himself Kṛṣṇa. Vraja only laughed: the real one has butter on His fingers.",
}


func play() -> void:
	await open_card("A traveller at the evening fire: a king in Kāśī has put on a costume and says, \"I am Kṛṣṇa.\"")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	var t := actor("brahmana", "teller", {"name": "Pilgrim Vāmana", "state": "talk"})
	var nanda := actor("gopa_elder", "seat_r", {"state": "sit"})
	var s1 := actor("sridama", "seat_l", {"state": "sit"})
	var p := me("seat_front")
	pose(p, "sit")
	await cam("fire", 8.0, 0.01)
	await narrate("The cows are in, the lamps are low, and a pilgrim from the holy city Kāśī has been given a blanket and a bowl of warm milk. Everyone wants news of Dvārakā.")
	await say(t, "I have walked a long way, children, and I bring you a funny story and a serious one. First the funny: in Kāśī there is a king called Pauṇḍraka.", "smile")
	await say(t, "His friends flatter him all day long: \"You are the true Vāsudeva! The other one is a fraud!\" He sent a messenger to Dvārakā with a very bold demand.", "mischief")
	var c := await ask(t, "What do you think he demanded of Kṛṣṇa?", [
		{"text": "That Kṛṣṇa give back His conch and disc.", "aff": {"sakha": 1}, "reply": "Close! Also: that Kṛṣṇa drop the name Vāsudeva and come and surrender to him.", "reply_expr": "smile"},
		{"text": "That Kṛṣṇa share His butter.", "aff": {"forest": 1}, "reply": "Ha! No butter, I am afraid. Something sillier.", "reply_expr": "laugh"},
		{"text": "That Kṛṣṇa fight him in a wrestling match.", "aff": {"elders": 1}, "reply": "Not quite; but a fight was coming.", "reply_expr": "smile"},
	])
	await say(t, "The messenger delivered it in the assembly in Dvārakā. Everyone in the hall burst out laughing.", "happy")
	await time("night", 0.1)
	await scene("hall", {"time": "noon", "music": "dvaraka", "mood": "gold", "vision": true})
	var k := actor("krsna_prince", "throne", {"state": "sit", "face": "front"})
	var m := actor("soldier", "before_throne+-1,0.5", {"name": "Pauṇḍraka's messenger", "state": "bow"})
	actor("king", "left", {"state": "idle"})
	actor("balarama_prince", "right", {"state": "idle"})
	await cam(k, 7.0, 0.01)
	await narrate("Kṛṣṇa listens to the whole message, smiling. Then He answers in a calm voice.")
	await say(k, "Tell your king: yes, the disc will go. I will send it exactly where he is.", "mischief")
	await narrate("He mounts His chariot with its banner of Garuḍa and rides to Kāśī. King Pauṇḍraka comes out to meet Him — and what a sight.")
	await scene("battlefield", {"time": "afternoon", "music": "battle", "mood": "gold", "vision": true})
	var f := actor("king", "center+2,0", {"name": "Pauṇḍraka", "scale": 1.3})
	var kk := actor("krsna_prince", "center+-3,0", {"face": f})
	await say(f, "Behold! Two extra arms made of gold, a painted conch, a cardboard-bright disc, a garland of forest flowers — I am Vāsudeva!", "angry")
	await say(kk, "Pauṇḍraka, you ask for My name, My disc, My conch. Here is My disc.", "calm")
	await narrate("Kṛṣṇa's disc Sudarśana spins out like a ring of sunrise. It parts the costume from the king in a single bright pass, and Pauṇḍraka falls — thinking only of Kṛṣṇa as he does, for the first time truly.")
	flash(Color(1, 0.95, 0.8))
	await liberate(f)
	await narrate("His friend Sudakṣiṇa, the king of Kāśī's son, then performed a fire sacrifice to destroy Dvārakā. A fiery woman rose from the flames and ran towards the city.")
	await scene("dvaraka", {"time": "dusk", "music": "danger", "mood": "fire", "vision": true})
	var fr := actor("arista", "center+3,0", {"scale": 1.6})
	var kd := actor("krsna_prince", "palace", {"face": fr})
	await narrate("In Dvārakā people ran to Kṛṣṇa: \"Fire is coming!\" He only smiled, like someone who has seen a very small candle. He sent the disc once more.")
	await liberate(fr)
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	t = actor("brahmana", "teller", {"name": "Pilgrim Vāmana", "state": "talk"})
	nanda = actor("gopa_elder", "seat_r", {"state": "sit"})
	p = me("seat_front")
	pose(p, "sit")
	await cam("fire", 8.0, 0.01)
	await say(nanda, "A man put on four arms and called himself Kṛṣṇa? Our Kṛṣṇa has two arms — and one of them is usually in the butter pot.", "happy")
	var q := await ask(t, "Little one, how would YOU know the real Kṛṣṇa from a fake?", [
		{"text": "He has a flute and a peacock feather.", "aff": {"forest": 1}, "prema": 1, "reply": "A fine sign.", "reply_expr": "smile"},
		{"text": "He looks at you and you feel loved.", "aff": {"gopi": 1}, "prema": 1, "reply": "No costume can do that, child. You said it well.", "reply_expr": "bliss"},
		{"text": "He would never ask anyone to give up His name.", "aff": {"elders": 1}, "reply": "Humble, yes. Costume-wearers are always loud.", "reply_expr": "smile"},
	])
	var ok := await quiz(t, "One more: how many people had to be afraid of the fire woman in Dvārakā?", ["Everyone ran", "Only the cows", "Nobody could be afraid, they were sure of Kṛṣṇa", "Just Balarāma"], 0,
		"Yes, at first all ran, until Kṛṣṇa's disc turned the fire back.", "Everyone ran, truly. Even brave people run from fire. Then Kṛṣṇa's disc turned it back.")
	await say(nanda, "Tell us, pilgrim… does He still wear His peacock feather?", "worried")
	await say(t, "He wears a crown, dear Nanda. But on a quiet night, they say, He turns His face toward the north and says one word: Vraja.", "smile")
	remember("A king in Kāśī put on a costume and called himself Kṛṣṇa. Nanda laughed and said our Kṛṣṇa has only two arms and a butter pot.")
	await close_card()
