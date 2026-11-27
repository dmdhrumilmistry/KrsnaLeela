extends Leela
## SB 10.35 — The gopīs sing of Kṛṣṇa as He wanders in the forest (Yugala-gīta).
## Verses are short original evocations of the song's themes.
## Read: https://vedabase.io/en/library/sb/10/35/

const INFO := {
	"remembrance": "All day the village sang about Him, two verses at a time, until the dust of the herd rose on the evening road.",
}


func play() -> void:
	await open_card("Kṛṣṇa is away in the forest all day. In Vraja, the gopīs pass every hour singing of Him.")
	if gopi():
		await _gopi()
	else:
		await _gopa()
	await _evening()
	await close_card()


func _gopi() -> void:
	await scene("vrindavan", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var ga := actor("gopi_a", "churn+0.8,0.6", {"face": -1})
	var gb := actor("gopi_b", "courtyard+0.6,0.4", {"face": -1})
	var y := actor("yasoda", "tulasi+-1,0.4", {"face": 1})
	var p := me("churn+-0.6,0.8")
	pose(p, "churn")
	await cam("churn+1,0.2", 7.0, 0.01)
	await narrate("The herd has gone out at dawn and taken Kṛṣṇa with it. But the gopīs' minds have gone with Him too. So they do their work, and while they work, they sing — two of them at a time, verse answering verse.")
	await say(ga, "♪ Look — there He stands, His cheek leaning on His left arm, His eyebrows dancing, His fingers moving on the flute… ♪", "bliss", {"name": "Gopī"})
	await say(gb, "♪ …and the wives of the Siddhas flying overhead forget where they were going, and lose their way in the sky. ♪", "bliss", {"name": "Gopī"})
	var r := await play_game("tap", {"title": "Churn and sing", "hint": "Pull the churning rope with the rhythm of the song!", "icon": "item_butter", "taps": 22, "seconds": 9.0, "sound": "drum_dha"})
	pose(p, "idle")
	item("butter", 1)
	var v := await ask(ga, "{name}, your verse! What is He doing now, in the forest?", [
		{"text": "Calling the cows by name with His flute.", "aff": {"cows": 1}},
		{"text": "Wearing a crown of peacock feathers and red clay, like a wrestler.", "aff": {"sakha": 1}},
		{"text": "Resting His arm on a friend's shoulder, counting the cows on a string of beads.", "prema": 1},
	])
	await me_say([
		"♪ He calls the cows, and the bulls and deer stop chewing, ears raised, still as paintings. ♪",
		"♪ Feathers, leaves and red minerals — He dresses like a wrestler, and Balarāma laughs beside Him. ♪",
		"♪ Tulasī round His neck, one arm on a friend, counting His cows on a string of jewels… ♪",
	][v])

	await scene("yamuna", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	var g1 := actor("gopi_a", "bank+1,0.8", {"face": -1, "state": "carry"})
	var g2 := actor("gopi_c", "bank+-1,1", {"face": 1, "state": "carry"})
	p = me("bank+0,1.6")
	pose(p, "carry")
	await cam("bank+0,0.6", 7.0, 0.01)
	await narrate("At noon they go down to the river with their water pots.")
	await say(g2, "♪ When His flute calls the herd, even the rivers stop. Their waves tremble, waiting for the wind to bring them the dust of His feet. ♪", "bliss", {"name": "Gopī"})
	await say(g1, "♪ But they are like us — not lucky enough. Their waves just hold still and wait, arms full of lotuses. ♪", "sad", {"name": "Gopī"})
	await narrate("And the river really is very still today. You try to remember the tune they're singing.")
	await play_game("echo", {"title": "The river's song", "rounds": 3, "start_len": 3})

	await scene("vrindavan", {"time": "afternoon", "music": "vraja_day", "mood": "gold"})
	var y2 := actor("yasoda", "courtyard+-0.6,0", {"face": 1, "state": "sit"})
	var g3 := actor("gopi_b", "courtyard+1,0.4", {"face": -1, "state": "sit"})
	var g4 := actor("gopi_a", "courtyard+1.6,-0.4", {"face": -1, "state": "sit"})
	p = me("courtyard+0.6,1.4")
	pose(p, "sit")
	await cam("courtyard+0.5,0.4", 6.5, 0.01)
	await narrate("In the afternoon they sit in Yaśodā's courtyard stringing garlands, and sing to her about her own son.")
	await play_game("gather", {"label": "flower", "icon": "item_flower", "count": 4, "objective": "Gather flowers for the evening garland",
		"spots": ["tulasi+0.6,0.8", "neighbour+1,1", "twin_trees+-1,0.4", "yard_left+0,1"]})
	await say(g3, "♪ Mother Yaśodā, your boy has learned new tunes nobody taught Him! When He plays them, even Brahmā and Śiva and Indra bow their heads and can't tell what they're feeling. ♪", "bliss", {"name": "Gopī"})
	await say(g4, "♪ And a little cloud follows Him, rumbling softly, raining flowers on Him and holding its shade over Him like an umbrella for a friend. ♪", "bliss", {"name": "Gopī"})
	emote(y2, "love")
	var t := await ask(y2, "Is it true, {name}? Tell me something about Him I don't know.", [
		{"text": "The trees bloom when He passes, and weep honey.", "aff": {"forest": 1}, "reply": "My Gopāla makes trees cry? …Of course He does. He makes me cry every day.", "reply_expr": "bliss"},
		{"text": "The black deer come and sit beside Him.", "aff": {"forest": 1}, "reply": "Deer! He'll bring one home one day, I know it.", "reply_expr": "laugh"},
		{"text": "Wherever His feet touch, the ground stops hurting from the cows' hooves.", "prema": 1, "reply": "His little feet… I worry about them on those paths all day.", "reply_expr": "sad"},
	])
	item("flower", 1)


func _gopa() -> void:
	await scene("pasture", {"time": "morning", "music": "flute_call", "mood": "warm"})
	var k := actor("krsna", "kadamba+1,0.6", {"face": 1, "state": "flute"})
	var b := actor("balarama", "kadamba+2.4,1.2", {"face": -1})
	var sb := actor("subala", "kadamba+0,1.4", {"face": 1})
	var cows: Array = []
	for i in 4:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 3, (i % 2) * 2 - 1], {"state": "graze"}))
	var p := me("meadow+1,1.8")
	await cam("meadow+-1,0.6", 9.0, 0.01)
	await narrate("All day in the forest, you see with your own eyes the things the gopīs back home are singing about.")
	await narrate("Kṛṣṇa leans His cheek on His left arm and plays. The bulls and cows and deer stop chewing, ears raised, still as figures in a painting.")
	for cw in cows:
		pose(cw, "idle")
		face(cw, k)
	await say(sb, "Look at them. Even Dhavalī has grass hanging out of her mouth.", "laugh")
	var c := await ask(k, "{name}, I need a crown. Dress Me like a wrestler!", [
		{"text": "Peacock feathers and red clay.", "aff": {"sakha": 1}},
		{"text": "Leaves and buds from the forest.", "aff": {"forest": 1}},
	])
	fx("sparkle", k.head_position(), {"amount": 16})
	await narrate("At the river, the water stands still, trembling, as if waiting for the dust of His feet. A cloud slides over Him and rumbles softly, sprinkling tiny flowers of rain.")
	await narrate("In the afternoon He sits on a rock with one arm around Subala's shoulders, a tulasī garland on His chest, counting the cows on a string of jewel beads. The black deer come out of the forest and sit down beside Him.")
	await say(k, "Help Me count, {name}. If one is missing, we go looking before sunset.", "calm")
	await play_game("count", {"animal": "cow", "total": 8, "question": "How many cows came past the rock?"})
	await say(k, "All here. Good. Now — home.", "happy")


func _evening() -> void:
	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	var k := actor("krsna", "gate+-1,0", {"face": -1, "state": "flute"})
	actor("balarama", "gate+0.2,0.9", {"face": -1})
	actor("sridama", "gate+1.2,-0.4", {"face": -1})
	var ga := actor("gopi_a", "yard_right+-0.6,-0.4", {"face": 1})
	var gb := actor("gopi_b", "yard_right+-1.6,0.4", {"face": 1})
	var y := actor("yasoda", "courtyard+1,0", {"face": 1})
	for i in 3:
		actor("cow" if i % 2 == 0 else "cow_brown", "pen_gate+%d,%d" % [i * 2 - 2, -1], {"face": -1})
	var p := me("yard_right+1.4,0.8" if gopi() else "gate+-0.4,-0.9")
	await cam("yard_right+3,0", 9.0, 0.01)
	fx("dust", "gate", {"amount": 40})
	sfx("cow_bell")
	await say(ga, "♪ Here He comes at day's end, the dust of the herd on His garland, tired and lovely, the cowherd boys singing His glories behind Him… ♪", "bliss", {"name": "Gopī"})
	await say(gb, "♪ …His eyes a little sleepy, walking like a young elephant, golden earrings swinging — and the heat of the whole day just melts away. ♪", "bliss", {"name": "Gopī"})
	if not gopi():
		await think("They've been singing about us all day. About every single thing I saw.")
	pose(k, "idle")
	await walk(k, p.global_position + Vector3(1.0, 0, 0.3))
	face(k, p)
	face(p, k)
	var c := await ask(k, g("{name}, you were with Me all day. Were the gopīs right about everything?", "{name}, I heard singing on the wind all day long. Was that you?"), [
		{"text": g("Every word. Even the deer.", "Every hour of it."), "prema": 1, "reply": g("Then they saw it without even being there. That's love — it has better eyes than eyes.", "Then I wasn't really away at all, was I?"), "reply_expr": "calm"},
		{"text": "You should hear what they say about Your walk!", "aff": {"gopi": 1}, "reply": "My walk? What's wrong with My walk? …Wait, don't tell Me.", "reply_expr": "mischief"},
		{"text": "Here — a garland for the dust on Your neck.", "cost": {"flower": 1}, "prema": 1, "aff": {"gopi": 1}, "reply": "Fresh flowers at sunset. Now I smell like Vṛndāvana again.", "reply_expr": "bliss"},
	])
	walk(y, k.global_position + Vector3(-1.0, 0, 0.4))
	await say(y, "Come, come — bath and supper! You smell like ten cows.", "happy")
	await say(k, "Eleven, Mother. I counted.", "laugh")
	remember(g("All day in the forest I saw what the gopīs at home were singing about: the cows like paintings, the river holding still, the cloud like an umbrella.",
		"All day we sang of Him, two verses at a time — churning, at the river, stringing garlands for His mother — until the dust of the herd rose on the evening road."))
