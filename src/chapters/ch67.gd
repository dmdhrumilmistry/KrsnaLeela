extends Leela
## SB 10.67 — Balarāma and the ape Dvivida.

const INFO := {
	"remembrance": "Dāū-bhaiyā never needed a weapon bigger than His own fist, and a plough for the rest.",
}


func play() -> void:
	await open_card("Sridama remembers how Dāū-bhaiyā used to deal with troublemakers — and a message tells of one more.")
	await scene("pasture", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var sri := actor("sridama", "meadow+-1,0", {"state": "sit"})
	var sub := actor("subala", "meadow+1.2,0.4", {"state": "sit"})
	var cow := actor("cow", "herd", {"state": "graze"})
	var p := me("meadow+0,1.4")
	pose(p, "sit")
	await cam("meadow", 7.0, 0.01)
	await narrate("The herd rests under the kadamba tree. A cowherd boy back from market has a story that began in Dvārakā. The boys, as always, begin with what they miss.")
	await say(sri, "Remember when Dāū-bhaiyā — Balarāma — swung the demon Dhenuka by his heels into the palm trees? Now there is a new troublemaker. An ape.", "happy")
	await say(sub, "An ape named Dvivida, a friend of the wicked Naraka! He was angry that Kṛṣṇa had defeated his friend, so he started burning villages and hurling mountains and churning the sea.", "worried")
	var c := await ask(sri, "{name}, what do YOU do with someone who is only making trouble?", [
		{"text": "Tell him to stop, politely.", "aff": {"elders": 1}, "reply": "Politely! Ha. Dvivida would have thrown the rock at your politeness.", "reply_expr": "laugh"},
		{"text": "Call Balarāma.", "aff": {"sakha": 1}, "reply": "Exactly what everyone did.", "reply_expr": "happy"},
		{"text": "Guard the cows and hide the pots.", "aff": {"cows": 1}, "reply": "A practical heart.", "reply_expr": "smile"},
	])
	await scene("forest", {"time": "afternoon", "music": "danger", "mood": "gold", "vision": true, "seed": 3})
	var ape := actor("dhenuka", "clearing+2,-1", {"name": "Dvivida", "scale": 1.5, "state": "attack"})
	var bal := actor("balarama_prince", "left", {"face": ape})
	await narrate("In the vision: Raivataka hill, a garden of flowers. Balarāma sits drinking sweet honey-wine with the ladies of Dvārakā, who are singing and laughing. Dvivida swings down from the branches.")
	await say(ape, "Ho! Look at me! I scatter your garden and none of you can touch me!", "angry")
	await narrate("He tears up the flowers, makes faces at the ladies, even steals their jars. Balarāma only smiles, and picks up a stone to throw at him.")
	var r := await play_game("dodge", {"hazard": "debris", "seconds": 8.0, "density": 0.5})
	await narrate("Dvivida hurls whole trees and boulders. Balarāma catches them in His hands and shatters them. Finally He takes up His club and plough.")
	await say(bal, "Come, then. Let us finish this.", "calm")
	var r2 := await play_game("tap", {"title": "Balarāma's fist", "hint": "Tap, tap, tap!", "icon": "hand", "taps": 14, "seconds": 7.0, "sound": "drum_dha"})
	await narrate("A single blow of His bare hand upon the ape's collarbone — and Dvivida falls, and the hill shakes as if it too were glad.")
	await liberate(ape)
	flower_rain(3.0)
	await scene("pasture", {"time": "dusk", "music": "vraja_evening", "mood": "warm"})
	sri = actor("sridama", "meadow+-1,0", {"state": "sit"})
	sub = actor("subala", "meadow+1.2,0.4", {"state": "sit"})
	p = me("meadow+0,1.4")
	pose(p, "sit")
	await cam("meadow", 7.0, 0.01)
	await say(sri, "Dāū-bhaiyā is exactly the same. Strong, laughing, doesn't like fuss.", "bliss")
	await quiz(sub, "What does Balarāma carry as His weapons?", ["A plough and a club", "A bow and arrows", "A flute only", "A trident"], 0,
		"A plough and a club! And a hand that is gentler than both, when it holds a child.", "A plough and a club, {name}! He is a farmer's elder brother, after all.")
	await say(sri, "Do you think He remembers the wrestling matches under this tree? He always let us win, I think.", "smile")
	await ask(sri, "", [
		{"text": "Of course He remembers. He never forgets a friend.", "prema": 1},
		{"text": "Let's wrestle now, in His honour!", "aff": {"sakha": 1}},
	])
	remember("Sridama and Subala told me how Balarāma silenced the ape Dvivida, and we wrestled under the kadamba tree for Him.")
	await close_card()
