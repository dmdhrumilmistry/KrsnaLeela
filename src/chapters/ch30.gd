extends Leela
## SB 10.30 — The gopīs search for Kṛṣṇa.
## Read: https://vedabase.io/en/library/sb/10/30/

const INFO := {
	"remembrance": "We asked the trees, the tulasī, the deer and the earth itself: have you seen Him?",
}


func play() -> void:
	await open_card("He has vanished. The moonlit forest is suddenly enormous.")
	if gopi():
		await _gopi()
	else:
		await _gopa()
	await close_card()


func _gopi() -> void:
	await scene("rasa", {"time": "moonlit", "music": "separation", "mood": "moon"})
	var ga := actor("gopi_a", "circle+-1.6,0.6", {"face": 1})
	var gb := actor("gopi_b", "circle+1.4,0.2", {"face": -1})
	var gd := actor("gopi_a", "circle+0.6,1.6", {"face": -1, "name": "Gopī"})
	var p := me("circle+-0.4,1.4")
	await cam("circle", 9.0, 0.01)
	await narrate("A moment ago He was here. Now there is only the moon, the jasmine, and the empty sand where His feet were.")
	await say(ga, "Kṛṣṇa! Don't play with us — come out!", "cry")
	await narrate("Like a herd of elephant cows who have lost their leader, the gopīs scatter through the forest, half-mad with longing, asking everything they meet.")
	var spots := {
		"fig": {"at": "left+3,-1", "label": "Ask the great fig tree", "icon": "aff_forest"},
		"jasmine": {"at": "bower+1,1", "label": "Ask the jasmine bush", "icon": "item_flower"},
		"tulasi": {"at": "bower2+-1,1", "label": "Ask Tulasī", "icon": "lotus"},
		"doe": {"at": "right+-2,0.4", "label": "Ask the doe", "icon": "aff_forest"},
		"earth": {"at": "front+0,-0.4", "label": "Ask the Earth", "icon": "star"},
	}
	var lines := {
		"fig": [ga, "Great fig tree, aśvattha, banyan — you're so tall! Did you see the son of Nanda go by, the one who steals hearts with a smile?"],
		"jasmine": [gb, "Mālatī, mallikā, jasmine — did He touch you as He passed? You're trembling — I think He did."],
		"tulasi": [gd, "Tulasī, dear to Govinda — He always wears you, with the bees buzzing around. Did He go this way?"],
		"doe": [ga, "Friend doe, your eyes are shining. Did He pass with His arm on someone's shoulder? I can smell His garland on the breeze…"],
		"earth": [gb, "Earth, your grass is standing on end with joy. Is that from His feet tonight, or from long ago, when He lifted you as the boar?"],
	}
	await explore_all("Ask the forest where He went", spots, func(id):
		var l: Array = lines[id]
		await say(l[0], l[1], "cry"))
	await narrate("No one answers. The trees only bow lower under their fruit, as if bowing to Someone who walked past.")

	# Acting out His pastimes
	await narrate("Then something strange happens. Their minds are so full of Him that they begin to become Him — acting out His pastimes, one after another.")
	pose(ga, "crawl")
	await say(gb, "(kicking a friend playing the cart) Waaah! I'm baby Kṛṣṇa and I want MILK!", "cry")
	var role := await ask("", "Your friends look at you. Which pastime will you play?", [
		{"text": "Lift your shawl over everyone's head like Govardhana.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "Call the cows with an imaginary flute.", "aff": {"cows": 1}, "prema": 1},
		{"text": "Say \"Close your eyes, don't be afraid!\" like the forest fire.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Pretend to be Yaśodā, tying up a naughty friend with a garland.", "aff": {"elders": 1}, "prema": 1},
	])
	pose(ga, "idle")
	if role == 0:
		pose(p, "lift")
		await say(gd, "Under here, everyone! Don't be afraid of Indra's rain!", "happy")
	elif role == 1:
		pose(p, "flute")
		await narrate("You call: \"Dhavalī! Gaṅgā! Haṁsī!\" — and your friends cry out \"Well played!\" just as the cowherd boys do.")
	elif role == 2:
		await narrate("Your friends close their eyes, trusting you completely. For a moment you feel what He feels — and it makes you cry.")
	else:
		await narrate("You tie your friend with a garland. She covers her face with her hands, peeking through her fingers just like Him.")
	await wait(0.4)
	pose(p, "idle")
	await narrate("And then they stop, because it only makes the emptiness bigger.")

	# The footprints
	await say(gb, "Look! Here — footprints!", "surprised")
	await narrate("In a corner of the forest, in the soft earth: His footprints. The flag, the lotus, the thunderbolt, the elephant goad, the barleycorn — the marks on His soles.")
	await play_game("trace", {"title": "Follow His footprints", "shape": "footprints"})
	await narrate("And beside them — a second set. Small, light steps. Someone went with Him.")
	await quiz(ga, "Look, {name} — here her footprints stop, but His go on, pressed deeper. What does it mean?", ["She ran ahead", "He carried her", "She flew away"], 1,
		"He carried her! Whoever she is, she must have worshiped Him perfectly.",
		"No — look how deep His prints are. He carried her. Whoever she is, she worshiped Him perfectly.")
	await say(gd, "And here — only His toes. He stood on tiptoe to pick flowers for her. And here they sat — He must have woven the flowers into her hair.", "cry")

	# The one dearer than all
	await narrate("Following the prints, they hear weeping somewhere among the trees.")
	await play_game("seek", {"who": "gopi_c", "spots": ["bower", "bower2", "left+2,-1", "right+-2,-1"], "hint_lines": ["Someone is crying softly…", "A torn jasmine garland on the path.", "The sound is coming from a bower."]})
	var rd: Figure = _found("gopi_c")
	if rd == null:
		rd = actor("gopi_c", "bower+1,0.6", {"face": 1})
	rd.display_name = "One gopī dearer than all"
	rd.set_alpha(1.0)
	pose(rd, "cry")
	await walk(p, rd.global_position + Vector3(1.0, 0, 0.6))
	await cam(rd, 6.0, 1.0)
	await narrate("They find her alone: the one gopī He loved dearer than all, whose footprints were beside His.")
	await say(rd, "He left the others for me, and I thought I was the best of all. I said, \"I can't walk anymore — carry me wherever You want to go.\" He said, \"Climb onto My shoulder.\" And when I reached for Him — He was gone.", "cry")
	await say(rd, "O my Lord, my love, where are You? I'm Your servant — please, let me see You!", "cry")
	var comfort := await ask("", "She is shaking with sobs.", [
		{"text": "Hold her hand and cry with her.", "aff": {"gopi": 2}, "prema": 1},
		{"text": "\"We're all lost together. Let's look together.\"", "aff": {"gopi": 1}, "prema": 1},
		{"text": "Wrap your shawl around her shoulders.", "aff": {"gopi": 1}, "prema": 1},
	])
	pose(rd, "idle")
	await narrate("Then they understand: it was the same with all of them. A little pride, and He hid. Not to punish — to make the longing so big that nothing else is left.")
	await narrate("Together they go deeper into the forest, as far as the moonlight reaches. When the trees grow too dark, they turn back toward the river, talking only of Him, forgetting their homes entirely.")
	await walk_all([[rd, "riverbank+-1,1"], [p, "riverbank+0,1.4"], [ga, "riverbank+1,1.2"]])
	await say(ga, "Let's sit here, on His sand, and sing. If He hears us, He'll have to come.", "cry")
	remember("We asked the trees, the tulasī and the deer where He went. We found His footprints and hers beside them — and then found her, alone and weeping, because she had been proud too.")


func _gopa() -> void:
	await scene("rasa", {"time": "moonlit", "music": "separation", "mood": "moon", "vision": true})
	var p := me("circle+0,1.2")
	await cam("circle", 9.0, 0.01)
	await narrate("The dream goes on. You are alone in the moonlit forest, and your friend is gone — the way, in dreams, the most important person is always just around the next tree.")
	await think("Kṛṣṇa? It's me. The game's over — come out!")
	var spots := {
		"fig": {"at": "left+3,-1", "label": "Ask the great fig tree", "icon": "aff_forest"},
		"tulasi": {"at": "bower2+-1,1", "label": "Ask Tulasī", "icon": "lotus"},
		"doe": {"at": "right+-2,0.4", "label": "Ask the doe", "icon": "aff_forest"},
	}
	var lines := {
		"fig": "The fig tree only rustles. Its branches are bent low, as if it had just bowed to someone passing.",
		"tulasi": "Tulasī smells of Him. A single leaf is missing from her top, as if picked for a garland.",
		"doe": "The doe's eyes are wet and shining. She turns her head toward the river and does not answer.",
	}
	await explore_all("Ask the forest where your friend went", spots, func(id):
		await narrate(lines[id]))
	await narrate("Through the trees you glimpse the girls of the village, wandering too, calling His names. And — strangest of all — they are playing your games.")
	await narrate("One holds her shawl over the others' heads and cries, \"Under here! Don't be afraid of Indra's rain!\" Another tells her friends to close their eyes because of the fire. They are acting out every day you have spent with Him.")
	var c := await ask("", "In the dream, you watch them play your memories.", [
		{"text": "They miss Him the way I do.", "prema": 1, "aff": {"gopi": 1}},
		{"text": "That's not how it happened — the fire was much bigger!", "aff": {"sakha": 1}},
		{"text": "Maybe everyone in Vraja is just looking for Him, all the time.", "prema": 2},
	])
	await narrate("Then you see them in the soft earth: His footprints. The lotus, the flag, the thunderbolt on the soles. You would know them anywhere — you've followed them to every pasture.")
	await play_game("trace", {"title": "Follow His footprints", "shape": "footprints"})
	await narrate("The prints lead on and on. The forest gets darker. Somewhere you hear a girl weeping, and the others running to her.")
	await play_game("seek", {"who": "calf", "spots": ["bower", "bower2", "left+2,-1", "right+-2,-1"], "hint_lines": ["Something rustles.", "A little bell, very faint.", "There — behind the bower!"]})
	var cf: Figure = _found("calf")
	if cf:
		cf.set_alpha(1.0)
	await narrate("Behind the bower is only the little calf with the bell — the one who always wanders. She looks at you with Kṛṣṇa's own mischief in her eyes, as if to say: He's not here. And He's not lost, either.")
	sfx("cow_bell")
	var w := await ask("", "What do you do?", [
		{"text": "Sit down with the calf and wait.", "aff": {"cows": 1}, "prema": 1},
		{"text": "Keep calling His name into the dark.", "prema": 1},
	])
	await narrate("The moonlight thins at the edges of the forest. And from the direction of the river, you hear voices — many girls, singing together, a song so full of longing that even in the dream it makes your chest ache.")
	remember("I dreamed I was looking for Kṛṣṇa in a moonlit forest. The girls of the village were looking too — playing our days with Him, to bring Him back.")


## The figure a seek game left behind (the hider it spawned), if any.
func _found(rig: String) -> Figure:
	var best: Figure = null
	for c in stage.actors.get_children():
		if c is Figure and (c as Figure).rig_id == rig and not c.is_queued_for_deletion():
			best = c
	return best
