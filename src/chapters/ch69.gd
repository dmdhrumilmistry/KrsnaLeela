extends Leela
## SB 10.69 — Nārada in Kṛṣṇa's palaces.

const INFO := {
	"remembrance": "Sixteen thousand palaces, and in each one He was the guest of honour — and still the same Kṛṣṇa.",
}


func play() -> void:
	await open_card("Nārada Muni rests at Nanda's house. He has just come from Dvārakā — and he is not going to stop talking about it.")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	var n := actor("narada", "courtyard+1,0", {"state": "talk"})
	var nanda := actor("nanda", "courtyard+-1.6,0", {"state": "sit"})
	var p := me("courtyard+-0.6,1.4")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(n, "Nanda Mahārāja! May I rest my vīṇā here? I have just come from Dvārakā, where I was amazed.", "happy")
	await say(n, "Kṛṣṇa has married sixteen thousand queens — one hundred and eight each. Every single queen has her own palace. I thought: how does He do it? Surely He must be in one at a time!", "surprised")
	var c := await ask(n, "{name}, what do you think I found?", [
		{"text": "He was only in a few of them.", "aff": {"elders": 1}, "reply": "That is what I expected.", "reply_expr": "smile"},
		{"text": "He was in every palace at once.", "aff": {"sakha": 1}, "prema": 1, "reply": "You have the knack, child.", "reply_expr": "bliss"},
		{"text": "He hid, and was playing.", "aff": {"forest": 1}, "reply": "Ha! That too, I think.", "reply_expr": "mischief"},
	])
	await say(n, "Let me show you. Come. Look into my vīṇā's song.", "smile")
	await scene("dvaraka", {"time": "morning", "music": "dvaraka", "mood": "gold", "vision": true})
	var n2 := actor("narada", "center+-2,0", {"state": "walk"})
	var found := [0]
	var lines := ["In this palace Kṛṣṇa is playing dice with His queen and with Uddhava.", "In this one He is playing with His children, and the babies are climbing on Him.", "Here He is performing a fire sacrifice, with chanting.", "And here He is quietly bathing His elephants."]
	var r := await play_game("seek", {"who": "krsna_prince", "spots": ["shop", "palace", "left", "right"], "hint_lines": ["Look in the closest courtyard.", "Try the next palace.", "Another palace — He must be here somewhere.", "Check the last one."]})
	await narrate("Palace after palace Nārada looked. In one, Kṛṣṇa was playing dice with His queen and with His friend Uddhava. In another, He was playing with His little children. In another, performing a sacrifice. In another, bathing the royal elephants. In another, quietly sitting in meditation.")
	var k := actor("krsna_prince", "palace", {"state": "idle", "face": n2})
	await say(k, "Nārada! Welcome! I was just thinking of you. Please sit. What brings you?", "happy")
	await narrate("And in every palace He welcomed Nārada as though the sage had just that moment arrived, as if no other palace existed. Nārada folded his hands.")
	await say(n2, "O Lord of all worlds, I see now that Your mystic power has no end. Please let me sing about it, wherever I go.", "bliss")
	await say(k, "Do sing, Nārada. And remind everyone: in every palace I am the same, and the heart is the same.", "smile")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	n = actor("narada", "courtyard+1,0", {"state": "talk"})
	nanda = actor("nanda", "courtyard+-1.6,0", {"state": "sit"})
	p = me("courtyard+-0.6,1.4")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(nanda, "Sixteen thousand palaces. And I am afraid to ask… in any of them, Nārada, does He still sit on the ground and eat with His hands?", "worried")
	await say(n, "Dear Nanda, He eats with His hands. He says the sweetest thing is whatever someone brings Him with love. And He asked me whether the cows of Vraja still know His name.", "smile")
	var q := await quiz(n, "Quick, {name} — how many palaces had Kṛṣṇa?", ["Sixteen thousand", "One", "Twelve", "A hundred and eight"], 0,
		"Sixteen thousand — and in each, He was entirely at home.", "Sixteen thousand! (A hundred and eight is how many queens lived in each one.)")
	var d := await ask(n, "Shall I carry a message back?", [
		{"text": "Tell Him the cows still know His name.", "aff": {"cows": 1}, "flag": "msg_narada_cows"},
		{"text": "Tell Him to come and see us.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "Tell Him I've learned to play the flute badly.", "aff": {"sakha": 1}},
	])
	await say(n, "I will tell Him, child — in sixteen thousand palaces, if necessary.", "bliss")
	remember("Nārada said Kṛṣṇa was in every one of sixteen thousand palaces at once, and I sent word that the cows still know His name.")
	await close_card()
