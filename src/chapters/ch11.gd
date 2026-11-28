extends Leela
## SB 10.11 - The Childhood Pastimes of Kṛṣṇa.
## Read: https://vedabase.io/en/library/sb/10/11/
## The gopīs make Him dance; the fruit-seller's basket of jewels; Upananda's
## council and the move to Vṛndāvana; the first days of calf-herding;
## Vatsāsura and Bakāsura.

const INFO := {
	"remembrance": "We packed all of Gokula into carts and went to Vṛndāvana. There He gave me a bell for my calf, and threw a demon into a tree.",
}


func play() -> void:
	await open_card("The gopīs pay Kṛṣṇa in sweets to dance. A fruit-seller makes the best trade of her life. And all of Gokula packs up and moves.")
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var kb := actor("krsna_baby", "courtyard+0.4,0.8", {"face": 1})
	var g1 := actor("gopi_a", "courtyard+-1.4,1.4", {"face": 1})
	var g2 := actor("gopi_b", "courtyard+2.2,1.6", {"face": -1})
	var y := actor("yasoda", "churn", {"state": "churn", "face": 1})
	var p := me("courtyard+1,2.6", {"face": -1})
	await cam("courtyard", 7.0, 0.01)
	await narrate("These days the gopīs have found a way to make the little Lord of the universe do anything they like. It costs exactly one sweet.")
	await say(g1, "Dance for us, Kṛṣṇa! One dance - one laḍḍu!", "happy")
	await say(g2, "{name}, clap for Him, or He'll say the music isn't good enough!", "happy")
	pose(kb, "dance")
	var r := await play_game("rhythm", {"title": "Clap for Kṛṣṇa's dance", "hint": "Clap on the beat while the little cowherd dances!", "music": "vraja_day", "beats": 18, "icon": "heart", "lanes": 1})
	pose(kb, "idle")
	emote(kb, "love")
	if r.score >= 0.6:
		await say(kb, "That was a good clap. Two sweets!", "happy")
		affinity("gopi", 1)
	else:
		await say(kb, "Your clapping is crooked - I'll dance crooked to match!", "mischief")
	await narrate("The Lord whom great yogīs cannot find dances like a wooden puppet on a string - for a sweet, for a clap, for a smile from the women of Vraja.")
	await say(y, "Kṛṣṇa, bring me that little measuring pot!", "smile")
	pose(kb, "carry")
	await say(kb, "Ooh… it's sooo heavy, Ma… I can't…", "sad")
	pose(kb, "cheer")
	await say(kb, "Ha! Just joking. Look at my arms! Strong!", "mischief")
	pose(kb, "idle")

	# --- the fruit-seller
	var fs := actor("gopi_elder", "path_east+-1,0.6", {"name": "Fruit-seller", "state": "carry", "face": -1})
	await say(fs, "Fruits! Ripe fruits! Who'll buy my fruits?", "smile")
	expr(kb, "surprised")
	await narrate("Kṛṣṇa's ears prick up. He runs inside, scoops up two little hands full of grain - that's how Vraja buys things - and runs out to trade.")
	await walk(kb, "courtyard+3,1", true)
	fx("dust", kb, {"amount": 8, "color": Color(0.9, 0.8, 0.5)})
	await narrate("But little hands are little hands. By the time He reaches her, almost all the grain has trickled out between His fingers.")
	face(kb, p)
	var c := await ask(kb, "{name}… there's only a few grains left. Do you think she'll still give me fruit?", [
		{"text": "Of course she will! Look at her face.", "prema": 1, "reply": "You think so? …Yes. She's smiling.", "reply_expr": "happy"},
		{"text": "Here - take some of my grain too.", "aff": {"sakha": 1}, "reply": "No, no. Let's see what she does with Mine.", "reply_expr": "mischief"},
		{"text": "Run back and get more!", "aff": {"elders": 1}, "reply": "No time! She'll go away!", "reply_expr": "worried"},
	])
	await walk(kb, "path_east+-2,0.8")
	face(fs, kb)
	pose(fs, "idle")
	await say(fs, "Oh, you darling! Hold out your hands. Both of them. There - and there - as much as you can carry!", "bliss")
	emote(kb, "love")
	await narrate("She fills His hands with fruit. And the moment He turns away, her empty basket is suddenly heavy - full to the brim with gold and jewels.")
	flash(Color(1, 0.95, 0.7))
	fx("sparkle", fs, {"amount": 40, "color": Color(1, 0.85, 0.3)})
	sfx("sparkle")
	await say(fs, "…!", "surprised")
	await walk(kb, "courtyard+1.6,1.6")
	await say(kb, "{name}, here - one for you. The sweetest one.", "happy")
	set_flag("fruit_seller_seen")
	remove(fs)

	# --- Upananda's council
	await scene("gokula", {"time": "afternoon", "music": "story", "mood": "warm"})
	var upa := actor("gopa_elder", "courtyard", {"name": "Upananda", "face": 1})
	var n := actor("nanda", "courtyard+2,0.4", {"face": -1})
	actor("gopa_elder", "courtyard+3,1.4", {"face": -1, "name": "Cowherd elder"})
	actor("brahmana", "courtyard+-1.8,0.8", {"face": 1})
	p = me("courtyard+1,2.6", {"face": -1})
	await cam("courtyard+1,0.6", 7.0, 0.01)
	await say(upa, "Friends. Pūtanā. The cart. The whirlwind. And now two great trees falling - right next to the children. Each time the boy was saved - by the Lord's mercy alone.", "worried")
	await say(upa, "Some hidden enemy is after our children. We must leave Gokula before something worse comes. Today.", "worried")
	await say(upa, "There is a forest called Vṛndāvana, between Nandīśvara and Mahāvana. Fresh grass, hills, gardens, a clean river. Paradise for cows - and for children.", "calm")
	await say(n, "Then we go. Yoke the carts!", "calm")
	face(n, p)
	await ask(n, "{name}, what will you carry for the journey?", [
		{"text": "The butter pots! Somebody has to guard them.", "aff": {"sakha": 1}, "reply": "With Kṛṣṇa coming along? Good luck.", "reply_expr": "happy"},
		{"text": "I'll walk with the calves so they don't get lost.", "aff": {"cows": 1}, "reply": "Good. Little legs for little legs.", "reply_expr": "smile"},
		{"text": "I'll help Nānī into the cart.", "aff": {"elders": 1}, "reply": "She'll like that. She says the bulls don't listen to her.", "reply_expr": "smile"},
	])

	# --- the journey
	await scene("pasture", {"time": "afternoon", "music": "kirtan", "mood": "gold"})
	actor("cow", "path_west+3,0.2", {"state": "walk", "face": 1})
	actor("cow_brown", "path_west+1.6,1", {"state": "walk", "face": 1})
	actor("gopa_elder", "path_west+-0.6,0.4", {"state": "walk", "face": 1, "name": "Cowherd"})
	actor("gopi_b", "path_west+-1.6,1.4", {"state": "walk", "face": 1})
	p = me("path_west+0.6,2", {"face": 1})
	await cam("center+-8,1", 10.0, 0.01)
	await narrate("The cows go first, bells ringing. The men follow with bows and arrows, blowing their buffalo horns. In the carts the women sit in their best clothes, singing about Kṛṣṇa all the way - and Yaśodā and Rohiṇī ride with the two boys, so they're never out of sight.")
	await walk(p, "center+-4,2")
	await ask("", "Where do you walk?", [
		{"text": "Beside Yaśodā's cart, near the boys.", "prema": 1},
		{"text": "Up front with the cows and their bells.", "aff": {"cows": 1}},
		{"text": "Singing with the gopīs.", "aff": {"gopi": 1}},
	])

	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	actor("cow", "cowshed+-1,1", {"state": "graze"})
	actor("calf", "cowshed+0.6,1.8", {"state": "graze"})
	p = me("courtyard+2,2", {"face": -1})
	await cam("courtyard", 10.0, 0.01)
	await narrate("In Vṛndāvana they set their carts in a great half-moon, and a new home begins. The Yamunā sparkles. Govardhana Hill rises green in the distance. Peacocks dance on every roof.")
	await explore("Explore your new home", {
		"river": {"at": "riverside+0,1.5", "label": "Run to the Yamunā", "icon": "lotus"},
		"hill": {"at": "path_west+2,0", "label": "Look toward Govardhana", "icon": "star"},
		"flowers": {"at": "twin_trees", "label": "Smell the flowering trees", "icon": "item_flower"},
	})
	await think("Everything smells of flowers and river water. I think I'm going to like it here.")

	# --- calf-herding
	await scene("pasture", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "meadow+-1,0.6", {"face": 1})
	var b := actor("balarama", "meadow+-2.2,0.2", {"face": 1})
	var sri := actor("sridama", "meadow+1.4,1.2", {"face": -1})
	var sub := actor("subala", "meadow+2.4,0.2", {"face": -1})
	p = me("meadow+0.4,2.2", {"face": -1})
	await cam("meadow", 8.0, 0.01)
	await narrate("The boys are bigger now, and the elders have given them a job: taking the calves out to graze. They play their flutes, swing fruit-picking ropes, imitate every bird and animal, and play ball with fruits.")
	await say(k, "{name}! You're one of the calf-herders now. And every herder needs this.", "happy")
	keepsake("bell")
	sfx("cow_bell")
	var cname: String = flag("calf_name", "")
	if cname != "":
		await say(k, "Tie it on %s. If she wanders, we'll hear her." % cname, "smile")
	else:
		await say(k, "Tie it on your calf. If she wanders, we'll hear her.", "smile")
	await say(k, "Now - the calves have wandered all over. Bring them to the herd!", "mischief")
	var h := await play_game("herd", {"animal": "calf", "count": 5, "pen": "herd", "objective": "Gather the calves to the herd by the rock"})
	if h.won:
		await say(k, "All of them! You're a born cowherd.", "happy")
		affinity("cows", 1)
	else:
		await say(k, "Not bad! I'll whistle the rest in. Watch.", "smile")
		sfx("calf_moo")

	# --- Vatsāsura
	var c1 := actor("calf", "herd+-1.2,0.6", {"state": "graze", "face": 1})
	var c2 := actor("calf", "herd+1.2,0.4", {"state": "graze", "face": -1})
	var va := actor("vatsasura", "herd+0,1.2", {"state": "idle", "face": -1})
	await cam("herd", 7.0, 1.0)
	music("danger")
	await narrate("By the Yamunā, a strange calf slips in among the herd. It doesn't graze. It doesn't play. It just watches Kṛṣṇa.")
	await walk(k, "herd+-1.6,2")
	face(k, p)
	var c3 := await ask(k, "{name}, look at the calves. One of them isn't a calf. Which?", [
		{"text": "The one grazing on the left.", "reply": "That one? She's only greedy. Look again.", "reply_expr": "mischief"},
		{"text": "The one in the middle - staring at You with red eyes.", "prema": 1, "reply": "Sharp eyes! Now - pretend you haven't noticed.", "reply_expr": "happy"},
		{"text": "The one with the bell.", "reply": "That's yours! Ha! Look at the middle one.", "reply_expr": "happy"},
	])
	await narrate("Kṛṣṇa strolls up behind it, whistling, as if He hasn't noticed a thing. Then - quick as a hawk - He grabs its hind legs and tail.")
	await walk(k, "herd+0.6,1.6")
	pose(k, "throw")
	va.flash(Color(1, 0.3, 0.2))
	shake(0.4)
	sfx("whoosh")
	await narrate("He whirls the demon round and round over His head - Vatsāsura, Kaṁsa's servant in disguise - and flings him into a big wood-apple tree. The tree comes crashing down.")
	sfx("rumble")
	fx("leaves", "rock", {"amount": 40})
	await liberate(va)
	await say(sri, "He threw it into the tree! The whole tree!", "happy")
	pose(k, "idle")
	await say(sub, "Wood-apples everywhere - catch them!", "happy")
	var cr := await play_game("catch", {"title": "Falling wood-apples!", "hint": "Catch the wood-apples tumbling from the broken tree.", "item": "keep_ball", "count": 12, "seconds": 16})
	if cr.won:
		item("butter", 1)
	flower_rain(4.0)
	music("vraja_day")

	# --- Bakāsura
	await scene("yamuna", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	k = actor("krsna", "bank+0.6,0.6", {"face": -1})
	b = actor("balarama", "bank+-1.4,1", {"face": 1})
	sri = actor("sridama", "bank+2.4,1.4", {"face": -1})
	actor("calf", "shallows+-1,0.6", {"state": "graze"})
	actor("calf", "shallows+1,0.8", {"state": "graze"})
	p = me("bank+1.6,2.4", {"face": -1})
	await cam("bank", 8.0, 0.01)
	await narrate("Another day the boys lead the calves down to a pond to drink. On the far bank sits something huge and white, still as a mountain whose peak has broken off.")
	var bk := actor("bakasura", "ghat+-1,-0.6", {"face": -1, "scale": 2.2})
	await say(sri, "What is that? A crane? It's as big as a hill!", "surprised")
	music("danger")
	pose(bk, "attack")
	sfx("whoosh")
	shake(0.5)
	await narrate("It is Bakāsura - Pūtanā's brother. With one lunge of his sharp beak, he swallows Kṛṣṇa whole.")
	remove(k)
	pose(b, "scared")
	pose(sri, "scared")
	await narrate("Balarāma and the boys stand frozen, like bodies with no life in them.")
	await ask("", "Kṛṣṇa is gone - swallowed!", [
		{"text": "Shout His name as loud as you can!", "prema": 1},
		{"text": "Grab a stick and run at the bird!", "aff": {"sakha": 1}},
		{"text": "Look at Balarāma - why is He so calm now?", "aff": {"elders": 1}},
	])
	bk.flash(Color(1, 0.5, 0.1))
	sfx("rumble")
	await narrate("But Kṛṣṇa burns inside the bird's throat like fire. Bakāsura chokes, and coughs Him out - unhurt, dusting Himself off.")
	k = actor("krsna", "ghat+-2.2,0.6", {"face": 1})
	await say(k, "That was rude.", "mischief")
	pose(bk, "attack")
	await narrate("The demon lunges again, beak open. Kṛṣṇa catches the two halves of the beak - one in each hand - and pulls them apart as easily as a child splits a blade of grass.")
	pose(k, "fight")
	flash(Color(1, 1, 0.9))
	sfx("thunder")
	shake(0.6)
	await liberate(bk, k)
	pose(k, "idle")
	music("victory")
	flower_rain(5.0)
	pose(b, "idle")
	pose(sri, "cheer")
	await narrate("Flowers fall from the sky, and the gods play their drums. The boys feel as if their lives have come back into their bodies. They run and throw their arms around Him.")
	await walk(p, "ghat+-1.2,1.6", true)
	face(k, p)
	await ask(k, "{name}, were you scared?", [
		{"text": "Terrified! Don't ever do that again!", "aff": {"elders": 1}, "reply": "I'll try. But the demons keep inviting Me in.", "reply_expr": "mischief"},
		{"text": "No. I knew You'd come out.", "prema": 1, "reply": "…You did, didn't you. I saw your face.", "reply_expr": "bliss"},
		{"text": "A bit. Can I hug You anyway?", "aff": {"sakha": 1}, "reply": "Always.", "reply_expr": "happy"},
	])

	# --- evening in Vṛndāvana
	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	n = actor("nanda", "courtyard", {"face": 1})
	y = actor("yasoda", "door+0.6,0.8", {"face": 1})
	k = actor("krsna", "courtyard+2,1", {"face": -1})
	p = me("courtyard+3.4,1.8", {"face": -1})
	await cam("courtyard+1,1", 7.0, 0.01)
	await narrate("The boys herd the calves home, shouting the story before they even reach the village. All Vṛndāvana comes out to hear it.")
	await say(n, "Demon after demon comes to kill Him, and they fall into Him like moths into a lamp. Garga Muni said it would be so.", "bliss")
	await narrate("And the people of Vraja, telling and retelling these stories, forget every trouble of the world.")
	remember("We packed all of Gokula into carts and went to Vṛndāvana. There He gave me a bell for my calf, and threw a demon into a tree.")
	await close_card()
