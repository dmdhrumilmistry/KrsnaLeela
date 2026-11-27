extends Leela
## SB 10.37 — The killing of the demons Keśī and Vyoma; Nārada's prayers.
## Read: https://vedabase.io/en/library/sb/10/37/

const INFO := {
	"remembrance": "We played thieves and shepherds, and one of the thieves was real.",
}


func play() -> void:
	await open_card("A horse runs at the speed of thought toward Vraja — and a game on the hillside goes very wrong.")
	await scene("pasture", {"time": "morning", "music": "vraja_day", "mood": "warm"})
	var k := actor("krsna", "meadow+-1,0.2", {"face": 1})
	var b := actor("balarama", "meadow+-2.4,-0.4", {"face": 1})
	var sd := actor("sridama", "meadow+1,1", {"face": -1})
	var st := actor("stoka", "meadow+0.2,1.8", {"face": -1})
	for i in 4:
		actor("cow" if i % 2 == 0 else "cow_brown", "herd+%d,%d" % [i * 2 - 2, (i % 2) * 2 - 1], {"state": "graze"})
	var p := me("meadow+-0.4,2.2")
	await cam("meadow", 9.0, 0.01)
	await narrate("A neigh splits the morning — so loud the birds fall silent. Dust boils up on the horizon.")
	music("danger")
	mood("crimson")
	sfx("whoosh")
	shake(0.4)
	var ke := actor("kesi", "path_east", {"face": -1, "scale": 1.8, "name": "Keśī"})
	fx("dust", "path_east", {"amount": 60, "radius": 3.0})
	await narrate("It is Keśī, a demon in the shape of a gigantic horse, sent by Kaṁsa. He runs as fast as thought. His hooves tear holes in the ground; his flying mane scatters the clouds and the airplanes of the gods.")
	pose(st, "scared")
	await say(st, "Kṛṣṇa! Where's Kṛṣṇa?!", "cry")
	var c := await ask("", "The horse is coming straight across the meadow!", [
		{"text": "Grab Stoka and pull him behind the kadamba.", "aff": {"sakha": 2}},
		{"text": "Stand your ground next to Kṛṣṇa.", "prema": 1, "aff": {"sakha": 1}},
		{"text": "Drive the cows out of the horse's path.", "aff": {"cows": 2}},
	])
	if c == 0:
		await walk_all([[p, "kadamba+0.6,0.6"], [st, "kadamba+1.2,0.8"]], true)
	elif c == 2:
		await play_game("herd", {"animal": "calf", "count": 2, "pen": "far_left", "objective": "Get the calves out of Keśī's path"})
	await walk(k, "meadow+2,0.4")
	await say(k, "Here, horse! Over here! Come on!", "mischief")
	pose(ke, "charge")
	await walk(ke, k.global_position + Vector3(2.0, 0, 0), true)
	await narrate("Keśī charges with his mouth gaping wide enough to swallow the sky, and lashes out with his front hooves. Kṛṣṇa slips aside, catches the legs, whirls the huge horse around and around in the air — and flings him a hundred bow-lengths away.")
	pose(k, "throw")
	sfx("whoosh")
	shake(0.5)
	ke.teleport(stage.resolve("far_right"))
	await wait(0.6)
	await narrate("Keśī lies dazed. Then he rises, eyes rolling, and charges again, jaws wide open.")
	await play_game("dodge", {"hazard": "debris", "seconds": 7.0, "density": 0.5})
	await walk(ke, k.global_position + Vector3(1.6, 0, 0), true)
	pose(k, "fight")
	await narrate("This time Kṛṣṇa smiles — and pushes His left arm straight into the horse's mouth, as easily as you'd put a stick into a hole.")
	shake(0.6)
	sfx("rumble")
	await narrate("The horse's teeth break on that arm as if they had bitten red-hot iron. And inside, the arm grows, and grows, until the demon cannot breathe. He thrashes — and then lies still.")
	await liberate(ke, k)
	mood("warm")
	music("victory")
	flower_rain(5.0)
	pose(k, "idle")
	await narrate("Kṛṣṇa pulls His arm free without a trace of pride, as if He had only lifted a calf over a stream. The gods shower flowers.")

	# Nārada
	await say(k, "Take the cows to the shade, everyone. I'll be along.", "calm")
	walk_all([[sd, "far_left"], [st, "far_left+1,1"], [b, "far_left+-1,0.4"]])
	var na := actor("narada", "rock+1,0.6", {"face": -1})
	na.set_alpha(0.0)
	await appear(na, 1.0)
	sfx("chime")
	await narrate("You stay behind to fetch Stoka's lost sandal — and so you see a sage with a vīṇā step out of thin air and fall at Kṛṣṇa's feet. Nārada Muni.")
	await say(na, "Lord of the universe! You live in every heart, as fire lives hidden in wood. You have come down to destroy the demon-kings and protect the good.", "bliss")
	await say(na, "In two days I will see Cāṇūra and Muṣṭika fall, and the elephant Kuvalayāpīḍa, and Kaṁsa himself. Then Kālayavana, and Mura, and Naraka. You will carry off the pārijāta tree from heaven. You will win princesses by Your valour, in a city by the sea called Dvārakā…", "bliss")
	await say(na, "…and at last You will drive Arjuna's chariot, as Time itself, and lift the burden of the whole earth.", "calm")
	await narrate("Nārada bows, and is gone. You stand very still behind the rock, a little sandal in your hand.")
	var w := await ask("", "Names you've never heard. Cities you've never seen. Kṛṣṇa turns and sees you.", [
		{"text": "\"What's Dvārakā?\"", "aff": {"sakha": 1}},
		{"text": "\"In two days? What happens in two days?\"", "prema": 1},
		{"text": "Say nothing. Hold out Stoka's sandal.", "aff": {"sakha": 1}, "prema": 1},
	])
	await walk(k, p.global_position + Vector3(1.0, 0, 0.4))
	face(k, p)
	await say(k, ["Oh — Nārada says a lot of things. He likes stories. Come on — I know a better game than listening to old sages.", "Nārada likes to see the future. I like to see what's right in front of Me. And right in front of Me is a {sakha} holding a sandal. Come and play!", "You found it! Stoka will love you forever. Come on — let's play before the day gets old."][w], "smile")
	set_flag("heard_narada")

	# Thieves and shepherds
	await scene("govardhana", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var k2 := actor("krsna", "foot+-1,1.6", {"face": 1})
	var b2 := actor("balarama", "foot+-2,1", {"face": 1})
	var sd2 := actor("sridama", "foot+1.4,1.2", {"face": -1})
	var st2 := actor("stoka", "foot+2.4,1.8", {"face": -1})
	var sb2 := actor("subala", "foot+3,0.8", {"face": -1})
	var vy := actor("sudama", "right+-3,1", {"face": -1, "name": "Boy with a strange smile"})
	vy.set_tint(Color(0.9, 0.88, 0.8))
	p = me("foot+0.4,2.4")
	await cam("foot+0.5,1.4", 9.0, 0.01)
	await narrate("On the slopes of Govardhana the boys play a favourite game: some are thieves, some are shepherds, and some are the sheep the thieves try to steal.")
	await say(k2, "Teams! Who wants to be what?", "happy")
	var role := await ask(k2, "{name}, choose!", [
		{"text": "A sheep. Baa!", "aff": {"sakha": 1}, "reply": "A very loud sheep. Perfect.", "reply_expr": "laugh"},
		{"text": "A shepherd — I'll guard the flock!", "aff": {"cows": 1}, "reply": "Good. Keep your eyes open. Thieves are sneaky.", "reply_expr": "mischief"},
		{"text": "A thief!", "aff": {"forest": 1}, "reply": "A thief like Me! Ha! Steal as many as you can.", "reply_expr": "mischief"},
	])
	set_flag("vyoma_role", role)
	await narrate("A boy nobody quite remembers joins the thieves. He smiles a lot. He is very good at the game — too good. It is Vyoma, son of the demon Maya, wearing a cowherd's face.")
	if role == 0:
		await narrate("You crouch with the other 'sheep' in the long grass, baa-ing. The strange boy creeps up behind you.")
		await say(vy, "Gotcha, little sheep. Come along — quietly.", "mischief")
		await narrate("His hand on your arm is cold and much too strong. He carries you off with two others, up the hill, into a cave — and rolls a boulder across the entrance.")
		await scene("cave", {"time": "afternoon", "music": "danger", "mood": "storm", "ambience": []})
		var a1 := actor("stoka", "back+-1,0", {"face": 1, "state": "sit"})
		var a2 := actor("subala", "back+1,0.4", {"face": -1, "state": "sit"})
		p = me("center+0,0.6")
		pose(p, "sit")
		await cam("center", 5.0, 0.01)
		await narrate("It is dark. More boys are pushed in, a few at a time. The boulder grinds shut each time. You can hear the game still going on outside, fainter and fainter.")
		await say(a1, "{name}? Is that you? This isn't the game anymore, is it?", "cry")
		var cc := await ask("", "Stoka is shaking.", [
			{"text": "\"Kṛṣṇa will come. He always comes.\"", "prema": 2},
			{"text": "Hold his hand and sing the cow-call softly.", "aff": {"sakha": 2}},
			{"text": "Push at the boulder with all your might.", "aff": {"sakha": 1}},
		])
		if cc == 2:
			await play_game("tap", {"title": "Push the boulder!", "hint": "Push! Push!", "icon": "keep_stone", "taps": 30, "seconds": 7.0, "sound": "rumble"})
			await narrate("It doesn't move a finger's breadth. Only one hand in the world could move it.")
		if flag("has_flute_from_krsna"):
			await narrate("You take out the little bamboo flute. It squeaks in the dark — and every boy in the cave laughs, just for a moment.")
		await narrate("Then — outside — a roar, a crash, a shout. And light pours in as the boulder splits in two.")
		sfx("thunder")
		flash()
		shake(0.6)
		var k3 := actor("krsna", "front+0,0.4", {"face": -1})
		await say(k3, "Out, out, all My little sheep! The real thief is finished.", "happy")
		await narrate("Kṛṣṇa saw through the trick. When Vyoma came back for more, Kṛṣṇa pounced on him like a lion on a wolf. The demon swelled into his huge true form — but in that grip his strength was gone, and Kṛṣṇa threw him down and finished him.")
		await walk(p, k3.global_position + Vector3(-0.8, 0, -0.2), true)
		pose(k3, "hug")
		await say(k3, "Were you scared? You were singing in there. I heard you.", "calm")
	else:
		await narrate("The game goes on. But every time you look, there are fewer sheep. Two gone. Then three more. The strange boy keeps winning.")
		var cnt := await play_game("count", {"animal": "calf", "total": 5, "question": "How many 'sheep' are still left in the meadow?"})
		await say(sd2, "{name}… where did everyone GO? There should be twenty of us!", "worried")
		await narrate("Only four or five boys are left. You look at the strange boy — and for an instant you see his shadow on the rock, and it is not a boy's shadow.")
		remove(st2)
		await play_game("seek", {"who": "stoka", "spots": ["hill", "foot+-4,0", "left+2,0", "right+-2,0"], "hint_lines": ["The grass is flattened, as if something heavy was dragged.", "Faint knocking from inside the hill…", "Behind a boulder — voices!"]})
		st2 = _found("stoka")
		if st2:
			st2.set_alpha(1.0)
			cast["stoka"] = st2
		else:
			cast.erase("stoka")
		await say(st2 if st2 else "Stoka-kṛṣṇa", "{name}! In here! He's got us in the cave behind this rock!", "cry")
		await walk(p, "foot+-3,0.2", true)
		await say(k2, "I see him, {name}. Stay behind Me.", "calm")
		await walk(vy, "foot+1,0.6")
		music("danger")
		mood("crimson")
		await narrate("When Vyoma comes back for more 'sheep', Kṛṣṇa springs on him like a lion on a wolf. The demon swells into his true, mountain-like form — but in Kṛṣṇa's grip all his strength drains away.")
		var vx: Vector3 = vy.global_position
		remove(vy)
		var vd := actor("vyomasura", vx, {"face": -1, "scale": 2.0, "state": "roar"})
		pose(k2, "fight")
		shake(0.7)
		sfx("thunder")
		await liberate(vd, k2)
		mood("warm")
		await narrate("Kṛṣṇa smashes the boulder at the cave mouth with one blow, and out tumble all the stolen boys, blinking in the sunlight.")
		sfx("rumble")
		fx("dust", "hill", {"amount": 40})
		walk_all([[st2, "foot+-1,2"], [sb2, "foot+0,2.4"]])
	music("victory")
	flower_rain(4.0)
	await scene("govardhana", {"time": "dusk", "music": "vraja_evening", "mood": "gold"})
	var k4 := actor("krsna", "foot+0,1.6", {"face": 1})
	actor("sridama", "foot+1.6,1.2", {"face": -1, "state": "cheer"})
	actor("stoka", "foot+2.2,2", {"face": -1})
	p = me("foot+1,2.4")
	face(k4, p)
	await cam("foot+0.6,1.6", 7.5, 0.01)
	await narrate("They walk home to Gokula at sunset, the gods singing in the sky and the boys singing louder.")
	await quiz(k4, "{name}, tell Me — how do you spot a fake cowherd?", ["He doesn't know the cows' names", "He's too good at stealing", "His shadow is wrong", "All of these"], 3,
		"All of these! And one more: he never shares his lunch.",
		"Ha! All of them, really. And one more: a fake cowherd never shares his lunch.")
	remember(g("Keśī the horse broke his teeth on Kṛṣṇa's arm. Nārada spoke of cities I'd never heard of. And when we played thieves and shepherds, one of the thieves was real.",
		"Keśī the horse broke his teeth on Kṛṣṇa's arm. Nārada spoke of cities I'd never heard of. And when the boys played thieves and shepherds, one of the thieves was real."))
	await close_card()


## The figure a seek game left behind (the hider it spawned), if any.
func _found(rig: String) -> Figure:
	var best: Figure = null
	for c in stage.actors.get_children():
		if c is Figure and (c as Figure).rig_id == rig and not c.is_queued_for_deletion():
			best = c
	return best
