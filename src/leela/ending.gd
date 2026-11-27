extends Leela
## After the ninetieth chapter: the evening in Vraja that never ends.

func play() -> void:
	await scene("vrindavan", {"time": "dusk", "music": "flute_call", "mood": "gold"})
	var k := actor("krsna", "twin_trees+-1,-0.5", {"state": "flute", "glow": true})
	for i in 4:
		actor(["cow", "calf", "cow_brown", "cow"][i], "twin_trees+%d,%d" % [1 + i * 1.5, -1.5 - (i % 2)], {"state": "graze"})
	var p := me("courtyard")
	await cam(k, 6.5, 2.0)
	await narrate("Śukadeva Gosvāmī finished the tenth canto, and the sages of Naimiṣa sat a long while without speaking.")
	await narrate("In the scriptures the story moves on. In Vraja it never did. Every evening the cows still come home at dusk, and every evening, somewhere in the forest, a flute.")
	await walk(p, "twin_trees+0.8,1.2")
	face(p, k)
	await say(k, "There you are, {name}. Where did you go all this time?", "smile")
	await ask(k, "", [
		{"text": "Nowhere, Kṛṣṇa. I was always here.", "prema": 1},
		{"text": "I was remembering You.", "prema": 1},
		{"text": "(Say nothing. Sit beside Him.)", "prema": 1},
	])
	pose(p, "sit")
	await say(k, "Then stay. The sun is going down, and the cows know the way home.", "bliss")
	flower_rain(8.0)
	await caption("Kṛṣṇa Līlā — thank you for living in Vraja.", 4.0)
	await ui.card("Śrīmad-Bhāgavatam · Canto 10", "Hari bol", "Every chapter of the Tenth Canto is in your Leela Book, with a link to read it in full at vedabase.io.", "Your journal holds %d memories and %d keepsakes." % [Game.journal.size(), Game.keepsakes.size()], "Return")
