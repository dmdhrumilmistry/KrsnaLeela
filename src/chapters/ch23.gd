extends Leela
## SB 10.23 - The brāhmaṇas' wives blessed.
## Read: https://vedabase.io/en/library/sb/10/23/

const INFO := {
	"remembrance": "The priests would not look at us. Their wives ran barefoot through the forest with pots of food for Him.",
}


func play() -> void:
	await open_card("The boys are starving. Kṛṣṇa has an idea - and you are going to carry the message.")
	await scene("pasture", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "kadamba+1,1", {"face": 1})
	var b := actor("balarama", "kadamba+-0.2,1.4", {"face": 1})
	var sd := actor("sridama", "kadamba+2.6,0.8", {"face": -1})
	var st := actor("stoka", "kadamba+2.4,2.0", {"face": -1, "state": "sit"})
	var sb := actor("subala", "kadamba+3.4,1.6", {"face": -1})
	var p := me("kadamba+1.6,2.6")
	face(p, k)
	await cam("kadamba+1.5,1.4", 7.5, 0.01)
	await say(st, "My stomach is making noises like Balarāma's conch.", "sad")
	await say(k, "Listen. Not far from here some learned brāhmaṇas are performing a great sacrifice - the āṅgirasa sacrifice, for heaven. They have food piled up like hills.", "mischief")
	await say(k, "Go to them. Bow down, tell them Balarāma and I are nearby and hungry, and ask for some food in Our names.", "smile")
	var c := await ask(k, "{name}, you'll do the talking. How will you ask?", [
		{"text": "Very politely, with a deep bow.", "aff": {"elders": 1}, "reply": "Perfect. Bow like you mean it.", "reply_expr": "smile"},
		{"text": "Tell them Kṛṣṇa Himself is hungry!", "prema": 1, "reply": "Yes - say My name. Let's see who hears it.", "reply_expr": "mischief"},
		{"text": "Sing it! Priests love chanting.", "aff": {"sakha": 1}, "reply": "Ha! Try it - but don't sing in Stoka's key.", "reply_expr": "laugh"},
	])

	# The sacrifice
	await scene("yamuna", {"time": "noon", "music": "story", "mood": "warm", "seed": 57})
	fx("fire", "ghat+0,-0.4", {"amount": 26, "radius": 0.6})
	fx("smoke", "ghat+0,-0.4", {"amount": 14})
	var br1 := actor("brahmana", "ghat+-1.2,0.4", {"face": 1, "state": "sit", "name": "Chief priest"})
	var br2 := actor("brahmana", "ghat+1.2,0.4", {"face": -1, "state": "sit", "name": "Priest"})
	var br3 := actor("brahmana", "ghat+0,1.2", {"face": -1, "state": "pray", "name": "Priest"})
	br2.set_tint(Color(0.95, 0.92, 0.88))
	var sd2 := actor("sridama", "left+3,0", {"face": 1})
	var st2 := actor("stoka", "left+2,0.8", {"face": 1})
	p = me("left+3.6,1.4")
	await cam("ghat+-2,1", 8.0, 0.01)
	await narrate("The priests sit around the sacred fire chanting, ladles of ghee in their hands. Around them are pots of rice, sweets, cakes, yogurt - more food than the whole of Vraja eats in a day.")
	await walk_all([[p, "ghat+-3,1.6"], [sd2, "ghat+-3.8,1.0"], [st2, "ghat+-4,2.0"]])
	pose(p, "bow")
	await wait(0.4)
	pose(p, "idle")
	if c == 2:
		await me_say("♪ O learned ones, please hear us… Kṛṣṇa and Balarāma are near, and hungry… ♪")
	else:
		await me_say("Respected brāhmaṇas, we come from Kṛṣṇa and Balarāma. They are grazing cows nearby and are hungry. Please, could you give some food for Them?")
	await narrate("The priests keep chanting. Not one of them looks up.")
	var t := await ask("", "Not a word. Not a glance.", [
		{"text": "Ask again, louder and more humbly.", "aff": {"elders": 1}},
		{"text": "Wait patiently for the chanting to stop.", "prema": 1},
		{"text": "Tug the chief priest's sleeve.", "aff": {"sakha": 1}},
	])
	if t == 2:
		await say(br1, "(Without looking down) Shoo. Cowherd children. We are busy with heaven.", "angry")
	else:
		await narrate("You wait. And wait. They are busy with heaven, and to them Kṛṣṇa is just a cowherd boy.")
	await narrate("Learned, proud, hoping for heaven - they cannot see that the One their sacrifice is for is waiting just beyond the trees.")
	await say(st2, "{name}… let's go. My stomach's embarrassed.", "sad")

	# Back to Kṛṣṇa
	await scene("pasture", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	var k2 := actor("krsna", "kadamba+1,1", {"face": 1})
	actor("balarama", "kadamba+-0.2,1.4", {"face": 1})
	var sb2 := actor("subala", "kadamba+3.4,1.6", {"face": -1})
	p = me("kadamba+2.4,2.2")
	face(p, k2)
	await cam("kadamba+1.5,1.4", 7.5, 0.01)
	await narrate("You come back empty-handed. Kṛṣṇa laughs out loud - not at you, but as if this were exactly what He expected.")
	await say(k2, "Don't be sad! That's how it goes in this world - sometimes you knock and nobody opens. So knock on a different door.", "laugh")
	await say(k2, "Go back, but this time to their wives, at home. Tell them Balarāma and I are here. They'll give you all you can carry.", "mischief")
	var q := await ask(k2, "Do you know why, {name}?", [
		{"text": "Because mothers always feed hungry children.", "aff": {"gopi": 1}, "reply": "That's part of it.", "reply_expr": "smile"},
		{"text": "Because they love You already.", "prema": 1, "reply": "They've been hearing about Me for a long time. Their hearts came to Me long before their feet will.", "reply_expr": "calm"},
		{"text": "No idea - but I'm hungry enough to try anything!", "aff": {"sakha": 1}, "reply": "Hunger is a good teacher. Run!", "reply_expr": "laugh"},
	])

	# The wives
	await scene("yamuna", {"time": "afternoon", "music": "vraja_day", "mood": "gold", "seed": 57})
	var w1 := actor("gopi_elder", "right+-2,0", {"face": -1, "name": "Brāhmaṇa's wife"})
	var w2 := actor("gopi_b", "right+-1,0.8", {"face": -1, "name": "Young brāhmaṇī"})
	var w3 := actor("gopi_a", "right+0,0", {"face": -1, "name": "Brāhmaṇa's wife"})
	for w in [w1, w2, w3]:
		w.set_tint(Color(1.0, 0.97, 0.92))
	p = me("right+-4,1.2")
	face(p, w1)
	await cam("right+-2.5,0.6", 7.5, 0.01)
	await me_say("Respected mothers - Kṛṣṇa and Balarāma are nearby in the garden by the river. They're hungry, and sent us to ask…")
	emote(w1, "!")
	await say(w1, "Kṛṣṇa? HERE? Today?", "surprised")
	await say(w2, "We've heard of Him for so long - His flute, His smile, how He killed the demons - and He's just over there?", "bliss")
	await say(w3, "Quickly - the rice, the sweets, the yogurt, the fried cakes! Everything!", "happy")
	await narrate("In moments the women are carrying great vessels of every kind of food: things to chew, things to lick, things to suck, things to drink. Their husbands call after them, their brothers and sons try to stop them - they don't even turn their heads.")
	await say(w1, "Children, help us carry - we need every hand!", "happy")
	var r := await play_game("gather", {"label": "food pot", "icon": "item_butter", "count": 4, "objective": "Help carry the food pots",
		"spots": ["right+2,1", "right+3,-0.4", "ghat+3,1", "right+1,2.2"]})
	await narrate("Then - one woman does not come. Her husband stands in the doorway and will not let her pass.")
	var held := actor("gopi_c", "right+3,-1.2", {"face": -1, "name": "The wife held back"})
	held.set_tint(Color(0.9, 0.92, 1.0))
	await narrate("She hears her friends describe Him as they go. She closes her eyes, and in her heart she sees Him - and her soul goes to Him before any of them arrive.")
	fx("light", held.head_position(), {"from": held.head_position(), "to": held.head_position() + Vector3(-8, 4, 0)})
	await vanish(held, 1.2)
	var h := await ask("", "", [
		{"text": "(Silently) She got there first.", "prema": 1},
		{"text": "(Silently) I'll tell Kṛṣṇa about her.", "aff": {"gopi": 1}},
	])
	set_flag("told_of_held_wife", h == 1)

	# Kṛṣṇa receives them
	await scene("yamuna", {"time": "afternoon", "music": "flute_call", "mood": "gold"})
	var k3 := actor("krsna", "kadamba+1,0.6", {"face": 1})
	actor("balarama", "kadamba+-0.4,0.8", {"face": 1})
	var sb3 := actor("subala", "kadamba+-1.2,1.6", {"face": 1, "state": "sit"})
	var st3 := actor("stoka", "kadamba+-0.4,2.2", {"face": 1, "state": "sit"})
	var v1 := actor("gopi_elder", "bank+2,1", {"face": -1, "name": "Brāhmaṇa's wife"})
	var v2 := actor("gopi_b", "bank+3,1.6", {"face": -1, "name": "Young brāhmaṇī"})
	var v3 := actor("gopi_a", "bank+3.4,0.6", {"face": -1, "name": "Brāhmaṇa's wife"})
	for v in [v1, v2, v3]:
		v.set_tint(Color(1.0, 0.97, 0.92))
	p = me("bank+0.8,2.2")
	await cam("kadamba+2,1", 8.0, 0.01)
	await narrate("In a garden by the Yamunā they find Him: dark as a rain cloud, golden cloth, a peacock feather, flowers and minerals, one hand on a friend's shoulder and a lotus twirling in the other.")
	await narrate("They have dreamed of this so long. Through their eyes they take Him into their hearts and hold Him there - and every ache of waiting is gone.")
	emote(v2, "love")
	await say(k3, "Welcome, fortunate ones! Please, sit. What can I do for you?", "smile")
	await say(k3, "You came, out of love, to see Me - and that is the right thing. But you don't need to stay near My body to stay near Me. Hear about Me, remember Me, chant My names. That will bring you closer than standing here. Now go home; your husbands need you for their sacrifice.", "calm")
	await say(v1, "Please don't send us away. We left everyone to come here. Who would take us back now?", "cry")
	await say(k3, "Your husbands won't be angry. Nobody will blame you. Even the gods will honour you. Go, and keep your minds fixed on Me.", "calm")
	if flag("told_of_held_wife"):
		await walk(p, k3.global_position + Vector3(0.8, 0, 0.8))
		await me_say("(Softly) Kṛṣṇa… there was one more. Her husband held her back.")
		await say(k3, "I know. She came the shortest way of all. She's with Me now.", "calm")
	await narrate("The women bow and go home. And Kṛṣṇa turns to His friends.")

	# The feast
	await say(k3, "Now! Sit in a circle. Everyone gets fed before I eat a single bite.", "happy")
	pose(p, "sit")
	walk(p, "kadamba+0.6,2.4")
	var f := await ask(k3, "{name}, you were the messenger. You choose first!", [
		{"text": "Sweet rice, please.", "aff": {"sakha": 1}, "reply": "Good choice. I'll have the second spoon.", "reply_expr": "mischief"},
		{"text": "Feed Stoka first - he was the hungriest.", "aff": {"sakha": 2}, "reply": "Spoken like a true cowherd. Stoka, open wide!", "reply_expr": "happy"},
		{"text": "You choose for me.", "prema": 1, "reply": "Then - this. The one with the most ghee. I saw you eyeing it.", "reply_expr": "mischief"},
	])
	item("butter", 1)
	emote(st3, "butter")
	await narrate("Govinda feeds every boy with the four kinds of food, and only then eats Himself, laughing, crumbs on His chin.")

	# The priests' remorse
	await caption("Meanwhile, at the sacrifice…", 2.4)
	await scene("yamuna", {"time": "dusk", "music": "story", "mood": "sorrow", "vision": true, "seed": 57})
	var pr1 := actor("brahmana", "ghat+-1,0.6", {"face": 1, "state": "sit", "name": "Chief priest"})
	var pr2 := actor("brahmana", "ghat+1,0.8", {"face": -1, "state": "sit", "name": "Priest"})
	await cam("ghat+0,0.6", 6.5, 0.01)
	await say(pr1, "Our wives went, without mantras, without learning, without our long vows - and found Him. We had everything, and turned His friends away.", "sad")
	await say(pr2, "What use is our high birth, our scholarship, our skill in rituals? He was hungry, and He asked us. He didn't need our food - He was giving us a chance.", "cry")
	await narrate("They bow toward Vraja in their hearts. But afraid of King Kaṁsa, they do not go to see Him.")
	await quiz("krsna", "(That evening, licking sweet rice from His fingers) {name} - who was really fed today?", ["Only us boys", "The priests' fire", "The wives - with the sight of Him"], 2,
		"Yes. We filled our stomachs. They filled their hearts.",
		"Hmm, our stomachs, yes. But the wives went home fed in their hearts - that's the bigger meal.")
	remember("The learned priests wouldn't look at us. Their wives came running through the forest with pots of food - and one, held back at home, got to Him before any of us.")
	await close_card()
