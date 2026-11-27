extends Leela
## SB 10.50 — Jarāsandha's sieges; the city of Dvārakā.
## Read: https://vedabase.io/en/library/sb/10/50/

const INFO := {
	"remembrance": "A whole city built in a night on the sea, so that no one else would be hurt for His sake.",
}


func play() -> void:
	await open_card("A brāhmaṇa pilgrim arrives at the well with sand from the western sea on his feet, and stories of a city that floats.")
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var br := actor("brahmana", "courtyard", {"name": "Pilgrim from Dvārakā"})
	var gp := actor("gopa_elder", "courtyard+-2,1")
	var s := actor("sridama", "courtyard+2,1")
	var st := actor("stoka", "courtyard+2.8,1.6")
	var p := me("courtyard+0,2")
	await cam(br, 8.0, 0.01)
	await narrate("A wandering brāhmaṇa stops at the village well for water. His sandals are worn through, and he has the salt of a faraway sea on his clothes. The children, who never let a traveller pass without questions, surround him.")
	await say(br, "I come from Dvārakā, on the western shore. It is a city that has only been standing a short while, but the story of how it came to be is already old.", "smile")
	await say(s, "Is that where Kṛṣṇa lives now?", "surprised")
	await say(br, "It is. Sit, children. Shall I tell it?", "smile")
	var c := await ask(br, "First, a riddle. A king named Jarāsandha, Kaṁsa's father-in-law, was furious when Kaṁsa died. He came with armies. How many times do you think Kṛṣṇa and Balarāma defeated him?", [
		{"text": "Once.", "aff": {"sakha": 1}, "reply": "If only! Try again, little one — more.", "reply_expr": "smile"},
		{"text": "Seventeen times.", "aff": {"elders": 1}, "prema": 1, "reply": "Seventeen! You must have been listening. Seventeen armies, each defeated — and each time Jarāsandha, whom They let live, came back with another.", "reply_expr": "happy"},
		{"text": "A hundred times.", "aff": {"forest": 1}, "reply": "Close, in spirit, but it was seventeen.", "reply_expr": "smile"},
	])
	await scene("mathura", {"vision": true, "time": "dusk", "music": "battle", "mood": "storm"})
	var k := actor("krsna_prince", "center+-1,1.5")
	var b := actor("balarama_prince", "center+1,1.5")
	var j := actor("jarasandha", "gate+0,-2", {"name": "Jarāsandha", "scale": 1.3})
	await cam("center", 10.0, 0.01)
	await narrate("Twenty-three armies of horses, elephants, chariots and foot soldiers ring Mathurā. The brothers ride out, break the lines like Indra breaking mountains. Balarāma seizes Jarāsandha and is about to finish him — but Kṛṣṇa stops Him. 'Let him go, Brother. He will bring other armies, and those armies will come to be broken.' So the Lord lets the wicked king live, so that the earth's burden might be gathered up and removed.")
	await say(j, "I will come again. I will come again!", "angry")
	await narrate("Seventeen times this happens. Then, as the eighteenth army forms, a new enemy arrives, from the west: Kālayavana, who had been told by Nārada that only the Yadus could challenge him, and who now stood at Mathurā's gates with three crores of barbarian soldiers.")
	await say(k, "Brother, two armies at once, and our people will be caught in the middle. Mathurā is a land-city. We need a fortress they cannot reach, where no mortal siege can touch the Yadus.", "worried")
	var d := await ask("Pilgrim from Dvārakā", "If you could pick a place for a city that no army could reach, where would you put it?", [
		{"text": "On top of a mountain.", "aff": {"forest": 1}, "reply": "Very natural. But the sea is better.", "reply_expr": "smile"},
		{"text": "In the middle of the sea.", "aff": {"sakha": 1}, "prema": 1, "reply": "That is just what Kṛṣṇa chose!", "reply_expr": "happy"},
		{"text": "Up in the sky.", "aff": {"gopi": 1}, "reply": "Imaginative! But Kṛṣṇa kept His city on the sea.", "reply_expr": "smile"},
	])
	await scene("dvaraka", {"vision": true, "time": "dawn", "music": "dvaraka", "mood": "gold"})
	var vk := actor("krsna_prince", "shore+0,1.5")
	var vsh := actor("demigod", "center+0,1", {"name": "Viśvakarmā, architect of the gods", "scale": 1.1})
	await cam("center", 12.0, 0.01)
	await narrate("The Lord calls on Viśvakarmā, the architect of the gods. In an instant, twelve leagues of land rise from the sea, and on them Viśvakarmā builds a city by the book: wide avenues, a thousand golden towers, wells and parks, markets and docks, gates with silver doors, Vedic temples. Every home has its garden. The gods themselves send gifts.")
	var mem := await play_game("memory", {"title": "Plan the city of Dvārakā", "icons": ["keep_lotus", "keep_lamp", "keep_conch", "keep_bell", "keep_pot", "keep_garland"], "seconds": 40})
	await narrate("When the city is ready, Kṛṣṇa uses His mystic power to move all His subjects to it in one night, while they sleep. Balarāma stays behind to protect Mathurā, and Kṛṣṇa Himself walks out unarmed through the gate to meet Kālayavana.")
	await say(vk, "Kālayavana! Come on, then!", "mischief")
	await narrate("But that is a story for another evening. For now: when Mathurā's people woke, they were all in Dvārakā, in beds under painted ceilings, and the first thing they smelled was the sea.")
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	br = actor("brahmana", "courtyard", {"name": "Pilgrim from Dvārakā"})
	s = actor("sridama", "courtyard+2,1")
	p = me("courtyard+0,2")
	await say(s, "A city on the sea? Does it have a Govardhana?", "surprised")
	await say(br, "It has its own beauty. But no hill like yours, little friend. I have not seen one.", "smile")
	var q := await quiz(br, "Who built Dvārakā?", ["Viśvakarmā, at Kṛṣṇa's order", "Jarāsandha", "The villagers of Mathurā"], 0,
		"Yes! The gods' own architect.",
		"Viśvakarmā. Jarāsandha only tried to knock down Mathurā.")
	await ask(s, "Śrīdāmā looks at you. \"Do you think He misses us there, in His big shining city?\"", [
		{"text": "Yes. I know He does.", "aff": {"gopi": 1}, "prema": 1, "reply": "Me too. I know it too.", "reply_expr": "sad"},
		{"text": "Maybe, but He is busy.", "aff": {"elders": 1}, "reply": "He is always busy for someone else.", "reply_expr": "sad"},
		{"text": "Let's play a game and not think about it.", "aff": {"sakha": 1}, "reply": "Good idea. Kṛṣṇa would say so too.", "reply_expr": "smile"},
	])
	remember("A pilgrim told us that Kṛṣṇa built a whole city on the sea in one night. Even with all its towers, I would trade it for one afternoon in our pasture.")
	await close_card()
