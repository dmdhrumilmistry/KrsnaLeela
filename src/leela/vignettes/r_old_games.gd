extends "res://src/leela/vignettes/_kit.gd"
## Hide-and-seek, the old way - and Śrīdāmā asks, "What would Kṛṣṇa have said?"

const META := {"title": "The old games", "spot": "sakhas", "era": ["viraha", "remembrance"], "from": 48, "to": 90, "repeat": true}

const SAYINGS := [
	["When someone was too slow to find Him", ["\"I was right here the whole time! Behind your back!\"", "\"Give up and I'll give you butter.\"", "\"I'm not hiding. I'm resting.\""]],
	["When Śrīdāmā dropped the ball in the river", ["\"Never mind - the Yamunā wanted to play too.\"", "\"Go and get it, slowpoke!\"", "\"Balarāma will fetch it.\""]],
	["When a calf ran off during lunch", ["\"Keep eating, I'll bring them all back.\"", "\"Calves first, lunch later.\"", "\"Everyone, find a calf!\""]],
]


func play() -> void:
	var s: Figure = cast["sridama"]
	await begin(s)
	await say(s, "{name}, let's play hide-and-seek. Like before. I'll hide - you seek. No peeking!", "smile")
	var hints := ["You hear someone trying very hard not to sneeze.", "A calf is staring at a bush, very interested.", "Somebody's dhoti is sticking out from behind a post."]
	var r := await seek_game(s, {"spots": ["cowshed+-2.2,1.2", "cart+0.9,0.4", "twin_trees+0.6,-1.2", "neighbour2+-1.4,0.8"],
		"objective": "Find Śrīdāmā", "hint_lines": hints})
	await say(s, "Found me! You were always good at this.", "happy")
	var i := randi() % SAYINGS.size()
	var item_: Array = SAYINGS[i]
	var opts: Array = (item_[1] as Array).duplicate()
	var c := await ask(s, "%s - what would Kṛṣṇa have said? Do you remember?" % item_[0], opts)
	if c == 0:
		await say(s, "Yes! Exactly that! You even said it in His voice.", "bliss")
		prema(1)
	else:
		await say(s, "Ha! Maybe. But I think He'd have said %s" % opts[0], "smile")
	await say(s, "Whenever we play, I feel Him peeking. He always peeked. And then said He didn't.", "smile")
	await ask(s, "Again tomorrow?", [
		{"text": "Every day. For Him.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Every day - and next time I hide.", "aff": {"sakha": 1}},
	])
	await leave()
