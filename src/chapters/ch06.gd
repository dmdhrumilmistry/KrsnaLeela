extends Leela
## SB 10.6 - The Killing of the Demon Pūtanā.
## Read: https://vedabase.io/en/library/sb/10/6/

const INFO := {
	"remembrance": "She came to poison Him and He gave her a mother's place. Even her smoke smelled of incense.",
}


func play() -> void:
	await open_card("While Nanda Bābā is away in Mathurā, a dazzling stranger walks into Gokula, and nobody thinks to stop her.")
	await scene("pasture", {"time": "afternoon", "music": "story", "mood": "sorrow"})
	var n := actor("nanda", "path_west+3,0.5", {"face": 1})
	await cam(n, 6.0, 0.01)
	await walk(n, "center+-3,1")
	await say(n, "\"Trouble in Gokula,\" he said. What did Vasudeva mean? O Lord, protect my little son until I get home.", "worried")
	await narrate("Nanda was right to worry. On Kaṁsa's orders, the witch Pūtanā was flying from village to village, and wherever she stopped, little babies did not wake up again.")

	# --- a quiet morning in Gokula
	await scene("gokula", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var y := actor("yasoda", "door+0.2,0.8", {"face": 1})
	var ro := actor("rohini", "churn", {"state": "churn", "face": -1})
	var kb := actor("krsna_baby", "door+1.2,0.9", {"state": "lie", "face": -1})
	var g1 := actor("gopi_a", "neighbour", {"state": "carry", "face": -1})
	var p := me("courtyard+1.8,1.4")
	await cam("door", 7.0, 0.01)
	await say(y, "{name}, rock Him for me while I fetch water? He fights His sleep like a little warrior.", "smile")
	if flag("guard_gokula"):
		await think("I promised Nanda Bābā I'd guard Him. This is guarding. Sort of.")
	await walk(p, "door+2,1.2")
	face(p, kb)
	var r := await play_game("tap", {"title": "Rock the cradle", "hint": "Rock gently and steadily - tap, tap - until the baby sleeps.", "icon": "heart", "taps": 16, "seconds": 9.0, "sound": "chime"})
	if r.won:
		pose(kb, "sleep")
		await think("His eyes have closed. He's smiling in His sleep.")
	else:
		await think("He's watching me with one eye open, as if He's the one who decides when to sleep.")
		pose(kb, "sleep")

	# --- the stranger
	music("")
	var pu := actor("putana", "path_east", {"face": -1})
	pu.set_glow(true, Color(1, 0.85, 0.9))
	await cam("courtyard+3,0", 9.0, 1.0)
	music("story")
	await narrate("Down the village path comes a woman so beautiful that people stop what they're doing to stare: jasmine in her hair, earrings flashing, a smile like honey. The gopīs whisper that she must be the goddess of fortune herself, come to visit the new baby.")
	await say(g1, "Look at her! Lakṣmī, come to bless Yaśodā's son!", "surprised")
	await walk(pu, "courtyard+3,1")
	face(pu, p)
	await say(pu, "Little one, which is the house of Nanda? I've come such a long way to bless his darling boy.", "smile")
	var c := await ask(pu, "", [
		{"text": "Point to the door. \"Right there!\"", "aff": {"gopi": 1}, "reply": "Sweet child. Thank you.", "reply_expr": "smile"},
		{"text": "\"Who are you? You're not from Vraja.\"", "aff": {"elders": 1}, "flag": "putana_doubt", "reply": "Just a friend of every mother, darling. Every… single… one.", "reply_expr": "smile"},
		{"text": "Run ahead to warn Yaśodā a stranger is coming.", "aff": {"elders": 1}, "reply": "Run along. I'll be right behind you.", "reply_expr": "smile"},
	])
	if c == 1:
		await think("Her smile is lovely, but her eyes don't smile at all. And her hands are so cold-looking.")
	if c == 2:
		await walk(p, "door+2.4,1.4", true)
		await say(y, "A visitor? How lovely! Let her in, let her in!", "happy")
	await walk(pu, "door+1.8,0.9")
	await narrate("Nobody stops her. She walks straight into Nanda's house, to the bed where the baby lies - His great power hidden like fire under ash.")
	expr(kb, "worried")
	await narrate("The baby knows exactly who she is. He squeezes His eyes shut, as if afraid.")
	pose(pu, "sit")
	pose(kb, "idle")
	kb.teleport("door+1.4,0.9")
	await narrate("She lifts Him onto her lap like someone picking up a sleeping snake, thinking it's a rope. Yaśodā and Rohiṇī watch, charmed. Such a kind lady.")
	await think("Something smells wrong. Bitter - like crushed poison-leaves. Why does nobody else notice?")
	var c2 := await ask("", "The lady is lifting the baby to feed Him.", [
		{"text": "Tug at Yaśodā's sari.", "aff": {"elders": 1}},
		{"text": "Reach out for the baby.", "prema": 1},
		{"text": "Stay quiet. Grown-ups know best.", "aff": {"gopi": 1}},
	])
	if c2 == 0:
		await say(y, "Shh, {name}. Don't be rude - she's being so kind.", "smile")
	elif c2 == 1:
		await say(pu, "Ah-ah. Not yet, child. He's mine for now.", "smile")
	await narrate("She was like a sharp sword in a soft velvet sheath. She offered Him her milk - and she had smeared it with a deadly poison.")

	# --- He drinks her life away
	music("danger")
	mood("crimson")
	await wait(0.6)
	pose(pu, "scared")
	expr(pu, "cry")
	await narrate("The baby grips her with both little hands - and drinks. He drinks the poison. Then He keeps drinking, and draws out her very life.")
	await say(pu, "Let go! Let me go! LET ME GO!", "cry")
	shake(0.4)
	sfx("rumble")
	await walk(pu, "path_east+-3,0.6", true)
	await narrate("She runs out screaming, sweating, arms and legs thrashing. Her scream shakes the mountains and the sky; all over Vraja people fall to the ground, thinking thunderbolts are striking.")
	pose(g1, "scared")
	pose(p, "scared")
	sfx("thunder")
	shake(0.7)
	flash(Color(0.9, 0.5, 0.4))
	pu.set_glow(false)
	pu.set_tint(Color(0.55, 0.45, 0.5), 0.8)
	pose(pu, "lie")
	await pu.grow(4.0, 1.2)
	remove(kb)
	kb = actor("krsna_baby", "path_east+-3.4,1.2", {"state": "crawl", "face": -1})
	await cam("path_east+-3,0.5", 13.0, 1.5)
	await narrate("And she falls - not as a lovely lady, but in her true shape: a monstrous body that flattens the trees for twelve miles around. Teeth like ploughshares. Nostrils like mountain caves. Hair the colour of copper.")
	pose(g1, "idle")
	pose(p, "idle")
	await narrate("And right on top of her chest, crawling about as if it were a little hill, perfectly happy and not the least bit afraid - the baby.")
	var lt := fx("light", pu.head_position(), {"from": pu.head_position(), "to": kb.head_position()})
	sfx("chime")
	await wait(1.2)
	stop(lt)
	fx("sparkle", kb.head_position(), {"amount": 30})
	emote(kb, "star")
	await walk(p, "path_east+-4.6,1.8", true)
	face(p, kb)
	await say(kb, "Ā! Ā-ā!", "happy")
	await ask("", "He giggles and stretches His arms up to you, as if asking: wasn't that fun?", [
		{"text": "Scoop Him up and run to Yaśodā.", "aff": {"elders": 1}},
		{"text": "Laugh with Him - He's safe!", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Shout for the gopīs to come.", "aff": {"gopi": 1}},
	])
	await walk_all([[y, "path_east+-4,1.4"], [ro, "path_east+-5,0.8"]], true)
	remove(kb)
	pose(y, "hold")
	await narrate("The gopīs rush in and lift Him off the demon's body, kissing Him and crying all at once.")

	# --- protections
	var nani := actor("gopi_elder", "path_east+-6,1.8", {"name": "Nānī", "face": 1})
	await say(nani, "Quick - bring the cows' tails, the cow-dust, the cow-dung! We'll protect Him the old way.", "worried")
	await narrate("The elder gopīs wave cows' tails all around Him. They wash Him, dust Him with earth from the cows' hooves, and mark twelve places on His little body with sacred clay, as tilaka.")
	await say(nani, "{name}, steady hands. Help me draw the protecting mark on His forehead.", "calm")
	var t := await play_game("trace", {"title": "The protecting tilaka", "hint": "Trace the mark slowly, the way Nānī shows you.", "shape": "tilak", "seconds": 30})
	if t.score >= 0.6:
		await say(nani, "Perfect. Straight as a lotus stem.", "smile")
		affinity("elders", 1)
	await say(nani, "May Aja guard His feet, Yajña His thighs, Keśava His heart, Viṣṇu His arms, Urukrama His face - and may the Lord guard Him in front, behind, sleeping, waking, sitting and running!", "bliss")
	await narrate("The old gopīs are praying to the Lord to protect… the Lord. He listens to it all very seriously. Then Yaśodā feeds Him and lays Him down to sleep.")

	# --- Nanda comes home
	await scene("gokula", {"time": "dusk", "music": "story", "mood": "warm"})
	n = actor("nanda", "path_east", {"face": -1})
	var upa := actor("gopa_elder", "path_east+1.2,0.6", {"name": "Upananda", "face": -1})
	var body := actor("putana", "path_east+-3,0.6", {"state": "lie", "scale": 4.0})
	body.set_tint(Color(0.55, 0.45, 0.5))
	p = me("path_east+-6,1.8", {"face": 1})
	await cam("path_east+-3,0.5", 13.0, 0.01)
	await say(n, "What… what is this?! Is everyone safe? My son?", "surprised")
	await say(upa, "Safe, brother. Safe and sleeping. This came for Him - and He finished it.", "calm")
	await say(n, "Vasudeva knew. He saw it coming all the way from Mathurā. He must be a great seer.", "surprised")
	if flag("guard_gokula"):
		var c3 := await ask(n, "{name}! Were you guarding Gokula, as you promised?", [
			{"text": "I tried, Bābā. But I think He was guarding us.", "prema": 1, "reply": "…Ha. Maybe so, child. Maybe so.", "reply_expr": "bliss"},
			{"text": "I rocked His cradle! That counts.", "aff": {"elders": 1}, "reply": "That counts most of all.", "reply_expr": "happy"},
		])
	await narrate("The men cut the huge body to pieces with axes, cover it with wood, and burn it far from the houses.")
	var fire := fx("fire", body, {"amount": 40})
	fx("smoke", body.global_position + Vector3(0, 1.5, 0), {"duration": 6.0})
	await vanish(body, 2.0)
	stop(fire)
	var c4 := await ask("", "The smoke drifts over the village. You sniff - and blink in surprise.", [
		{"text": "It smells like temple incense!", "prema": 1},
		{"text": "It smells like sandalwood.", "aff": {"forest": 1}},
		{"text": "It smells… sweet? How?", "aff": {"elders": 1}},
	])
	await say(upa, "Like aguru incense. She came to kill Him - but she offered Him milk, like a mother. Even that much, offered to Him, made her pure.", "calm")
	await narrate("Pūtanā wanted to kill the Lord, yet He gave her the place of a mother. Then what will He give to those who love Him truly, like Yaśodā, like the cows, like the gopīs?")
	var kb2 := actor("krsna_baby", "door+1,0.8", {"state": "lie"})
	await walk(n, "door+1.8,1")
	pose(n, "hold")
	remove(kb2)
	await narrate("People from far villages come, following the sweet smell, and hear the story and bless the child. Nanda takes his son onto his lap and smells His head again and again, as if He had come back from death.")
	set_flag("putana_seen")
	remember("She came to poison Him and He gave her a mother's place. Even her smoke smelled of incense.")
	await close_card()
