extends Leela
## SB 10.34 — Nanda Mahārāja saved (Sudarśana Vidyādhara) and Śaṅkhacūḍa slain.
## Read: https://vedabase.io/en/library/sb/10/34/

const INFO := {
	"remembrance": "A snake swallowing Nanda Baba became a shining sky-dweller at the touch of Kṛṣṇa's foot.",
}


func play() -> void:
	await open_card("A pilgrimage by ox-cart to the Ambikā forest — and something huge moving through the thicket at night.")
	await scene("yamuna", {"time": "afternoon", "music": "kirtan", "mood": "warm", "seed": 34})
	var n := actor("nanda", "bank+0,0.6", {"face": 1})
	var sn := actor("gopa_elder", "bank+1.4,1", {"face": -1, "name": "Sunanda"})
	var y := actor("yasoda", "bank+-1.4,1.2", {"face": 1})
	var k := actor("krsna", "ghat+1,1.4", {"face": -1})
	var b := actor("balarama", "ghat+2,1", {"face": -1})
	var br := actor("brahmana", "kadamba+1,0.6", {"face": 1, "state": "pray", "name": "Priest"})
	var p := me("bank+0.6,2.2")
	await cam("bank+0.5,1", 8.5, 0.01)
	await narrate("The cowherds have yoked their oxen and brought their families all the way to Ambikāvana, a forest sacred to Lord Śiva and his consort Ambikā, beside the river Sarasvatī.")
	await narrate("They bathe in the river, worship Lord Paśupati, and give the brāhmaṇas cows, gold, cloth and sweet grain mixed with honey.")
	await say(n, "{name}, carry this to the priest for me — the honey-grain. With both hands, carefully.", "smile")
	var c := await ask("", "", [
		{"text": "Offer it with a bow.", "aff": {"elders": 1}},
		{"text": "Offer it — and slip a flower on top.", "cost": {"flower": 1}, "aff": {"elders": 1}, "prema": 1},
	])
	await walk(p, br.global_position + Vector3(0.8, 0, 0.6))
	pose(p, "bow")
	await say(br, "May Lord Śiva bless you, child — and may your heart always rest at the feet of the Lord whom Śiva himself worships.", "smile")
	pose(p, "idle")
	await narrate("Nanda, Sunanda and the other elders keep a strict vow that day: no food, only water. At night they lie down to sleep on the riverbank, under the stars.")

	# The python
	await scene("yamuna", {"time": "night", "music": "danger", "mood": "moon", "seed": 34})
	var n2 := actor("nanda", "bank+0,0.4", {"face": 1, "state": "sleep"})
	var sn2 := actor("gopa_elder", "bank+2.6,0.8", {"face": -1, "state": "sleep", "name": "Sunanda"})
	var g3 := actor("gopa_elder", "bank+3.6,1.6", {"face": -1, "state": "sleep", "name": "Cowherd"})
	p = me("bank+1.4,2.2")
	pose(p, "sleep")
	await cam("bank+1,1", 7.5, 0.01)
	await narrate("In the middle of the night, something moves through the thicket. Long. Heavy. Hungry.")
	sfx("rumble", 0.6)
	var snake := actor("kaliya", "left+2,0.4", {"face": 1, "scale": 0.8, "name": "Great serpent"})
	snake.set_tint(Color(0.6, 0.65, 0.45))
	await walk(snake, n2.global_position + Vector3(-0.9, 0, 0))
	pose(snake, "attack")
	shake(0.3)
	pose(n2, "scared")
	await say(n2, "Kṛṣṇa! Kṛṣṇa, my child! A snake — it's swallowing me! Save me, I'm Yours!", "cry")
	pose(p, "idle")
	pose(sn2, "idle")
	pose(g3, "idle")
	await narrate("Everyone leaps up. The cowherds snatch burning sticks from the fire and beat the great snake with them.")
	var t := await ask("", "The serpent has Nanda Baba by the legs!", [
		{"text": "Grab a burning stick and help!", "aff": {"elders": 1}},
		{"text": "Run and wake Kṛṣṇa!", "prema": 1},
		{"text": "Grab Nanda's hands and pull!", "aff": {"elders": 2}},
	])
	if t == 1:
		await narrate("You don't have to run far. He is already coming.")
	else:
		var r := await play_game("tap", {"title": "Drive it off!", "hint": "Beat at the serpent with the firebrands!", "icon": "aff_elders", "taps": 26, "seconds": 8.0, "sound": "whoosh"})
		await narrate("The flames hiss on its scales. It doesn't even notice. It only swallows further.")
	var k2 := actor("krsna", "right", {"face": -1})
	await walk(k2, snake.global_position + Vector3(1.2, 0, 0.4), true)
	await narrate("Then Kṛṣṇa, Lord of His devotees, steps up — and simply touches the snake with His foot.")
	flash(Color(1, 0.95, 0.8))
	sfx("chime")
	fx("light", snake.head_position(), {"amount": 40})
	var sx: Vector3 = snake.global_position
	await vanish(snake, 0.6)
	var sv := actor("demigod", sx, {"face": 1, "glow": true, "name": "Sudarśana the Vidyādhara"})
	sv.set_alpha(0.0)
	await appear(sv, 1.0)
	pose(n2, "idle")
	await narrate("The serpent's body falls away like an old skin. In its place stands a radiant being with golden necklaces, his head bowed before Kṛṣṇa.")
	await say(k2, "Who are you, shining one? And how did you come to have such a terrible body?", "calm")
	pose(sv, "bow")
	await say(sv, "I am Sudarśana, a Vidyādhara. I was rich and beautiful, and I flew wherever I liked in my sky-chariot. One day I saw some sages of Aṅgirā's line — plain-looking, thin from austerity — and I laughed at them, proud of my own good looks.", "sad")
	await say(sv, "They said: then be a snake. And I was. But look what the curse brought me — the touch of Your foot, the feet of the teacher of all the worlds. My curse has been my greatest blessing. Please, let me go home.", "bliss")
	var q := await ask(k2, "{name}, you heard him. What should we learn from Sudarśana?", [
		{"text": "Never laugh at someone because of how they look.", "aff": {"elders": 1}, "prema": 1, "reply": "Yes. The plainest-looking people are often the greatest.", "reply_expr": "smile"},
		{"text": "Even a curse can lead to You.", "prema": 2, "reply": "Everything can lead to Me, if you let it.", "reply_expr": "calm"},
		{"text": "Don't sleep near the bushes!", "aff": {"sakha": 1}, "reply": "Ha! Also good advice.", "reply_expr": "laugh"},
	])
	await narrate("Sudarśana walks around Kṛṣṇa, bows once more, and rises back into the sky. The cowherds finish their worship and go home to Vraja, telling the story the whole way.")
	pose(sv, "fly")
	await vanish(sv, 1.2)
	pose(n2, "hug")
	await say(n2, "My boy. My boy saved me.", "cry")

	# Śaṅkhacūḍa
	await caption("Some time later — a spring night in Vṛndāvana.", 2.8)
	await scene("rasa", {"time": "moonlit", "music": "flute_call", "mood": "moon", "seed": 92})
	var k3 := actor("krsna", "circle+-0.8,-0.6", {"face": 1, "state": "flute"})
	var b3 := actor("balarama", "circle+0.8,-0.6", {"face": -1})
	var ga := actor("gopi_a", "circle+-2,0.8", {"face": 1, "state": "sit"})
	var gb := actor("gopi_b", "circle+-1,1.6", {"face": 1, "state": "sit"})
	var gc := actor("gopi_c", "circle+1.6,1.2", {"face": -1, "state": "sit"})
	p = me("circle+0.4,2.2" if gopi() else "right+-2,1.6")
	if gopi():
		pose(p, "sit")
	await cam("circle", 9.0, 0.01)
	await narrate("Kṛṣṇa and Balarāma, garlanded and dressed in fresh cloth, have gone into the forest at evening with the young women of Vraja, who sing about Them with love.")
	if not gopi():
		await narrate("You came looking for the brothers with a message from Mother Rohiṇī — and stopped at the edge of the trees, because They are singing, and you can't bear to interrupt.")
	await say(b3, "Look at the moon rising, and the stars. Smell the lotuses on the wind — and the bees, drunk on jasmine!", "smile")
	await narrate("Then the two brothers sing together, the whole scale of notes woven into one song. The gopīs forget everything — their hair comes loose, their garlands slip, and they don't notice at all.")
	fx("notes", k3.head_position(), {"amount": 24})
	var e := await play_game("echo", {"title": "The brothers' song", "rounds": 3, "start_len": 3})
	music("danger")
	sfx("gasp")
	var sc := actor("sankhacuda", "right", {"face": -1, "scale": 1.5})
	await narrate("And right in front of Them, as bold as a thief, a yakṣa named Śaṅkhacūḍa, a servant of Kuvera the god of wealth, strides out of the dark — a shining jewel on his head — and begins driving the women away to the north like stolen cattle.")
	mood("crimson")
	walk_all([[ga, "left+2,0"], [gb, "left+3,1"], [gc, "left+1,-0.4"]], true)
	if gopi():
		await say(sc, "Move! All of you — that way!", "angry")
		var d := await ask("", "He's driving you into the dark!", [
			{"text": "Cry out: \"Kṛṣṇa! Balarāma! Help us!\"", "prema": 1},
			{"text": "Grab your friend's hand and run together.", "aff": {"gopi": 1}},
		])
		await play_game("dodge", {"hazard": "debris", "seconds": 8.0, "density": 0.4})
	else:
		var d := await ask("", "The yakṣa is driving the girls away!", [
			{"text": "Shout for Kṛṣṇa and Balarāma!", "prema": 1},
			{"text": "Throw a stone at the yakṣa!", "aff": {"sakha": 1}},
		])
	await say(ga, "Kṛṣṇa! Rāma! Save us!", "cry")
	await say(k3, "Don't be afraid! We're coming!", "angry")
	await narrate("The brothers snatch up logs of śāla wood and run after him like Time and Death themselves. Śaṅkhacūḍa sees Them coming and panics — he drops the women and runs for his life.")
	walk(sc, "left+-6,0", true)
	await walk(b3, "left+2.6,0.6", true)
	await say(b3, "Stay with Me. You're safe now.", "calm")
	await walk(k3, "left+-4,0", true)
	sfx("thunder")
	flash()
	shake(0.5)
	await narrate("Kṛṣṇa catches him, far away, in an instant — and with one blow of His fist, strikes the crest jewel from the yakṣa's head.")
	await liberate(sc, k3)
	mood("moon")
	music("flute_call")
	await walk(k3, "left+1.6,0.8")
	fx("sparkle", k3.head_position(), {"amount": 30, "color": Color(1, 0.9, 0.5)})
	await walk(p, k3.global_position + Vector3(1.0, 0, 0.6))
	face(k3, p)
	var j := await ask(k3, "{name}, look how it shines. Who should have it?", [
		{"text": "Balarāma — He protected everyone.", "aff": {"elders": 1}, "prema": 1, "reply": "Exactly what I was thinking.", "reply_expr": "happy"},
		{"text": "Mother Yaśodā!", "aff": {"elders": 1}, "reply": "She'd only hang it on the cow. …Actually, I like that idea. But not this time.", "reply_expr": "laugh"},
		{"text": "You, Kṛṣṇa.", "prema": 1, "reply": "I don't need jewels. I have all of you.", "reply_expr": "calm"},
	])
	await narrate("And while the gopīs watch, Kṛṣṇa gives the shining jewel, with great pleasure, to His elder brother.")
	await walk(k3, b3.global_position + Vector3(0.8, 0, 0.2))
	emote(b3, "star")
	await say(b3, "For Me? Little brother, you did all the running!", "happy")
	await say(k3, "And You stood guard. That's the harder job.", "smile")
	remember("A huge snake tried to swallow Nanda Baba — at a touch of Kṛṣṇa's foot it became a shining being freed from a curse. Later a thief tried to drive away the gopīs, and Kṛṣṇa gave his crest jewel to Balarāma.")
	await close_card()
