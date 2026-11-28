extends Leela
## SB 10.79 - Balarāma's pilgrimage; Balvala; the club-duel.

const INFO := {
	"remembrance": "Balarāma walked all the holy rivers of the land, and came back to stop two cousins from fighting.",
}


func play() -> void:
	await open_card("Rohiṇī, Balarāma's mother, sits with the village children and traces His long walk across the land.")
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var roh := actor("rohini", "courtyard", {"state": "sit"})
	var sri := actor("sridama", "courtyard+1.6,0.2", {"state": "sit"})
	var p := me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(roh, "My Rāma has been walking. Not to war - to holy places, to bathe, to give gifts, to bow. A messenger has told me His route, and I tell it on my fingers.", "smile")
	await say(roh, "First came a demon named Balvala, the son of Ilvala. Every new-moon day he spoiled the sages' sacrifice with dust, with blood, with filthy rain.", "worried")
	await scene("forest", {"time": "afternoon", "music": "danger", "mood": "storm", "vision": true, "seed": 7})
	var bv := actor("pralamba", "clearing+2,-1", {"name": "Balvala", "scale": 1.7, "state": "attack"})
	var bal := actor("balarama_prince", "left", {"face": bv})
	await narrate("Balarāma sees the storm and thinks of His plough and club. They fly to His hands. With the plough He hooks the demon from the sky; with the club He cracks the demon's head.")
	var r := await play_game("tap", {"title": "Plough and club", "hint": "Tap together with Balarāma!", "icon": "hand", "taps": 14, "seconds": 7.0, "sound": "drum_dha"})
	await liberate(bv)
	await narrate("The sages bless Him. Balarāma then sets out on a pilgrimage of the whole land: Prabhāsa and Sarasvatī, Prayāga, Gaṅgā, Gayā, Kāverī, Rāmeśvara by the southern sea… He bathes in the rivers and gives away cows and gold.")
	await scene("hall", {"time": "noon", "music": "mathura", "mood": "gold", "vision": true})
	var m := await play_game("memory", {"title": "Match Balarāma's holy places", "icons": ["item_flower", "keep_lotus", "keep_conch", "keep_lamp"], "seconds": 40})
	await narrate("When He is on His way home, Balarāma hears that the great war at Kurukṣetra has ended with almost every king dead, and that His disciples Bhīma and Duryodhana are about to fight a duel with maces. He arrives and finds both great warriors ready.")
	var bb := actor("arjuna", "center+-2.5,0", {"name": "Bhīma", "state": "fight"})
	var dd := actor("sisupala", "center+2.5,0", {"name": "Duryodhana", "state": "fight"})
	actor("balarama_prince", "front", {"state": "idle"})
	var c := await ask("", "Balarāma could stop them, or let them fight. What would you do?", [
		{"text": "Stop them - war is never worth it.", "aff": {"elders": 1}, "prema": 1},
		{"text": "Let them fight - this is their karma.", "aff": {"forest": 1}},
		{"text": "Watch to see who is truly better.", "aff": {"sakha": 1}},
	])
	await narrate("He tries speaking. They don't listen, each full of grudge. Balarāma shrugs, and says, 'Fate will have its way,' and goes to Dvārakā - and then to Naimiṣa, where the sages ask Him to finish His amends.")
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	roh = actor("rohini", "courtyard", {"state": "sit"})
	sri = actor("sridama", "courtyard+1.6,0.2", {"state": "sit"})
	p = me("courtyard+-1.2,1.2")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(roh, "So many rivers, so many cows given. And my boy walked all that way - just to see the world He made. He sounds just like the little boy who went to the bank to look at water.", "bliss")
	await ask(roh, "{name}, if you could walk to any holy river, where would you go?", [
		{"text": "The Yamunā - it's already holy to me.", "aff": {"gopi": 1}, "prema": 1, "reply": "A sweet answer, my dear. The Yamunā is Kṛṣṇa's own.", "reply_expr": "bliss"},
		{"text": "Wherever Balarāma has been.", "aff": {"sakha": 1}, "reply": "Then you'd walk forever. Come, rest.", "reply_expr": "laugh"},
		{"text": "I'd stay and look after the cows.", "aff": {"cows": 1}, "reply": "The cows say thank you.", "reply_expr": "smile"},
	])
	keepsake("bell")
	remember("Rohiṇī told on her fingers how Balarāma walked the holy rivers, and we gave her a small bell for His return.")
	await close_card()
