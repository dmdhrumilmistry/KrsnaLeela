extends "res://src/leela/vignettes/_kit.gd"
## A calf is born in Nanda's cowshed in the same season as Kṛṣṇa. You get to name her.

const META := {"title": "A newborn calf", "spot": "cows", "era": ["gokula"], "from": 6, "to": 9, "repeat": false}

const NAMES := ["Gaurī", "Śyāmalī", "Makhanī", "Gopālī"]


func play() -> void:
	var cw: Figure = cast["cow"]
	await begin(cw, -1.4, 1.0)
	var calf := extra("calf", near(cw, -0.9, 0.5), {"name": "Calf", "face": cw, "state": "lie"})
	sfx("calf_moo", 0.7)
	await narrate("In the straw beside her mother lies a calf, born this morning - all knees and eyelashes, trying to work out what legs are for.")
	pose(calf, "idle")
	await wait(0.4)
	await narrate("She stands. Wobbles. Stands again. Her mother licks her so hard she nearly falls over.")
	var n: Figure = cast["nanda"]
	await say(n, "{name}! A girl calf, in the same season as my son. That's a lucky calf. You found her - you name her.", "happy")
	var c := await ask("", "What will you call her?", [
		{"text": "Gaurī - she's pale as fresh milk.", "aff": {"cows": 1}},
		{"text": "Śyāmalī - she has a dark patch like a little rain cloud.", "prema": 1},
		{"text": "Makhanī - \"Little Butter\".", "aff": {"sakha": 1}},
		{"text": "Let the baby Kṛṣṇa choose.", "aff": {"elders": 1}},
	])
	if c == 3:
		await narrate("You carry the question to the courtyard. The baby listens, considers, and says, \"Gaa!\"")
		await say(n, "Gaa! Then she's Gopālī - she belongs to Gopāla. Ha ha!", "happy")
	set_flag("calf_name", NAMES[c])
	await say(n, "%s it is. Tie a bell on her, {name} - a calf with a bell never gets lost for long." % NAMES[c], "smile")
	await explore("Tie the little bell on %s" % NAMES[c], {"calf": {"at": calf, "label": "Tie the bell", "icon": "keep_bell"}})
	sfx("cow_bell", 0.8)
	emote(calf, "love")
	await narrate("Ting. She shakes her head, surprised at the sound, then does it again on purpose. Ting, ting.")
	await ask("", "%s nuzzles your hand, looking for milk." % NAMES[c], [
		{"text": "Laugh and guide her back to her mother.", "aff": {"cows": 1}},
		{"text": "Promise her she'll be the best-loved calf in Vraja.", "prema": 1},
	])
	await leave()
