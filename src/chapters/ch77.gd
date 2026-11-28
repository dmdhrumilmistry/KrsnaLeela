extends Leela
## SB 10.77 - Kṛṣṇa slays Śālva.

const INFO := {
	"remembrance": "He saw through the illusion of His own father's fall - and the false city and the king fell before His disc.",
}


func play() -> void:
	await open_card("The Yadu soldier returns to the fire. Tonight: what happened when Kṛṣṇa came home from Indraprastha.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	var s := actor("soldier", "teller", {"name": "Yadu soldier", "state": "talk"})
	var nanda := actor("gopa_elder", "seat_r", {"state": "sit"})
	var p := me("seat_front")
	pose(p, "sit")
	await cam("fire", 8.0, 0.01)
	await say(s, "Kṛṣṇa saw omens on the road and drove fast to Dvārakā. He found it scorched, its people hiding, and a metal city in the sky.", "worried")
	var c := await ask(s, "{name}, what do you think He did first?", [
		{"text": "Went to protect the people.", "aff": {"gopi": 1}, "reply": "Exactly. He called His chariot driver, Dāruka, and said: take Me there.", "reply_expr": "smile"},
		{"text": "Fought straight away.", "aff": {"sakha": 1}, "reply": "He did - but first He arranged the defence of the city.", "reply_expr": "smile"},
		{"text": "Went to hug Rukmiṇī.", "aff": {"forest": 1}, "reply": "He thought of everyone at once, you might say.", "reply_expr": "laugh"},
	])
	await scene("battlefield", {"time": "dusk", "music": "battle", "mood": "crimson", "vision": true})
	var sal := actor("king", "back+0,-2", {"name": "Śālva", "scale": 1.4, "state": "fight"})
	var city := actor("arista", "back+0,-5", {"name": "Śālva's iron city", "scale": 3.0, "state": "idle"})
	var k := actor("krsna_prince", "front", {"state": "fight", "face": sal})
	await cam(k, 10.0, 0.01)
	await narrate("Kṛṣṇa's arrows fall like rain around the iron city. It dodges: now it is one, now it is a hundred; now it vanishes and stands again. Śālva strikes Kṛṣṇa's left arm and the Śārṅga bow falls from His hand - everyone gasps.")
	var r := await play_game("dodge", {"hazard": "debris", "seconds": 9.0, "density": 0.55})
	await narrate("Then a man runs up to Kṛṣṇa weeping. He says: \"Your father Vasudeva has been taken by Śālva!\" And in the sky, there is Vasudeva, bound, and Śālva with a sword raised over him.")
	await say(k, "…", "worried")
	var q := await ask("", "A figure in the sky looks like Kṛṣṇa's father, in chains. Is it real?", [
		{"text": "It's an illusion - Śālva is tricking Him.", "aff": {"elders": 1}, "prema": 1},
		{"text": "It's real - save him!", "aff": {"gopi": 1}},
		{"text": "Ask Kṛṣṇa what to do.", "aff": {"sakha": 1}},
	])
	await narrate("For a moment Kṛṣṇa seems struck with sorrow, like a human. But it lasts only a heartbeat. He looks again, and knows. It is Maya's trick. The figure fades like smoke.")
	await say(k, "Śālva, you are brave to play so many tricks. But you forgot who is watching.", "calm")
	await narrate("Kṛṣṇa's club smashes the flying city, and when Śālva charges on foot, the disc cuts off his head; the ruined iron city falls into the sea with a crash that rocks the waves.")
	tap_city(city)
	await liberate(sal)
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	s = actor("soldier", "teller", {"name": "Yadu soldier", "state": "talk"})
	nanda = actor("gopa_elder", "seat_r", {"state": "sit"})
	p = me("seat_front")
	pose(p, "sit")
	await cam("fire", 8.0, 0.01)
	await quiz(s, "How did Kṛṣṇa know His father's capture wasn't real?", ["He saw through Śālva's illusion", "He asked Balarāma", "The stars told Him", "He didn't know"], 0,
		"He saw through it. Kṛṣṇa can't be fooled for long.", "He saw through the illusion, {name}. He always does after a heartbeat.")
	await say(nanda, "Vasudeva! He took our Kṛṣṇa to Mathurā in the rain once, across the Yamunā, in a basket. Does he remember me?", "smile")
	await say(s, "He does, dear Nanda. He says it often.", "smile")
	remember("I heard how Kṛṣṇa saw through Śālva's trick of His father in chains. The iron city fell into the sea.")
	await close_card()


func tap_city(city: Figure) -> void:
	shake(0.5)
	sfx("rumble")
	flash(Color(1, 0.9, 0.7))
	await wait(0.6)
	remove(city)
