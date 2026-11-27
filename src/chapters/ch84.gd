extends Leela
## SB 10.84 — The sages' teachings; Vasudeva's sacrifice; Vraja turns home.

const INFO := {
	"remembrance": "We stayed for months. Then the carts creaked homeward, and the last thing He gave me was something to carry.",
}


func play() -> void:
	await open_card("Great sages arrive at Kurukṣetra. Kṛṣṇa honours them — and Vasudeva has a question.")
	await scene("kurukshetra", {"time": "morning", "music": "kirtan", "mood": "gold"})
	var k := actor("krsna_prince", "center", {"state": "idle"})
	var b := actor("balarama_prince", "center+-1.8,0", {"state": "idle"})
	var vas := actor("vasudeva", "center+2.2,0.4", {"state": "idle"})
	var n := actor("narada", "left+1,0", {"state": "walk"})
	actor("brahmana", "left+2.4,0.6", {"name": "Sage Vyāsa", "state": "walk"})
	actor("brahmana", "left+0,1.4", {"name": "Sage Vasiṣṭha", "state": "walk"})
	var p := me("front+-1,-1")
	await cam("center", 9.0, 0.01)
	await narrate("Days have passed since the eclipse. Now the great sages come: Nārada, Vyāsa, Vasiṣṭha and many others, to pay their respects. When they see Kṛṣṇa, something unusual happens: the kings stand to honour the sages — and the sages bow to Kṛṣṇa.")
	await say(k, "O sages, since you come, I am pleased. Everyone who sees you is purified. Nowhere in all the land is such a gathering of the wise.", "smile")
	await say(n, "Lord, it is You who have made it so. For most, You appear a king, a cowherd, a charioteer. We know You are more.", "bliss")
	var c := await ask(k, "I have a favour to ask of you, {name}: how should one honour a sage?", [
		{"text": "With a seat, water and kind words.", "aff": {"elders": 1}, "prema": 1, "reply": "That is how Vasudeva will do it too. Watch.", "reply_expr": "smile"},
		{"text": "By listening carefully.", "aff": {"gopi": 1}, "reply": "True: the sages love to be heard.", "reply_expr": "smile"},
		{"text": "By offering them our best food.", "aff": {"cows": 1}, "reply": "Yes — and then sharing it.", "reply_expr": "laugh"},
	])
	await narrate("Vasudeva, Kṛṣṇa's father, who has heard the sages say 'Kṛṣṇa is God', comes forward, folding his hands.")
	await say(vas, "Sages, I want to be free from the web of karma, from the endless action. How may a householder be freed?", "worried")
	await say(n, "By performing sacrifices for the Lord, giving gifts, and acting without clinging to the fruit. That is the old path.", "calm")
	await narrate("So Vasudeva performs a great sacrifice, with Kṛṣṇa as his guest of honour. Everyone attends: the sages, the kings, the Yadus, and the people of Vraja. And it is the most beautiful feast Kurukṣetra has ever seen.")
	var r := await play_game("gather", {"label": "sacrificial flower", "icon": "item_flower", "count": 4, "objective": "Gather flowers for Vasudeva's sacrifice"})
	flower_rain(4.0)
	await narrate("For months — three, four, who is counting? — the people of Vraja stay on. The cowherd boys and the Yadu princes play together. The gopīs sit beside the queens and talk about nothing. Yaśodā watches her son eat, and cannot stop smiling.")
	await scene("kurukshetra", {"time": "dusk", "music": "separation", "mood": "gold"})
	k = actor("krsna_prince", "camp", {"state": "idle"})
	var nanda := actor("nanda", "camp+-1.4,0.6", {"state": "idle"})
	var yas := actor("yasoda", "camp+1.4,0.6", {"state": "idle"})
	var gp := actor("gopi_a", "camp+2.6,1.2", {"state": "idle"})
	p = me("camp+0,2")
	await cam("camp", 8.0, 0.01)
	await narrate("But every gathering has an end. The sages depart. The kings go home. And one evening, Nanda stands up and says what no one wants to say: it is time to go back to Vraja.")
	await say(nanda, "Kṛṣṇa, my son. We must return. The cows have been without us too long.", "sad")
	await say(k, "Bābā, I understand. I will come, as soon as I can. Please, take this to remember Me.", "sad")
	await narrate("Kṛṣṇa gives rich gifts to Nanda and all of Vraja: jewels, cloth, bright ornaments. Nanda takes them for the people's sake, but his own heart is all on his son's face. His eyes fill. Yaśodā, Rohiṇī, the gopīs: they cannot leave His side.")
	await walk(p, "camp+0.8,1.2")
	face(k, p)
	await say(k, "{name}. Before you go, I have something for you.", "smile")
	var gave := false
	if not Game.keepsakes.has("feather"):
		await say(k, "Hold out your hand. This is a peacock feather — it fell from My crown this morning. I kept it for you.", "mischief")
		keepsake("feather")
		gave = true
	elif not Game.keepsakes.has("conch"):
		await say(k, "Hold out your hand. A small conch from Dvārakā's shore. Hold it to your ear and you will hear the sea — and Me.", "mischief")
		keepsake("conch")
		gave = true
	else:
		await say(k, "You already have so much of Me. Here is the last thing: My promise.", "mischief")
	var d := await ask(k, "Tell Me, {name}, what shall I say when I see Vraja in My dreams?", [
		{"text": "That the cows are waiting.", "aff": {"cows": 1}, "prema": 1, "reply": "Then I'll hear them lowing every evening.", "reply_expr": "smile"},
		{"text": "That we remember You.", "aff": {"gopi": 1}, "prema": 1, "reply": "And I, you.", "reply_expr": "bliss"},
		{"text": "Come home soon.", "aff": {"sakha": 1}, "prema": 1, "reply": "I will — in a way that does not need a chariot.", "reply_expr": "smile"},
	])
	await narrate("He folds you in His arms for a moment, and you smell something like tulasī and rain. Then, with a laugh, He ruffles your hair, the way He always did.")
	pose(p, "hug")
	await wait(1.0)
	await say(k, "Walk home safely. I will be there before you are.", "smile")
	await narrate("The carts begin to creak. Behind them, on the plain of Kurukṣetra, a dark figure stands in the golden dust and waves, long after they have vanished from sight.")
	await scene("gokula", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	var pp := me("path_east")
	await cam("path_east", 8.0, 0.01)
	await narrate("Weeks later, at dusk, the carts reach Vraja. The cows come to meet them, lowing, and the same smell of cow-dung smoke and tulasī is in the air. Something has changed in everyone, and yet everything is as it was.")
	await ask("", "You stand at the edge of the village, home again. What is the first thing you do?", [
		{"text": "Run to the Yamunā.", "aff": {"forest": 1}},
		{"text": "Greet the cows.", "aff": {"cows": 1}},
		{"text": "Sit under the kadamba tree and think of Him.", "aff": {"gopi": 1}, "prema": 1},
	])
	remember("The sages honoured Kṛṣṇa. Vasudeva held a great sacrifice. Then we went home, and the last thing Kṛṣṇa gave me was a keepsake and a hug.")
	await close_card()
