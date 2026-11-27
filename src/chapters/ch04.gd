extends Leela
## SB 10.4 — The Atrocities of King Kaṁsa.
## Read: https://vedabase.io/en/library/sb/10/4/
## Before dawn after the birth night: a light flares over Mathurā. Nānī, who
## "sees" things, tells what happened in the prison; Upananda fears what the
## king's ministers will do. Then — a cry of joy from Nanda's house.

const INFO := {
	"remembrance": "The baby girl slipped out of the cruel king's hands and became a goddess in the sky. That same dawn, Gokula heard a baby cry.",
}


func _rise(f: Figure, h: float, dur: float) -> void:
	var tw := create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	tw.tween_property(f, "global_position:y", f.global_position.y + h, 0.01 if Game.fast() else dur)
	await tw.finished


func play() -> void:
	await open_card("Before dawn, a light flares in the sky over Mathurā. Old Upananda doesn't like it at all.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	var nani := actor("gopi_elder", "teller", {"state": "sit", "name": "Nānī", "face": "fire"})
	var upa := actor("gopa_elder", "teller+1.6,0.2", {"state": "sit", "name": "Upananda", "face": "fire"})
	var p := me("fire+-5,2", {"face": 1})
	await cam("fire", 7.0, 0.01)
	await narrate("The fire has burned down to embers. Two old people are still awake beside it, wrapped in blankets. You creep out of the house — after a dream like that, who could sleep?")
	await walk(p, "seat_front")
	sfx("conch", 0.5)
	flash(Color(1, 0.9, 0.7))
	shake(0.1)
	pose(upa, "idle")
	face(upa, "fire+0,-6")
	await say(upa, "There! Did you see it? To the north — over Mathurā! Like lightning, but it stayed in the sky.", "surprised")
	await say(nani, "Something has happened in Kaṁsa's prison tonight. Something big.", "calm")
	var c := await ask("", "Nānī turns and looks at you, as if she knows you've been dreaming.", [
		{"text": "Tell them: \"I dreamed of a prison… and chains falling open.\"", "aff": {"elders": 1}},
		{"text": "Say nothing. You promised to keep a secret.", "prema": 1},
		{"text": "Ask: \"What was that light, Nānī?\"", "aff": {"sakha": 1}},
	])
	if c == 0:
		await say(nani, "Did you, now. Dreams on a night like this are not always only dreams.", "mischief")
	elif c == 1:
		await think("If it was a secret in the dream, maybe it's a secret awake too.")
		await say(nani, "Hmm. You have a very full face for someone with nothing to say.", "smile")
	await say(nani, "Sit. Close your eyes, and I'll tell you what I think happened in that prison tonight.", "calm")
	pose(p, "sit")

	# --- Kaṁsa and the baby girl
	await scene("prison", {"vision": true, "time": "night", "music": "danger", "mood": "crimson"})
	var v := actor("vasudeva", "cell+-1.6,0", {"face": 1})
	var d := actor("devaki", "cell+-0.6,0.3", {"face": 1, "state": "sit"})
	var g1 := actor("soldier", "door+-0.6,0.4", {"face": -1, "state": "sleep"})
	await cam("cell", 7.5, 0.01)
	sfx("laugh_child", 0.4)
	await narrate("A newborn's cry. The guards jerk awake — the doors are shut, the chains are on, everything as it was. They run to the king: \"Devakī's child is born!\"")
	pose(g1, "idle")
	var ks := actor("kamsa", "door+1,0", {"face": -1, "expr": "angry"})
	await walk(ks, "cell+1.4,0.2", true)
	await narrate("Kaṁsa comes stumbling in with his hair wild and his eyes red, as if Death itself were waiting for him in that little room.")
	pose(d, "kneel")
	await say(d, "Brother, please — she's only a girl! You've taken so many. Give me just this one, as a gift.", "cry")
	await say(ks, "Give her to me.", "angry")
	pose(ks, "hold")
	await narrate("He snatched the baby from his sister's arms, and swung her toward the stone floor —")
	sfx("whoosh")
	flash(Color(1, 0.9, 0.8))
	pose(ks, "scared")
	var dg := actor("demigod", "cell+1.0,-0.4", {"name": "Goddess Durgā", "face": 1, "snap": false})
	dg.set_glow(true, Color(1, 0.7, 0.4))
	await appear(dg, 0.4)
	music("kirtan")
	await _rise(dg, 2.4, 2.0)
	await dg.grow(1.6, 1.2)
	fx("light", dg.head_position(), {"amount": 40})
	await narrate("— but she slipped out of his hands like a fish, and rose up, up, into the air: the goddess Durgā, with eight arms, each holding a weapon, in garlands and jewels, while singers of heaven praised her.")
	await say(dg, "You fool, Kaṁsa! What good would killing me do? The one who will end you is already born — somewhere else. Stop hurting innocent children.", "angry")
	sfx("conch")
	await vanish(dg, 1.0)
	expr(ks, "sad")
	pose(ks, "kneel")
	await narrate("Kaṁsa stood shaking. Then he did something no one expected. He unlocked the chains, fell at his sister's feet, and wept.")
	await say(ks, "I have been a monster. I killed your children for nothing. The gods lie too, it seems. Forgive me… if you can.", "cry")
	pose(d, "idle")
	await say(v, "We forgive you. It's thinking \"mine\" and \"his\" that makes people cruel and afraid. Go home, brother.", "calm")

	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	nani = actor("gopi_elder", "teller", {"state": "sit", "name": "Nānī", "face": "fire"})
	upa = actor("gopa_elder", "teller+1.6,0.2", {"state": "sit", "name": "Upananda", "face": "fire"})
	p = me("seat_front", {"state": "sit", "face": "fire"})
	await cam("fire", 6.0, 0.01)
	await ask(upa, "So, little one. Do you think the king is really sorry?", [
		{"text": "Yes — he cried. People don't cry for nothing.", "aff": {"gopi": 1}, "reply": "You have a kind heart. I wish his were as kind as yours.", "reply_expr": "sad"},
		{"text": "No. He'll change his mind again.", "aff": {"elders": 1}, "reply": "I'm afraid you're right. A man who weeps at night can change by the next night.", "reply_expr": "worried"},
		{"text": "It doesn't matter. The goddess said the One is already born!", "prema": 1, "reply": "…Yes. Yes, she did. Somewhere.", "reply_expr": "surprised"},
	])
	await say(upa, "And Kaṁsa has ministers, child. Not men — demons, with clever tongues.", "worried")

	# --- the ministers' council
	await scene("hall", {"vision": true, "time": "night", "music": "danger", "mood": "crimson"})
	ks = actor("kamsa", "throne", {"face": 1, "state": "sit"})
	var m1 := actor("soldier", "before_throne+-1.8,0.6", {"name": "Demon minister", "face": 1})
	var m2 := actor("soldier", "before_throne+1.8,0.6", {"name": "Demon minister", "face": -1})
	m1.set_tint(Color(0.75, 0.6, 0.85))
	m2.set_tint(Color(0.75, 0.6, 0.85))
	await cam("before_throne", 8.0, 0.01)
	await narrate("And the very next night, that is exactly what happened.")
	await say(m1, "Why worry, King? The gods run away at the twang of your bowstring. Viṣṇu hides in the hearts of yogīs, Śiva sits in the forest, Brahmā is busy meditating.", "mischief")
	await say(m2, "But an enemy left alone is like a disease left alone — it grows. We say: every baby born in your lands these last ten days… finish them.", "angry")
	await say(m1, "And Viṣṇu lives wherever there are cows, priests, sacrifices and saintly people. Trouble them all, and you starve Him out.", "mischief")
	await say(ks, "So be it. Go. Do as you please.", "angry")
	await narrate("So Kaṁsa's demons spread out across the land like a shadow. But whoever torments saintly people only steals from himself — his own long life, his beauty, his good name, and all his good fortune.")
	await vanish(m1, 0.6)
	await vanish(m2, 0.6)

	# --- dawn in Gokula
	await scene("gokula", {"time": "dawn", "music": "story", "mood": "sorrow"})
	upa = actor("gopa_elder", "pen_gate+-1.6,0.4", {"name": "Upananda", "face": -1})
	var sri := actor("sridama", "yard_right+1,1", {"scale": 0.85})
	p = me("courtyard+3,1.5")
	await cam("cowshed", 9.0, 0.01)
	await say(upa, "Everyone! Bring the calves in and close the gate. Nobody wanders today. Kaṁsa's people will be looking for babies.", "worried")
	await say(sri, "{name}, quick — the little ones have run off toward the trees!", "worried")
	var r := await play_game("herd", {"animal": "calf", "count": 4, "pen": "pen_gate", "objective": "Lead the calves safely into the pen"})
	if r.won:
		await say(upa, "All in. Good. Good. We'll keep Gokula's little ones safe, every one.", "calm")
		affinity("cows", 1)
	else:
		await say(upa, "I'll fetch the last one. You did your best — now stay close to home.", "calm")

	# --- a cry of joy
	music("")
	await wait(0.6)
	sfx("laugh_child", 0.6)
	var g := actor("gopi_b", "door+1,0.6", {"face": 1})
	await walk(g, "courtyard+1,0.6", true)
	sfx("conch")
	music("vraja_morning")
	mood("gold")
	await say(g, "Wake up! Everybody, wake up! Yaśodā has a son! Nanda Bābā has a SON!", "bliss")
	expr(upa, "surprised")
	await say(upa, "A son? At Nanda's age? Oh — oh, my brother! Hari be praised!", "bliss")
	emote(upa, "love")
	await ask("", "All around you, doors fly open. People are laughing and crying at once.", [
		{"text": "Run to Nanda Bābā's house!", "aff": {"sakha": 1}},
		{"text": "Hug old Upananda.", "aff": {"elders": 1}},
		{"text": "Run to tell the cows first.", "aff": {"cows": 1}},
	])
	if flag("birth_secret"):
		await think("A baby, born last night, in Nanda Bābā's house… That's what I saw. That's the secret.")
	await narrate("Only an hour ago the elders were afraid. Now the whole of Gokula is running toward one house — and the sun comes up as if it, too, had heard the news.")
	await time("morning", 2.0)
	remember("The baby girl slipped out of the cruel king's hands and became a goddess in the sky. That same dawn, Gokula heard a baby cry.")
	await close_card()
