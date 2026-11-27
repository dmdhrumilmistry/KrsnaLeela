extends Leela
## SB 10.85 — Vasudeva's instruction; Devakī's six sons returned.

const INFO := {
	"remembrance": "Six little ones who had never tasted their mother's milk came home for one day, and drank it.",
}


func play() -> void:
	await open_card("Akrūra, who once took Kṛṣṇa from Vraja, returns to the village — and brings a story from Vasudeva's house.")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	var a := actor("akrura", "courtyard+1.4,0.2", {"state": "talk"})
	var nanda := actor("nanda", "courtyard", {"state": "sit"})
	var yas := actor("yasoda", "courtyard+-1.6,0.6", {"state": "sit"})
	var p := me("courtyard+-0.4,1.6")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(a, "Nanda, Yaśodā, I know you have not wholly forgiven me for the day I came with a chariot. But I bring news you will love.", "smile")
	await say(a, "Vasudeva, Kṛṣṇa's birth father, hears the sages say Kṛṣṇa is the Lord Himself. At the sacrifice he turns to Kṛṣṇa and Balarāma and prays: 'I thought you were my children — forgive me.'", "calm")
	var c := await ask(a, "How do you think Kṛṣṇa answered, {name}?", [
		{"text": "'You are My father — and always will be.'", "aff": {"elders": 1}, "prema": 1, "reply": "Just so. He smiled and said: whoever sees us in this way, as father and mother, sees Us rightly.", "reply_expr": "bliss"},
		{"text": "'Yes, I am God.'", "aff": {"sakha": 1}, "reply": "He said it more gently: He teaches that the Self is in all of us, like air.", "reply_expr": "smile"},
		{"text": "He said nothing and laughed.", "aff": {"forest": 1}, "reply": "He laughed too. Then He taught.", "reply_expr": "laugh"},
	])
	await scene("hall", {"time": "noon", "music": "dvaraka", "mood": "gold", "vision": true})
	var dv := actor("devaki", "throne+1.6,0", {"state": "idle"})
	var vs := actor("vasudeva", "throne+-1.6,0", {"state": "idle"})
	var k := actor("krsna_prince", "center+-1,1.2", {"state": "idle"})
	var b := actor("balarama_prince", "center+1,1.2", {"state": "idle"})
	await cam("throne", 8.0, 0.01)
	await narrate("Devakī, His mother in Mathurā, has a quiet grief. Kaṁsa killed her first six children, one after another. She has never held them or fed them. She asks Kṛṣṇa and Balarāma: do you have the power to bring them to me, so I may see them?")
	await say(dv, "My sons, I have heard that You brought back the son of Your teacher from the realm of death. Please — bring my own.", "cry")
	await narrate("Kṛṣṇa and Balarāma smile. They sink into the earth with Their power, to the world below the oceans, where the king Bali rules. Bali rises, welcoming Them with great honour.")
	var r := await play_game("echo", {"title": "Kṛṣṇa's descent: repeat the notes", "rounds": 3, "start_len": 3})
	await say(k, "Bali, I have come for six children — the ones taken before their time. They are in your care.", "calm")
	await narrate("Bali brings them out with joy. Six boys, bright as the sun, in the arms of the One Lord. They had been Marīci's sons, cursed to be born as demons, and now are freed.")
	await walk(dv, "center+0,1")
	var d := await ask("", "The six little sons run to their mother. What would you want to say to Devakī?", [
		{"text": "Look, Mother! They are here!", "aff": {"gopi": 1}, "prema": 1},
		{"text": "May I carry one for you?", "aff": {"elders": 1}},
		{"text": "(Just smile and wipe away her tears.)", "aff": {"gopi": 1}},
	])
	await narrate("Devakī weeps with joy as the sons climb into her lap. The milk flows from her breast at the sight, for the first time for them. They drink, and the milk is blessed by Kṛṣṇa's touch.")
	await narrate("That very day, the six are freed. They bow to Devakī and Kṛṣṇa and go back to a bright world, their mother's milk the last thing they tasted on earth.")
	await scene("gokula", {"time": "evening", "music": "story", "mood": "warm"})
	a = actor("akrura", "courtyard+1.4,0.2", {"state": "talk"})
	yas = actor("yasoda", "courtyard+-1.6,0.6", {"state": "sit"})
	nanda = actor("nanda", "courtyard", {"state": "sit"})
	p = me("courtyard+-0.4,1.6")
	pose(p, "sit")
	await cam("courtyard", 7.0, 0.01)
	await say(yas, "A mother's milk. A mother's wait. Dear Devakī — I understand her better than anyone.", "cry")
	await quiz(a, "Who did Kṛṣṇa and Balarāma visit under the earth?", ["King Bali", "Indra", "Brahmā", "Kuvera"], 0,
		"King Bali, the generous one. Do you remember Vāmana?", "King Bali, {name}, the one who gave away the earth to a little dwarf.")
	await say(yas, "Both mothers: Devakī, who bore Him, and I, who raised Him. We shall always be sisters.", "bliss")
	remember("Akrūra told how Kṛṣṇa fetched Devakī's six lost sons and how she fed them. Yaśodā said both mothers will always be sisters.")
	await close_card()
