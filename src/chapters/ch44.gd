extends Leela
## SB 10.44 — The killing of Kaṁsa.
## Read: https://vedabase.io/en/library/sb/10/44/

const INFO := {
	"remembrance": "The arena cried out against the unfair match. Kṛṣṇa ended the fear of Mathurā, then ran to free His mother and father.",
}


func play() -> void:
	await open_card("The wrestling ring is open. Kaṁsa smiles. The crowd does not.")
	await scene("arena", {"time": "morning", "music": "mathura", "mood": "gold"})
	var k := actor("krsna", "pit+-1,1")
	var b := actor("balarama", "pit+1.4,1")
	var cn := actor("chanura", "pit+-1.2,-1.2", {"scale": 1.4, "name": "Cāṇūra"})
	var mu := actor("mustika", "pit+1.6,-1.2", {"scale": 1.4, "name": "Muṣṭika"})
	var kam := actor("kamsa", "dais+0,0", {"name": "Kaṁsa"})
	var p := me("stands+-3,1")
	await cam("pit", 11.0, 0.01)
	await narrate("The brothers have entered the arena, tusks still in hand. The Mathurā crowd, who saw a boy take down an elephant, whisper in fear that two children are about to fight two giants. Cāṇūra, the king's wrestler, steps up and calls out in a booming voice.")
	await say(cn, "Cowherd boys! You are heroes, I hear. The king has heard of your fame and wishes to see you wrestle. Come and show him!", "angry")
	await say(k, "We are only forest boys. But if the king himself commands us, we cannot refuse. We will wrestle our best.", "smile")
	var s1 := await ask("", "The people in the stands are muttering. Elderly women, brāhmaṇas, children — they say it is unfair. {name}, what do you do?", [
		{"text": "Cheer loudly for Kṛṣṇa.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Shout that it is unfair, with the crowd.", "aff": {"elders": 1}},
		{"text": "Pray silently for the brothers.", "aff": {"forest": 1}},
	])
	await say("Citizens", "How can children fight these giants? It is not dharma! Is this the king's justice?", "worried")
	await narrate("Cāṇūra takes Kṛṣṇa as his opponent, and Muṣṭika takes Balarāma. They lock arms. They grip hands. Their foreheads press, feet stamp, fists strike. The whole ground trembles.")
	sfx("drum_dha")
	music("battle")
	var r := await play_game("rhythm", {"title": "The wrestling match", "hint": "Match the beat! Strike, block, strike, with Kṛṣṇa.", "music": "battle", "beats": 24, "icon": "aff_sakha", "lanes": 2})
	if r.get("score", 1.0) > 0.6:
		await say(b, "Your timing was perfect. I could hear it from here, {name}.", "happy")
	else:
		await say(b, "Even with missed steps, we won the beat. The crowd is with us.", "smile")
	await narrate("Cāṇūra's blows land on Kṛṣṇa like flower garlands falling on an elephant. Kṛṣṇa, as if He were enjoying Himself, wrestles with every trick, throws Cāṇūra into the air, lets him fall — and the great wrestler's fight is over.")
	await liberate(cn)
	await narrate("Beside Him Balarāma strikes Muṣṭika with a fist, and the great wrestler falls, his strength spent. Then Kūṭa, then Śala, then Tośala come, and are finished like the rest. The remaining wrestlers run for their lives.")
	await liberate(mu)
	music("mathura")
	await narrate("The cowherd boys of Vraja, who have been waiting at the edge of the ring, run to the brothers and clasp them. Drums and trumpets beat. The Mathurā brāhmaṇas cry out blessings. But Kaṁsa is not happy.")
	await say(kam, "Stop the music! Stop all of it! Throw the cowherd boys out of the city! Take their wealth! Arrest Nanda, that fool! And kill Vasudeva, that traitor! And my father, Ugrasena — kill him too!", "angry")
	var c := await ask(k, "He is shouting. What shall we do, {name}?", [
		{"text": "Ask Kṛṣṇa to go and stop him.", "prema": 1, "aff": {"sakha": 1}, "reply": "Yes. Wait here. I will be a moment.", "reply_expr": "smile"},
		{"text": "Stand in front of Nanda to protect him.", "aff": {"elders": 1}, "reply": "Bābā will be proud of you. Stay with him, I'll come back.", "reply_expr": "smile"},
		{"text": "Shout \"Kṛṣṇa!\" as loud as you can.", "aff": {"gopi": 1}, "reply": "I heard it. I always hear.", "reply_expr": "happy"},
	])
	await narrate("The Lord, angry now for the first time, leaps up onto the high royal dais. Kaṁsa draws his sword and shield, circling — but Kṛṣṇa catches him by the hair, knocks off his crown, and throws him down from the platform. Then He falls upon the king.")
	shake(0.6)
	sfx("thunder")
	await wait(0.6)
	await liberate(kam)
	await narrate("Kaṁsa, who for years had thought of Kṛṣṇa with fear, as he ate, drank, and slept, gains a form like the Lord's. The Lord drags the body out and into the river bank, where He rests, and the people cheer so loud that the clouds seem to shake.")
	flower_rain(4.0)
	await scene("arena", {"time": "morning", "music": "victory", "mood": "gold"})
	k = actor("krsna", "dais+0,1.5")
	b = actor("balarama", "dais+1.5,1.5")
	p = me("dais+-1.5,2")
	var wd := actor("gopi_elder", "dais+0,3", {"name": "Kaṁsa's queen"})
	await narrate("Kaṁsa's eight younger brothers rush at the brothers in revenge, but Balarāma with His club ends their anger quickly. The queens of Kaṁsa come out weeping, to embrace the body of their husband.")
	await say(k, "Please do not cry. This is the way of things. A man gets back what he gave. I will see that the rites are done.", "calm")
	await narrate("Kṛṣṇa Himself consoles the queens and performs the funeral rites. And then He runs to the dark cell where His mother and father have been kept for years.")

	await scene("prison", {"time": "morning", "music": "mathura", "mood": "gold"})
	var vs := actor("vasudeva", "cell+-1,0.5", {"name": "Vasudeva"})
	var dv := actor("devaki", "cell+1,0.5", {"name": "Devakī"})
	k = actor("krsna", "door+0,1.5")
	b = actor("balarama", "door+1.4,1.6")
	p = me("door+0.2,2.6")
	await cam("cell", 7.0, 1.0)
	await narrate("Here Kaṁsa locked Vasudeva and Devakī in chains and took their first six babies. At the door of their cell, two boys stand: one dark, one fair.")
	await walk_all([[k, "cell+-0.2,1.0"], [b, "cell+0.8,1.2"]])
	await say(vs, "Is it…? Can it be? The Lord Himself has come, at the door of our cell. And I, in chains.", "cry")
	await narrate("Their eyes fill with tears. Then Kṛṣṇa and Balarāma bow down, and, as ordinary children, break the chains with Their hands, and touch the feet of Their mother and father.")
	sfx("chime")
	await say(k, "Mother, Father — we are sorry. All our childhood we were away from you, and could not give you our love. Please forgive Us. A child who does not serve his parents lives for nothing.", "cry")
	await say(dv, "My son. My son. My Kṛṣṇa.", "cry")
	var hug := await ask("", "Devakī holds out her arms to Kṛṣṇa. What does {name} do?", [
		{"text": "Step back and let mother and son have this moment.", "aff": {"elders": 1}, "prema": 1},
		{"text": "Think of Yaśodā, who is still waiting in Vraja.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "Wipe your own tears quietly.", "aff": {"sakha": 1}},
	])
	await say(k, "{name}, Mother Yaśodā will be so happy to hear this. Tell her I will come, when I can.", "smile")
	await narrate("The brothers lead their parents out. They free Ugrasena, Kaṁsa's old father, from prison, put the crown on his head, and make him king, though He does not want it for Himself.")
	remember("I watched Kaṁsa fall at last, and saw Kṛṣṇa run to the dark cell and break His parents' chains. For the first time since He left Vraja, I saw Him cry.")
	await close_card()
