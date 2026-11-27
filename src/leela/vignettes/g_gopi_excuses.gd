extends "res://src/leela/vignettes/_kit.gd"
## A neighbour wants to see the baby — for the fourth time today. She needs an excuse.

const META := {"title": "An excuse to visit", "spot": "gopis", "era": ["gokula"], "from": 6, "to": 10, "repeat": true}


func play() -> void:
	var gp: Figure = cast["gopi_a"]
	var y: Figure = cast["yasoda"]
	await begin(gp)
	rename(gp, "Mālatī")
	await say(gp, "{name}, psst! I've already been to Yaśodā's house three times today. Once for salt, once for a lamp-wick, once to \"ask about the weather\".", "worried")
	await say(gp, "If I go again she'll laugh at me. But I haven't seen Him since noon! Help me think of a reason.", "sad")
	var c := await ask(gp, "", [
		{"text": "\"Borrow a little fire for your hearth.\"", "aff": {"gopi": 1}},
		{"text": "\"Bring back the ladle you borrowed.\" (Borrow it first.)", "aff": {"sakha": 1}},
		{"text": "\"Ask whether the baby needs fanning in this heat.\"", "prema": 1},
		{"text": "\"You don't need a reason. Just go.\"", "aff": {"elders": 1}},
	])
	await walk_all([[gp, near(y, 1.3, 0.6)], [player, near(y, 2.3, 1.2)]])
	face(gp, y)
	face(y, gp)
	pose(y, "idle")
	match c:
		0: await say(gp, "Yaśodā, dear — my fire went out. Could I take a little coal from yours?", "smile")
		1: await say(gp, "Yaśodā, dear — I've brought back your ladle. Er. The one I borrowed. Just now.", "smile")
		2: await say(gp, "Yaśodā, dear — it's so hot! Does the little one need fanning? I've brought a fan. I always carry a fan.", "smile")
		3: await say(gp, "Yaśodā… I've come to see Him. That's all. That's the only reason.", "bliss")
	if c == 3:
		await say(y, "At last, an honest visitor! Come in. He's awake and kicking.", "happy")
	else:
		await say(y, "Mālatī. You've come four times today. Your fire has gone out more often than the sun has set. Come in — He's awake.", "mischief")
	sfx("laugh_child", 0.6)
	await narrate("Mālatī sits by the baby and forgets entirely about fire, ladles, and fans.")
	var d := await ask(gp, "Thank you, {name}. What shall I bring Him tomorrow?", [
		{"text": "A little bell for His ankle.", "aff": {"gopi": 1}},
		{"text": "Fresh butter, of course.", "aff": {"elders": 1}},
		{"text": "Just bring yourself.", "prema": 1},
	])
	if d == 2:
		await say(gp, "Myself. Yes. That's what He seems to want from everyone.", "bliss")
	pose(y, "churn")
	await leave()
