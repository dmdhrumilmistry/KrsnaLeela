extends Leela
## SB 10.59 — The killing of the demon Naraka.
## Read: https://vedabase.io/en/library/sb/10/59/

const INFO := {
	"remembrance": "Kṛṣṇa rode Garuḍa through six walls of fortress to free sixteen thousand women, and refused none of them.",
}


func play() -> void:
	await open_card("The Yadu messenger arrives at the courtyard with sparks on his cloak: \"The demon Naraka is no more.\"")
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var m := actor("soldier", "courtyard", {"name": "Yadu messenger"})
	var s := actor("sridama", "courtyard+2,1")
	var st := actor("subala", "courtyard+3,1.8")
	var y := actor("yasoda", "courtyard+-2,1")
	var p := me("courtyard+0,2")
	await cam(m, 8.0, 0.01)
	await narrate("The Yadu messenger shakes the dust off his cloak. In Dvārakā, he says, news came from Indra, king of heaven: a demon named Naraka had stolen the earrings of Aditi, the mother of the gods, and snatched sixteen thousand princesses from their homes.")
	await say(s, "Sixteen thousand? How big is his palace?", "surprised")
	await say(m, "A fortress, Śrīdāmā. Six walls, one inside another: first of stone, then water, then fire, then wind, then a belt of iron spikes and poison, and the last of mountains. And demons guarding every gate.", "calm")
	var c := await ask(m, "If you had to break into a fortress like that, what would you bring?", [
		{"text": "A very big club.", "aff": {"sakha": 1}, "reply": "Good. Kṛṣṇa's club and discus are both ready.", "reply_expr": "smile"},
		{"text": "A friend who can fly.", "aff": {"forest": 1}, "prema": 1, "reply": "Yes! He called Garuḍa, the great eagle.", "reply_expr": "happy"},
		{"text": "A good plan.", "aff": {"elders": 1}, "reply": "He had one. It was: go straight through.", "reply_expr": "mischief"},
	])
	await scene("heaven", {"vision": true, "time": "noon", "music": "story", "mood": "gold"})
	var k := actor("krsna_prince", "center+0,1.5", {"name": "Kṛṣṇa"})
	var sb := actor("satyabhama", "center+1.6,1.5", {"name": "Satyabhāmā"})
	var ga := actor("demigod", "left+0,1", {"name": "Garuḍa"})
	await cam("center", 10.0, 0.01)
	await narrate("Kṛṣṇa mounts Garuḍa, the king of birds, with His wife Satyabhāmā beside Him. Together they fly over the sea and the mountains to the island of Prāgjyotiṣa. Satyabhāmā is the one who has asked to go: Naraka is the son of the Earth, and she is the Earth's descendant in a way.")
	await narrate("At the first wall, Kṛṣṇa smashes the stone gate with His club. At the second, His arrows split the water. At the third, they cut through fire. Garuḍa beats his wings and blows away the wind of the fourth. Kṛṣṇa's discus cuts the iron spikes. At the sixth, Mura the five-headed demon rises and attacks.")
	var r := await play_game("dodge", {"hazard": "fire", "seconds": 9.0, "density": 0.7})
	await narrate("Mura swallows the world with his five mouths and roars. Kṛṣṇa takes aim with His discus, and in an instant, Mura's heads are gone. His seven sons rush out to avenge him. They, too, are finished.")
	await narrate("Naraka himself comes out on a huge elephant, with a spear in his hand, and fights. Satyabhāmā watches, smiling at the sight of her Lord facing an army alone. Kṛṣṇa's discus flies.")
	var ne := actor("sankhacuda", "left+2,0", {"name": "Naraka", "scale": 1.9})
	await liberate(ne)
	await narrate("Naraka's mother, the Earth, comes up from the ground, lifting the golden earrings that he had stolen, and a garland, and the jewel-umbrella of Varuṇa, and with them she prays.")
	await say("Earth", "O Lord, my son's end was Your gift. Take these, and protect his son Bhagadatta, who is afraid.", "cry")
	var d := await ask("Yadu messenger", "What should Kṛṣṇa do for Bhagadatta, Naraka's frightened son?", [
		{"text": "Make him king and be kind to him.", "aff": {"elders": 1}, "prema": 1, "reply": "Exactly. That is what He did.", "reply_expr": "happy"},
		{"text": "Let him go home.", "aff": {"forest": 1}, "reply": "A fair answer. But Kṛṣṇa also gave him a kingdom.", "reply_expr": "smile"},
		{"text": "Send him to school.", "aff": {"sakha": 1}, "reply": "He might have liked that. Probably he did.", "reply_expr": "mischief"},
	])
	await narrate("Then Kṛṣṇa walks into Naraka's palace. In every room is a princess, some looking out of windows, some on rooftops. Sixteen thousand, one hundred. They see the Lord come in, and each one says in her heart: 'This is the one I wished for. Let me serve Him.'")
	var q := await quiz("Yadu messenger", "{name}, what did Kṛṣṇa do with the sixteen thousand princesses?", ["Sent them all to Dvārakā, and married them, each in her own palace", "Sent them back to their fathers", "Left them in the fortress"], 0,
		"Yes! They had been taken from their homes, and no one else would have them. He gave each one a palace, and a home, and His time.",
		"He took them to Dvārakā and married them, each in her own palace. They had been taken from their homes and no longer had any.")
	await narrate("In Dvārakā He manifested in as many forms as there were wives, so that each had Him in her own palace, at the same time. Each queen thought: 'He is with me.' And each was right.")
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	m = actor("soldier", "courtyard", {"name": "Yadu messenger"})
	y = actor("yasoda", "courtyard+-2,1")
	p = me("courtyard+0,2")
	await say(y, "Sixteen thousand wives, and every one thinks He is with her.", "smile")
	await say(m, "And it's true, Mā. In every palace. Even His own mother would not know where to find Him.", "smile")
	await say(y, "I would know. I would know where to find Him.", "mischief")
	var f := await ask(m, "Do you think He remembers Vraja among so many?", [
		{"text": "Yes, I'm sure He does.", "aff": {"gopi": 1}, "prema": 1, "reply": "He asks about Vraja every day. I swear it.", "reply_expr": "smile"},
		{"text": "I don't know.", "aff": {"sakha": 1}, "reply": "He does. He says so, to anyone who will listen.", "reply_expr": "smile"},
	])
	remember("The Yadu messenger told how Kṛṣṇa broke six walls of fortress and freed sixteen thousand princesses. For each of them, He has a palace and a place. Surely, then, He has one for Vraja too.")
	await close_card()
