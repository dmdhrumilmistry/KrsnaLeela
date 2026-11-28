extends "res://src/leela/vignettes/_kit.gd"
## The gopīs can talk of nothing but His flute. What would you be, to be that close to Him?

const META := {"title": "Talk of the flute", "spot": "gopis", "era": ["vrindavan"], "from": 22, "to": 39, "repeat": false}


func play() -> void:
	var gp: Figure = cast["gopi_b"]
	await begin(gp)
	rename(gp, "Viśākhā")
	var g2 := extra("gopi_c", near(gp, 1.3, -0.3), {"name": "Lalitā", "face": gp})
	await say(g2, "…and the river stops flowing to listen, I swear it. The lotuses open as if the sun came out.", "bliss")
	await say(gp, "And the deer! Did you see them, standing with their husbands, staring at Him with their big eyes? Even the deer!", "bliss")
	await say(gp, "{name}! You were out there today. Was He playing?", "happy")
	if gopi():
		await say(g2, "We were wondering. What's the luckiest thing in all Vṛndāvana?", "calm")
	else:
		await say(g2, "You boys are lucky - you're with Him all day. But tell us - what's the luckiest thing in all Vṛndāvana?", "calm")
	var c := await ask(g2, "", [
		{"text": "The flute. It touches His lips all day long.", "aff": {"gopi": 1}},
		{"text": "The peacock feather - it rides on His head.", "aff": {"forest": 1}},
		{"text": "The cows. When they hear the flute they forget to chew.", "aff": {"cows": 1}},
		{"text": "The dust of the paths. His feet touch it every day.", "prema": 2},
	])
	match c:
		0: await say(gp, "That bamboo stick! What did it ever do to deserve that? It must have prayed for a thousand lifetimes.", "bliss")
		1: await say(g2, "The peacocks gave Him their best feathers just to be near Him. Clever birds.", "smile")
		2: await say(gp, "Yes! With grass half-chewed in their mouths, and tears in their eyes. Even the calves stop drinking.", "bliss")
		3:
			await say(g2, "…The dust.", "surprised")
			await say(gp, "Oh, {name}. That's the best answer anyone's ever given. Let's go and put some on our foreheads.", "cry")
	await quiz(gp, "And when He plays, which way do the rivers flow?", ["They almost stop - they want to stay and listen", "Faster, to tell the ocean", "Backwards, to the mountains"], 0,
		"They nearly stop! The ripples tremble like they've fallen in love.",
		"They nearly stop, {name}! Haven't you seen the ripples tremble?")
	if gopi():
		await say(g2, "When the flute calls, I forget whether I've put salt in the dal or not. My mother is very cross.", "mischief")
	else:
		await say(g2, "Tell Him… no. Don't tell Him anything. Just - make sure He plays it again tomorrow.", "bliss")
	await leave()
