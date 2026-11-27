extends Leela
## SB 10.45 — Kṛṣṇa consoles Nanda; Sāndīpani Muni's son is recovered.
## Read: https://vedabase.io/en/library/sb/10/45/

const INFO := {
	"remembrance": "I carried home an empty cart and a full heart, and left Kṛṣṇa behind in Mathurā.",
}


func play() -> void:
	await open_card("The festival is over. The carts are packed. One person is not getting in.")
	await scene("mathura", {"time": "dusk", "music": "separation", "mood": "sorrow"})
	var k := actor("krsna", "gate+0,2")
	var b := actor("balarama", "gate+1.4,2.2")
	var n := actor("nanda", "gate+-2.2,2.4")
	var s := actor("sridama", "gate+-3.6,3")
	var p := me("gate+-1.2,3.2")
	await cam(n, 8.0, 0.01)
	await narrate("The days after Kaṁsa's fall are full of celebration and rites. Mathurā is free. But Nanda's carts are packed, the milk pots are empty, and the cowherds must go home. Kṛṣṇa has called Nanda aside.")
	await say(k, "Father — Bābā — you and Mother Yaśodā raised Us when Our own parents could not. You loved Us more than Your own lives. Take these gifts back to Vraja. We will come back when We have set things right here. We will come, I promise.", "sad")
	await say(n, "My son…", "cry")
	await narrate("Nanda's voice breaks. He embraces both of them, and his tears fall on their heads. Then, pressing the beautiful clothes, the jewels and golden vessels the brothers have given him into his arms, he turns away without a word. He cannot speak.")
	var c := await ask(k, "{name}, will you carry something home to Mother Yaśodā for Me?", [
		{"text": "A message: \"He is well, and thinks of you.\"", "aff": {"elders": 1}, "prema": 1, "reply": "Say exactly that. She'll know the rest.", "reply_expr": "smile"},
		{"text": "Ask Kṛṣṇa for something to give her.", "aff": {"gopi": 1}, "reply": "Take this. Tell her it is from her thief.", "reply_expr": "mischief", "give": {"butter": 1}},
		{"text": "Ask Him to come home with us.", "aff": {"sakha": 1}, "reply": "I want to. If you only knew how much. But I have a duty first, {name}. I will not forget.", "reply_expr": "sad"},
	])
	set_flag("goodbye_choice", c)
	await narrate("The cowherds file out along the road, quiet, none of them looking back. Śrīdāmā sits silent beside you. You ride. And behind you, the gate of Mathurā shrinks, and a dark small figure stands at it with His hand lifted until you cannot see Him.")
	var r := await play_game("tap", {"title": "Hold your tears", "hint": "Tap steadily — keep walking, one step at a time.", "icon": "aff_elders", "taps": 18, "seconds": 9.0, "sound": "step_grass"})
	keepsake("conch")
	set_flag("krsna_stayed_in_mathura", true)

	# home
	await scene("gokula", {"time": "night", "music": "separation", "mood": "sorrow"})
	var y := actor("yasoda", "door", {"state": "sit"})
	var n2 := actor("nanda", "courtyard+1,0.5")
	var p2 := me("courtyard+2,1.5")
	await cam(y, 7.0, 0.01)
	await narrate("In Vraja, night. Yaśodā sits in the doorway with a lamp, as she has been sitting for days. The empty churning rope hangs from its hook. When she sees the carts returning she gets up and looks for Kṛṣṇa in every face. Then she sees that He is not there.")
	await say(y, "Where is my Gopāla?", "worried")
	await say(n2, "He… He is staying, Yaśodā. He is the son of Vasudeva and Devakī. He will come when He can.", "sad")
	await ask("", "Yaśodā turns to you.", [
		{"text": "\"He said to tell you He is well, Mā.\"", "aff": {"elders": 1}, "prema": 1, "reply": "He said that? Then I will believe it, little one. Eat something, you are shaking.", "reply_expr": "cry"},
		{"text": "Sit beside her and say nothing.", "aff": {"gopi": 1}, "reply": "You are a good child. Stay a little.", "reply_expr": "smile"},
		{"text": "Give her what Kṛṣṇa sent.", "aff": {"elders": 1}, "reply": "His butter. He always did know how to make me cry and laugh together.", "reply_expr": "cry"},
	])
	fx("petals", "door", {"amount": 8})
	await narrate("(What follows you do not see, but are told, later, by the storytellers: in Mathurā, Vasudeva gives the boys the sacred thread, and they go to the forest school of Sāndīpani Muni in Avantī, and there learn every art in sixty-four days.)")

	await scene("heaven", {"vision": true, "time": "morning", "music": "story", "mood": "gold"})
	var kv := actor("krsna_prince", "center+-1,1.5")
	var bv := actor("balarama_prince", "center+1,1.5")
	var sg := actor("garga", "lotus+0,1", {"name": "Sāndīpani Muni"})
	await cam("center", 9.0, 0.01)
	await narrate("The brothers served their teacher as Their duty. They learned the four Vedas, the sixty-four arts, archery, politics, logic. When the lessons were done, They asked what They should give as tuition. The wise teacher, seeing Their power, asked for something no one could give.")
	await say(sg, "My son died in the sea at Prabhāsa, taken by a demon, a conch-shaped sea-monster. Bring him back to me.", "sad")
	var q := await quiz(kv, "{name}, do you know what we did, in the ocean?", ["Asked the sea-god Varuṇa politely, then found the demon Pañcajana", "Built a bridge over the waves", "Waited for the tide to give the boy back"], 0,
		"Right! The sea offered his respects, but the child was with a conch-demon. We took the demon's shell.",
		"We asked the ocean. The ocean pointed us to the demon Pañcajana, who lived inside a conch. That conch is now My Pāñcajanya.")
	await narrate("They did not find the boy inside the demon, so They went to the city of Yama, the lord of death. Yama bowed to the brothers. They brought Sāndīpani's son back, just as he had been, and gave him to his father.")
	await say(sg, "Ask any boon that you wish. Where there is a student like You, the teacher's wishes are all done. Go home — wherever home is.", "bliss")
	await say(kv, "Home…", "sad")
	remember("I was the one who rode home in the cart. Kṛṣṇa stood in the gate of Mathurā with His hand up until I couldn't see Him any more. Yaśodā asked me where He was, and I did not know how to answer her.")
	await close_card()
