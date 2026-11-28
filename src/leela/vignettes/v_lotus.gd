extends "res://src/leela/vignettes/_kit.gd"
## Since the serpent left, lotuses have come back to the Yamunā. Pick one - but which?

const META := {"title": "Lotuses on the Yamunā", "spot": "forest", "era": ["vrindavan"], "from": 17, "to": 39, "repeat": false}


func play() -> void:
	var pk: Figure = cast["peacock"]
	await begin(pk, -1.6, 0.8)
	await say("me", "The river's calling. I can smell the lotuses from here.", "smile")
	await walk(player, "riverside+0,1.6")
	await cam(stage.resolve("riverside+0,0.8") + Vector3(0, 1.4, 0), 4.5, 1.0)
	ambience("water_loop", true)
	await narrate("Where the water was black and poisoned not so long ago, the Yamunā is clear again - and full of lotuses, pink and white and blue, nodding on their long stems.")
	var spots := {
		"pink": {"at": "riverside+-1.4,0.6", "label": "A pink lotus, wide open", "icon": "lotus"},
		"white": {"at": "riverside+0,0.4", "label": "A white lotus, half asleep", "icon": "lotus"},
		"blue": {"at": "riverside+1.4,0.6", "label": "A blue lotus, the colour of Him", "icon": "lotus"},
	}
	var pick := await explore("Choose one lotus to pick", spots)
	await cam(stage.resolve("riverside+0,0.8") + Vector3(0, 1.4, 0), 4.5, 0.6)
	sfx("splash", 0.5)
	match pick:
		"pink":
			await narrate("You lean out over the water and the pink lotus comes up dripping. A bee crawls out of it, offended, and flies away.")
			affinity("forest", 1)
		"white":
			await narrate("You pick the white one gently, careful not to wake it. It smells like early morning.")
			affinity("elders", 1)
		"blue":
			await narrate("You pick the blue one. Holding it is like holding a little piece of His colour.")
			prema(1)
	var c := await ask("", "What will you do with your lotus?", [
		{"text": "Float it back on the river as a thank-you to the Yamunā.", "aff": {"forest": 1}},
		{"text": "Take it to Mother Yaśodā.", "aff": {"elders": 1}},
		{"text": "Save it for Kṛṣṇa's feet.", "prema": 1},
	])
	if c == 0:
		await narrate("It spins once on the current and drifts off toward the bend in the river, toward Kāliya's lake, which is just a lake now.")
	else:
		item("flower", 1)
		if not has_keep("lotus") and earned(["forest"], 5):
			keepsake("lotus")
			remember("I picked a lotus from the Yamunā, where the poison used to be. The river is clear again because of Him.")
	await quiz("me", "Why is the water clear again?", ["Kṛṣṇa danced on Kāliya and sent him away", "The monsoon washed it", "The cows drank the poison"], 0,
		"(Kṛṣṇa danced on the serpent's hoods until he left forever. And the river remembers.)",
		"(No - Kṛṣṇa danced on Kāliya's hoods and sent him away. How could I forget?)")
	ambience("water_loop", false)
	go(player, "courtyard+0.8,1.6")
	await leave()
