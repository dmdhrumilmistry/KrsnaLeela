extends Leela
## SB 10.12 - The Killing of the Demon Aghāsura.
## Read: https://vedabase.io/en/library/sb/10/12/

const INFO := {
	"remembrance": "We thought it was a cave and walked right in, laughing. He came in after us - and brought us all out again.",
}


func play() -> void:
	await open_card("Kṛṣṇa blows His horn before sunrise: breakfast in the forest today! Somewhere ahead, a cave is waiting - with teeth.")
	await scene("vrindavan", {"time": "dawn", "music": "vraja_morning", "mood": "warm"})
	var k := actor("krsna", "gate+-2,0.6", {"face": -1})
	var sri := actor("sridama", "courtyard+2,1.6", {"face": 1})
	var sub := actor("subala", "courtyard+1,0.6", {"face": 1})
	var st := actor("stoka", "courtyard+3,2.2", {"face": 1, "name": "Stoka-kṛṣṇa"})
	var mom := actor("gopi_elder", "door+1,0.6", {"face": 1, "name": g("Your mother", "Your mother")})
	var p := me("door+2.4,1.2", {"face": 1})
	await cam("courtyard+2,1", 9.0, 0.01)
	await narrate("Before the sun is up, a buffalo horn sounds across Vṛndāvana - Kṛṣṇa's horn. He's decided: today, breakfast will be a picnic in the forest!")
	sfx("conch", 0.7)
	await say(mom, "Here - your lunch bag. Rice, yogurt, a sweet. Don't let Śrīdāmā steal it again!", "smile")
	item("butter", 1)
	await say(k, "Come on, come on! The calves are already bored!", "happy")
	await narrate("Out from every house come cowherd children - hundreds of them - each with a herd of calves, a lunch bag, a flute, a horn and a stick, all their mothers' ornaments jingling.")
	await walk_all([[k, "path_west+2,0.4"], [sri, "path_west+3,1.2"], [sub, "path_west+3.6,0.2"], [st, "path_west+4.4,1.6"], [p, "path_west+5,0.8"]], true)

	# --- in the forest
	await scene("forest", {"time": "morning", "music": "forest", "mood": "warm"})
	k = actor("krsna", "clearing+-1,0.4", {"face": 1})
	sri = actor("sridama", "clearing+1.4,1.2", {"face": -1})
	sub = actor("subala", "clearing+2.4,0.2", {"face": -1})
	st = actor("stoka", "clearing+0.6,2", {"face": -1, "name": "Stoka-kṛṣṇa"})
	actor("calf", "left+3,0.8", {"state": "graze"})
	actor("calf", "left+4.4,-0.6", {"state": "graze"})
	actor("peacock", "back+-3,0", {"state": "idle"})
	p = me("clearing+0.4,3", {"face": -1})
	await cam("clearing", 8.0, 0.01)
	await narrate("In the forest the children decorate themselves all over again - with fruits and green leaves, bunches of flowers, red and yellow mineral paint, and peacock feathers.")
	await walk(k, "clearing+-0.2,2.4")
	face(k, p)
	await say(k, "A peacock left this for you. I asked him.", "smile")
	keepsake("feather")
	await ask(k, "Where will you wear it?", [
		{"text": "In my hair - like Yours!", "aff": {"sakha": 1}, "reply": "Now we're twins. Nobody will know which is Kṛṣṇa.", "reply_expr": "mischief"},
		{"text": "Behind my ear.", "aff": {"forest": 1}, "reply": "Very elegant. The peacock approves.", "reply_expr": "happy"},
		{"text": "I'll keep it safe in my lunch bag.", "aff": {"elders": 1}, "reply": "In the lunch bag? Śrīdāmā will steal it with your sweet.", "reply_expr": "mischief"},
	])

	# --- the lunch-bag game
	await narrate("Then the oldest game in Vraja begins: steal somebody's lunch bag, toss it to a friend, and watch the owner run in circles.")
	await say(sri, "{name}'s lunch! Got it! Subala - catch!", "mischief")
	pose(sri, "throw")
	await say(sub, "Under which pot? Guess, guess!", "mischief")
	var r := await play_game("shell", {"title": "Where's your lunch?", "hint": "Subala hid your lunch bag under a pot. Watch the shuffle - then find it!", "pots": 3, "swaps": 6, "speed": 1.0, "prize_icon": "keep_sweet"})
	if r.won:
		await say(sub, "Aw - you found it first try! No fun!", "sad")
		affinity("sakha", 1)
	else:
		await say(sub, "Ha ha! Here - we'd never really keep it. Probably.", "mischief")
	await narrate("When Kṛṣṇa wanders off to look at something pretty, the boys race each other to be the first to touch Him - \"I touched Him first!\" \"No, I did!\"")
	go(k, "right+-3,0.6")
	await explore("Race to touch Kṛṣṇa first!", {"krsna": {"at": k, "label": "Touch Kṛṣṇa!", "icon": "heart"}})
	face(k, p)
	await say(k, "{name} wins! Everyone else is a slow calf!", "happy")
	await narrate("Some play flutes. Some buzz like bees, coo like cuckoos, waddle like ducks, chase the shadows of birds, make faces at their reflections and shout at their echoes. These boys must have done something very good in many, many lives to play like this with Him.")

	# --- the 'cave'
	await scene("forest", {"time": "noon", "music": "forest", "mood": "warm", "seed": 2})
	k = actor("krsna", "clearing+-3,1.4", {"face": 1})
	sri = actor("sridama", "clearing+1,0.8", {"face": 1})
	sub = actor("subala", "clearing+2,1.6", {"face": 1})
	st = actor("stoka", "clearing+0,1.8", {"face": 1, "name": "Stoka-kṛṣṇa"})
	var cs := [actor("calf", "clearing+-1,0.4", {"state": "graze"}), actor("calf", "clearing+0.8,-0.4", {"state": "graze"})]
	var ag := actor("aghasura_head", "cave", {"face": -1, "scale": 3.0})
	p = me("clearing+0.6,2.8", {"face": 1})
	await cam("clearing+4,-2", 11.0, 0.01)
	await narrate("A little farther on, the path leads straight into an enormous cave. Its lower lip lies on the ground; its upper lip touches the clouds. Inside, it is dark, and a hot wind blows out of it.")
	await narrate("It is Aghāsura - the younger brother of Pūtanā and Baka - stretched across the road as a python eight miles long, mouth wide open, waiting.")
	await say(sri, "Look at it! Is it a statue? Somebody made us a giant snake to play in!", "happy")
	await say(sub, "No - look, the top lip is like a cloud lit up by the sun, and the bottom one's like the cloud's shadow. And the tongue - it's like a big road!", "surprised")
	await say(st, "It smells horrible in there. Like burnt meat. I think… I think it's alive. I think it wants to eat us.", "worried")
	await say(sri, "So what? If it eats us, Kṛṣṇa will kill it - just like He killed Baka!", "mischief")
	pose(sri, "laugh")
	pose(sub, "laugh")
	await narrate("They all look at Kṛṣṇa's lovely face, burst out laughing, clap their hands - and start marching toward the mouth with their calves.")
	face(k, p)
	var c := await ask(k, "{name} - what do you think it is?", [
		{"text": "A cave! Come on - let's go in with them!", "aff": {"sakha": 1}, "flag": "entered_agha", "reply": "Wait- {name}!", "reply_expr": "worried"},
		{"text": "It's alive. I'm staying with You.", "prema": 1, "flag": "stayed_with_krsna", "reply": "Good. Stay right here. Hold My flute.", "reply_expr": "calm"},
		{"text": "A statue! Someone made it for us!", "aff": {"sakha": 1}, "flag": "entered_agha", "reply": "{name}, no-", "reply_expr": "worried"},
	])
	music("danger")
	go(sri, "cave+-1,1")
	go(sub, "cave+-0.6,1.4")
	go(st, "cave+-1.4,1.6")
	for cf in cs:
		go(cf, "cave+-0.8,1.2")
	if c != 1:
		await walk(p, "cave+-1.6,1.8", true)
	await wait(1.2)
	await narrate("Kṛṣṇa knows everything in everyone's heart. He wants to stop them - but before He can, they've all walked right into the darkness.")
	remove(sri)
	remove(sub)
	remove(st)
	for cf in cs:
		remove(cf)
	if c != 1:
		mood("crimson")
		player.set_alpha(0.0)
		await narrate("Inside, it's hot and dark and the walls are moving. You can't see your hand. Somebody's calf is crying. The laughing has stopped.")
		await think("Kṛṣṇa… where are You?")
	else:
		await think("He put His flute in my hands. It's warm.")
	await narrate("But the python doesn't swallow. It waits. It wants Kṛṣṇa too - then all of them together.")
	await narrate("Kṛṣṇa stands still for a moment. How can He save His friends and finish the demon, both at once? Then He smiles - and walks straight in.")
	await walk(k, "cave+-0.8,1")
	remove(k)
	await narrate("Up in the clouds, the hidden gods cry out in horror. Kaṁsa's demon friends cheer.")
	await caption("Then Kṛṣṇa began to grow.", 2.0)
	ag.flash(Color(1, 0.9, 0.6), 1.0)
	shake(0.6)
	sfx("rumble")
	await ag.grow(3.6, 1.0)
	shake(0.9)
	await narrate("He grows and grows inside the python's throat. The demon swells to match, then chokes; his eyes bulge; and with a great rush his life bursts out through the top of his head.")
	pose(ag, "defeated")
	sfx("thunder")
	flash(Color(1, 1, 0.9))
	mood("gold")

	# --- bringing everyone out
	music("vraja_day")
	k = actor("krsna", "cave+-1.4,1.6", {"face": -1})
	k.set_glow(true, Color(0.7, 0.8, 1.0))
	if c != 1:
		player.set_alpha(1.0)
		player.teleport("cave+-2.4,2.0")
	sri = actor("sridama", "cave+-2,1.2", {"face": -1})
	sub = actor("subala", "cave+-0.6,2.2", {"face": -1})
	st = actor("stoka", "cave+-2.8,1.4", {"face": -1, "name": "Stoka-kṛṣṇa"})
	await narrate("Kṛṣṇa glances at His friends and the calves - all lying still in the dark - and with His sweet glance brings them back to life. Out they all walk, blinking, into the sunlight.")
	await say(k, "{name}, the calves are scared silly. Help Me bring them out!", "calm")
	var h := await play_game("herd", {"animal": "calf", "count": 5, "pen": "clearing", "objective": "Lead the frightened calves out to the clearing"})
	if h.won:
		affinity("cows", 1)
	sfx("chime")
	await narrate("Then a brilliant light rises out of the python's body. It hangs in the sky for a moment, lighting up every direction - and then flows into Kṛṣṇa, as all the gods watch.")
	await liberate(ag, k)
	flower_rain(6.0)
	await narrate("Flowers pour down. Heavenly dancers dance, singers sing, drums sound, and the priests chant. Even Lord Brahmā comes down to see what all the noise is about - and stares.")
	await walk(p, "clearing+1.4,1.8")
	face(k, p)
	var ok := await quiz(k, "So - whose brother was that python?", ["Pūtanā's and Baka's", "Kāliya's", "Nobody's - he was a cave"], 0,
		"Right! A whole family of guests. They all came to visit Me.",
		"Pūtanā's and Baka's! He came to get even for them - and look where he ended up. Inside Me.")
	if c == 1:
		await say(k, "Now - My flute, please. You can keep it warm another day.", "smile")
	else:
		await say(k, "And next time you see a cave with teeth?", "mischief")
		await me_say("…I wait for You.", "smile")
	await narrate("The python's body dried into a huge hollow skin, and for years the children of Vṛndāvana played in it. As for this story - the boys didn't tell it at home until a whole year later, and they told it as if it had happened that same morning. But that's another story.")
	remember("We thought it was a cave and walked right in, laughing. He came in after us - and brought us all out again.")
	await close_card()
