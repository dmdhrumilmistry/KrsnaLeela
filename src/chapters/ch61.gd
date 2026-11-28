extends Leela
## SB 10.61 - Balarāma slays Rukmī.
## Read: https://vedabase.io/en/library/sb/10/61/

const INFO := {
	"remembrance": "Even a very large family can have one wedding go wrong, and a patient elder brother can lose his patience at last.",
}


func play() -> void:
	await open_card("Nanda reads a fourth letter, from a Dvārakā so full of children that Uddhava stopped counting.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	var n := actor("nanda", "teller", {"name": "Nanda"})
	var y := actor("yasoda", "seat_l")
	var s := actor("sridama", "seat_r")
	var g := actor("gopi_b", "seat_l2")
	var p := me("seat_front")
	await cam(n, 8.0, 0.01)
	await narrate("Nanda is no longer so quick at reading, but he reads this letter slowly, enjoying it. It begins with a count. Each of Kṛṣṇa's thousands of wives has ten sons; the sons have grown up, married, and had children of their own.")
	await say(y, "So many grandchildren! Does He know all their names?", "surprised")
	await say(n, "\"He knows every one. Today I will tell you of a wedding, and of a game of dice, and of Balarāma's anger.\"", "smile")
	var c := await ask(n, "Why do you think a wedding might go wrong, {name}?", [
		{"text": "Someone is rude.", "aff": {"elders": 1}, "prema": 1, "reply": "Yes, someone was.", "reply_expr": "smile"},
		{"text": "Someone cheats at a game.", "aff": {"sakha": 1}, "reply": "Ha! That's closer.", "reply_expr": "happy"},
		{"text": "Someone doesn't get invited.", "aff": {"gopi": 1}, "reply": "Not this time.", "reply_expr": "smile"},
	])
	await scene("hall", {"vision": true, "time": "afternoon", "music": "story", "mood": "gold"})
	var bl := actor("balarama_prince", "before_throne+0,1")
	var kk := actor("krsna_prince", "right+0,1.5")
	var rm := actor("sisupala", "left+0,1.5", {"name": "Rukmī"})
	var an := actor("sudama", "center+0,1.5", {"name": "Aniruddha"})
	await cam("center", 10.0, 0.01)
	await narrate("Rukmī, Rukmiṇī's elder brother, once had his head shaved, half-bald, by Kṛṣṇa. He still lives in anger, but he has a lovely granddaughter, Rocanā, and he now gives her in marriage to Aniruddha, Kṛṣṇa's grandson (his own daughter had already chosen Aniruddha's father, Pradyumna). Kṛṣṇa and Balarāma go to the wedding in Bhojakaṭa, with all the Yadu family.")
	await say(rm, "So the cowherd's clan has arrived. I hope they can sit properly at a king's table.", "angry")
	await narrate("After the wedding, the kings of Kaliṅga advise Rukmī: 'Challenge Balarāma to dice. He is weak at it, though He loves it.' Rukmī, who loves a quarrel, agrees.")
	var d := await ask("Nanda", "What would you do if challenged to dice by someone who has insulted you?", [
		{"text": "Refuse. It isn't a good game to play angry.", "aff": {"elders": 1}, "prema": 1, "reply": "Wise! Balarāma, alas, did not.", "reply_expr": "smile"},
		{"text": "Accept. Show him how it's done.", "aff": {"sakha": 1}, "reply": "Balarāma did, and began to win.", "reply_expr": "mischief"},
		{"text": "Ask someone neutral to watch.", "aff": {"forest": 1}, "reply": "That would have saved a lot of trouble.", "reply_expr": "smile"},
	])
	var r := await play_game("memory", {"title": "The dice game - match the pairs", "icons": ["keep_ball", "keep_bell", "keep_stone", "keep_lamp"], "seconds": 30})
	await narrate("Rukmī wins the first round, and the king of Kaliṅga laughs out loud at Balarāma. Balarāma wins the next, at a hundred thousand coins, but Rukmī cries that it was his by cheating. Balarāma wins again, at a hundred million in gold, and again Rukmī cries 'It was mine!' The kings of Kaliṅga laugh and say: 'Cowherds don't understand dice. They know only cows.'")
	await say(bl, "Rukmī, you cheat.", "angry")
	await say(rm, "A cowherd! Roaming in forests with cattle! What do you know of dice? Kings alone play it well.", "angry")
	await narrate("A voice from the sky says: 'Balarāma has won, fairly.' But Rukmī rejects even that. Balarāma's eyes turn red. His anger rises, and, as the sun at noon, His patience ends.")
	await narrate("He takes up a club. He strikes once. Rukmī, who had mocked and cheated, falls to the ground, and his life ends. The kings, afraid, flee. No one dares to follow.")
	await vanish(rm)
	await narrate("Kṛṣṇa, who was present, said nothing. He could not approve of the insult to His brother, nor of His brother's anger. He thought of Rukmiṇī, and was silent. Balarāma and the Yadus put Aniruddha and his bride in a chariot, and rode back to Dvārakā.")
	var q := await quiz("Nanda", "{name}, why did Kṛṣṇa not take a side?", ["He loved both His brother and His wife, and her brother had been the wrong one", "He was asleep", "He had left already"], 0,
		"Yes. It is hard to be the one who loves both parties of a quarrel.",
		"He loved both Balarāma and Rukmiṇī. Rukmiṇī's brother was the one at fault, but He could not rejoice.")
	await scene("firelight", {"time": "night", "music": "story", "mood": "fire"})
	n = actor("nanda", "teller", {"name": "Nanda"})
	y = actor("yasoda", "seat_l")
	s = actor("sridama", "seat_r")
	p = me("seat_front")
	await say(s, "Dāū Bhaiyā has such a temper! I remember when He pulled the Yamunā with His plough.", "happy")
	await say(n, "He is the strongest of us. He has never learned how to be afraid. And for the same reason He has never learned how to forgive an insult.", "smile")
	await ask(n, "Do you think Balarāma was right?", [
		{"text": "Rukmī deserved it.", "aff": {"sakha": 1}, "reply": "Perhaps. But a quiet heart is a stronger one.", "reply_expr": "calm"},
		{"text": "He should have been more patient.", "aff": {"elders": 1}, "prema": 1, "reply": "Yes, even a hero must learn that.", "reply_expr": "smile"},
	])
	remember("Nanda read us the letter of Rukmī's dice game. Even Balarāma has a limit. Kṛṣṇa, who loves everyone, has none.")
	await close_card()
