extends Leela
## SB 10.47 — The Bhramara-gītā (song of the bee).
## Read: https://vedabase.io/en/library/sb/10/47/

const INFO := {
	"remembrance": "A gopī spoke to a bee, and the whole speech was Kṛṣṇa.",
}


func play() -> void:
	await open_card("Dawn by the Yamunā. A bee is humming, and a girl has been waiting so long that she has begun to talk to bees.")
	await scene("yamuna", {"time": "dawn", "music": "separation", "mood": "sorrow"})
	var u := actor("uddhava", "ghat+0,0.5", {"name": "Uddhava"})
	var ga := actor("gopi_a", "bank+-2,0.5")
	var gb := actor("gopi_b", "bank+0,1.2")
	var gc := actor("gopi_c", "bank+2,0.5")
	var p := me("ghat+-2,1.6")
	await cam(u, 9.0, 0.01)
	await narrate("In the pink light before sunrise, the gopīs of Vraja are up. They light their lamps, churn the curd, and as they churn, they sing the names and deeds of Kṛṣṇa. Their bangles make the rhythm. The sound of their songs touches the sky.")
	await narrate("Then they see a golden chariot at the door of Nanda's house.")
	await say(ga, "Whose chariot is that? Akrūra's, who took our beloved away? Has he come to take the rest of us?", "worried")
	await narrate("Uddhava comes out after his morning bath. When the gopīs see him, with his long arms, lotus eyes, and garland, they gather round: 'Is he Kṛṣṇa's messenger? Did Kṛṣṇa send him to us?'")
	var c := await ask("", "The gopīs ask Uddhava a hundred questions at once. {name}, you are standing next to them. What do you do?", [
		{"text": "Let the gopīs speak first.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "Ask Uddhava to sit and rest.", "aff": {"elders": 1}},
		{"text": "Whisper to him: \"Please be gentle with them.\"", "aff": {"sakha": 1}},
	])
	await walk_all([[ga, "bank+-1,0.8"], [gb, "bank+0.2,1.4"], [gc, "bank+1.2,0.8"]])
	await say(ga, "Uddhava, we know you are Kṛṣṇa's secret friend. He sent you for His parents' sake. But why would He send you to us? His friendship with us is gone, like the friendship of the bee, who flies from flower to flower…", "sad")
	await narrate("Just then a bumblebee comes humming, going from one flower to another, and lands near the feet of the gopī who speaks. Her face is thin from crying, her eyes bright with tears. She thinks the bee is Kṛṣṇa's messenger, and speaks to it.")
	await narrate("(What the gopī says is her own, and it was spoken so long ago that no one can say the words exactly. This is what {name} remembers.)")
	await say(ga, "O bee, stay away from my feet. Your whiskers are yellow from the saffron of His garland, the garland that lay on another woman's breast.", "angry")
	await say(ga, "You are black, and He is black. You sip honey and fly away, and so does He. Such is a friend, my dear, who tastes and abandons.", "sad")
	await say(ga, "Why does He sing of us in the city? He who drank from our lips and then left — why does He sing? Do you sing the same song, bee, to every flower?", "cry")
	var d := await ask("", "The gopī's voice breaks. The bee circles, humming. Uddhava is silent. What does {name} say?", [
		{"text": "\"Don't be angry. He loves you.\"", "aff": {"gopi": 1}, "prema": 1, "reply": "Hush, child. Anger is only the form love takes when it waits too long.", "reply_expr": "cry"},
		{"text": "\"Ask the bee to take your message to Him.\"", "aff": {"sakha": 1}, "reply": "Yes… yes, he will have to carry it. A bee flies fast.", "reply_expr": "sad"},
		{"text": "Say nothing. Hold her hand.", "aff": {"elders": 1}, "reply": "Your hand is warm. His used to be warmer.", "reply_expr": "smile"},
	])
	await say(ga, "He is so far away! We have left our homes, our children, our husbands for Him, and He leaves us for a woman of the city. Is that dharma? Tell Him, bee: He is the sweetest thief in the world.", "cry")
	await say(ga, "But no one else in the world can compare. When we hear the stories of Kṛṣṇa, we cannot stop. He takes everything and gives everything.", "bliss")
	await narrate("Her love is stronger than her anger. She weeps. Another gopī takes her place, and another. Uddhava, who is a very learned man, finds his own throat tight and his eyes full.")
	var q := await quiz(u, "I, Uddhava, wish to ask you something, {name}. What do you think is the greatest thing about the gopīs' love?", ["It asks for nothing in return", "It is very emotional", "It is very old"], 0,
		"Yes. It asks nothing, and it never ends. That is why I came to learn.",
		"It is emotional, yes, but the greatest thing is that it asks nothing back. Even in anger, it is still for Him.")
	await narrate("When they are calmer, Uddhava delivers Kṛṣṇa's message. 'I am never separate from you. I am in your hearts and in the world, as the five elements are in everything. You have only to think of Me.'")
	await say(ga, "Uddhava, tell us. Does Kṛṣṇa remember the rāsa dance? The kadamba tree? The cowherds? Does He think of the village? And when will He come? When will He come?", "sad")
	await say(u, "I will tell Him exactly what you said.", "cry")

	# The message
	await narrate("The gopīs fall silent. Uddhava turns to you, {name}. He is about to ride back to Mathurā — but not yet.")
	await say(u, "I will stay a few more weeks, to hear all the songs of Vraja. But when I go, I will carry something from Vraja to Kṛṣṇa — and you are the one who knows Vraja's heart best. What shall I tell Him?", "smile")
	var m := await ask("", "What message will you send back to Kṛṣṇa?", [
		{"text": "\"Please come home. We are waiting.\"", "aff": {"gopi": 1}, "prema": 1, "flag": "message_to_krsna_home"},
		{"text": "\"We are well. We hope You are happy too.\"", "aff": {"elders": 1}, "prema": 1, "flag": "message_to_krsna_well"},
		{"text": "Say nothing; draw something in the sand instead.", "aff": {"forest": 1}, "prema": 1, "flag": "message_to_krsna_silent"},
	])
	set_flag("message_to_krsna", ["come_home", "we_are_well", "silent_love"][m])
	if m == 2:
		await say(u, "The sand is the best letter of all. Show me.", "smile")
		var r := await play_game("trace", {"title": "Draw His flute in the sand", "shape": "flute"})
		await say(u, "He'll know it at once.", "bliss")
	else:
		await say(u, "I'll say it just so. You have my word.", "smile")
	# months pass
	await time("noon", 2.0)
	await narrate("Uddhava stays in Vraja for months. He bathes in the Yamunā, walks in the forest, sits where Kṛṣṇa once sat, and listens to every song. The gopīs speak of Kṛṣṇa's pastimes day and night, and he forgets the passing of days.")
	var final := await ask("", "On the last evening, Uddhava looks at the bushes and creepers where the gopīs walk. What does he say?", [
		{"text": "\"I wish I could be a blade of grass here.\"", "aff": {"forest": 1}, "prema": 1},
		{"text": "\"I wish I could stay.\"", "aff": {"sakha": 1}},
		{"text": "\"Come back with Kṛṣṇa, Uddhava, please.\"", "aff": {"gopi": 1}, "prema": 1},
	])
	await say(u, "These gopīs have given up everything for Kṛṣṇa. Even Brahmā, even Lakṣmī, long for what they have. May I be reborn as a bush, a creeper, or a blade of grass in Vṛndāvana, so the dust of their feet may touch me.", "cry")
	mood("gold")
	await narrate("And with a heart now full, Uddhava climbs into his chariot with the gopīs' message and a handful of Vraja's soil, and takes the road to Mathurā.")
	keepsake("flute")
	remember("The gopī spoke to a bee, and Uddhava wept. I chose what message Uddhava would carry back to Kṛṣṇa, and I hope He reads it with His heart.")
	await close_card()
