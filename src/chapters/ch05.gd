extends Leela
## SB 10.5 - The Meeting of Nanda Mahārāja and Vasudeva.
## Read: https://vedabase.io/en/library/sb/10/5/
## Nanda's great birth festival in Gokula - the player carries butter, paints
## the cows, gets splashed, and sees baby Kṛṣṇa for the first time. Then Nanda
## goes to Mathurā and meets his old friend Vasudeva.

const INFO := {
	"remembrance": "The day He was born, all Gokula was yellow with turmeric and slippery with butter, and He held my finger.",
}


func play() -> void:
	await open_card("Nanda Bābā has a son! Today all of Gokula will be yellow with turmeric and slippery with butter.")
	await scene("gokula", {"time": "morning", "music": "vraja_day", "mood": "gold"})
	var n := actor("nanda", "tulasi+1,0.4", {"face": -1, "state": "pray"})
	var b1 := actor("brahmana", "tulasi+-1.4,0.2", {"face": 1, "state": "pray"})
	actor("brahmana", "tulasi+-2.4,0.8", {"face": 1, "state": "pray"})
	var upa := actor("gopa_elder", "courtyard+2.6,1", {"name": "Upananda", "face": -1})
	var sri := actor("sridama", "yard_right+1,0.6", {"scale": 0.85})
	var p := me("path_east+-3,0.5")
	await cam("tulasi", 8.0, 0.01)
	sfx("conch")
	await narrate("Nanda Bābā has bathed and dressed in fresh clothes. Learned priests chant the Vedas as the birth rites are performed for his son, and he honours the gods and his forefathers.")
	await say(b1, "Svasti! Svasti! May the child live long!", "bliss")
	await narrate("Then Nanda gives - and gives. Two million cows decorated with cloth and jewels. Seven hills of grain, topped with gems and gold-embroidered cloth. Bards sing, drums thunder, and nobody can stop smiling.")
	await walk(p, "courtyard+3.6,1.4")
	face(p, upa)
	await say(upa, "{name}! Don't just stand there grinning - there's work to do! Half of Vraja will be here by noon.", "happy")
	var done := [0]
	await explore_all("Help get Gokula ready for the festival", {
		"gate": {"at": "gate+-1.2,0", "label": "Hang mango leaves on the gate", "icon": "hand"},
		"sweep": {"at": "courtyard+-0.5,1", "label": "Sweep and sprinkle the courtyard", "icon": "hand"},
		"butter": {"at": "butter_pots+0.8,0.6", "label": "Carry butter to Nanda's house", "icon": "hand"},
	}, func(id):
		done[0] += 1
		if id == "gate":
			fx("leaves", "gate", {"amount": 14})
			await think("Mango leaves, flower strings, bright flags - the gate looks like it's laughing.")
		elif id == "sweep":
			fx("dust", "courtyard", {"amount": 10})
			await think("Sweep, sprinkle water, sweep again. The earth smells cool and clean.")
		elif id == "butter":
			pose(player, "carry")
			await think("This pot is heavier than me! …Maybe one tiny taste. No. It's for the festival.")
			pose(player, "idle")
			item("butter", 1))
	await say(upa, "Good, good! Now - the cows. Today even the cows get dressed up.", "happy")

	# --- painting the cows
	var c1 := actor("cow", "cowshed+-2,1.4", {"state": "graze", "face": -1})
	var c2 := actor("cow_brown", "cowshed+-4.2,2.2", {"state": "graze", "face": 1})
	var c3 := actor("calf", "cowshed+-1,3", {"state": "idle", "face": -1})
	var c4 := actor("cow", "cowshed+0.8,2.4", {"state": "graze", "face": -1})
	var cows := [c1, c2, c3, c4]
	await walk(sri, "cowshed+-3,3")
	await say(sri, "Turmeric paste, red mineral powder, peacock feathers - let's make them the most beautiful cows in the world!", "happy")
	await play_game("gather", {"label": "cow to decorate", "icon": "aff_cows", "count": 4, "objective": "Paint the cows with turmeric and tie on peacock feathers",
		"spots": [c1, c2, c3, c4],
		"on_pick": func(i):
			var cw: Figure = cows[i - 1]
			cw.set_tint(Color(1.0, 0.86, 0.55), 0.6)
			emote(cw, "flower")
			sfx("cow_moo", 0.5)
			if i == 3:
				await say(sri, "The calf is licking the paint off! Hold still, little one!", "happy")
			elif i == 4:
				await say(sri, "Look at them! They're walking like queens.", "happy")})
	affinity("cows", 1)

	# --- the gopīs hurry in
	var g1 := actor("gopi_a", "path_east", {"face": -1})
	var g2 := actor("gopi_b", "path_east+1.2,0.6", {"face": -1})
	var g3 := actor("gopi_c", "path_east+2,-0.4", {"face": -1})
	var y := actor("yasoda", "door+0.6,0.8", {"state": "sit", "face": 1})
	var kb := actor("krsna_baby", "door+1.3,1.0", {"state": "lie", "face": -1})
	var ro := actor("rohini", "door+2.6,0.6", {"face": 1})
	await cam("courtyard", 9.0, 1.0)
	await narrate("Here come the gopīs, in their brightest dresses, eyes lined with kohl, earrings flashing, bangles ringing - hurrying so fast that the flowers fall out of their hair like rain.")
	fx("petals", "courtyard+4,0", {"duration": 4.0, "width": 6.0})
	go(g1, "door+2.4,1.8")
	go(g2, "door+3.4,1.4")
	await walk(g3, "door+3,2.4")
	await say(g1, g("Come along, {name} - we're going to see the baby! The men can bring their turbans.", "{name}! Come with us, quick - bring your bangles, we're going to bless the baby!"), "happy")
	await walk(p, "door+2.2,2.2")
	await say(ro, "Welcome, welcome! Come in, everyone.", "bliss")
	await narrate("Rohiṇī, dressed in her finest, with a necklace and a garland of flowers, moves among the guests making everyone feel at home - as if this were her own festival. In a way, it is.")
	await say(ro, "And here is my water-carrier! This one is for you.", "smile")
	keepsake("garland")
	emote(p, "flower")
	await say(g2, "May He be the king of Vraja! May He protect us all for a long, long time!", "bliss")
	fx("splash", kb, {"amount": 14, "color": Color(1, 0.85, 0.3)})
	await narrate("The women sprinkle the baby with water mixed with turmeric and oil, and sing blessings over Him. And then it's your turn to look.")

	# --- the first sight
	await cam(kb, 4.0, 1.5)
	kb.set_glow(true, Color(0.7, 0.8, 1.0))
	await narrate("He is small, and dark like a rain cloud, and He smells of milk and sandalwood. His eyes are open - long, like lotus petals - and they are looking straight at you.")
	if flag("birth_secret"):
		await think("Those eyes. I've seen them before. In a dream, in a prison, in the rain…")
	elif flag("birth_night_awake"):
		await think("So that was the little cry I heard in the night.")
	var c := await ask(y, "Would you like to give Him something, {name}?", [
		{"text": "Lay a little flower garland beside Him.", "aff": {"forest": 1}, "reply": "Flowers for the flower-faced one. Look, He's kicking!", "reply_expr": "bliss"},
		{"text": "Touch a dab of fresh butter to His lips.", "aff": {"sakha": 1}, "reply": "Ha! Look how He licks it - a butter-lover already! Heaven help our pots.", "reply_expr": "happy"},
		{"text": "Sing Him a little song.", "aff": {"gopi": 1}, "reply": "He's gone quiet to listen. You sing sweetly, child.", "reply_expr": "bliss"},
	])
	set_flag("first_gift", ["flower", "butter", "song"][c])
	emote(kb, "love")
	await narrate("A tiny hand closes round your finger - and holds on, much harder than a baby should be able to.")
	await say(kb, "Ā…?", "smile")
	await ask("", "His eyes seem to ask you something.", [
		{"text": "\"I'll always stay near You.\"", "prema": 1},
		{"text": "\"Yes, yes - I'll bring you more butter.\"", "aff": {"sakha": 1}},
		{"text": "\"Welcome to Gokula, little one.\"", "aff": {"elders": 1}},
	])
	await say(y, "He likes you. He doesn't let go of everyone's finger like that.", "bliss")

	# --- the great splash
	var gm := actor("gopa_elder", "yard_right+1,1", {"face": -1})
	await cam("courtyard", 9.0, 1.0)
	await narrate("Outside, the cowherd men have gone completely mad with joy. They're splashing each other with yogurt, milk, butter and water - and throwing lumps of butter at anyone who walks by!")
	pose(gm, "throw")
	sfx("butter_squelch")
	await say(gm, "Catch, {name}! Catch, or wear it!", "happy")
	var r := await play_game("catch", {"title": "Butter flying everywhere!", "hint": "Catch the flying butter in your pot - dodge the splashes of yogurt water!", "item": "item_butter", "bad": "item_flower", "count": 12, "seconds": 18})
	var got: int = int(r.get("caught", 6))
	item("butter", clampi(got / 4, 1, 3))
	if r.won:
		await say(gm, "Ha! You've got hands like a monkey!", "happy")
	else:
		await say(gm, "You're wearing more than you caught - that's the best way!", "happy")
		fx("butter", player, {"amount": 10})
	pose(gm, "laugh")
	await narrate("Nanda gives clothes, ornaments and cows to every cowherd, and gifts to the bards, singers and craftsmen - each one gets exactly what will make them happiest. From this day on, the goddess of fortune herself seems to live in Nanda's house.")

	# --- some days later: Nanda leaves for Mathurā
	await scene("gokula", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	n = actor("nanda", "cart+1.6,0", {"face": 1})
	upa = actor("gopa_elder", "cart+2.6,0.8", {"name": "Upananda", "face": -1})
	p = me("cart+4,1")
	await cam("cart", 8.0, 0.01)
	await narrate("Some days later, the carts are loaded with butter and ghee. Every year the cowherds must carry their taxes to King Kaṁsa in Mathurā, and this year Nanda Bābā goes himself.")
	await say(n, "Upananda, you and the men guard Gokula while I'm away.", "calm")
	await ask(n, "", [
		{"text": "Can I come too, Bābā? I've never seen Mathurā!", "reply": "Mathurā is no place for children right now. Someday, little one.", "reply_expr": "smile"},
		{"text": "I'll help guard Gokula - and the baby!", "aff": {"elders": 1}, "flag": "guard_gokula", "reply": "Then I'll go with an easy heart. Watch over my little son for me.", "reply_expr": "bliss"},
		{"text": "Please come back quickly.", "aff": {"elders": 1}, "reply": "As quickly as these slow old bulls allow!", "reply_expr": "happy"},
	])
	sfx("cow_bell", 0.6)
	await walk(n, "path_west")
	remove(n)

	# --- Mathurā: two old friends
	await scene("mathura", {"time": "afternoon", "music": "mathura", "mood": "warm"})
	n = actor("nanda", "shop+1,1.2", {"face": 1})
	var v := actor("vasudeva", "street+3,0.4", {"face": -1})
	await cam("street", 7.0, 0.01)
	await narrate("In Mathurā, once the tax is paid, Nanda has a visitor at his lodging: his dear old friend Vasudeva - only just freed from prison.")
	await walk(v, "shop+2.2,1.2")
	pose(n, "hug")
	pose(v, "hug")
	await narrate("Nanda leaps up and throws both arms around him, as if a lost part of his own life had come back.")
	await wait(0.8)
	pose(n, "idle")
	pose(v, "idle")
	await say(v, "Brother, you were old and had no son - and now you have one! Seeing you again is like being born a second time.", "bliss")
	await say(v, "Friends are like pieces of wood on a river. The current pushes them together, then pulls them apart. Tell me - is the forest good for your cows? Water, grass, no sickness?", "smile")
	await say(v, "And my son, Balarāma - is He happy with you, and with His mother Rohiṇī?", "worried")
	await say(n, "He's happy, Vasudeva. Everybody loves Him. But oh, my friend - Kaṁsa took all your children. Even the little girl went up to heaven.", "sad")
	await say(n, "Destiny decides who keeps their children and who loses them. The one who understands this is not bewildered.", "calm")
	await say(v, "Listen to me, Nanda. The tax is paid. Don't stay a moment longer. Go home to Gokula - now. I fear trouble there.", "worried")
	expr(n, "worried")
	await narrate("Nanda doesn't ask what he means. He calls his men, yokes the bulls, and turns the carts toward home.")
	remember("The day He was born, all Gokula was yellow with turmeric and slippery with butter, and He held my finger.")
	await close_card()
