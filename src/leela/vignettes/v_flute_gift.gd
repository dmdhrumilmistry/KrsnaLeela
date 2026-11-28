extends "res://src/leela/vignettes/_kit.gd"
## Kṛṣṇa teaches you a tune on His flute - and, if your friendship is ripe, cuts you one of your own.

const META := {"title": "Learn the flute", "spot": "krsna", "era": ["vrindavan"], "from": 16, "to": 39, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	await begin(k)
	pose(k, "flute")
	fx("notes", k.head_position(), {"once": true})
	await narrate("Kṛṣṇa is leaning against the courtyard post with His flute at His lips, playing a little tune that makes the calves look up from the grass.")
	pose(k, "idle")
	await say(k, "{name}! Want to learn? It's easy. I play, you play it back. Just four notes - the cows' names, really.", "smile")
	var r := await play_game("echo", {"title": "Echo Kṛṣṇa's tune", "rounds": 4, "start_len": 3})
	if r.get("score", 1.0) >= 0.7:
		await say(k, "Listen to you! The calves came running. That's how I know a tune is right.", "happy")
		affinity("cows", 1)
	else:
		await say(k, "Hm, that last bit sounded like a frog being polite. Good frogs, though!", "mischief")
	await quiz(k, "Tell me - what's the secret of a flute?", ["It has to be empty inside", "It has to be made of gold", "It has to be very long"], 0,
		"Empty! Nothing inside it but My breath. That's why it sings so well.",
		"No - it has to be empty. Nothing inside but My breath. That's the whole secret.")
	if has_keep("flute"):
		await say(k, "Have you been practising on yours? Play Me something tomorrow. Even if it squeaks.", "smile")
	elif earned(["sakha", "cows"], 9):
		await say(k, "Wait here.", "mischief")
		await walk(k, "twin_trees+-1.6,-1.0", true)
		await narrate("He disappears among the bamboo at the edge of the yard. You hear a snap, and some careful whittling, and some tuneless tootling.")
		await wait(0.8)
		await walk(k, near(player, -1.0, 0.1))
		face(k, player)
		await say(k, "For you. I cut it Myself. The holes are a little crooked, but so is My smile when I play.", "happy")
		keepsake("flute")
		remember("Kṛṣṇa cut a flute for me from the bamboo at the edge of the yard. It mostly squeaks. I will keep it forever.")
		prema(1)
		await ask(k, "Go on - blow!", [
			{"text": "(Blow gently.) A small, sweet note.", "prema": 1, "reply": "There it is! Your first note. The flute will remember it.", "reply_expr": "bliss"},
			{"text": "(Blow hard.) A tremendous squeak.", "aff": {"sakha": 1}, "reply": "Ha ha! The peacocks thought you were a peacock!", "reply_expr": "happy"},
		])
	else:
		await say(k, "Keep coming to the pasture with Me. When the bamboo is ready - and you're ready - I'll cut you a flute of your own.", "smile")
	await leave()
