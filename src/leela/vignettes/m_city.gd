extends "res://src/leela/vignettes/_kit.gd"
## Śrīdāmā dares you to explore the great city of Mathurā. What will you bring back?

const META := {"title": "Explore the city", "spot": "sakhas", "era": ["mathura"], "from": 41, "to": 45, "repeat": false}


func play() -> void:
	var s: Figure = cast["sridama"]
	await begin(s)
	await say(s, "{name}! Look at it — walls taller than Govardhana, gates of gold, and everyone wearing shoes. Shoes! Let's look around.", "happy")
	await say(s, "We'll stay together. If we get lost, moo, and I'll moo back.", "mischief")
	var spots := {
		"sweets": {"at": "shop+0.6,1.4", "label": "A sweet shop", "icon": "keep_sweet"},
		"garlands": {"at": "shop2+-0.6,1.4", "label": "A garland seller", "icon": "item_flower"},
		"palace": {"at": "palace+-2.5,2.5", "label": "The palace gates", "icon": "question"},
	}
	await explore_all("Explore Mathurā with Śrīdāmā", spots, _visit)
	await walk(s, near(player, 1.0, 0.2))
	face(s, player)
	await ask(s, "Well? Do you like the city?", [
		{"text": "It's grand. But it doesn't smell of cows.", "aff": {"cows": 1}, "reply": "Exactly! How do they live without cows?", "reply_expr": "happy"},
		{"text": "I'd like it if Kṛṣṇa were walking with us.", "prema": 1, "reply": "Everything's better when He's walking with us.", "reply_expr": "sad"},
	])
	await leave()


func _visit(id: String) -> void:
	var s: Figure = cast["sridama"]
	match id:
		"sweets":
			await narrate("Towers of laḍḍus, golden and round, stacked higher than your head. The shopkeeper eyes your dusty feet.")
			var c := await ask("", "The shopkeeper says he'll trade one laḍḍu for a lump of fresh Vraja butter.", [
				{"text": "Trade — and save the laḍḍu for Kṛṣṇa.", "cost": {"butter": 1}, "prema": 1},
				{"text": "No thanks. Mother Yaśodā's sweets are better.", "aff": {"elders": 1}},
			])
			if c == 0:
				set_flag("saved_laddu", true)
				await think("I'll keep it wrapped in a leaf until I see Him.")
		"garlands":
			await narrate("A garland seller is threading jasmine at astonishing speed. He tells you, glowing, that two cowherd boys came by and he gave them his best garlands — and they blessed him.")
			await say(s, "Two cowherd boys! That's them! Even here, everyone loves them in one minute flat.", "happy")
			affinity("sakha", 1)
		"palace":
			await narrate("Guards with spears, and walls so high the sun goes behind them early. Somewhere inside is the king who sent all the demons to Vraja.")
			await say(s, "I don't like it here. Let's go back to the carts.", "worried")
