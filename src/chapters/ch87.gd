extends Leela
## SB 10.87 — The prayers of the personified Vedas (short original evocations).

const INFO := {
	"remembrance": "At the dawn of everything, the scriptures woke the Lord the way bards wake a sleeping king, by singing who He is.",
}


func play() -> void:
	await open_card("Before sunrise by the Yamunā, an old sage answers a question: how can words describe the One beyond words?")
	await scene("yamuna", {"time": "dawn", "music": "vraja_morning", "mood": "gold"})
	var sage := actor("brahmana", "ghat+0.6,0", {"name": "Old sage Śaunaka", "state": "sit"})
	var sri := actor("sridama", "ghat+-1.6,0.6", {"state": "sit"})
	var ga := actor("gopi_a", "ghat+2,0.8", {"state": "sit"})
	var p := me("ghat+0.2,1.6")
	pose(p, "sit")
	await cam("ghat", 7.0, 0.01)
	await narrate("Before sunrise, a few early risers sit by the river. The old sage has just finished his bath, and someone has asked: how can anyone speak about God, who has no body made of words?")
	await say(sage, "King Parīkṣit once asked that of the sage Śukadeva. The answer was a story older than the stars, told by Sanandana to his brother sages. Listen.", "smile")
	var c := await ask(sage, "Before the world began, {name}, what do you think God was doing?", [
		{"text": "Sleeping.", "aff": {"forest": 1}, "reply": "He seemed to, yes.", "reply_expr": "smile"},
		{"text": "Thinking about what to make.", "aff": {"elders": 1}, "reply": "Close.", "reply_expr": "smile"},
		{"text": "Playing a flute.", "aff": {"sakha": 1}, "prema": 1, "reply": "Ha! The Lord of Vraja would. Not far.", "reply_expr": "laugh"},
	])
	await scene("heaven", {"time": "dawn", "music": "kirtan", "mood": "violet", "vision": true})
	var rig := actor("demigod", "lotus", {"name": "The Veda (a bard)", "state": "pray", "glow": true})
	var rig2 := actor("demigod", "lotus+-2.5,0.6", {"name": "The Veda (a bard)", "state": "pray", "glow": true})
	var rig3 := actor("demigod", "lotus+2.5,0.6", {"name": "The Veda (a bard)", "state": "pray", "glow": true})
	fx("stars", "center", {"amount": 80})
	await cam("lotus", 8.0, 0.01)
	await narrate("When creation lay folded like a lotus bud, and the Lord rested, the Vedas — the scriptures — stood beside Him in person. As bards sing to wake a king, they sang to wake the One who sleeps. Here are their words, in my words.")
	await say(rig, "You are the beginning of every beginning. Before there was a name, You were. Every name that is spoken is a ripple in Your ocean.", "bliss")
	await say(rig2, "We say 'not this, not this' to everything that is not You. And when everything is set aside, what remains is You, and You are not nothing: You are all.", "bliss")
	var r := await play_game("echo", {"title": "Wake the Lord with song", "rounds": 3, "start_len": 3})
	await say(rig3, "The wise know You like a thread in many pearls. The foolish see only pearls. You hold every one.", "bliss")
	var d := await ask("", "A sage in the vision turns to you. 'Which of these is the best way to speak of Him?'", [
		{"text": "With songs and names.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "With silence.", "aff": {"forest": 1}},
		{"text": "With loving acts, serving others.", "aff": {"elders": 1}, "prema": 1},
	])
	await say(rig, "Even we, the Vedas, do not reach all of You; and still we sing, for singing is the way the heart finds its way home.", "smile")
	await narrate("The bards finish, and the sleeping Lord stirs, smiles, and opens His eyes. Every word was a petal, and He received every one.")
	flower_rain(3.0)
	await scene("yamuna", {"time": "dawn", "music": "vraja_morning", "mood": "gold"})
	sage = actor("brahmana", "ghat+0.6,0", {"name": "Old sage Śaunaka", "state": "sit"})
	sri = actor("sridama", "ghat+-1.6,0.6", {"state": "sit"})
	p = me("ghat+0.2,1.6")
	pose(p, "sit")
	await cam("ghat", 7.0, 0.01)
	await quiz(sage, "What did the Vedas do to wake the sleeping Lord?", ["They sang His glories like bards", "They shouted", "They lit lamps", "They were silent"], 0,
		"They sang, like bards at dawn. The best way to wake anyone.", "They sang His glories like bards, {name}.")
	await say(sri, "I don't know all that. But when I think of the flute, I think of the same One, and I know the name.", "smile")
	await say(sage, "Child, that is the whole teaching. Words fall short, but the name rings.", "bliss")
	remember("By the Yamunā at dawn I heard how the Vedas themselves sang to the Lord like bards. Words fall short, but the name rings.")
	await close_card()
