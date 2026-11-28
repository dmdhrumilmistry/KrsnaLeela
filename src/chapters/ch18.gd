extends Leela
## SB 10.18 - Lord Balarāma slays the demon Pralamba.
## Read: https://vedabase.io/en/library/sb/10/18/

const INFO := {
	"remembrance": "A boy nobody knew joined our game, and Balarāma became as heavy as a mountain.",
}


func play() -> void:
	await open_card("Summer comes to Vṛndāvana - and forgets to be hot.")
	await scene("pasture", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "meadow", {"face": -1})
	var b := actor("balarama", "meadow+1.4,-0.6", {"face": -1})
	var sd := actor("sridama", "meadow+-2,0.8", {"face": 1})
	var sb := actor("subala", "meadow+-3,-0.4", {"face": 1})
	var st := actor("stoka", "meadow+-1.2,1.6", {"face": 1})
	for i in 4:
		actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 2, (i % 2) * 2 - 1], {"state": "graze"})
	var p := me("path_west")
	await cam("meadow", 9.0, 0.01)
	await narrate("It is summer - the hottest time of the year. But in Vṛndāvana, where Kṛṣṇa and His elder brother Balarāma herd the cows, summer behaves like spring.")
	await narrate("Waterfalls hum so loudly you cannot hear the crickets. Their spray keeps the trees green. Breezes come off the river cool and full of lotus scent, and the grass never dries.")
	await walk(p, "meadow+-1,2.2")
	face(p, k)
	await say(k, "{name}! You came just in time. Look at us - we can't go into the forest dressed like ordinary cowherds!", "mischief")
	await narrate("Śrīdāmā, Kṛṣṇa's dearest friend, is already sticking leaves in his hair.")
	await say(sd, "Feathers! Flowers! Red clay from the hill! Quick, before the cows get bored!", "happy")
	var lines := [
		[sb, "A peacock feather! That's for Kṛṣṇa - it's always for Kṛṣṇa."],
		[st, "Buds! Put them behind my ears - I want to look like Him!"],
		[b, "Red clay from the hill. Hold still - a stripe on your cheek. Now you are a forest warrior."],
		[k, "Fresh mango leaves! Now we can be kings of the forest."],
	]
	await play_game("gather", {"label": "decoration", "icon": "keep_feather", "count": 4, "objective": "Gather forest decorations for everyone",
		"spots": ["kadamba+1,0.6", "rock+0.4,0.8", "grove_left+2,0", "far_right+-1,1.5"],
		"on_pick": func(i):
			var l: Array = lines[mini(i - 1, 3)]
			await say(l[0], l[1], "happy")})
	var c := await ask(k, "Now dress Me. What shall I wear today?", [
		{"text": "A peacock feather in Your crown, of course.", "aff": {"forest": 1}, "reply": "Of course! The peacocks will think I'm their king.", "reply_expr": "happy"},
		{"text": "Blue lotuses over Your ears.", "aff": {"gopi": 1}, "reply": "Then everyone who looks at Me will smell the river.", "reply_expr": "smile"},
		{"text": "Red clay tilak - like a wrestler!", "aff": {"sakha": 1}, "reply": "A wrestler! Good. Balarāma, watch out - today I'm unbeatable.", "reply_expr": "mischief"},
	])
	set_flag("pralamba_dressed", c)
	fx("sparkle", k.head_position(), {"amount": 20})
	emote(k, "star")

	# Forest games
	await narrate("Then the games begin. The boys whirl and leap, wrestle and hop like frogs, swing from vines, and throw bilva fruits at each other. Some sing; some play flutes, hand cymbals and buffalo horns.")
	var bugle := await ask(sd, "{name}, you have the horn! Blow it - loud!", [
		{"text": "Blow the buffalo horn as hard as you can.", "aff": {"cows": 1}},
		{"text": "Hand it to Kṛṣṇa - He plays everything better.", "aff": {"sakha": 1}, "prema": 1},
	])
	if bugle == 0:
		var r := await play_game("tap", {"title": "Sound the horn!", "hint": "Puff, puff, puff - fill the horn with breath!", "icon": "keep_horn", "taps": 20, "seconds": 7.0, "sound": "cow_moo"})
		sfx("cow_moo")
		await say(k, "The cows think a new bull has arrived!" if r.won else "That sounded like a sad goose. I love it.", "laugh")
	else:
		pose(k, "flute")
		sfx("cow_moo")
		await say(k, "Hear that? Every cow in Vṛndāvana just looked up. But you keep it - a cowherd should have a horn.", "smile")
		pose(k, "idle")
	keepsake("horn")
	await say(k, "Now: the blindfold game! Close your eyes, {name}. Someone will tap your shoulder. Guess who!", "mischief")
	pose(p, "think")
	await wait(0.4)
	sfx("laugh_child")
	var ok := await quiz(k, "Tap, tap! …Who was it? (He is disguising His voice very badly.)", ["Śrīdāmā", "Balarāma", "Kṛṣṇa", "A monkey"], 2,
		"Caught! How did you know? …Was it the butter on My fingers?",
		"Wrong! It was Me - your nose should have told you. I smell of butter.")
	pose(p, "idle")

	# The stranger
	await narrate("While they play, one more boy wanders out of the trees. Dressed like a cowherd, smiling, a little too tall. Nobody knows him.")
	var pr := actor("sudama", "grove_right", {"name": "New boy", "face": -1})
	pr.set_tint(Color(0.88, 0.86, 0.95))
	await walk(pr, "meadow+3,0.6")
	await say(pr, "Can I play too?", "smile")
	await narrate("This is Pralamba, a demon sent by Kaṁsa, the cruel king of Mathurā. He has come to carry off Kṛṣṇa and Balarāma. Kṛṣṇa, who sees everything, knows at once - and welcomes him like an old friend.")
	await say(k, "Of course! The more the merrier. Come, stand by Me.", "smile")
	face(p, pr)
	await think("His smile doesn't move when he blinks. And his shadow seems… bigger than him.")
	var w := await ask("", "Something is not right about the new boy.", [
		{"text": "Whisper to Kṛṣṇa: \"Who is he?\"", "prema": 1},
		{"text": "Welcome him - Kṛṣṇa did.", "aff": {"sakha": 1}},
		{"text": "Stay close to Balarāma and watch.", "aff": {"elders": 1}},
	])
	if w == 0:
		await walk(p, "meadow+-0.6,0.9")
		await say(k, "(I know exactly who he is. Don't be afraid. Just play, and watch My brother.)", "calm")
	elif w == 1:
		await me_say("Welcome! Do you like bilva fruit?")
		await say(pr, "I like… everything here.", "mischief")
	else:
		await walk(p, b.global_position + Vector3(-1.0, 0, 0.8))
		await say(b, "You have good eyes, {name}. Stay near Me.", "calm")

	# The carrying game
	await say(k, "New game! Two teams. I lead one, Balarāma leads the other. Losers carry winners on their backs - all the way to the Bhāṇḍīra banyan tree!", "happy")
	var team := await ask(k, "Whose side are you on, {name}?", [
		{"text": "Yours, Kṛṣṇa!", "aff": {"sakha": 1}, "reply": "Hmm. I have a feeling we're going to lose today. On purpose.", "reply_expr": "mischief"},
		{"text": "Balarāma's.", "aff": {"elders": 1}, "reply": "Traitor! …Good choice.", "reply_expr": "laugh"},
	])
	set_flag("pralamba_team", "krsna" if team == 0 else "balarama")
	var race := await play_game("tap", {"title": "Leap-frog race!", "hint": "Hop, hop, hop to the far tree!", "icon": "aff_sakha", "taps": 24, "seconds": 8.0, "sound": "step_grass"})
	await narrate("Balarāma's team wins. Śrīdāmā and Vṛṣabha ride the losers like little kings. Kṛṣṇa Himself must carry Śrīdāmā - and He does it laughing.")
	pose(k, "carry")
	if team == 0:
		await say(sb, "{name}, you lost too! Down you go - I'm riding!", "laugh")
		pose(p, "carry")
		await narrate("You stagger along with Subala on your back. " + ("You hopped bravely - it wasn't your fault." if race.won else "He is heavier than he looks."))
	else:
		await say(st, "You won! Climb on, {name} - I'll carry you!", "happy")
		await narrate("Little Stoka groans under you, and you both fall over in the grass, laughing.")
	await narrate("And the new boy, who lost, must carry Balarāma.")
	await walk(pr, b.global_position + Vector3(0.6, 0, 0.2))
	pose(pr, "carry")
	await wait(0.4)
	music("danger")
	go(pr, "grove_right+3,-1", true)
	go(b, "grove_right+3,-1.2", true)
	await narrate("But Pralamba does not stop at the banyan. He runs on - past the tree, past the stream - far away from Kṛṣṇa, with Balarāma on his back.")
	pose(p, "idle")
	pose(k, "idle")
	await walk(p, "far_right", true)
	await cam("grove_right", 9.0, 1.0)

	# The demon revealed
	await narrate("Then Balarāma makes Himself heavy. Heavier than a boulder. As heavy as Mount Sumeru. The demon's knees shake; he cannot take one more step.")
	shake(0.4)
	sfx("rumble")
	mood("crimson")
	var px: Vector3 = pr.global_position
	remove(pr)
	var demon := actor("pralamba", px, {"scale": 1.8, "face": -1, "state": "roar"})
	flash(Color(1, 0.85, 0.6))
	sfx("gasp")
	await narrate("The disguise falls away. Pralamba stands in his real form - huge, dark as a storm cloud, his gold ornaments flashing like lightning, his eyes blazing.")
	var h := await ask("", "The demon towers over Balarāma!", [
		{"text": "Shout: \"Balarāma! Behind You!\"", "aff": {"sakha": 1}},
		{"text": "Run back to fetch Kṛṣṇa.", "aff": {"elders": 1}},
		{"text": "Stand still and trust Him.", "prema": 1},
	])
	if h == 1:
		await say(k, "(Calmly, from far away) No need, {name}. Watch.", "calm")
	await say(b, "So, you wanted to steal Me away from My friends?", "angry")
	pose(b, "fight")
	sfx("thunder")
	shake(0.7)
	flash()
	await narrate("Balarāma strikes the demon's head with His fist - the way Indra's thunderbolt strikes a mountain. Pralamba crashes down like a fallen hill.")
	await liberate(demon, b)
	mood("warm")
	music("victory")
	pose(b, "idle")

	# Celebration
	walk_all([[k, b.global_position + Vector3(-1.2, 0, 0.6)], [sd, b.global_position + Vector3(-2.2, 0, 1.2)], [sb, b.global_position + Vector3(1.4, 0, 0.8)], [st, b.global_position + Vector3(-1.6, 0, 1.8)]], true)
	await narrate("The boys come running and throw their arms around Balarāma as if He had come back from death. In the sky, the demigods shower garlands.")
	flower_rain(5.0)
	pose(sd, "hug")
	pose(st, "cheer")
	await say(sb, "Did you see? One fist! ONE!", "happy")
	await walk(p, b.global_position + Vector3(1.0, 0, 1.6))
	face(k, p)
	var f := await ask(k, "{name}… were you frightened for My brother?", [
		{"text": "Terribly. I couldn't breathe.", "aff": {"elders": 1}, "reply": "Then you love Him. That is why I let you see it.", "reply_expr": "smile"},
		{"text": "No - I knew You'd never let anything happen.", "prema": 1, "reply": "Ha! But I didn't do anything - He did. We two are never really apart.", "reply_expr": "happy"},
		{"text": "A little. But mostly I want to play again!", "aff": {"sakha": 1}, "reply": "That's the spirit of Vraja. Who's carrying whom now?", "reply_expr": "mischief"},
	])
	await quiz(k, "Tell Me - what made the big demon slow down?", ["He got tired of running", "Balarāma became as heavy as a mountain", "The cows blocked his way"], 1,
		"Exactly. No one can carry Balarāma away from Me - He becomes too heavy to steal.",
		"No, silly - Balarāma became as heavy as Mount Sumeru! Even demons can't carry a mountain.")
	remember("A boy nobody knew joined our carrying game. Balarāma let him run - and then became as heavy as a mountain.")
	await narrate("The boys walk back slowly, singing about Balarāma's fist, while the cows trail behind them, tails swishing in the cool summer breeze.")
	await close_card()
