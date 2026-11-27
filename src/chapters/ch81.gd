extends Leela
## SB 10.81 — The Lord blesses Sudāmā.

const INFO := {
	"remembrance": "One handful of flat rice, and a hut became a palace. Sudāmā never asked, and so he received everything.",
}


func play() -> void:
	await open_card("The next evening, the pilgrim finishes his story. This time Yaśodā asks you to bring something to wrap.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	var t := actor("brahmana", "teller", {"name": "Pilgrim Śrutadatta", "state": "talk"})
	var yas := actor("yasoda", "seat_l", {"state": "sit"})
	var nanda := actor("gopa_elder", "seat_r", {"state": "sit"})
	var p := me("seat_front")
	pose(p, "sit")
	await cam("fire", 8.0, 0.01)
	await say(t, "Last night: Sudāmā, ashamed, hid the bundle. But Kṛṣṇa — who sees into every heart — knew.", "smile")
	await say(yas, "Of course He knew. When He was small He knew where every butter-pot was hidden.", "smile")
	await scene("hall", {"time": "noon", "music": "dvaraka", "mood": "gold", "vision": true})
	var k := actor("krsna_prince", "throne+-1,0", {"state": "sit"})
	var rk := actor("rukmini", "throne+1.4,0", {"state": "idle"})
	var sud := actor("sudama", "throne+-2.5,0.8", {"name": "Sudāmā", "state": "sit"})
	await cam("throne", 7.0, 0.01)
	await say(k, "What is this you hold behind you, dear friend? I think it is exactly what I'm hungry for.", "mischief")
	var c := await ask("", "Sudāmā is shy. What do you do — you, who are watching from the corner?", [
		{"text": "Whisper: \"Give it to Him, He wants it.\"", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Stay quiet and let him decide.", "aff": {"elders": 1}},
		{"text": "Walk over and hand it to Kṛṣṇa yourself.", "aff": {"gopi": 1}, "prema": 1},
	])
	await narrate("Kṛṣṇa snatches the bundle, opens the torn cloth, and takes a handful of the flat rice. He pops it in His mouth.")
	await say(k, "Mm! This is the sweetest thing I've tasted. This makes Me content, and the whole universe with Me.", "bliss")
	var r := await play_game("offer", {"title": "What would you pack for Kṛṣṇa?", "items": [{"icon": "keep_rice", "name": "Flat rice", "good": true}, {"icon": "item_butter", "name": "Butter", "good": true}, {"icon": "keep_sweet", "name": "A sweet", "good": true}, {"icon": "keep_jewel", "name": "A jewel", "good": false}], "need": 3})
	await narrate("He takes a second handful — and Rukmiṇī, the goddess of fortune, gently grips His wrist. She knows what a single handful has already given Sudāmā; a second handful would give him everything, and leave nothing for the others to ask.")
	await say(rk, "That is enough, my Lord. One has already made him richer than he could dream.", "smile")
	await narrate("Sudāmā stays the night. He asks for nothing. He does not even think of asking. The next morning, hugging Kṛṣṇa, he starts for home.")
	await scene("gokula", {"time": "dawn", "music": "vraja_morning", "mood": "gold", "vision": true})
	var sud2 := actor("sudama", "path_west", {"name": "Sudāmā", "state": "walk"})
	await cam(sud2, 8.0, 0.01)
	await narrate("All the way home he wonders: \"I have not asked for a thing, and I am happy. How shameful that I thought of asking at all.\" He nears his village. Where his hut stood, there is a palace of gold with jewelled doors, and singing within.")
	await say(sud2, "Have I lost my way?", "surprised")
	var q := await ask("", "A shining woman steps out in jewelled robes: his wife. Which of them do you think said it first?", [
		{"text": "Sudāmā: \"I'm so grateful, my Lord.\"", "aff": {"elders": 1}},
		{"text": "His wife: \"Welcome home!\"", "aff": {"gopi": 1}},
		{"text": "Both, together.", "aff": {"sakha": 1}, "prema": 1},
	])
	await narrate("Sudāmā enters the palace. He lives simply, though he has wealth, thinking all day of Kṛṣṇa's tenderness. He eats lightly, gives away freely and remains devoted, and in time he goes to a destination beyond.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	t = actor("brahmana", "teller", {"name": "Pilgrim Śrutadatta", "state": "talk"})
	yas = actor("yasoda", "seat_l", {"state": "sit"})
	nanda = actor("gopa_elder", "seat_r", {"state": "sit"})
	p = me("seat_front")
	pose(p, "sit")
	await cam("fire", 8.0, 0.01)
	await quiz(t, "Why did Rukmiṇī stop Him from taking the second handful?", ["The first had already given Sudāmā great fortune", "She wanted it for herself", "It was gone", "She didn't like it"], 0,
		"Yes. A handful of love is more than a mountain of gold.", "The first handful had already blessed Sudāmā greatly, {name}.")
	await say(yas, "Child, bring a cloth. We shall wrap a little rice too, and send it to my Gopāla with the next traveller.", "bliss")
	keepsake("rice")
	set_flag("sent_rice_to_krsna")
	await ask(yas, "What shall we tuck inside with it?", [
		{"text": "A little butter.", "aff": {"elders": 1}, "prema": 1, "reply": "Of course. For His hands.", "reply_expr": "smile"},
		{"text": "A tiny peacock feather.", "aff": {"forest": 1}, "reply": "He'll know whose it is.", "reply_expr": "smile"},
		{"text": "A message: 'We remember.'", "aff": {"gopi": 1}, "prema": 1, "reply": "That is the best of all.", "reply_expr": "bliss"},
	])
	remember("I wrapped a bundle of flat rice for Kṛṣṇa, like Sudāmā. Yaśodā said a loving handful is worth more than all the gold in Dvārakā.")
	await close_card()
