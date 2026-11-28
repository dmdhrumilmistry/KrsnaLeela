extends Leela
## SB 10.33 - The rāsa dance.
## Read: https://vedabase.io/en/library/sb/10/33/

const INFO := {
	"remembrance": "Between every two of us, there He was - and each of us was sure He danced with her alone.",
}


func play() -> void:
	await open_card("The great circle dance under the autumn moon - a night that lasted as long as a night of Brahmā.")
	if gopi():
		await _gopi()
	else:
		await _gopa()
	await _morning()
	await close_card()


func _ring(figs: Array, radius: float, phase: float) -> void:
	var c: Vector3 = stage.resolve("circle")
	for i in figs.size():
		var a := phase + TAU * i / figs.size()
		go(figs[i], c + Vector3(cos(a) * radius, 0, sin(a) * radius * 0.7))


func _gopi() -> void:
	await scene("rasa", {"time": "moonlit", "music": "rasa", "mood": "moon"})
	var ring: Array = []
	var rigs := ["gopi_a", "gopi_b", "gopi_c", "gopi_a", "gopi_b"]
	for i in 6:
		var kf := actor("krsna", "circle", {"face": 1, "glow": true})
		kf.set_alpha(0.0)
		ring.append(kf)
		if i < 5:
			ring.append(actor(rigs[i], "circle", {"face": -1, "name": "Gopī"}))
		else:
			ring.append(me("circle"))
	_ring(ring, 3.4, 0.0)
	await cam("circle", 11.0, 0.01)
	await narrate("On the bank of the Yamunā, the gopīs join hands in a great ring. And then the wonder: Kṛṣṇa expands Himself, so that between every two gopīs stands Kṛṣṇa, His arms around their shoulders.")
	for f in ring:
		if (f as Figure).rig_id == "krsna":
			appear(f, 1.0)
	await wait(1.0)
	fx("sparkle", "circle", {"amount": 80, "radius": 4.0})
	await narrate("And every gopī is certain He is beside her alone.")
	var c := await ask(ring[0], "{name}! Are you ready? Don't let go of My hand.", [
		{"text": "Never.", "prema": 2},
		{"text": "Only if You keep up with me!", "aff": {"gopi": 1}, "prema": 1},
	])
	for f in ring:
		pose(f, "dance")
	for s in 4:
		_ring(ring, 3.4, s * 0.35)
		await wait(0.7)
	sfx("drum_dha")
	await narrate("Bangles, anklets and waist-bells ring together. Kṛṣṇa among them shines like a dark sapphire set among gold - and the gopīs, with their singing and their glistening faces, are like lightning flashing among dark clouds.")
	var r := await play_game("rhythm", {"title": "The rāsa dance", "hint": "Step with Him - left, right, with the bells!", "music": "rasa", "beats": 32, "icon": "music", "lanes": 2})
	await narrate("Above, the sky fills with the airplanes of the demigods and their wives, crowding to watch. Kettledrums sound in the clouds; flowers fall; the heavenly singers sing.")
	flower_rain(8.0)
	sfx("conch", 0.6)
	for s in 4:
		_ring(ring, 3.4, 1.4 + s * 0.35)
		await wait(0.7)
	await narrate("One gopī lifts her voice in a clear melody that climbs above His own, in perfect harmony. He laughs with delight and praises her. Another sings the same tune in a different rhythm - and He praises her too.")
	var h := await play_game("echo", {"title": "Sing above His melody", "rounds": 4, "start_len": 3})
	await say(ring[0], "Wonderful, {name}! Even the cuckoos have gone quiet to listen.", "bliss")
	await narrate("When the dancers grow tired, they lean on Him, resting an arm on His shoulder. He wipes the perspiration from their faces with His own hand, as gently as a mother.")
	for f in ring:
		pose(f, "sway")
	await caption("The moon stopped in the sky.", 2.6)
	await narrate("And the night does not end. Without anyone noticing, it stretches into a night of Brahmā - longer than all the ages of the world - and still it feels like a single moment.")

	# Bathing and the forest
	for f in ring:
		pose(f, "idle")
	await narrate("Then, to refresh them, He walks into the Yamunā, and the gopīs follow, splashing Him from every side and laughing while the demigods shower flowers. Afterward He wanders with them through the gardens on the bank, bees following His garland.")
	fx("splash", "riverbank+0,-1", {"amount": 50})
	sfx("splash")
	await narrate("(Long after, when King Parīkṣit heard of this night, he asked how the protector of dharma could do such things. The sage Śukadeva answered: the Lord is like fire, which burns everything offered to it and is never stained. No one else should imitate Him - that would be like someone who is not Śiva trying to drink an ocean of poison. But whoever hears of the gopīs' pure love with faith is freed from lust, and finds devotion.)")
	await narrate("And the men of Vraja? Yogamāyā kept them asleep, each sure his family was beside him all night. No one felt anything but peace.")
	await time("dawn", 2.0)
	mood("warm")
	await say(ring[0], "The night of Brahmā is over. Go home now, My dear ones. Go home.", "calm")
	await narrate("They do not want to. But He asked - and so they go.")


func _gopa() -> void:
	await scene("rasa", {"time": "moonlit", "music": "rasa", "mood": "moon", "vision": true})
	var p := me("front+4,1")
	await cam("circle", 16.0, 0.01)
	await narrate("All night long you dream the same dream: far away by the river, a ring of lights turning under the moon, and music - drums in the clouds, bells, singing.")
	var lights := fx("glow", "circle", {"amount": 60, "radius": 3.4})
	fx("sparkle", "circle", {"amount": 60, "radius": 4.0})
	flower_rain(6.0)
	await narrate("You never get close. But your feet keep time with it in your sleep.")
	var r := await play_game("rhythm", {"title": "The music in the dream", "hint": "Keep time with the faraway drums.", "music": "rasa", "beats": 20, "icon": "music", "lanes": 1})
	await narrate("The moon does not move. The night goes on and on - longer, the sages say, than all the ages of the world - and you sleep through all of it, deep and safe, the way every man and boy in Vraja slept that night.")
	await caption("Morning.", 2.4)
	stop(lights)


func _morning() -> void:
	await scene("yamuna", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var cows: Array = []
	for i in 3:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "right+%d,%d" % [-i * 2, (i % 2)], {"face": -1}))
	var p := me("bank+2,1.6")
	await cam("bank+1,1", 7.5, 0.01)
	if gopi():
		await narrate("The next morning you come down to the river with your water pot, as always, as if nothing had happened. Your feet are still dancing.")
	else:
		await narrate("The next morning you take the cows down to the river to drink. The sand on the bank is full of footprints - round and round, a great circle of them, like the track of a dance.")
	await walk(p, "bank+0,0.8")
	await narrate("Something glints in the sand. A glass bangle - green and gold - half-buried in the footprints.")
	keepsake("bangle")
	sfx("sparkle")
	var k := actor("krsna", "left+2,1.2", {"face": 1})
	await walk(k, p.global_position + Vector3(-1.0, 0, 0.3))
	face(k, p)
	face(p, k)
	if gopi():
		await say(k, "(yawning hugely) Good morning, {name}! Did you sleep well?", "mischief")
		var c := await ask(k, "", [
			{"text": "\"Sleep? What's that?\"", "aff": {"gopi": 1}, "prema": 1, "reply": "(innocently) Strange. I slept like a baby.", "reply_expr": "mischief"},
			{"text": "Hold up the bangle. \"I lost this last night.\"", "prema": 2, "reply": "I know. I saw it fall. I left it for you to find, so you'd know it wasn't a dream.", "reply_expr": "calm"},
		])
		await quiz(k, "Tell Me a secret. Last night, who were you dancing with?", ["With all of them", "With You - only me", "With the moon"], 1,
			"…That's what every single one of them says. And every single one of them is right.",
			"Hmm! Every other gopī I asked said, \"With You - only me.\" And every one was right.")
	else:
		await say(k, "(yawning hugely) Morning, {name}! What did you find?", "mischief")
		var c := await ask(k, "A bangle? Whose is it, do you think?", [
			{"text": "One of the village girls'. I'll find her and give it back.", "aff": {"gopi": 1}, "prema": 1, "reply": "Keep it safe for now. One day you'll know whose it is.", "reply_expr": "calm"},
			{"text": "Yours! You're wearing bangles now?", "aff": {"sakha": 1}, "reply": "Ha! Maybe I am. Maybe I danced all night. Who knows?", "reply_expr": "laugh"},
			{"text": "I dreamed of music by the river all night.", "prema": 2, "reply": "Did you? Then keep that bangle - it's proof that some dreams are true.", "reply_expr": "smile"},
		])
		await quiz(k, "What do you think all these footprints in a circle are from?", ["A herd of deer", "A dance", "Balarāma chasing his tail"], 1,
			"A dance. A very, very long one. Don't tell the elders - they slept through it.",
			"Ha! Look - they go round and round, two by two. A dance! The elders slept through the whole thing.")
	remember(g("The morning after a night of strange music, I found a glass bangle in the sand, inside a great circle of footprints.",
		"Between every two of us stood Kṛṣṇa, and each of us was sure He danced with her alone. In the morning I found my lost bangle in the sand."))
