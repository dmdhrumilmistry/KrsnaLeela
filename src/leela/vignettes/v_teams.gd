extends "res://src/leela/vignettes/_kit.gd"
## Kṛṣṇa's team against Balarāma's: the losers carry the winners. (Check the new players carefully!)

const META := {"title": "Pick a team", "spot": "sakhas", "era": ["vrindavan"], "from": 19, "to": 39, "repeat": false}


func play() -> void:
	var su: Figure = cast["subala"]
	var b: Figure = cast["balarama"]
	var k: Figure = krsna
	await begin(su)
	await say(su, "Teams! Kṛṣṇa's side against Dādā's side, like at Bhāṇḍīra. Losers carry the winners to the big tree.", "happy")
	await say(su, "And this time we check everybody's face before they join. No more strange cowherds who turn out to be demons.", "worried")
	face(b, player)
	face(k, player)
	var c := await ask(su, "Whose team are you on, {name}?", [
		{"text": "Kṛṣṇa's team!", "prema": 1},
		{"text": "Balarāma's team — somebody has to give Him a challenge.", "aff": {"sakha": 1}},
	])
	var captain: Figure = k if c == 0 else b
	await say(captain, "Good! With {name} on our side we can't lose. Probably.", "happy")
	await say(su, "First game: carry your partner across the yard without dropping them. Wobbling is allowed. Falling isn't!", "mischief")
	pose(player, "carry")
	var r := await play_game("hold", {"title": "Carry your partner", "hint": "Hold and release to keep your balance inside the golden band.", "seconds": 12, "difficulty": 0.4, "icon": "aff_sakha"})
	pose(player, "idle")
	var won: bool = r.score >= 0.5
	if won:
		await say(captain, "We won! {name} didn't wobble once. Well — once.", "happy")
		affinity("sakha", 1)
	else:
		await say(captain, "We lost! Never mind. Now we get to carry the winners, which is just as much fun if you think about it.", "smile")
	if c == 1 and won:
		await say(k, "Dādā's team won? Then I'll carry {name}. Climb up!", "happy")
		await narrate("The Lord of Vṛndāvana carries you to the big tree on His back, puffing and laughing, and refuses to put you down until everyone has seen.")
		prema(1)
	await ask(su, "Same teams tomorrow?", [
		{"text": "Same teams!", "aff": {"sakha": 1}},
		{"text": "Mix them up — everyone should get a turn with Kṛṣṇa.", "prema": 1},
	])
	await leave()
