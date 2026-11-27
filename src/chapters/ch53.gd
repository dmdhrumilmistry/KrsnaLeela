extends Leela
## SB 10.53 — Kṛṣṇa kidnaps Rukmiṇī.
## Read: https://vedabase.io/en/library/sb/10/53/

const INFO := {
	"remembrance": "She walked out of the temple, and the Lord of the world was waiting at the gate with His chariot.",
}


func play() -> void:
	await open_card("The Yadu messenger sits at the well and tells how a princess waited in a garden, and who came for her.")
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var m := actor("soldier", "courtyard", {"name": "Yadu messenger"})
	var s := actor("sridama", "courtyard+2,1")
	var st := actor("stoka", "courtyard+3,1.8")
	var g := actor("gopi_c", "courtyard+-2,1")
	var p := me("courtyard+0,2")
	await cam(m, 8.0, 0.01)
	await narrate("The messenger is back. He has changed his dust-covered cloak for one of Dvārakā's bright cottons. The children of Vraja haven't forgotten the last story, and they don't let him say a word.")
	await say(s, "Did He go? Did He get there in time?", "worried")
	await say(m, "In time, Śrīdāmā, but only just. Let's play it out. You will be the actors.", "smile")
	var r := await ask(m, "Who will be who? We need a Kṛṣṇa, a Rukmiṇī, and a very angry crowd of kings.", [
		{"text": "I'll be the angry kings!", "aff": {"sakha": 1}, "reply": "Stoka will be the other king. Glare, both of you.", "reply_expr": "happy"},
		{"text": "I'll be Rukmiṇī.", "aff": {"gopi": 1}, "prema": 1, "reply": "A beautiful Rukmiṇī.", "reply_expr": "happy"},
		{"text": "I'll watch and cheer.", "aff": {"elders": 1}, "reply": "A good audience is a gift.", "reply_expr": "smile"},
	])
	await scene("hall", {"vision": true, "time": "afternoon", "music": "story", "mood": "gold"})
	var rk := actor("rukmini", "before_throne+0,1", {"name": "Rukmiṇī"})
	var br := actor("brahmana", "front+0,0", {"name": "Brāhmaṇa messenger"})
	await cam("center", 9.0, 0.01)
	await narrate("In Kuṇḍina, the capital of Vidarbha, the city is dressed for a wedding: banners, flowers, sandalwood-sprinkled streets. The guest kings are arriving: Śiśupāla, Jarāsandha, Dantavakra, many others. And Rukmiṇī waits in her palace.")
	await say(rk, "He has not come. The night is nearly over. The brāhmaṇa went to Dvārakā — did he reach Him? Is He angry with me? Did He change His mind?", "worried")
	await narrate("Her left eye begins to flutter — a sign of good news in the old books. And then, in the door, the brāhmaṇa messenger appears, smiling.")
	await say(br, "He has come! He will fetch you from the temple of Ambikā. He is already near the city.", "happy")
	await say(rk, "O brāhmaṇa, what can I give you? I have nothing but my gratitude and my bows.", "cry")
	var q := await quiz("Yadu messenger", "{name}, where did Rukmiṇī go next, according to custom?", ["The temple of Goddess Ambikā", "The marketplace", "The riverbank"], 0,
		"The temple! A bride visits the goddess before her wedding.",
		"The temple of Ambikā. That's the custom for a bride, and Kṛṣṇa knew it.")
	await narrate("Meanwhile Kṛṣṇa and Balarāma have come with the Yadu army. Kṛṣṇa's chariot, driven by Dāruka, rolled through a night and a day to Kuṇḍina. Balarāma, who heard that the kings were gathered to fight, did not let His brother go alone.")
	var sneak_target := "right"
	await scene("hall", {"vision": true, "time": "evening", "music": "danger", "mood": "violet"})
	var temple_rukmini := actor("rukmini", "center+0,0.5", {"name": "Rukmiṇī", "state": "walk"})
	var sis := actor("sisupala", "left+1,1.5", {"name": "Śiśupāla"})
	var jar := actor("jarasandha", "left+2.5,1", {"name": "Jarāsandha"})
	var sol := actor("soldier", "center+-2,1", {"name": "Royal guard"})
	await cam("center", 10.0, 0.01)
	await narrate("Rukmiṇī comes out of Ambikā's temple, her friends around her. Her bangles chime. Her eyes look toward the kings, who stare at her, enchanted. Some drop their weapons. Some fall from their elephants. And she sees only the road ahead, and the single place where Kṛṣṇa should be.")
	var r2 := await play_game("sneak", {"target": "right", "watchers": [sis, jar, sol], "objective": "Play Kṛṣṇa's friends: slip Rukmiṇī past the watching kings to the chariot"})
	await narrate("The Lord of the Yadus steps from the shadow, takes her hand, and lifts her up onto His chariot, before the whole crowd of kings, as Garuḍa carries off nectar from the jackals. 'Go!' says Dāruka, and they are gone.")
	var kk := actor("krsna_prince", "right+0,0.5", {"name": "Kṛṣṇa"})
	await say(kk, "Princess, are you ready?", "smile")
	await say(temple_rukmini, "I have been ready since I first heard Your name.", "bliss")
	await narrate("The kings are furious. 'Our shame! Our reputation! A cowherd has taken the princess under our noses!' They arm themselves and pursue the chariot. But Balarāma and the Yadus are at the gate, and the pursuit is just beginning.")
	var d := await ask("Yadu messenger", "What do you think of Kṛṣṇa taking her away in the middle of a wedding?", [
		{"text": "It was daring, and she asked Him to.", "aff": {"gopi": 1}, "prema": 1, "reply": "That's right, little one. A bride who writes the invitation herself may choose her bridegroom.", "reply_expr": "happy"},
		{"text": "It was exciting! I wish I'd been there.", "aff": {"sakha": 1}, "reply": "I was there, and I was very afraid.", "reply_expr": "smile"},
		{"text": "It seems like a lot of trouble.", "aff": {"elders": 1}, "reply": "It was. But love is often a lot of trouble.", "reply_expr": "smile"},
	])
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	m = actor("soldier", "courtyard", {"name": "Yadu messenger"})
	g = actor("gopi_c", "courtyard+-2,1")
	p = me("courtyard+0,2")
	await say(g, "He rides off with a stranger's bride, in front of kings. That is what He used to do in Vṛndāvana, with our clothes.", "mischief")
	await say(m, "Gopī, I cannot say anything to that.", "worried")
	await narrate("The children laugh. Then the laughter fades, because every child knows what the gopīs also know: Kṛṣṇa has run off again, on a chariot, and the story ends with a stranger in His arms, and not them.")
	remember("The Yadu messenger had us act out how Kṛṣṇa carried Rukmiṇī away from the kings. I was part of the plan, and the plan worked.")
	await close_card()
