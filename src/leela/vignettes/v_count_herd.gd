extends "res://src/leela/vignettes/_kit.gd"
## Every cow has a name, and every name must be counted. Help count the herd.

const META := {"title": "Count the herd", "spot": "cows", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": true}

const NAMES := ["Gaṅgā", "Yamunā", "Dhavalī", "Śyāmalī", "Padmagandhā", "Piṅgalā", "Haṁsī", "Kālindī"]


func play() -> void:
	var cw: Figure = cast["cow"]
	var k: Figure = krsna
	var calves := chapter < 16
	await begin(cw, -1.4, 1.0)
	go(k, near(player, 1.0, 0.2))
	await say(k, "{name}! Help Me count. The %s are going out, and every one has to come home tonight - Mother checks." % ("calves" if calves else "cows"), "smile")
	await say(k, "I call them by name, and they come. Watch: %s! %s! %s!" % [NAMES[randi() % 3], NAMES[3 + randi() % 3], NAMES[6 + randi() % 2]], "happy")
	sfx("cow_moo", 0.7)
	var total := 5 + randi() % 5
	var r := await play_game("count", {"animal": "calf" if calves else "cow", "total": total, "question": "How many %s went out?" % ("calves" if calves else "cows")})
	if r.get("correct", true):
		await say(k, "Right! You count like a cowherd's accountant.", "happy")
		affinity("cows", 1)
	else:
		await say(k, "Hmm, I got %d. But one of them walked past twice to show off her new bell." % total, "mischief")
	var c := await ask(k, "Do you know how I count them so fast?", [
		{"text": "You know every one by name.", "prema": 1, "reply": "By name, by face, by the way each one moos. Each one is My favourite.", "reply_expr": "bliss"},
		{"text": "You use Your fingers and toes.", "aff": {"sakha": 1}, "reply": "Ha! I'd run out. There are thousands at home!", "reply_expr": "happy"},
		{"text": "You don't count. You just know.", "aff": {"cows": 1}, "reply": "Shh. Don't tell Bābā - he thinks I'm very good at sums.", "reply_expr": "mischief"},
	])
	var cn: String = flag("calf_name", "")
	if cn != "":
		await say(k, "And there goes %s - your calf! She still comes running whenever she hears your voice." % cn, "smile")
		emote(cw, "love")
	await leave()
