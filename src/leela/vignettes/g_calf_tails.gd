extends "res://src/leela/vignettes/_kit.gd"
## Kṛṣṇa and Balarāma grabbed the calves' tails and went for a ride. Now round up the calves.

const META := {"title": "Runaway calves", "spot": "sakhas", "era": ["gokula"], "from": 9, "to": 10, "repeat": false}


func play() -> void:
	var s: Figure = cast["sridama"]
	await begin(s)
	await say(s, "{name}! Did you see?! Kṛṣṇa and Balarāma crawled up behind the calves and grabbed their tails!", "happy")
	await say(s, "The calves got such a fright they ran all round the yard - and the two of them got dragged through the mud, laughing their heads off!", "happy")
	pose(s, "laugh")
	sfx("laugh_child", 0.6)
	await narrate("Their mothers came running, scooped them up, and scrubbed them. But the calves are still scattered everywhere.")
	pose(s, "idle")
	await say(s, "Let's get them back in the pen before Nanda Bābā notices.", "smile")
	var r := await play_game("herd", {"animal": "calf", "count": 4, "pen": "cowshed+-1,1.5", "objective": "Lead the calves back to the cowshed"})
	if r.get("score", 1.0) >= 0.75:
		await say(s, "Every one of them! You're a real cowherd.", "happy")
		affinity("cows", 1)
	else:
		await say(s, "Most of them. The rest will come home when they're hungry. Calves always do.", "smile")
	await walk(s, near(player, 1.0, 0.0))
	face(s, player)
	var c := await ask(s, "Tomorrow they'll do it again, you know. Should we stop them?", [
		{"text": "No! Let's hide behind the cowshed and watch.", "aff": {"sakha": 1},
			"reply": "Yes! And when the calves run, we'll run alongside and cheer!", "reply_expr": "happy"},
		{"text": "We should tie the calves up - they might get hurt.", "aff": {"elders": 1},
			"reply": "You sound like my father. …You're probably right.", "reply_expr": "smile"},
		{"text": "Next time, I'm grabbing a tail too.", "aff": {"cows": 1}, "prema": 1,
			"reply": "Ha! Then I will too! The whole of Gokula, dragged through the mud by calves!", "reply_expr": "happy"},
	])
	await leave()
