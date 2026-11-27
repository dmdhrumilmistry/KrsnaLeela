extends "res://src/leela/vignettes/_kit.gd"
## Float a little ghee lamp on the Yamunā, and make a wish.

const META := {"title": "A lamp on the river", "spot": "forest", "era": ["viraha", "remembrance"], "from": 48, "to": 90, "repeat": true}


func play() -> void:
	var pk: Figure = cast["peacock"]
	await begin(pk, -1.6, 0.8)
	await walk(player, "riverside+0,2")
	await cam(stage.resolve("riverside+0,0.8") + Vector3(0, 1.4, 0), 4.5, 1.0)
	ambience("water_loop", true)
	await narrate("You've brought a little lamp made from a leaf-cup — a cotton wick, a spoonful of ghee. The gopīs say the Yamunā carries lamps all the way to wherever He is.")
	var r := await play_game("hold", {"title": "Set the lamp on the water", "hint": "Hold and release to lower it gently, keeping the flame inside the golden band.", "seconds": 8, "difficulty": 0.3, "icon": "keep_lamp"})
	var l := fx("light", "riverside+0,0.5", {"duration": 6.0})
	if r.score >= 0.5:
		await narrate("It floats. The flame leans, steadies, and sails off downstream, small and brave.")
	else:
		await narrate("It tips — rights itself — and the flame, against all odds, stays lit. It sails off downstream.")
	var c := await ask("", "What do you wish, as it goes?", [
		{"text": "That He's happy, wherever He is.", "prema": 2},
		{"text": "That He comes home, even for one day.", "aff": {"elders": 1}, "prema": 1},
		{"text": "That I never forget a single thing about Him.", "aff": {"forest": 1}, "prema": 1},
	])
	if c == 1 and chapter >= 66:
		await think("Balarāma came home for two months. Maybe one day He will too. Maybe everyone will meet again, somewhere.")
	elif c == 0:
		await think("If He's happy, then I am. That's the strange thing. I really am.")
	if not has_keep("lamp") and earned(["forest", "elders"], 10):
		keepsake("lamp")
		remember("I floated a ghee lamp on the Yamunā and made a wish for Him. I kept the second lamp, to light again.")
	ambience("water_loop", false)
	go(player, "courtyard+0.8,1.6")
	await leave()
