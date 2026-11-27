extends Leela
## SB 10.15 — The Killing of Dhenuka, the Ass Demon.
## Read: https://vedabase.io/en/library/sb/10/15/
## First day herding the grown cows; the forest bows to Balarāma; the palm
## grove of Tālavana; then, on another day, the poisoned river.

const INFO := {
	"remembrance": "Balarāma shook the palm trees and the sweetest fruit in the world came down — and so did a donkey the size of a hill.",
}


func play() -> void:
	await open_card("Old enough now to herd the big cows! And Śrīdāmā has heard of a palm grove full of the sweetest fruit in the world — guarded by a donkey.")
	await scene("vrindavan", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var n := actor("nanda", "pen_gate+-2,0.4", {"face": 1})
	var k := actor("krsna", "pen_gate+-0.6,1.2", {"face": -1})
	var b := actor("balarama", "pen_gate+0.4,0.6", {"face": -1})
	actor("cow", "pen_gate+2,0", {"state": "idle"})
	actor("cow_brown", "pen_gate+3,1.2", {"state": "idle"})
	var p := me("pen_gate+-1.4,2.4", {"face": 1})
	await cam("pen_gate", 8.0, 0.01)
	await say(n, "No more calves for you two. From today, you take the cows themselves. Look after them as if they were your mothers.", "bliss")
	await say(k, "Hear that, {name}? Big cows! A big cowherd needs a big horn.", "happy")
	keepsake("horn")
	sfx("conch", 0.5)
	await narrate("Kṛṣṇa plays His flute as He leads the herd out into the forest, Balarāma at His side, the cowherd boys singing His praises behind.")

	# --- the forest bows
	await scene("pasture", {"time": "morning", "music": "forest", "mood": "warm"})
	k = actor("krsna", "kadamba+1.6,0.6", {"face": -1})
	b = actor("balarama", "kadamba+0.4,0.4", {"face": 1})
	var sri := actor("sridama", "meadow+1,1.2", {"face": -1})
	var sub := actor("subala", "meadow+2,0.4", {"face": -1})
	var st := actor("stoka", "meadow+0.4,2", {"face": -1, "name": "Stoka-kṛṣṇa"})
	actor("cow", "herd", {"state": "graze"})
	actor("cow_brown", "herd+2,1", {"state": "graze"})
	actor("peacock", "far_left", {"state": "dance"})
	p = me("meadow+-0.4,2.4", {"face": -1})
	await cam("kadamba+2,1", 8.0, 0.01)
	await narrate("The trees are so heavy with fruit and flowers that their branches bend low, right down to the brothers' feet. Kṛṣṇa smiles and nudges Balarāma.")
	await say(k, "Dāu, look — the trees are bowing to You, offering their fruit. The bees follow You humming, like sages chanting. The peacocks dance for You; the deer look at You as sweetly as the gopīs do. The cuckoos sing You welcome.", "smile")
	await say(b, "To Me? Brother, they're all looking at You.", "smile")
	await say(k, "Ha! {name}, let's answer them. I'll call like a bird — you call back!", "mischief")
	pose(k, "flute")
	var e := await play_game("echo", {"title": "Bird calls", "hint": "Kṛṣṇa imitates the parrots, cuckoos and peacocks. Copy His calls!", "rounds": 3, "start_len": 3})
	pose(k, "idle")
	if e.score >= 0.7:
		await say(k, "The cuckoo is jealous of you now.", "happy")
		affinity("forest", 1)
	else:
		await say(k, "That sounded like a frog with a cold. I love it.", "mischief")
	await narrate("All morning He plays: humming with the bees, quacking with the ducks, dancing like the peacocks, calling to far-off cows in a deep voice, and running away from 'tigers' with the little boys, shrieking.")
	await narrate("When Balarāma grows tired and lies down with His head on a friend's lap, Kṛṣṇa Himself presses His brother's feet. And later, Kṛṣṇa lies down too — and puts His head in your lap.")
	pose(b, "sleep")
	k.teleport("meadow+-1.2,2.2")
	pose(k, "lie")
	pose(p, "sit")
	var c := await ask(k, "Mm. You're comfortable, {name}. What will you do for Me now?", [
		{"text": "Fan You with a big leaf.", "aff": {"sakha": 1}, "reply": "Ahh… the forest's best fan.", "reply_expr": "bliss"},
		{"text": "Sing You a song about the cows.", "aff": {"cows": 1}, "reply": "Sing the one about the brown cow who ate the laundry.", "reply_expr": "happy"},
		{"text": "Sit perfectly still so You can sleep.", "prema": 1, "reply": "…", "reply_expr": "bliss"},
	])
	if c == 2:
		pose(k, "sleep")
		await think("He's asleep. The Lord of everything is asleep on my lap, and there's a leaf in His hair.")
		await wait(0.8)
	pose(k, "idle")
	k.teleport("meadow+-1.6,1.6")
	pose(p, "idle")
	pose(b, "idle")

	# --- the request
	await walk_all([[sri, "meadow+0.2,1.2"], [sub, "meadow+1,0.4"], [st, "meadow+0.8,2"]])
	await say(sri, "Rāma, Kṛṣṇa — not far from here there's a forest of palm trees called Tālavana, and the ground there is covered with fruit — sweet, ripe, smelling like nothing you've ever smelled!", "happy")
	await say(sub, "But a demon lives there — Dhenuka. He's a donkey, a huge one, with a whole gang of donkey friends. He's eaten people. Even the birds won't fly there.", "worried")
	await say(st, "We can smell the fruit from here… Please?", "sad")
	face(k, p)
	await ask(k, "Well, {name}? Do you want those fruits?", [
		{"text": "Yes! Let's go right now!", "aff": {"sakha": 1}, "reply": "That's My {sakha}! Dāu, lead the way.", "reply_expr": "happy"},
		{"text": "Isn't it dangerous?", "aff": {"elders": 1}, "reply": "Very. That's why we'll bring Dāu.", "reply_expr": "mischief"},
		{"text": "Only if Balarāma goes first.", "aff": {"elders": 1}, "prema": 1, "reply": "Wise! He always goes first anyway.", "reply_expr": "happy"},
	])

	# --- Tālavana
	await scene("talavana", {"time": "noon", "music": "forest", "mood": "warm"})
	k = actor("krsna", "front+-1,0", {"face": 1})
	b = actor("balarama", "grove+0,1.4", {"face": -1})
	sri = actor("sridama", "front+1.4,0.4", {"face": -1})
	sub = actor("subala", "front+2.4,0.8", {"face": -1})
	p = me("front+0.4,1", {"face": 1})
	await cam("grove", 9.0, 0.01)
	await narrate("Balarāma walks in first. He takes hold of a palm trunk with both arms — and shakes it, like a wild elephant.")
	pose(b, "lift")
	shake(0.5)
	sfx("rumble")
	fx("leaves", "grove", {"amount": 40})
	await say(sri, "Fruit! Fruit falling everywhere! Catch them!", "happy")
	var cr := await play_game("catch", {"title": "The sweetest fruit in the world", "hint": "Catch the falling palm fruit — but not the falling branches!", "item": "keep_ball", "bad": "keep_stone", "count": 14, "seconds": 18})
	if cr.won:
		item("butter", 1)
		await say(sub, "Your arms are full! Save some for the cows!", "happy")
	pose(b, "idle")

	# --- Dhenuka
	music("battle")
	sfx("rumble")
	shake(0.6)
	var dh := actor("dhenuka", "right+-2,0", {"face": -1, "scale": 1.6})
	await narrate("The noise brings Dhenuka. The ground shakes and the trees tremble as the great donkey charges, braying.")
	await walk(dh, "grove+1.2,1.4", true)
	pose(dh, "rear")
	flash(Color(1, 0.8, 0.7))
	await narrate("He spins round and kicks Balarāma in the chest with both hind hooves — and brays in triumph. Then he turns and kicks again.")
	pose(b, "fight")
	await narrate("This time Balarāma catches both hind legs in one hand. He whirls the demon round and round — and hurls him into the top of a palm tree.")
	sfx("whoosh")
	shake(0.8)
	sfx("thunder")
	fx("leaves", "grove+2,-1", {"amount": 60})
	await narrate("The palm snaps and falls into the next palm, which falls into the next — a whole row crashing down, as if a great wind had passed.")
	await liberate(dh, b)
	var d2 := actor("dhenuka", "right", {"face": -1, "scale": 1.1})
	var d3 := actor("dhenuka", "left", {"face": 1, "scale": 1.1})
	d2.set_tint(Color(0.85, 0.8, 0.75))
	d3.set_tint(Color(0.85, 0.8, 0.75))
	await narrate("Now Dhenuka's donkey friends come charging from every side!")
	go(d2, "front+2,0.6", true)
	go(d3, "front+-2,0.6", true)
	var c2 := await ask("", "The donkeys are galloping straight at you!", [
		{"text": "Climb a palm tree!", "aff": {"forest": 1}},
		{"text": "Stand right behind Balarāma.", "aff": {"elders": 1}},
		{"text": "Run to Kṛṣṇa's side.", "prema": 1},
	])
	if c2 == 0:
		await think("From up here I can see everything — Kṛṣṇa and Balarāma catching donkeys by their hind legs like catching calves.")
	pose(k, "throw")
	pose(b, "throw")
	await narrate("Kṛṣṇa and Balarāma catch them one by one by the hind legs and toss them into the palm tops. Soon the ground is covered with fruit and fallen trees, and the sky with flowers from the gods.")
	await liberate(d2, k)
	await liberate(d3, b)
	pose(k, "idle")
	pose(b, "idle")
	music("victory")
	flower_rain(5.0)
	await narrate("From that day on, people could eat the fruit of Tālavana without fear, and the cows grazed there freely.")

	# --- home in the evening
	await scene("vrindavan", {"time": "dusk", "music": "flute_call", "mood": "gold"})
	k = actor("krsna", "path_west+3,0.6", {"face": 1, "state": "flute"})
	var g1 := actor("gopi_a", "neighbour+0,1", {"face": -1})
	var g2 := actor("gopi_b", "neighbour2+0,1", {"face": -1})
	var y := actor("yasoda", "door+1,0.6", {"face": 1})
	actor("rohini", "door+2,0.4", {"face": 1})
	p = me("path_west+4.6,1.4", {"face": 1})
	await cam("courtyard+-2,1", 10.0, 0.01)
	await narrate("At sunset Kṛṣṇa comes home with the cows, dusty from their hooves, a peacock feather and forest flowers in His hair, playing His flute. The gopīs, who have missed Him all day, come out to look — and with one glance, the whole long day's separation is gone.")
	emote(g1, "love")
	emote(g2, "love")
	await say(y, "Dust from head to toe again! Into the bath, both of you!", "bliss")
	await narrate("Yaśodā and Rohiṇī bathe their sons, oil and dress them, feed them, and tuck them into bed.")

	# --- the poisoned river
	await scene("kaliya", {"time": "noon", "music": "vraja_day", "mood": "warm", "poison": 0.6})
	k = actor("krsna", "bank+-1.6,0.6", {"face": 1})
	sri = actor("sridama", "bank+0.6,0.2", {"face": -1})
	sub = actor("subala", "bank+1.6,0.8", {"face": -1})
	var cw := actor("cow", "right+-3,0.2", {"face": -1})
	p = me("bank+2.4,1.4", {"face": -1})
	await cam("bank", 8.0, 0.01)
	await caption("Another day — without Balarāma…", 2.0)
	await narrate("The summer heat is terrible. The cows are thirsty, the boys are thirsty, and here is the Yamunā, cool and dark.")
	await say(sri, "Water! Finally!", "happy")
	pose(sri, "kneel")
	pose(sub, "kneel")
	var c3 := await ask("", "Your throat is dry as dust.", [
		{"text": "Drink with them.", "aff": {"sakha": 1}, "flag": "drank_poison"},
		{"text": "Wait — why is the water so dark here?", "aff": {"forest": 1}},
	])
	music("")
	await wait(0.6)
	pose(sri, "lie")
	pose(sub, "lie")
	pose(cw, "lie")
	sfx("gasp")
	if c3 == 0:
		pose(p, "lie")
		mood("sorrow")
		await narrate("The water burns. The world tips over. You lie on the bank with your friends and the cows, and everything goes still.")
	else:
		await narrate("Śrīdāmā drinks — and falls. Subala falls. The cows sink to their knees. The water is poisoned!")
		await walk(p, "bank+-0.6,1.0", true)
		await say("me", "Kṛṣṇa! Kṛṣṇa, they're not moving!", "cry")
	await narrate("Kṛṣṇa looks at His friends — who have no protector in the world but Him — with eyes full of nectar.")
	music("rasa")
	mood("gold")
	fx("sparkle", "bank", {"amount": 60})
	sfx("sparkle")
	await wait(0.8)
	pose(sri, "idle")
	pose(sub, "idle")
	pose(cw, "idle")
	pose(p, "idle")
	await say(sri, "What happened? I drank, and then… I was gone. I was dead, wasn't I? And He just looked at us…", "surprised")
	face(k, "pool")
	await narrate("The boys understand: the poison killed them, and Govinda's glance brought them back. But Kṛṣṇa isn't listening. He is staring at the black water in the middle of the river, very quietly.")
	await say(k, "Someone has poisoned My Yamunā.", "angry")
	remember("Balarāma shook the palm trees and the sweetest fruit in the world came down — and so did a donkey the size of a hill.")
	await close_card()
