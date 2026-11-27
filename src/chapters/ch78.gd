extends Leela
## SB 10.78 — Dantavakra, Vidūratha; Balarāma and Romaharṣaṇa.

const INFO := {
	"remembrance": "A blade of kuśa grass in Balarāma's hand, and a lesson about sitting higher than the sages.",
}


func play() -> void:
	await open_card("Balarāma's stories remembered: a story of two brothers, a blade of grass, and a promise to the sages.")
	await scene("pasture", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var sri := actor("sridama", "meadow+-1.4,0", {"state": "sit"})
	var sub := actor("subala", "meadow+1.4,0.3", {"state": "sit"})
	var p := me("meadow+0,1.4")
	pose(p, "sit")
	await cam("meadow", 7.0, 0.01)
	await say(sri, "More news of Kṛṣṇa — and of Dāū. Do you remember we spoke of Śiśupāla's friends? Another friend was named Dantavakra, and his brother Vidūratha.", "calm")
	await say(sub, "Dantavakra — the one with the big teeth. He swore to kill Kṛṣṇa because his friends Śālva, Śiśupāla and Pauṇḍraka had all died.", "worried")
	await scene("battlefield", {"time": "noon", "music": "battle", "mood": "gold", "vision": true})
	var d := actor("kamsa", "back", {"name": "Dantavakra", "scale": 1.4, "state": "fight"})
	var k := actor("krsna_prince", "center+-3,0", {"state": "idle", "face": d})
	await cam("center", 9.0, 0.01)
	await narrate("Alone, on foot, with a mace, Dantavakra came raging. Kṛṣṇa, on foot too, took up His own mace, Kaumodakī, and stood calmly.")
	await say(d, "Today I repay my friends!", "angry")
	await narrate("The mace struck Kṛṣṇa's head — He was not moved. His own mace struck Dantavakra's heart, and the demon fell, and his soul flew like a light to Kṛṣṇa's body. His brother Vidūratha, grieving, ran with a sword, and the disc settled that too.")
	await liberate(d, k)
	await scene("forest", {"time": "afternoon", "music": "forest", "mood": "warm", "seed": 5})
	var bal := actor("balarama_prince", "clearing", {"state": "walk"})
	var rom := actor("brahmana", "clearing+3,0", {"name": "Romaharṣaṇa the sūta", "state": "sit"})
	actor("brahmana", "clearing+3.6,-1.4", {"name": "Sage", "state": "sit"})
	actor("brahmana", "clearing+2.2,-1.5", {"name": "Sage", "state": "sit"})
	await cam("clearing", 9.0, 0.01)
	await narrate("In the forest of Naimiṣa, thousands of sages are gathered. Balarāma arrives on pilgrimage, and every sage rises and honours Him — all but Romaharṣaṇa, the story-teller, who stays seated above them on the high seat, even though he teaches the Purāṇas.")
	var c := await ask("", "Balarāma sees someone sitting higher than the sages and not even greeting Him. What should He do?", [
		{"text": "Ask him gently why he did not rise.", "aff": {"elders": 1}, "prema": 1},
		{"text": "Say nothing and pass on.", "aff": {"forest": 1}},
		{"text": "Scold him loudly.", "aff": {"sakha": 1}},
	])
	await narrate("A blade of sacred kuśa grass is in Balarāma's hand. He touches Romaharṣaṇa with it — a small thing, but the man falls. Everyone is horrified: a sage-teacher has died, and a brāhmaṇa's life cannot be taken.")
	await say(bal, "I was mistaken. I took too hasty a step. Tell Me, how may I make it right?", "sad")
	await narrate("The sages ask Him to atone, as an example to the world. Balarāma, out of compassion, with a gesture, grants Romaharṣaṇa's son Ugraśravā the power to tell the Bhāgavatam to future ages. Then He asks: what else shall I do to make amends?")
	var r := await play_game("gather", {"label": "kuśa grass", "icon": "item_flower", "count": 4, "objective": "Gather kuśa grass for the sages' sacrifice"})
	await scene("pasture", {"time": "dusk", "music": "vraja_evening", "mood": "warm"})
	sri = actor("sridama", "meadow+-1.4,0", {"state": "sit"})
	sub = actor("subala", "meadow+1.4,0.3", {"state": "sit"})
	p = me("meadow+0,1.4")
	pose(p, "sit")
	await cam("meadow", 7.0, 0.01)
	await quiz(sub, "What did Balarāma hold when He struck Romaharṣaṇa?", ["A blade of kuśa grass", "His plough", "A rock", "His club"], 0,
		"A blade of grass — and it was still too much.", "A blade of grass, {name}! Even a little action needs thought.")
	await say(sri, "Even Dāū makes a mistake, and listens when told. That's the sign of a good elder.", "smile")
	remember("Balarāma was quick with a blade of grass and quicker to say sorry. I gathered kuśa in my imagination for the sages.")
	await close_card()
