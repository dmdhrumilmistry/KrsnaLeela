extends Leela
## SB 10.9 - Mother Yaśodā binds Lord Kṛṣṇa (the Dāmodara-līlā).
## Read: https://vedabase.io/en/library/sb/10/9/

const INFO := {
	"remembrance": "No rope in Gokula was long enough to tie Him, until He saw how tired His mother was.",
}


func play() -> void:
	await open_card("Kārttika month. A pot of yogurt, a churning rope, and a mother who cannot stop singing about her son.")
	await scene("gokula", {"time": "dawn", "music": "vraja_morning", "mood": "warm"})
	var y := actor("yasoda", "churn", {"state": "churn", "face": -1})
	var k := actor("krsna_baby", "door+0.6,0.4", {"state": "sleep"})
	var g1 := actor("gopi_a", "neighbour", {"state": "carry"})
	var p := me("path_east")
	await cam(y, 7.0, 0.01)
	await narrate("Before sunrise, while the maidservants are busy elsewhere, Mother Yaśodā churns the yogurt herself - and as she churns, she sings about everything her little boy did yesterday.")
	await say(y, "♪ …and then He tipped the whole pot over the calf, and laughed, and said the calf did it… ♪", "bliss")
	await walk(p, "churn+2,1")
	face(p, y)
	await say(y, "{name}! Up so early? Come, take the other end of the rope. My Gopāla is sleeping - let's have fresh butter waiting when He wakes.", "smile")
	pose(p, "churn")
	var r := await play_game("tap", {"title": "Churn the butter", "hint": "Pull the churning rope in rhythm with Yaśodā - tap, tap, tap!", "icon": "aff_elders", "taps": 22, "seconds": 9.0, "sound": "drum_dha"})
	pose(p, "idle")
	if r.won:
		await say(y, "Look how quickly the butter came! Your arms are stronger than mine.", "happy")
		affinity("elders", 1)
	else:
		await say(y, "Slowly, slowly - butter comes to those who wait. It's nearly there.", "smile")
	item("butter", 1)

	# Kṛṣṇa wakes up hungry
	await narrate("Then - small footsteps. Kṛṣṇa has woken, hungry, and toddles straight to His mother and grabs the churning rod so she must stop.")
	pose(k, "idle")
	await walk(k, "churn+-0.8,0.6")
	face(k, y)
	expr(k, "sad")
	pose(y, "idle")
	await say(k, "Ma… Ma! Milk!", "sad")
	await say(y, "My hungry one.", "bliss")
	pose(y, "hug")
	await wait(1.0)
	sfx("splash", 0.4)
	await narrate("Just then, on the stove, the milk begins to boil over. Yaśodā sets Kṛṣṇa down - before He is finished - and rushes off to save it.")
	await walk(y, "home+-2,0", true)
	remove(y)

	# The broken pot
	expr(k, "angry")
	await say(k, "Hmph.", "angry")
	await narrate("Kṛṣṇa bites His red lips. His eyes fill with false tears. He picks up a stone-")
	sfx("pot_break")
	shake(0.15)
	fx("butter", "churn")
	await wait(0.6)
	expr(k, "mischief")
	await narrate("- and the yogurt pot breaks. Then He scoops up the fresh butter, and slips away into the house.")
	await walk(k, "mortar+0.2,0.3")
	pose(k, "sit")
	await wait(0.5)
	await narrate("A moment later He is sitting on an upturned wooden mortar, handing butter out to a crowd of monkeys, glancing around like a little thief.")
	await walk(p, "mortar+1.4,1.2")
	face(p, k)
	face(k, p)
	await say(k, "Shh! {name}! You didn't see anything.", "mischief")
	var c := await ask(k, "", [
		{"text": "I saw nothing at all, Kṛṣṇa.", "aff": {"sakha": 1}, "reply": "Good! A real friend. Here - this lump is the best one.", "reply_expr": "happy"},
		{"text": "Mother Yaśodā will be sad about the pot…", "aff": {"elders": 1}, "reply": "She'll laugh. She always laughs. …Mostly.", "reply_expr": "mischief"},
		{"text": "Can I have some butter too?", "aff": {"forest": 1}, "prema": 1, "reply": "Monkeys first - they're poorer than you. …All right, one for you.", "reply_expr": "happy"},
	])
	item("butter", 1)
	emote(k, "butter")
	set_flag("damodara_secret", c == 0)

	# Yaśodā returns
	var y2 := actor("yasoda", "home+-2,0")
	await walk(y2, "churn+0,0.5")
	face(y2, "mortar")
	await narrate("Mother Yaśodā comes back to find the broken pot - and smiles. She knows exactly who did this. The trail of buttery footprints leads to the mortar.")
	await say(y2, "So. The thief has taken his loot to the monkeys.", "mischief")
	pose(y2, "idle")
	await walk(y2, "mortar+-2.2,0.2")
	expr(k, "surprised")
	emote(k, "!")
	await narrate("Kṛṣṇa sees her coming with a stick in her hand. He jumps down and runs - as if afraid.")
	pose(k, "idle")
	go(k, "yard_right+2,1", true)
	var c2 := await ask("", "Kṛṣṇa is running right toward you!", [
		{"text": "Spread your arms and catch Him for Mother.", "aff": {"elders": 1}},
		{"text": "Step aside and let Him escape!", "aff": {"sakha": 1}},
		{"text": "Run with Him!", "aff": {"sakha": 1}, "prema": 1},
	])
	if c2 == 2:
		go(p, "yard_right+3,1.6", true)
	await walk(y2, "yard_right+0.8,1", true)
	await narrate("Yogīs cannot catch Him even in meditation. But His mother, her braid coming loose and flowers falling from her hair, runs after Him and catches His hand.")
	face(k, y2)
	expr(k, "cry")
	pose(k, "cry")
	await say(y2, "Naughty one! What shall I do with you?", "angry")
	await narrate("He rubs His eyes with His fists, smearing the black kajal. Seeing Him so frightened, she throws the stick away. Instead she decides simply to tie Him up, so He cannot run off while she works.")
	await say(y2, "{name}, bring me a rope - any rope!", "worried")

	# Two fingers short
	await walk(y2, "mortar+-0.8,0.4")
	go(k, "mortar+0.3,0.5")
	pose(k, "idle")
	var tries := [0]
	var r2 := await play_game("gather", {"label": "rope", "icon": "keep_rope", "count": 4, "objective": "Gather ropes from the houses of Gokula",
		"spots": ["neighbour+0,1", "neighbour2+0,1", "cart+0.8,0", "cowshed+-2,1.6"],
		"on_pick": func(i):
			tries[0] = i
			await say(y2, ["Still two fingers short! Bring another.", "Again two fingers short? How is this possible?", "I've tied ten ropes together - still two fingers!", "Every rope in Gokula… and still just two fingers short."][mini(i - 1, 3)], "surprised")})
	var g2 := actor("gopi_b", "mortar+2.2,-0.6")
	face(g1, "mortar")
	face(g2, "mortar")
	await say(g2, "Yaśodā, look - the whole village's ropes, and your son's little waist is still not tied!", "happy")
	pose(g2, "laugh")
	await narrate("The gopīs laugh. Yaśodā laughs too, but she is tired now. Her face is wet with perspiration, and the flowers have fallen from her hair.")
	pose(g2, "idle")
	expr(y2, "sad")
	await wait(0.5)
	await narrate("Kṛṣṇa sees His mother's tiredness. And then - out of His own mercy - the rope is long enough.")
	flash(Color(1, 0.95, 0.85))
	fx("sparkle", k.head_position(), {"amount": 40})
	sfx("sparkle")
	expr(k, "bliss")
	expr(y2, "bliss")
	await caption("Dāmodara - the one whose waist is bound with a rope.", 3.0)
	await narrate("The Lord of the universe, who cannot be bound by anything, is bound by His mother's love.")
	await walk(p, "mortar+1.2,1.0")
	face(p, k)
	face(k, p)
	await say(k, "{name}… I let her, you know.", "smile")
	var ok := await quiz(k, "Tell me - how short was every rope?", ["Two fingers", "One arm's length", "Just a little", "It was long enough"], 0,
		"Two fingers! One finger was Mother's effort, and one was My mercy. Without both, no rope is long enough.",
		"Two fingers! Mother's effort and My mercy - one finger each. Remember that.")
	keepsake("rope")
	remember("I carried every rope in Gokula to the mortar, and none was long enough - until He saw His mother was tired.")
	await narrate("Yaśodā goes back to her housework. And Kṛṣṇa, tied to the heavy mortar, looks across the yard at two tall arjuna trees…")
	await cam("twin_trees", 8.0, 2.0)
	await close_card()
