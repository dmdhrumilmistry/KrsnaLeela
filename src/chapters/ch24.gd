extends Leela
## SB 10.24 — Worshiping Govardhana Hill.
## Read: https://vedabase.io/en/library/sb/10/24/

const INFO := {
	"remembrance": "We cooked for Indra, and fed a hill instead — and the hill ate everything.",
}


func play() -> void:
	await open_card("The whole village is cooking for a great sacrifice. Kṛṣṇa has questions.")
	await scene("vrindavan", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var n := actor("nanda", "courtyard+0.6,-0.4", {"face": 1})
	var ge := actor("gopa_elder", "courtyard+2,-0.8", {"face": -1})
	var y := actor("yasoda", "churn", {"face": 1, "state": "churn"})
	var ga := actor("gopi_a", "butter_pots+1,0.6", {"face": 1, "state": "carry"})
	var k := actor("krsna", "yard_right+1,0.4", {"face": -1})
	var b := actor("balarama", "yard_right+2,0", {"face": -1})
	var p := me("yard_right+0.4,1.4")
	await cam("courtyard+1,0", 8.5, 0.01)
	await narrate("Everyone in Vraja is busy. Carts of grain roll in, pots of ghee are lined up, sweets are frying in every kitchen. The cowherd men are preparing their yearly sacrifice to Indra, king of heaven and lord of rain.")
	await say(k, "{name}, what is all this? Have you ever seen so many sweets in one place?", "mischief")
	var c := await ask(k, "Let's go and ask Father. You ask first — he'll laugh less at you.", [
		{"text": "Bow to Nanda Mahārāja and ask politely.", "aff": {"elders": 1}},
		{"text": "\"Baba, who are all these sweets for?\"", "aff": {"sakha": 1}},
	])
	await walk_all([[k, "courtyard+1.6,0.6"], [p, "courtyard+2.4,1.2"]])
	face(n, k)
	await say(k, "Father, what is this sacrifice for? Who will it please, and how? Is it in the scriptures, or is it only a custom? Please tell Me — wise people don't keep secrets from those close to them.", "calm")
	await say(n, "My son, it is for Indra. He commands the clouds, and the clouds bring the rain that feeds every living thing. We offer him what his rain has grown, and eat what is left. This is our family's tradition. Whoever gives it up out of pride or greed will not prosper.", "smile")
	await narrate("Then Kṛṣṇa — wanting Indra to become angry, so that Indra's pride can be broken — begins to argue.")
	await say(k, "But Father, every creature is born and dies, is happy and sad, because of its own actions. Even if Indra hands out the rewards, he can only give what people have earned. So why worship him?", "calm")
	await say(k, "And the clouds are driven by nature itself — they rain on the sea and on the rocks, wherever they are pushed. Indra doesn't make them rain.", "calm")
	await say(k, "We are cowherds. We don't live in cities. Our home is the forest and the hills. Our work is the cows. So let us worship what really keeps us: the cows, the brāhmaṇas — and Govardhana Hill.", "smile")
	await narrate("The men fall silent. Nanda looks at his son for a long time.")
	var o := await ask(n, "{name}, you are always with Him in the forest. What do you think?", [
		{"text": "The hill gives us grass, water, caves and fruit every day.", "aff": {"forest": 1}, "prema": 1, "reply": "…That is true. Every single day.", "reply_expr": "calm"},
		{"text": "The cows feed all of Vraja — they deserve a festival!", "aff": {"cows": 1}, "reply": "Ha! Spoken like a cowherd.", "reply_expr": "smile"},
		{"text": "I'll do whatever Kṛṣṇa says.", "aff": {"sakha": 1}, "reply": "So will we all, it seems.", "reply_expr": "smile"},
	])
	await say(k, "It's only a suggestion, Father. Use the same things you gathered for Indra. Feed the brāhmaṇas, feed everyone — even the dogs — give grass to the cows, offer food to the hill, and then walk around them all in your finest clothes.", "smile")
	await say(n, "Then so be it. Let's do it His way.", "happy")
	await say(ge, "A festival for the hill! Bring out everything!", "happy")

	# Preparing offerings
	await narrate("Every kitchen in Vraja doubles its work. Sweet rice, vegetable soups, fried and baked cakes, butter, yogurt, milk sweets — the food is heaped up like little mountains.")
	pose(y, "idle")
	await say(y, "{name}, help me choose what goes on Govardhana's plate.", "smile")
	var r := await play_game("offer", {"title": "Offerings for Govardhana", "need": 4, "items": [
		{"icon": "item_butter", "name": "Fresh butter", "good": true},
		{"icon": "item_flower", "name": "Jasmine flowers", "good": true},
		{"icon": "keep_sweet", "name": "Laḍḍus", "good": true},
		{"icon": "keep_rice", "name": "Sweet rice", "good": true},
		{"icon": "keep_pot", "name": "Cracked pot", "good": false},
		{"icon": "keep_stone", "name": "Plain pebble", "good": false},
	]})
	await say(y, "Perfect. The hill will be as fat as a temple bull by evening!", "laugh")
	await say(ga, "And a garland! A hill needs a garland, doesn't it?", "happy")
	await play_game("gather", {"label": "flower", "icon": "item_flower", "count": 5, "objective": "Gather flowers for Govardhana's garland",
		"spots": ["tulasi+0.8,0.6", "twin_trees+-1,0.4", "neighbour+1,1", "path_west+2,0", "yard_left+0,1"]})
	await play_game("trace", {"title": "String the garland", "shape": "lotus"})
	item("flower", 1)

	# At the hill
	await scene("govardhana", {"time": "afternoon", "music": "kirtan", "mood": "gold"})
	var k2 := actor("krsna", "foot+1.6,1.6", {"face": -1})
	var n2 := actor("nanda", "offering+-1,0.8", {"face": 1})
	var y2 := actor("yasoda", "offering+-1.8,1.6", {"face": 1})
	var b2 := actor("balarama", "foot+2.6,1.2", {"face": -1})
	var br := actor("brahmana", "offering+1.2,1", {"face": -1, "state": "pray", "name": "Village priest"})
	var cows: Array = []
	for i in 4:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "right+%d,%d" % [-i * 2, (i % 2)], {"face": -1}))
	p = me("front+1,0")
	fx("fire", "offering+0.6,-0.6", {"amount": 14, "radius": 0.3})
	await cam("hill", 12.0, 0.01)
	await narrate("At the foot of Govardhana, the brāhmaṇas light the sacred fire and chant. The food is offered to the hill, the priests are fed and given cows, the cows are given heaps of fresh grass.")
	await walk(p, "offering+0.4,1.6")
	var gv := await ask(k2, "{name}, the garland you strung — where shall it go?", [
		{"text": "On the hill's highest rock.", "aff": {"forest": 1}},
		{"text": "Around the neck of the oldest cow.", "aff": {"cows": 1}},
		{"text": "Around Your neck, Kṛṣṇa.", "prema": 1},
	])
	if gv == 2:
		await say(k2, "On Me? But this is the hill's festival! …Well — if you insist. Later you'll see why it's not so wrong.", "mischief")
		emote(k2, "flower")
	else:
		await say(k2, "Good. Whatever you give to those who serve Me, you give to Me.", "smile")
	set_flag("govardhana_garland", gv)
	await narrate("Then everyone puts on fine clothes and sandalwood, and the whole of Vraja walks around the hill: cows and calves in front, the cowherds behind, the women riding in ox carts singing about Kṛṣṇa, the brāhmaṇas chanting blessings.")
	await play_game("herd", {"animal": "calf", "count": 3, "pen": "right+-2,1", "objective": "Lead the calves around the hill with the procession"})

	# The giant form
	music("story")
	mood("violet")
	sfx("rumble")
	shake(0.3)
	await narrate("And then — on top of the hill — someone appears. A huge, shining form, dark like Kṛṣṇa, smiling like Kṛṣṇa, as big as the hill itself.")
	var gk := actor("krsna", "hill_top+0,-2", {"snap": false, "glow": true, "name": "Govardhana", "face": 1})
	gk.set_alpha(0.0)
	gk.grow(4.0, 0.01)
	await appear(gk, 1.2)
	await cam("hill_top", 18.0, 1.5)
	await say(gk, "I AM GOVARDHANA!", "bliss")
	await narrate("The great form reaches down and eats — all of it. Mountains of rice, rivers of yogurt, every sweet in Vraja, gone.")
	fx("sparkle", gk.head_position(), {"amount": 60, "radius": 3.0})
	await cam("foot+1,1", 9.0, 1.2)
	pose(k2, "bow")
	await narrate("And little Kṛṣṇa, standing among the cowherds, bows down to the giant — to Himself — along with everyone else.")
	pose(p, "bow")
	await say(k2, "See? The hill has come in person and accepted our offering! He can take any form he likes. Let's honour him always — for our own good and our cows' good.", "happy")
	pose(k2, "idle")
	pose(p, "idle")
	await vanish(gk, 1.2)
	mood("gold")
	music("kirtan")
	await walk(k2, p.global_position + Vector3(0.9, 0, 0.3))
	face(k2, p)
	await quiz(k2, "{name}, tell Me honestly — who ate all that food?", ["The hill", "Kṛṣṇa", "Both — they're the same", "The monkeys"], 2,
		"Shh! You'll get Me in trouble. …But yes.",
		"Hmm. Think about whose face the hill had. …Never mind. Have a laḍḍu.")
	await narrate("A last garland of flowers was left on the hill's lowest rock. Kṛṣṇa picks it up and loops it over your head.")
	keepsake("garland")
	await say(k2, "Five kinds of flowers — the way I like them. Keep it. It's been eaten from by a mountain.", "laugh")
	await narrate("Far above, beyond the clouds, someone has been watching all of this — and his face is growing dark with anger.")
	sfx("thunder", 0.4)
	remember("We cooked for Indra and offered it all to Govardhana instead. A giant with Kṛṣṇa's face ate everything — and Kṛṣṇa bowed to Him with the rest of us.")
	await close_card()
