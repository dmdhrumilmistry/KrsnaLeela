extends Leela
## SB 10.20 - The rainy season and autumn in Vṛndāvana.
## Read: https://vedabase.io/en/library/sb/10/20/

const INFO := {
	"remembrance": "We sat in a cave while the whole sky fell, eating wild fruit, and He said the rain was His friend.",
}


func play() -> void:
	await open_card("Clouds pile up like herds of dark elephants. The rains are coming to Vṛndāvana.")
	await scene("vrindavan", {"time": "evening", "music": "vraja_evening", "mood": "warm"})
	var ge := actor("gopi_elder", "courtyard+-1,0", {"face": 1})
	var ga := actor("gopi_a", "courtyard+-2,0.8", {"face": 1})
	var gp := actor("gopa_elder", "courtyard+2.8,-0.4", {"face": -1})
	var sd := actor("sridama", "courtyard+1,0.6", {"face": -1, "state": "talk"})
	var p := me("courtyard+0.4,1.6")
	await cam("courtyard+0.5,0", 7.5, 0.01)
	await narrate("That evening the boys tell the whole village everything - the demon who carried Balarāma, the fire on every side, the eyes closed and opened under the banyan.")
	await say(sd, "And then - whoosh! - no fire. Not even smoke!", "happy")
	var c := await ask(ge, "{name}, is it true? Tell me what you saw, child.", [
		{"text": "Balarāma's fist - like thunder!", "aff": {"sakha": 1}},
		{"text": "The cows answering Kṛṣṇa by name.", "aff": {"cows": 1}},
		{"text": "Kṛṣṇa's face when He said \"close your eyes.\"", "aff": {"elders": 1}, "prema": 1},
	])
	await say(gp, "These two brothers… they must be great demigods who have come to live among us.", "surprised")
	await say(ge, "Demigods or not, they still come home hungry every night.", "smile")
	sfx("thunder", 0.6)
	await narrate("Far off, thunder rolls. Lightning flickers at the edge of the sky.")

	# The rains
	await scene("pasture", {"time": "afternoon", "music": "forest", "mood": "teal", "ambience": ["rain_loop"]})
	var rain := fx("rain", "center", {"amount": 200, "radius": 16.0})
	var k := actor("krsna", "meadow+-1,0", {"face": 1})
	var b := actor("balarama", "meadow+-2.2,-0.6", {"face": 1})
	var sb := actor("subala", "meadow+0.8,1.2", {"face": -1})
	var st := actor("stoka", "meadow+-0.2,1.8", {"face": 1})
	var cows: Array = []
	for i in 4:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 2, (i % 2) * 2 - 1], {"state": "graze"}))
	var pk1 := actor("peacock", "rock+-1,0.6", {"face": -1})
	var pk2 := actor("peacock", "rock+1.2,1.2", {"face": -1})
	p = me("meadow+-1.8,1.6")
	await cam("meadow", 9.0, 0.01)
	await narrate("The rains come. For eight months the sun drank up the earth's water; now the clouds give it all back. The scorched ground turns emerald overnight, streams that were dry overflow, and the frogs, silent all summer, start croaking at the thunder.")
	sfx("thunder")
	await say(k, "Feel it, {name}! The whole forest is drinking.", "bliss")
	pose(k, "dance")
	await narrate("And the peacocks - seeing the clouds - spread their tails and dance.")
	pose(pk1, "dance")
	pose(pk2, "dance")
	sfx("peacock")
	await say(st, "They're dancing for Kṛṣṇa! Can we dance too?", "happy")
	var r := await play_game("rhythm", {"title": "Dance with the peacocks", "hint": "Step with the drumming rain!", "music": "vraja_day", "beats": 20, "icon": "keep_feather", "lanes": 1})
	pose(k, "idle")
	await say(k, "You dance like a peacock with wet feet. That's the best kind." if r.get("score", 1.0) >= 0.5 else "Ha! The peacock just bowed to you. Out of pity, I think.", "laugh")

	# Kṛṣṇa calls the cows
	await narrate("Kṛṣṇa calls to the herd. The heavy cows hurry to Him through the rain, their udders dripping milk just from hearing His voice.")
	for cw in cows:
		go(cw, k.global_position + Vector3(randf_range(1.5, 4.0), 0, randf_range(-1.5, 1.0)))
	sfx("cow_moo")
	var cw0: Figure = cows[0]
	await wait(0.6)
	emote(cw0, "love")
	await say(b, "Look at them - they love Him so much the milk comes on its own.", "smile")

	# A riddle walk through the rain
	await say(k, "Let's play \"what is the forest saying?\" I point at something, you tell Me its lesson.", "mischief")
	var right := 0
	if await quiz(k, "Those hills - the rain beats on them all day long, but they don't move. Who are they like?", ["Stubborn buffaloes", "Devotees who stay steady when trouble pours down", "Sleepy grandfathers"], 1,
		"Yes! Let the storm fall - a devotee stays a mountain.",
		"Ha! Close… but no. They're like devotees - trouble pours on them and they don't shake."):
		right += 1
	if await quiz(k, "When the big thunder speaks, all the little frogs start croaking at once. Who are they like?", ["Students reciting when the teacher calls", "Gossiping aunties", "Hungry calves"], 0,
		"Exactly! Silent all summer, and the moment the teacher's voice comes - recitation!",
		"Ha - no, they're students! Quiet until the teacher calls, then everyone recites at once."):
		right += 1
	if await quiz(k, "Look at the evening: the fireflies are shining, but the stars are hidden by clouds. What does it mean?", ["Fireflies are stronger than stars", "In dark times, small lights look big and the true lights are hidden", "Stars are shy"], 1,
		"You're wise today. In a dark age, the little glowworms get all the attention.",
		"No - the stars are still there, behind the clouds. In dark times, small lights look big. Remember that."):
		right += 1
	set_flag("season_riddles", right)

	# The cave
	stop(rain)
	sfx("thunder")
	await say(b, "It's coming down harder. Into the cave by the waterfall - quickly!", "worried")
	await scene("cave", {"time": "afternoon", "music": "forest", "mood": "warm", "ambience": ["rain_loop", "fire_loop"]})
	fx("fire", "fire", {"amount": 18, "radius": 0.4})
	var k2 := actor("krsna", "center+-0.6,-0.4", {"face": 1, "state": "sit"})
	var b2 := actor("balarama", "fire+1,-0.6", {"face": 1, "state": "sit"})
	var sb2 := actor("subala", "center+1.4,-0.2", {"face": -1, "state": "sit"})
	var st2 := actor("stoka", "center+0.6,0.6", {"face": -1, "state": "sit"})
	p = me("center+-1.6,0.8")
	pose(p, "sit")
	await cam("center", 6.0, 0.01)
	await narrate("Inside the cave it is dry and smells of wet stone and woodsmoke. Outside, the waterfall and the rain roar together like one great drum.")
	await say(k2, "Who's hungry? I found roots and jambu fruit and ripe dates - the forest has been saving them for us.", "happy")
	emote(k2, "butter")
	var share := await ask(k2, "{name}, there's one big jambu left. What should we do with it?", [
		{"text": "Give it to You.", "aff": {"sakha": 1}, "prema": 1, "reply": "Then I'll bite it once and give it back. Now it's sweeter. Try it!", "reply_expr": "mischief"},
		{"text": "Split it five ways.", "aff": {"sakha": 2}, "reply": "Five tiny pieces! That's the Vraja way - nobody eats alone.", "reply_expr": "happy"},
		{"text": "Save it for the cows' little calf.", "aff": {"cows": 1}, "reply": "Calves don't eat jambu, silly! …But I love that you thought of her.", "reply_expr": "laugh"},
		{"text": "Offer some of your own butter too.", "cost": {"butter": 1}, "aff": {"sakha": 1}, "prema": 1, "reply": "Butter AND jambu! In a cave! In the rain! {name}, you are the best cowherd in the world.", "reply_expr": "bliss"},
	])
	await narrate("Kṛṣṇa leans back against the stone and listens to the rain.")
	var q := await ask(k2, "Do you know who sends this rain, {name}?", [
		{"text": "Indra, king of heaven - the elders say so.", "aff": {"elders": 1}, "reply": "Hmm. The elders say many things. We'll see about that one day.", "reply_expr": "mischief"},
		{"text": "The clouds, because they love the earth.", "aff": {"forest": 1}, "reply": "I like that. The clouds give everything away and get brighter for it.", "reply_expr": "smile"},
		{"text": "You do.", "prema": 1, "reply": "Me? I'm just a boy in a cave eating dates. …But the rain does feel like a friend, doesn't it?", "reply_expr": "mischief"},
	])

	# Midday meal on the great stone
	await scene("pasture", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	var k3 := actor("krsna", "riverbank+0,2", {"face": 1, "state": "sit"})
	var b3 := actor("balarama", "riverbank+-1.4,2.2", {"face": 1, "state": "sit"})
	var sb3 := actor("subala", "riverbank+1.4,2.4", {"face": -1, "state": "sit"})
	var st3 := actor("stoka", "riverbank+0.8,3.2", {"face": -1, "state": "sit"})
	for i in 4:
		actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 2, (i % 2) * 2 - 1], {"state": "lie"})
	p = me("riverbank+-0.8,3.4")
	pose(p, "sit")
	await cam("riverbank+0,2.5", 7.5, 0.01)
	await narrate("Between showers the sun comes out. They sit on a broad flat stone by the water and open their lunch: boiled rice and yogurt. The cows lie in the wet grass with half-closed eyes, chewing, full and content.")
	await say(k3, "Everyone close your eyes and open your mouths. Whoever gets My bite is lucky today!", "mischief")
	pose(p, "pray")
	await wait(0.4)
	sfx("laugh_child")
	await narrate("A sticky lump of yogurt-rice lands - on your nose. Everyone howls with laughter.")
	pose(p, "sit")
	await say(st3, "{name} is lucky on the NOSE!", "laugh")

	# Autumn
	await caption("The rains pass. Autumn comes.", 2.8)
	await time("dusk", 2.0)
	mood("gold")
	await narrate("The sky clears and the water clears. Lotuses open in the ponds. The mud dries, the clouds turn white and light after giving away all their water, and travellers who waited out the rains set off again on the roads.")
	await say(b3, "See how clear the river is now? A heart becomes like that, when it serves Kṛṣṇa - all the mud settles.", "calm")
	expr(k3, "mischief")
	await say(k3, "Brother! Don't give away all My secrets.", "mischief")
	await narrate("A breeze shakes the kadamba tree, and its golden blossoms come tumbling down.")
	var r2 := await play_game("catch", {"title": "Kadamba blossoms!", "item": "keep_kadamba", "count": 12, "seconds": 12.0})
	keepsake("kadamba")
	await say(k3, "Keep the roundest one. It smells like the rainy season even when the rains are gone.", "smile")
	await time("night", 2.0)
	mood("moon")
	fx("stars", "center", {})
	await narrate("In the village they light fires for the harvest festival. The full autumn moon rises among the stars - like Kṛṣṇa, shining in the middle of His friends.")
	var last := await ask(k3, "{name}, which season do you like best?", [
		{"text": "The rains - cave lunches and dancing peacocks!", "aff": {"forest": 1}, "reply": "Me too! Every season with you is the best one.", "reply_expr": "happy"},
		{"text": "Autumn - everything clear and golden.", "aff": {"gopi": 1}, "reply": "Autumn… yes. Something wonderful will happen one autumn night. You'll see.", "reply_expr": "mischief"},
		{"text": "Whichever one You're in.", "prema": 1, "reply": "Then you'll never have a bad season again.", "reply_expr": "bliss"},
	])
	remember("When it rained we hid in a cave and ate jambu fruit. Kṛṣṇa made me find lessons in the hills and the frogs. Then autumn came, and the kadamba blossoms fell like gold coins.")
	await close_card()
