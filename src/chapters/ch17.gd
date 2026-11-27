extends Leela
## SB 10.17 — The History of Kāliya.
## Read: https://vedabase.io/en/library/sb/10/17/
## The reunion on the bank; Kṛṣṇa tells why Garuḍa could never enter the lake;
## the whole village sleeps by the river and wakes inside a forest fire.

const INFO := {
	"remembrance": "We slept on the riverbank with Him beside us. At midnight the forest burned all around us — and He drank the fire like a cup of water.",
}


func play() -> void:
	await open_card("Kṛṣṇa walks out of the clear water, hung with garlands and jewels. That night all Vraja sleeps on the riverbank — and the forest catches fire.")
	await scene("kaliya", {"time": "afternoon", "music": "victory", "mood": "gold", "poison": 0.0})
	var k := actor("krsna", "bank+0,0.4", {"face": 1})
	k.set_glow(true, Color(0.7, 0.8, 1.0))
	var y := actor("yasoda", "bank+-1.6,0.8", {"face": 1})
	var ro := actor("rohini", "bank+-2.6,1.2", {"face": 1})
	var n := actor("nanda", "bank+1.6,0.6", {"face": -1})
	var b := actor("balarama", "bank+2.6,1.2", {"face": -1})
	var sri := actor("sridama", "bank+3.4,0.4", {"face": -1})
	actor("cow", "right+-2,0.4", {"state": "idle"})
	actor("gopi_a", "bank+-3.4,0.4", {"face": 1})
	var p := me("bank+0.8,2.2", {"face": -1})
	await cam("bank", 8.0, 0.01)
	await narrate("Kṛṣṇa walks up out of the river wearing Kāliya's gifts — fine cloth, jewels, gold, the lotus garland. And the people of Vraja stand up all at once, like someone who has fainted coming back to life.")
	fx("leaves", "kadamba", {"amount": 40, "color": Color(0.5, 0.8, 0.4)})
	await narrate("Even the scorched trees on the bank seem to turn green again.")
	pose(y, "hug")
	pose(k, "hug")
	await say(y, "My child… my child…", "cry")
	await wait(0.6)
	pose(y, "idle")
	pose(k, "idle")
	pose(b, "hug")
	await narrate("Yaśodā, Rohiṇī, Nanda — everyone wants to hold Him. Balarāma pulls Him onto His lap and just looks at Him, laughing. The cows lick His hands.")
	pose(b, "idle")
	var pr := actor("brahmana", "bank+4.4,1.4", {"face": -1})
	await say(pr, "Nanda, your son was in the grip of Kāliya and providence has returned Him to you. Give in charity, so He stays safe always.", "calm")
	await say(n, "Cows! Gold! Whatever you wish!", "bliss")
	await narrate("Everyone is too tired, too hungry and too happy to walk home. So the whole village — people and cows together — decides to spend the night right here, on the bank of the Kālindī.")

	# --- the history, told by Kṛṣṇa
	await scene("kaliya", {"time": "dusk", "music": "story", "mood": "warm", "poison": 0.0})
	k = actor("krsna", "bank+0,0.6", {"state": "sit", "face": 1})
	sri = actor("sridama", "bank+-1.4,1.2", {"state": "sit", "face": 1})
	var sub := actor("subala", "bank+1.4,1.2", {"state": "sit", "face": -1})
	p = me("bank+0.6,2", {"state": "sit", "face": -1})
	await cam("bank", 6.5, 0.01)
	var c := await ask("", "The sky turns orange. You've been wondering about something all afternoon.", [
		{"text": "\"Kṛṣṇa — why did Kāliya hide in this lake?\"", "aff": {"sakha": 1}},
		{"text": "\"Why is Kāliya safe from Garuḍa now?\"", "prema": 1},
	])
	await say(k, "Ah! That's a story. Come closer — Subala, stop poking Śrīdāmā.", "mischief")

	await scene("yamuna", {"vision": true, "time": "afternoon", "music": "story", "mood": "teal"})
	var ka := actor("kaliya", "shallows", {"face": 1, "scale": 1.6})
	var ga := actor("demigod", "bank+-2,0.4", {"name": "Garuḍa", "face": 1, "scale": 1.3})
	ga.set_tint(Color(1.0, 0.85, 0.5))
	await cam("bank", 8.0, 0.01)
	await narrate("Far out in the sea is the island of Ramaṇaka, where the serpents live. Once a month, every serpent family left an offering under a certain tree for Garuḍa, the great eagle who carries Lord Viṣṇu — so that he would leave them alone.")
	await narrate("But Kāliya, proud son of Kadru, ate Garuḍa's offering himself. All of it.")
	await walk(ga, "bank+0.6,0.2", true)
	pose(ka, "attack")
	await narrate("Garuḍa came at him like a storm. Kāliya raised his hundred hoods and bit him with poisoned fangs — and Garuḍa struck him with one sweep of his golden left wing.")
	sfx("whoosh")
	flash(Color(1, 0.9, 0.5))
	shake(0.5)
	pose(ka, "defeated")
	await narrate("Kāliya fled across the world and hid in this very lake — the one place Garuḍa could never come.")
	remove(ka)
	var sm := actor("brahmana", "shallows+0,0.4", {"name": "Saubhari Muni", "face": 1, "state": "pray"})
	await narrate("Long before, the sage Saubhari used to sit meditating in this water. One day Garuḍa came hunting, and though the sage told him not to, Garuḍa snatched a fish — the king of the fish.")
	await say(sm, "Look how the fish grieve for their king! Garuḍa, if you ever eat a fish in this lake again, you will die that very moment.", "angry")
	await narrate("Only Kāliya knew about that curse. So he settled here, safe — until Kṛṣṇa drove him out.")

	await scene("kaliya", {"time": "dusk", "music": "vraja_evening", "mood": "warm", "poison": 0.0})
	k = actor("krsna", "bank+0,0.6", {"state": "sit", "face": 1})
	sri = actor("sridama", "bank+-1.4,1.2", {"state": "sit", "face": 1})
	sub = actor("subala", "bank+1.4,1.2", {"state": "sit", "face": -1})
	p = me("bank+0.6,2", {"state": "sit", "face": -1})
	await cam("bank", 6.5, 0.01)
	var ok := await quiz(k, "So, {name} — why couldn't Garuḍa ever come to this lake?", ["Saubhari Muni's curse", "He was afraid of Kāliya", "He didn't like the water"], 0,
		"Saubhari's curse! You listen better than Śrīdāmā.",
		"Saubhari Muni's curse! Garuḍa isn't afraid of anyone — except a sad sage.")
	await say(sri, "Hey!", "angry")
	await say(k, "And now Kāliya carries My footprints on his heads. Garuḍa will see them and leave him in peace. Even a serpent can be protected — once My feet have touched him.", "bliss")

	# --- night on the bank
	await scene("kaliya", {"time": "night", "music": "", "mood": "moon", "poison": 0.0, "ambience": ["night_loop", "water_loop"]})
	k = actor("krsna", "bank+0,0.6", {"state": "sleep"})
	b = actor("balarama", "bank+1.2,0.4", {"state": "sleep"})
	y = actor("yasoda", "bank+-1.4,0.6", {"state": "sleep"})
	n = actor("nanda", "bank+-2.6,1.0", {"state": "sleep"})
	var nani := actor("gopi_elder", "bank+2.4,1.4", {"name": "Nānī", "state": "sleep"})
	sri = actor("sridama", "bank+-0.8,1.8", {"state": "sleep"})
	actor("cow", "right+-2,0.4", {"state": "lie"})
	actor("calf", "right+-3,1.2", {"state": "lie"})
	p = me("bank+0.8,2.2", {"state": "sleep"})
	await cam("bank", 9.0, 0.01)
	await narrate("All Vraja sleeps on the riverbank under the stars, worn out by hunger and fear and joy, with Kṛṣṇa somewhere in the middle of them all.")
	await wait(1.0)
	sfx("whoosh")
	music("danger")
	mood("fire")
	ambience("fire_loop", true)
	var fires := []
	for at in ["left+2,-1", "left+1,2", "right+-2,-1", "right+-1,2", "front+-4,1", "front+4,1", "kadamba+-3,-1"]:
		fires.append(fx("fire", at, {"amount": 50}))
	fx("smoke", "bank+0,-2", {"duration": 16.0})
	await narrate("At midnight a fire springs up in the dry summer forest. In moments it has circled the sleeping village on every side.")
	pose(p, "idle")
	pose(sri, "scared")
	pose(nani, "scared")
	pose(y, "idle")
	pose(n, "idle")
	await say(nani, "Fire! Fire everywhere! Wake up! Wake up!", "cry")
	var r := await play_game("dodge", {"hazard": "embers", "seconds": 14.0, "density": 1.2, "objective": "Burning embers are falling — keep clear of the shadows!"})
	if int(r.get("hits", 0)) > 2:
		await think("My shawl's singed. My eyes sting. There's nowhere to run — fire on every side.")
	var c2 := await ask("", "Fire on every side, and nowhere left to run.", [
		{"text": "Run to Kṛṣṇa.", "prema": 1},
		{"text": "Help Nānī up and bring her to Kṛṣṇa.", "aff": {"elders": 1}},
		{"text": "Gather the calves and lead them to Kṛṣṇa.", "aff": {"cows": 1}},
	])
	pose(k, "idle")
	pose(b, "idle")
	await walk_all([[p, "bank+0.6,1.4"], [y, "bank+-0.8,0.8"], [n, "bank+-1.6,1.2"], [nani, "bank+1.8,1.2"], [sri, "bank+-0.2,1.8"]], true)
	await narrate("Everybody runs to the same place — to the boy who, a few hours ago, they thought they'd lost. He looks like any cowherd child. But they know where to run.")
	await say(n, "Kṛṣṇa! Rāma! Save us! This fire will eat us all!", "cry")
	await say(y, "We are Yours. We can't leave Your feet — not even for this.", "cry")
	await say(nani, "Our Lord, our son, our friend — we have no one else.", "cry")
	face(k, p)
	await narrate("He looks at His people, all huddled around Him in the firelight. Then He opens His mouth —")
	flash(Color(1, 0.8, 0.5))
	sfx("whoosh")
	k.set_glow(true, Color(1, 0.8, 0.5))
	for f in fires:
		stop(f)
	ambience("fire_loop", false)
	music("rasa")
	mood("moon")
	await narrate("— and swallows the fire. The whole terrible forest fire. Like a cup of water.")
	await wait(0.8)
	k.set_glow(false)
	fx("fireflies", "bank", {"amount": 40})
	await narrate("The night is cool again. Fireflies drift over the water. Nobody says anything for a long time.")
	await walk(k, "bank+0.2,1.6")
	face(k, p)
	await ask(k, "{name}. You're shaking. Was it the fire — or Me?", [
		{"text": "The fire. You — never.", "prema": 1, "reply": "Good. Never be afraid of Me.", "reply_expr": "bliss"},
		{"text": "Both! You just ate a forest fire!", "aff": {"sakha": 1}, "reply": "It was a bit spicy.", "reply_expr": "mischief"},
		{"text": "I'm just cold now. Sit with me?", "aff": {"gopi": 1}, "reply": "Move over, then.", "reply_expr": "smile"},
	])
	await say(k, "Here. This is from the kadamba — the only tree here that never died, not even from the poison.", "smile")
	keepsake("kadamba")
	await narrate("He tucks a round golden kadamba flower behind your ear, lies down in the sand right where He is, and is asleep in a moment — as if He'd done nothing at all.")
	pose(k, "sleep")
	pose(p, "sleep")
	await time("dawn", 3.0)
	remember("We slept on the riverbank with Him beside us. At midnight the forest burned all around us — and He drank the fire like a cup of water.")
	await close_card()
