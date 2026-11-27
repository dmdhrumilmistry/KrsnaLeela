extends Leela
## SB 10.40 — The prayers of Akrūra in the Yamunā.
## Read: https://vedabase.io/en/library/sb/10/40/

const INFO := {
	"remembrance": "I saw Akrūra stand in the river with tears on his face, and learned that every road and every god leads back to Him.",
}


func play() -> void:
	await open_card("The carts stop at the river. Akrūra steps into the water and does not come out.")
	await scene("yamuna", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "ghat+1,0.5")
	var b := actor("balarama", "ghat+2.2,0.8")
	var n := actor("nanda", "bank+-2,0.5")
	var s := actor("sridama", "ghat+-1,1.2")
	var p := me("ghat+0.2,1.6")
	await cam(p, 8.0, 0.01)
	await narrate("The whole party of Nanda's cowherds is on the road to Mathurā, carts piled with pots of ghee, yogurt and butter for King Kaṁsa's festival. Akrūra, who came to Vraja to fetch the brothers, drives the chariot. At midday he stops by the Yamunā to bathe and sip water.")
	await say(k, "{name}, we are sitting here like three cows in the shade. Shall we wait for Akrūra together?", "smile")
	var c := await ask(k, "What shall we do while Uncle Akrūra bathes?", [
		{"text": "Count how many carts of butter we have.", "aff": {"elders": 1}, "reply": "Forty-one! Nanda Bābā counted twice. Good, no one has stolen any. Yet.", "reply_expr": "mischief"},
		{"text": "Wade in the shallows and splash!", "aff": {"sakha": 1}, "reply": "Yes! The Yamunā is our friend, remember?", "reply_expr": "happy"},
		{"text": "Sit quietly and watch the river.", "aff": {"forest": 1}, "prema": 1, "reply": "Mm. Quiet is a good place to see things.", "reply_expr": "calm"},
	])
	if c == 1:
		sfx("splash")
		fx("splash", "shallows", {"amount": 20})
	await wait(0.4)

	var a := actor("akrura", "shallows", {"state": "pray"})
	await cam(a, 6.0, 1.5)
	await narrate("Akrūra wades in, dips his head under, and begins his prayer. Then he looks up — and freezes.")
	await say(a, "…!", "surprised")
	await narrate("He has just seen Kṛṣṇa and Balarāma standing in the water. But they are also on the riverbank, in the chariot. He climbs out, looks — and there they sit, smiling. He dives back in.")
	var pick := await ask("", "Akrūra looks at you across the water, trembling. What do you do?", [
		{"text": "Wave to him and smile.", "aff": {"elders": 1}},
		{"text": "Look at Kṛṣṇa — He only smiles as if nothing happened.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Stay very still. Something holy is happening.", "aff": {"forest": 1}},
	])
	await wait(0.3)

	# the vision
	flash(Color(1, 0.95, 0.8))
	await scene("heaven", {"vision": true, "music": "kirtan", "mood": "gold"})
	var ak := actor("akrura", "center+-1,1.5", {"state": "pray"})
	var kv := actor("krsna", "lotus+0,0.5", {"scale": 1.4, "glow": true})
	await narrate("In the water-world Akrūra sees what no cartman ever sees: a thousand-hooded serpent bright as a white lotus stalk, and reclining on his coils, a dark-blue Person with four arms and eyes like lotus petals. Brahmā sits on a lotus from His navel, and the sages, and the gods are all there, bowing.")
	await wait(1.0)
	await narrate("Akrūra's hair stands on end and his eyes fill with tears. He folds his palms and, in a voice that will not stay steady, begins to pray.")
	await narrate("(You, on the bank, can only guess his words. But when Akrūra climbs out, he tells everyone — and Kṛṣṇa, laughing, makes you listen.)")

	await scene("yamuna", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	k = actor("krsna", "ghat+1,0.5")
	b = actor("balarama", "ghat+2.2,0.8")
	a = actor("akrura", "shallows+0,1", {"state": "idle"})
	p = me("ghat+0.2,1.6")
	await cam(p, 8.0, 0.01)
	await say(k, "Akrūra Kākā, you have been in the water so long. Did you see something strange?", "mischief")
	await say(a, "My Lord… You know what I saw. Everything is You. All the gods, all the ways of worship — the rivers all end in the same sea.", "cry")
	await narrate("Akrūra tells the children what he prayed. Kṛṣṇa, ever the teacher, turns to {name}.")
	await say(k, "Akrūra named Me by many shapes. Let's see if you were listening, {name}.", "smile")
	await quiz(k, "When the earth was drowned in the ocean, I appeared as a great boar and lifted her on My tusks. Which form is that?", ["Matsya, the fish", "Varāha, the boar", "Kūrma, the tortoise"], 1,
		"Varāha! The earth sat on My tusk like a lotus on a stalk.",
		"Ha — that was Varāha, the boar. The fish saved the Vedas and Manu. The tortoise held up the churning mountain.")
	await quiz(k, "A little boy, Prahlāda, trusted Me when his father said no. I came out of a pillar, half man and half lion. Who am I then?", ["Nṛsiṁha", "Vāmana", "Paraśurāma"], 0,
		"Nṛsiṁha! Fierce to the proud, soft as butter to a child's faith.",
		"Nṛsiṁha, the man-lion. Vāmana was the little dwarf with the umbrella, a different day.")
	await quiz(k, "And the small brāhmaṇa boy who asked a king for three steps of land, then crossed all the worlds in them?", ["Vāmana", "Matsya", "Kūrma"], 0,
		"Vāmana! Small outside, enormous inside. Remember that when someone calls you small.",
		"Vāmana — the dwarf with three steps. So much in so little room.")
	await say(a, "I thought I was a great man, with a house and a name and money. All of that was a dream. Now I only want to be at Your feet, Kṛṣṇa.", "cry")
	var c3 := await ask(k, "Akrūra is tired from crying. How shall we help him?", [
		{"text": "Offer him water from the Yamunā to drink.", "aff": {"elders": 1}, "reply": "Yes. He is in the river's lap and yet he is thirsty. Funny.", "reply_expr": "smile"},
		{"text": "Tell him he isn't wasting his life; he came for Kṛṣṇa.", "prema": 1, "reply": "Say that again so Akrūra can hear it.", "reply_expr": "bliss"},
		{"text": "Sit beside him until the tears are done.", "aff": {"sakha": 1}, "reply": "That is the best medicine.", "reply_expr": "smile"},
	])
	await say(a, "Thank you, little one. Shall we go on to Mathurā? The road to Kaṁsa is long — but I am not afraid any more.", "smile")
	remember("At the Yamunā I saw Akrūra standing in the water, tears running down his face. He had seen all the Lord's forms at once, and I learned their names: fish, tortoise, boar, man-lion, dwarf.")
	await narrate("The carts roll on. Ahead, the towers of Mathurā begin to rise out of the haze.")
	await close_card()
