extends Leela
## SB 10.31 — The gopīs' songs of separation (Gopī-gīta).
## The verses here are short original evocations of the song's themes, not a
## translation.
## Read: https://vedabase.io/en/library/sb/10/31/

const INFO := {
	"remembrance": "We sang to Him on the sand: Your feet are so soft, and the forest paths are so rough.",
}


func play() -> void:
	await open_card("On the white sand by the Yamunā, the gopīs sit together and sing to the One who is hiding.")
	if gopi():
		await _gopi()
	else:
		await _gopa()
	await close_card()


func _gopi() -> void:
	await scene("rasa", {"time": "moonlit", "music": "separation", "mood": "sorrow"})
	var ga := actor("gopi_a", "riverbank+-1.6,1.2", {"face": 1, "state": "sit"})
	var gb := actor("gopi_b", "riverbank+1.6,1.0", {"face": -1, "state": "sit"})
	var gc := actor("gopi_c", "riverbank+0.6,0.4", {"face": -1, "state": "sit"})
	var gd := actor("gopi_a", "riverbank+-0.6,0.4", {"face": 1, "state": "sit", "name": "Gopī"})
	var p := me("riverbank+0,2.0")
	pose(p, "sit")
	await cam("riverbank+0,1.2", 7.0, 0.01)
	await narrate("They sit close together on the sandbank where He laughed with them only an hour ago. No one decides to begin. The song simply rises out of them, one voice after another.")
	await say(ga, "♪ Since You were born in Vraja, this land has shone like heaven — even the goddess of fortune lives here now. Only we, who breathe for You, are wandering in the dark, looking for You. ♪", "cry", {"name": "The gopīs"})
	await say(gb, "♪ From the poisoned river, from the serpent, from the storm and the fire, from the thunder of the king of heaven — You saved us every time. Why not now? ♪", "cry", {"name": "The gopīs"})
	await say(gc, "♪ You are not only the son of a cowherd woman. You are the witness sitting in every heart. Then You know what is in ours. ♪", "cry", {"name": "The gopīs"})
	await narrate("They all turn to you. It is your verse.")
	var v1 := await ask("", "What do you remember most?", [
		{"text": "His feet, walking behind the cows.", "prema": 1},
		{"text": "His face at evening, dusty with the herd.", "prema": 1},
		{"text": "His hand — the hand that makes everyone fearless.", "prema": 1},
	])
	await me_say([
		"♪ When You go out to the pasture with the cows, we cannot stop thinking: the husks, the sharp grass, the little stones — they will hurt Your feet, softer than a lotus. ♪",
		"♪ At the end of the day You come home with Your dark curls full of dust from the cows' hooves — and seeing You then, our hearts are not our own anymore. ♪",
		"♪ That hand which held up a mountain, which takes away all fear — place it on our heads, just once. ♪",
	][v1])
	await say(gd, "♪ Your words, Your voice, Your sweet speech that bewilders even the wise — say something, anything, and bring us back to life. ♪", "cry", {"name": "The gopīs"})
	await say(ga, "♪ Those who tell Your stories in this world are the most generous people of all. Your stories bring the dying back to life. ♪", "cry", {"name": "The gopīs"})
	await narrate("The song goes round again. Someone hums the tune; the others follow.")
	var e := await play_game("echo", {"title": "Sing together", "rounds": 3, "start_len": 3})
	await say(gb, "♪ In the day, when You're in the forest, a moment lasts an age. And when we can see You, we curse the eyelids that make us blink! ♪", "cry", {"name": "The gopīs"})
	await say(gc, "♪ We left husbands and sons and brothers and came at night when Your flute called. Who leaves a girl alone in the forest at night? Only a clever, clever cheat. ♪", "cry", {"name": "The gopīs"})
	var v2 := await ask("", "The last verse is yours again.", [
		{"text": "Sing of His smile.", "aff": {"gopi": 1}, "prema": 1},
		{"text": "Sing of His soft feet on the rough night paths.", "prema": 2},
		{"text": "Sing that you just want to see Him — nothing else.", "prema": 2},
	])
	await me_say([
		"♪ Your smile takes away all our pride. We are Your servants — please, just let us see that smile. ♪",
		"♪ Your feet are so tender that we hold them carefully even inside our hearts. And now You are walking on stones in the dark forest? Doesn't it hurt You? It hurts us. ♪",
		"♪ We don't want anything. Not even to be forgiven. Just — let us see Your face. ♪",
	][v2])
	set_flag("gopi_gita_verse", v2)
	await narrate("Then the singing breaks, and they simply cry out loud together, calling His names over the water.")
	for f in [ga, gb, gc, gd, p]:
		pose(f, "cry")
	await say(ga, "Kṛṣṇa!", "cry")
	await say(gb, "Govinda!", "cry")
	await say(p, "Kṛṣṇa — please!", "cry")
	await wait(0.6)
	music("flute_call")
	await narrate("And somewhere close — very close — someone, who has been listening the whole time, smiles.")
	remember("We sat on the sand and sang to Him. I sang about His soft feet on the rough paths. Then we just cried out His name — and I felt Him smile, somewhere very close.")


func _gopa() -> void:
	await scene("rasa", {"time": "moonlit", "music": "separation", "mood": "sorrow", "vision": true})
	var girls: Array = []
	for i in 4:
		girls.append(actor(["gopi_a", "gopi_b", "gopi_c", "gopi_a"][i], "riverbank+%f,%f" % [-2.4 + i * 1.6, 0.6 + (i % 2) * 0.6], {"face": 1, "state": "sit", "name": "Gopī"}))
	var p := me("right+-1,2.2")
	await cam("riverbank+2,2", 12.0, 0.01)
	await narrate("In your dream you come to the river. Far along the white sand, the girls of the village sit in a circle, and they are singing.")
	await narrate("You can only catch pieces of it on the wind.")
	await caption("…since You were born, Vraja shines like heaven…", 2.6)
	await caption("…the serpent, the storm, the fire — You saved us every time…", 2.6)
	await caption("…the husks and sharp grass will hurt Your soft feet…", 2.6)
	await think("His feet? I walk next to Him every single day. I never once thought about the thorns.")
	var c := await ask("", "The song keeps coming across the water.", [
		{"text": "Listen with your eyes closed.", "prema": 1},
		{"text": "Hum along softly, from far away.", "aff": {"gopi": 1}},
	])
	if c == 1:
		await play_game("echo", {"title": "Hum the song from afar", "rounds": 3, "start_len": 3})
	await caption("…at evening You come home with dust in Your curls…", 2.6)
	await caption("…a moment without You lasts an age…", 2.6)
	await narrate("In the dream, you look down. You are standing on the pasture path where the cows go out every morning — and it is full of sharp husks and thorns.")
	var d := await ask("", "", [
		{"text": "Clear the path. Every single thorn.", "prema": 2, "aff": {"forest": 1}},
		{"text": "Run and find Him some sandals.", "aff": {"sakha": 1}, "prema": 1},
	])
	await play_game("gather", {"label": "thorn", "icon": "aff_forest", "count": 5, "objective": "Clear the thorns from His path"})
	set_flag("clears_thorns")
	await narrate("You work all the way to the end of the dream. When you look up, the girls have stopped singing. They are calling His names out loud over the water, crying.")
	await narrate("And then the flute — just one note, very close to them — and the whole riverbank seems to light up.")
	music("flute_call")
	remember("I dreamed the girls were singing to Kṛṣṇa about His soft feet on the forest paths. In the dream I picked every thorn off the pasture path. When I woke, I went and did it for real.")
