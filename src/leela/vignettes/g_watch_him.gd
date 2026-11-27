extends "res://src/leela/vignettes/_kit.gd"
## Yaśodā asks you to keep an eye on Kṛṣṇa for one minute. One minute is a long time.

const META := {"title": "Watch Him for Mother", "spot": "yasoda", "era": ["gokula"], "from": 9, "to": 10, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	var k: Figure = krsna
	await begin(y)
	pose(y, "idle")
	await say(y, "{name}, thank goodness. The milk is on the fire and the calves have got loose. Watch Gopāla for me — just for a minute. Don't take your eyes off Him!", "worried")
	await me_say("Not for a moment, Mother.")
	await walk(y, "cowshed+-2,1", true)
	await narrate("You turn to look at Kṛṣṇa. You blink once. The courtyard is empty.")
	var r := await seek_game(k, {"spots": ["butter_pots+0.6,0.6", "cart+0.8,0.5", "mortar+0.5,-0.6", "cowshed+-2.5,-1.2"],
		"objective": "Find little Kṛṣṇa before Mother comes back!",
		"hint_lines": ["Only a buttery handprint here…", "You hear a jingle of ankle-bells — then silence.", "A monkey points somewhere, very helpfully, and then eats a banana."]})
	expr(k, "mischief")
	emote(k, "butter")
	await narrate("There He is — cheeks shining with butter, holding a pot almost as big as Himself.")
	await say(k, "Shh!", "mischief")
	await walk(y, near(k, 1.4, 0.4))
	face(y, k)
	await say(y, "And what is my butter doing on my son's face?", "angry")
	var c := await ask(y, "{name}? You were watching Him. What happened?", [
		{"text": "I looked away for one blink, Mother. I'm sorry.", "aff": {"elders": 1}, "reply": "One blink! That's all He ever needs. I know, child, I know.", "reply_expr": "smile"},
		{"text": "The butter jumped into His hands. I saw it.", "aff": {"sakha": 1}, "reply": "Jumped! Did it now. You've been learning from Him.", "reply_expr": "mischief"},
		{"text": "He was hungry, Mother. Can He keep it?", "prema": 1, "reply": "…Of course He can. Who else is it all for?", "reply_expr": "bliss"},
	])
	if r.get("tries", 1) <= 1:
		await say(y, "At least you found Him quickly. Nobody else ever can.", "smile")
	set_flag("watched_baby_krsna", true)
	await leave()
