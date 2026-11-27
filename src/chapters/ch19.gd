extends Leela
## SB 10.19 — Swallowing the forest fire (Muñjāṭavī).
## Read: https://vedabase.io/en/library/sb/10/19/

const INFO := {
	"remembrance": "Fire on every side, and He said only: close your eyes.",
}

const COW_NAMES := ["Dhavalī", "Gaṅgā", "Piśaṅgī", "Haṁsī", "Kālindī"]


func play() -> void:
	await open_card("The cows have wandered off. Somewhere beyond the reeds, smoke is rising.")
	await scene("pasture", {"time": "noon", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "meadow+-1,0", {"face": 1})
	var b := actor("balarama", "meadow+0.6,-0.8", {"face": 1})
	var sd := actor("sridama", "meadow+2,0.6", {"face": -1, "state": "laugh"})
	var st := actor("stoka", "meadow+1.4,1.6", {"face": -1})
	var p := me("meadow+-2.4,1.4")
	face(p, k)
	await cam("meadow", 8.5, 0.01)
	await narrate("The boys have been playing so hard — wrestling, racing, retelling how Balarāma's fist felled Pralamba — that nobody has looked at the herd for a long time.")
	await say(st, "Again! Do the part where the demon's knees go wobbly!", "laugh")
	pose(sd, "idle")
	await wait(0.3)
	expr(b, "worried")
	await say(b, "Kṛṣṇa. Listen. Where are the cow bells?", "worried")
	await narrate("Silence. Only cicadas. The meadow where the cows were grazing is empty.")
	sfx("gasp")
	await say(k, "We forgot them. Our cows — hungry and alone, and we forgot them.", "sad")
	var c := await ask(k, "{name}, you know the cows best. Which way would they go?", [
		{"text": "Toward fresh grass, deeper into the forest.", "aff": {"cows": 1}, "prema": 1, "reply": "Yes — a hungry cow follows her nose. Come!", "reply_expr": "calm"},
		{"text": "Down to the river to drink.", "aff": {"forest": 1}, "reply": "Maybe… but look, the hoofprints go the other way.", "reply_expr": "calm"},
		{"text": "Home to Vraja.", "aff": {"elders": 1}, "reply": "They'd never go home without us. They're more loyal than that.", "reply_expr": "smile"},
	])

	# Tracking
	await narrate("The boys follow the trail: hoofprints in the soft earth, grass bitten short, stems trampled flat.")
	var t := await play_game("trace", {"title": "Follow the hoofprints", "shape": "footprints"})
	await say(sd, "Here — and here! The grass is torn fresh. They went into the reeds.", "worried")
	await scene("forest", {"time": "afternoon", "music": "forest", "mood": "warm", "seed": 103})
	var k2 := actor("krsna", "clearing+-1,0.4", {"face": 1})
	var b2 := actor("balarama", "clearing+-2.2,-0.2", {"face": 1})
	var sd2 := actor("sridama", "clearing+-3,0.9", {"face": 1})
	var st2 := actor("stoka", "clearing+-3.6,-0.4", {"face": 1})
	p = me("clearing+-1.8,1.6")
	var cows: Array = []
	for i in 5:
		cows.append(actor("cow" if i % 2 == 0 else "cow_brown", "right+%d,%d" % [-i * 2, (i % 3) - 1], {"face": -1, "state": "idle"}))
	var calf := actor("calf", "back+5,0.5", {"face": -1})
	await cam("clearing+2,0", 9.0, 0.01)
	await narrate("In Muñjāṭavī, a forest of tall sharp reeds, they find the herd — goats and buffalo too — lost, thirsty, crying out in the heat.")
	sfx("cow_moo")
	await say(k2, "There you are, My dears! Don't cry. Come — let Me call you each by name.", "smile")
	pose(k2, "wave")
	await narrate("Kṛṣṇa's voice rolls out like a cloud rumbling. And every cow lifts her head at her own name, and answers.")
	for i in 3:
		sfx("cow_moo", 0.7 + i * 0.1)
		emote(cows[i], "love")
		await wait(0.4)
	var ok := await quiz(k2, "{name}, that white one with the soft eyes — what's her name?", COW_NAMES, 0,
		"Dhavalī! You remembered. She's lowing for you now.",
		"Ha — that's Dhavalī! Call her once and she'll never forget your voice.")
	await narrate("But one calf is still missing — the small one with the bell who always wanders.")
	var r := await play_game("herd", {"animal": "calf", "count": 1, "pen": "clearing+-1,0.5", "objective": "Lead the stray calf back to the herd"})
	walk(calf, "clearing+0.5,1.0")
	sfx("cow_bell")
	await say(st2, "{name} found her! Listen to that bell!", "happy")
	await narrate("The calf presses her wet nose into your hand. The little brass bell around her neck has come loose.")
	keepsake("bell")

	# The fire
	music("danger")
	sfx("whoosh")
	ambience("wind_loop", true)
	ambience("fire_loop", true)
	mood("fire")
	await narrate("Then the wind changes. A hot gust — then a roar. On every side of the reed forest, fire rises: the wind drives it on like a charioteer, scattering sparks over everything.")
	var fires: Array = []
	for at in ["left+3,0", "right+-3,0", "back+-3,0", "back+4,0", "front+-6,0", "front+6,0"]:
		fires.append(fx("fire", at, {"amount": 40, "radius": 2.0}))
	fires.append(fx("smoke", "back", {"amount": 30}))
	shake(0.2)
	for cw in cows:
		pose(cw, "run")
		walk(cw, (cw as Figure).global_position.lerp(k2.global_position, 0.6))
	await play_game("dodge", {"hazard": "embers", "seconds": 10.0, "density": 0.5})
	for cw in cows:
		pose(cw, "idle")
	walk_all([[p, "clearing+-1.6,1.2"], [sd2, "clearing+-2.6,0.6"], [st2, "clearing+-2.0,-0.3"]], true)
	pose(st2, "scared")
	await narrate("Cows, buffalo and boys crowd together around Kṛṣṇa and Balarāma, the way people afraid of death run to the Lord.")
	await say(sd2, "Kṛṣṇa! Balarāma, whose strength never fails! We are Your friends — don't let us burn!", "cry")
	var pr := await ask("", "The flames lean closer. What do you cry out?", [
		{"text": "\"Kṛṣṇa, we are Yours. Save us!\"", "prema": 1},
		{"text": "\"Save the cows first!\"", "aff": {"cows": 2}},
		{"text": "Say nothing — just hold His hand.", "aff": {"sakha": 1}, "prema": 1},
	])
	if pr == 2:
		await walk(p, k2.global_position + Vector3(-0.6, 0, 0.5))
	face(k2, p)
	await say(k2, "Don't be afraid. Close your eyes — all of you. Close them tight.", "calm")
	var peek := await ask("", "Everyone squeezes their eyes shut…", [
		{"text": "Close your eyes and trust Him.", "prema": 1},
		{"text": "Peek, just a little.", "aff": {"forest": 1}},
	])
	set_flag("peeked_at_fire", peek == 1)
	for f in [p, sd2, st2]:
		pose(f, "pray")
	if peek == 1:
		await narrate("Through your lashes you see Kṛṣṇa open His mouth — and the whole fire, every flame of it, flows into Him like a river into the sea. Then the light is too bright to look at.")
		flash(Color(1, 0.8, 0.5))
		await wait(0.3)
	else:
		await narrate("Behind your eyelids the world is orange, then red, then — suddenly — cool and green. The roar is gone. There is only a breeze, and a cow chewing.")
	flash(Color(1, 0.95, 0.85))
	for f in fires:
		stop(f)
	ambience("fire_loop", false)
	ambience("wind_loop", false)

	# Back at the Bhāṇḍīra tree
	await scene("pasture", {"time": "afternoon", "music": "vraja_day", "mood": "gold"})
	var k3 := actor("krsna", "kadamba+1,1", {"face": 1})
	var b3 := actor("balarama", "kadamba+2.4,0.4", {"face": -1})
	var sd3 := actor("sridama", "kadamba+3,1.6", {"face": -1})
	var st3 := actor("stoka", "kadamba+2,2.2", {"face": -1})
	for i in 5:
		actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 4, (i % 2) * 2 - 1], {"state": "graze"})
	actor("calf", "herd+-1,2", {"state": "graze"})
	p = me("kadamba+0,2.2")
	face(p, k3)
	await cam("kadamba+1.5,1", 8.0, 0.01)
	await narrate("They open their eyes under the great Bhāṇḍīra banyan, back in the meadow, every cow grazing peacefully. Not a hair is singed.")
	await say(st3, "How… how did we get here?", "surprised")
	await say(sd3, "He must be a demigod. No ordinary boy could do that!", "surprised")
	expr(k3, "mischief")
	var a := await ask(k3, "{name}, what do you think? Am I a demigod?", [
		{"text": "You're my friend. That's bigger.", "aff": {"sakha": 1}, "prema": 1, "reply": "Good answer. Demigods don't get to wrestle with you.", "reply_expr": "happy"},
		{"text": "Maybe even greater than one.", "prema": 1, "reply": "Shh. If you say that too loudly, Mother will make Me wear a protective amulet again.", "reply_expr": "mischief"},
		{"text": "You're the boy who forgot the cows!", "aff": {"cows": 1}, "reply": "…Fair. I won't forget them again. Will you remind Me?", "reply_expr": "sad"},
	])
	if peek == 1:
		await think("I saw something I can't explain. Maybe I'll never tell anyone.")
	await say(k3, "Come. Evening's coming — let's take them home.", "smile")

	# Homecoming
	await scene("vrindavan", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	var k4 := actor("krsna", "gate+-1,0", {"face": -1, "state": "flute"})
	actor("balarama", "gate+0.4,0.8", {"face": -1})
	var ga := actor("gopi_a", "yard_right", {"face": 1})
	var gb := actor("gopi_b", "yard_right+-1.2,-0.6", {"face": 1})
	var y := actor("yasoda", "courtyard", {"face": 1})
	p = me("gate+0.6,-0.8")
	await cam("yard_right+3,0", 9.0, 0.01)
	fx("dust", "gate", {"amount": 30})
	sfx("cow_bell")
	await narrate("In the late afternoon Kṛṣṇa turns the herd toward home, playing His flute, the boys singing behind Him through the golden dust.")
	await narrate("The young gopīs have been waiting at their doors. For them, every moment He is away feels like a hundred ages.")
	emote(ga, "love")
	emote(gb, "love")
	await say(ga, "He's back! Look — the dust on His hair, the feather crooked…", "bliss")
	walk(y, "yard_right+1.5,0.5")
	var tell := await ask(y, "{name}! Your face is all smudged. Was it a quiet day?", [
		{"text": "Tell her everything about the fire.", "aff": {"elders": 1}, "reply": "Fire?! …And He swallowed it? Oh, my Gopāla, what stories you children tell.", "reply_expr": "surprised"},
		{"text": "\"Very quiet, Mother Yaśodā.\" (Kṛṣṇa winks at you.)", "aff": {"sakha": 1}, "reply": "Hmm. Quiet days don't make smudges like that.", "reply_expr": "mischief"},
	])
	pose(k4, "idle")
	emote(k4, "love")
	remember("The reeds were burning on every side. Kṛṣṇa said, \"Close your eyes.\" When I opened them, we were home under the banyan, and the little calf's bell was in my hand.")
	await close_card()
