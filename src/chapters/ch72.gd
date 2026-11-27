extends Leela
## SB 10.72 — Jarāsandha slain by Bhīma.

const INFO := {
	"remembrance": "Twenty-seven days they wrestled; the clever one was the one who simply watched Kṛṣṇa's blade of grass.",
}


func play() -> void:
	await open_card("The village boys play-act the great wrestling match: you will be Kṛṣṇa's signal.")
	await scene("pasture", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var sri := actor("sridama", "meadow+-1.5,0", {"state": "idle", "name": "Śrīdāmā as Bhīma"})
	var sub := actor("subala", "meadow+1.5,0", {"state": "idle", "name": "Subala as Jarāsandha"})
	var p := me("meadow+0,1.6")
	await cam("meadow", 7.0, 0.01)
	await say(sri, "{name}! Gather round! A story from the south: how Bhīma defeated Jarāsandha. We'll act it out. I'm Bhīma!", "happy")
	await say(sub, "I'm Jarāsandha. I get to be grumpy and huge.", "angry")
	await say(sri, "Here's the tale. Jarāsandha, king of Magadha, had a terrible habit: he had captured twenty thousand kings. Yudhiṣṭhira's sacrifice couldn't go on until he was stopped.", "calm")
	var c := await ask(sri, "{name}, how do you think Kṛṣṇa got inside that fort?", [
		{"text": "By breaking down the gate.", "aff": {"sakha": 1}, "reply": "Too noisy. Kṛṣṇa's way is cleverer.", "reply_expr": "smile"},
		{"text": "By dressing as a brāhmaṇa, a holy man, and walking right in.", "aff": {"elders": 1}, "prema": 1, "reply": "That is exactly what they did! You're sharp.", "reply_expr": "happy"},
		{"text": "By flying over the wall.", "aff": {"forest": 1}, "reply": "It would be a nice trick, but they just walked in the front door.", "reply_expr": "laugh"},
	])
	await scene("hall", {"time": "noon", "music": "mathura", "mood": "gold", "vision": true})
	var jar := actor("jarasandha", "center+2.5,0", {"state": "idle", "scale": 1.3})
	var k := actor("krsna_prince", "center+-2,0.6", {"name": "Kṛṣṇa (as a brāhmaṇa)", "state": "idle"})
	var b := actor("arjuna", "center+-3,-0.5", {"name": "Bhīma", "state": "idle"})
	actor("arjuna", "center+-1,-1.4", {"name": "Arjuna", "state": "idle"})
	await cam("center", 8.0, 0.01)
	await narrate("Kṛṣṇa, Bhīma and Arjuna went in disguise, wearing the clothes of holy men. Jarāsandha, who loved brāhmaṇas, greeted them politely.")
	await say(jar, "Ask me what you wish, honoured guests. I will give you anything.", "smile")
	await say(k, "We ask for a duel. Fight one of us — whichever you choose.", "calm")
	await say(jar, "…You are not brāhmaṇas. Fine! I choose Bhīma.", "angry")
	await scene("battlefield", {"time": "afternoon", "music": "battle", "mood": "gold", "vision": true})
	b = actor("arjuna", "center+-2,0", {"name": "Bhīma", "state": "fight"})
	jar = actor("jarasandha", "center+2,0", {"state": "fight", "scale": 1.3})
	k = actor("krsna_prince", "front", {"face": b})
	await narrate("For twenty-seven days Bhīma and Jarāsandha wrestled, locked together, neither tiring, neither winning, each blow answered. On the twenty-eighth day Bhīma began to feel the weight of it.")
	var r := await play_game("rhythm", {"title": "Bhīma versus Jarāsandha", "hint": "Hit the beat — each strike lands with the drum!", "music": "battle", "beats": 28, "icon": "hand", "lanes": 2})
	await narrate("Then Kṛṣṇa, who sees the end of every battle before it begins, picked up a leaf and tore it in two, to show Bhīma, who understood at once.")
	var d := await ask(k, "{name}, if you had been watching, what would you have signalled to Bhīma?", [
		{"text": "To keep fighting and not give up.", "aff": {"sakha": 1}, "reply": "A good friend's advice. But this foe's secret was another.", "reply_expr": "smile"},
		{"text": "To tear him apart the way a leaf is torn.", "aff": {"forest": 1}, "prema": 1, "reply": "You see what Bhīma saw. Jarāsandha was born in two halves, joined by a demoness's magic.", "reply_expr": "happy"},
		{"text": "To ask him to stop.", "aff": {"elders": 1}, "reply": "He had been asked for days, {name}.", "reply_expr": "smile"},
	])
	await narrate("Bhīma lifted Jarāsandha, set his foot on one leg, and with his arms tore him in two along the old seam, then threw the halves apart, so they could never join again. The mountain fort fell silent.")
	flash(Color(1, 1, 0.9))
	await liberate(jar)
	await narrate("Kṛṣṇa opened the prison doors. Twenty thousand kings walked out into the sun.")
	await scene("pasture", {"time": "dusk", "music": "vraja_evening", "mood": "warm"})
	sri = actor("sridama", "meadow+-1.5,0", {"state": "cheer"})
	sub = actor("subala", "meadow+1.5,0", {"state": "laugh"})
	p = me("meadow+0,1.6")
	await cam("meadow", 7.0, 0.01)
	await say(sri, "Bravo! We could do that at every wedding.", "happy")
	await quiz(sub, "How long did Bhīma and Jarāsandha wrestle before the end?", ["Twenty-seven days", "One afternoon", "Three days", "A hundred days"], 0,
		"Twenty-seven days. Imagine pretending to fight that long!", "Twenty-seven days, {name}. We'd have had to stop for lunch.")
	await say(sri, "You know what I like best? Kṛṣṇa never even touched him. He just smiled — and the right thing happened.", "smile")
	remember("The boys and I acted out Bhīma's wrestling with Jarāsandha, and I played the drum for it. Kṛṣṇa tore a leaf, and Bhīma understood.")
	await close_card()
