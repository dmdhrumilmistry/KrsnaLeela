extends "res://src/leela/vignettes/_kit.gd"
## Nanda prepares the yearly sacrifice to Indra. You ask the question nobody asks.

const META := {"title": "Preparing the sacrifice", "spot": "elders", "era": ["vrindavan"], "from": 24, "to": 24, "repeat": false}


func play() -> void:
	var n: Figure = cast["nanda"]
	await begin(n)
	var up := extra("gopa_elder", near(n, -1.4, 0.5), {"name": "Upananda", "face": n})
	await say(n, "{name}, good — more hands! The great sacrifice is coming. Every year we offer to Indra, king of the heavens, so he sends the rain.", "smile")
	await say(up, "Sweet rice, cakes, ghee, yogurt — enough to feed an army of demigods. Help us carry it all.", "calm")
	await play_game("gather", {"label": "offerings", "icon": "item_butter", "count": 3, "objective": "Carry the offerings to Nanda's door",
		"spots": ["butter_pots+0.5,0.8", "cart+0.8,0.4", "cowshed+-2,1.2"]})
	await walk(player, near(n, 1.2, 0.6))
	face(player, n)
	var c := await ask("", "Nanda Bābā is counting the pots. You have a question on the tip of your tongue.", [
		{"text": "\"Bābā — why do we worship Indra?\"", "prema": 1},
		{"text": "\"Can I carry the biggest pot?\"", "aff": {"elders": 1}},
		{"text": "(Say nothing; just help.)", "aff": {"elders": 1}},
	])
	if c == 0:
		await say(n, "Why? Because… because our fathers did, and their fathers. Because he sends the clouds. That's how it has always been.", "surprised")
		await say(up, "Children's questions. Ha! Next you'll ask why the cows give milk.", "mischief")
		await narrate("But Nanda goes quiet, and looks across the yard at his son, who is watching all of this very carefully.")
		set_flag("asked_about_indra", true)
	elif c == 1:
		await say(n, "The biggest! Then mind your feet — that one is ghee, and ghee on the floor is a broken leg waiting to happen.", "happy")
	var k: Figure = krsna
	face(k, n)
	await say(k, "Bābā… what is all this for? Who decided it? Does it help the cows?", "calm")
	await say(n, "Not now, Lālā. Later. Later I'll explain everything.", "smile")
	await think("I have a feeling Kṛṣṇa is going to ask that question again. Very soon. In front of everyone.")
	await leave()
