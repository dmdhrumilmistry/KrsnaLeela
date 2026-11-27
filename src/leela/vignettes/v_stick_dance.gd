extends "res://src/leela/vignettes/_kit.gd"
## The cowherd boys' stick dance: clack, clack, turn!

const META := {"title": "The stick dance", "spot": "sakhas", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": true}


func play() -> void:
	var su: Figure = cast["subala"]
	var sd: Figure = cast["sridama"]
	await begin(su)
	await say(su, "{name}, grab a stick! We're practising the stick dance for the festival. Śrīdāmā keeps hitting my knuckles.", "happy")
	await say(sd, "Because you keep putting your knuckles where my stick is going!", "mischief")
	var c := await ask(su, "Whose partner will you be?", [
		{"text": "Subala's.", "aff": {"sakha": 1}},
		{"text": "Śrīdāmā's.", "aff": {"sakha": 1}},
		{"text": "Both — make it a circle of three!", "prema": 1},
	])
	pose(su, "dance")
	pose(sd, "dance")
	pose(player, "dance")
	var r := await play_game("rhythm", {"title": "Clack the sticks!", "hint": "Strike left and right in time with the drum.", "music": "vraja_day", "beats": 24, "lanes": 2, "icon": "aff_sakha"})
	pose(su, "idle")
	pose(sd, "idle")
	pose(player, "idle")
	var score: float = r.get("score", 1.0)
	if score >= 0.75:
		await say(sd, "Not one knuckle hit! {name}, you're dancing in the front row.", "happy")
		affinity("sakha", 1)
	elif score >= 0.4:
		await say(su, "Pretty good! Only a few clacks in the air.", "smile")
	else:
		await say(sd, "Ow. Ow. That's fine. I have nine more knuckles.", "mischief")
	var k: Figure = krsna
	face(k, player)
	emote(k, "music")
	await say(k, "Not bad! But you're forgetting the turn at the end. Watch Me — clack, clack, spin!", "happy")
	pose(k, "dance")
	await wait(1.0)
	pose(k, "idle")
	await ask(su, "Show Him your spin?", [
		{"text": "(Spin — and land perfectly.)", "aff": {"sakha": 1}, "reply": "Wah! Kṛṣṇa's clapping!", "reply_expr": "happy"},
		{"text": "(Spin — and land in Śrīdāmā's arms.)", "aff": {"gopi": 1}, "prema": 1, "reply": "That's a new move. Keep it in. Everyone will love it.", "reply_expr": "mischief"},
	])
	if c == 2:
		await say(sd, "A circle of three works better. We should always dance like that.", "smile")
	await leave()
