extends Leela
## SB 10.56 — The Syamantaka jewel.
## Read: https://vedabase.io/en/library/sb/10/56/

const INFO := {
	"remembrance": "Kṛṣṇa was falsely accused of theft. He went into a bear's cave to clear His name, and came out with a jewel and a bride.",
}


func play() -> void:
	await open_card("Ghee-Uncle returns with a bag full of pebbles, and a game: \"Who stole the jewel?\"")
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	var gp := actor("gopa_elder", "courtyard", {"name": "Ghee-Uncle", "state": "sit"})
	var s := actor("sridama", "courtyard+2,1")
	var st := actor("stoka", "courtyard+3,1.4")
	var g := actor("gopi_b", "courtyard+-2,1")
	var p := me("courtyard+0,2")
	await cam(gp, 8.0, 0.01)
	await narrate("Ghee-Uncle has been back to Dvārakā, and has some gossip he can't wait to tell. He drops a pebble on the ground, then another. 'Do you know,' he says, 'that Kṛṣṇa was once called a thief?'")
	await say(s, "Kṛṣṇa a thief? Of course He is! Butter!", "laugh")
	await say(gp, "Ha, yes — but this time He did not do it. A man in Dvārakā said He stole a jewel. And the whole thing is a story, so listen.", "mischief")
	var c := await ask(gp, "What do you think a jewel as bright as the sun does to the person who owns it?", [
		{"text": "Makes them rich and happy.", "aff": {"elders": 1}, "reply": "Not always. It makes them nervous.", "reply_expr": "smile"},
		{"text": "Makes everyone jealous.", "aff": {"sakha": 1}, "prema": 1, "reply": "Right! Jealousy is the usual price of a gem.", "reply_expr": "happy"},
		{"text": "Makes you want to give it away.", "aff": {"forest": 1}, "reply": "Only in saints' stories. Most men just want to keep it.", "reply_expr": "smile"},
	])
	await scene("dvaraka", {"vision": true, "time": "noon", "music": "dvaraka", "mood": "gold"})
	var sa := actor("king", "shop+0,1", {"name": "Satrājit"})
	var k := actor("krsna_prince", "center+0,1.5")
	await cam("center", 10.0, 0.01)
	await narrate("A man named Satrājit worshipped the Sun, and the Sun was so pleased that he gave Satrājit a jewel, the Syamantaka, which shone like a second sun and gave eight loads of gold every day. When Satrājit walked into Dvārakā wearing it, the townspeople thought the Sun himself had come.")
	await say(k, "Satrājit, give this jewel to King Ugrasena. It could help the whole city.", "smile")
	await say(sa, "No. It is mine.", "angry")
	await narrate("Kṛṣṇa did not push. But Satrājit's younger brother Prasena put on the jewel and rode into the forest to hunt. In the forest, a lion killed him and took the jewel. And then a bear named Jāmbavān killed the lion and took the jewel to play with.")
	await narrate("When Prasena didn't come back, the people whispered: 'Kṛṣṇa wanted that jewel. He must have killed Prasena.' The rumour reached Kṛṣṇa's ears, and He was not happy.")
	await say(k, "I will clear My name. I'll find the truth.", "calm")
	var d := await ask("Ghee-Uncle", "How would you find a stolen jewel in a forest?", [
		{"text": "Follow the footprints.", "aff": {"forest": 1}, "prema": 1, "reply": "That is exactly what Kṛṣṇa did!", "reply_expr": "happy"},
		{"text": "Ask the animals.", "aff": {"cows": 1}, "reply": "Nice. Kṛṣṇa is good at that too.", "reply_expr": "smile"},
		{"text": "Call the town to search.", "aff": {"elders": 1}, "reply": "He took the townspeople along, yes, and they got scared and left.", "reply_expr": "smile"},
	])
	await scene("forest", {"vision": true, "time": "morning", "music": "forest", "mood": "teal"})
	var kk := actor("krsna_prince", "center+0,1.5")
	await cam("center", 10.0, 0.01)
	await narrate("Kṛṣṇa walks into the forest with some Dvārakā citizens. They find Prasena's body, and the dead horse. Further on, they find a dead lion. And there, in the lion's tracks, are the clawed footprints of a bear.")
	var r := await play_game("gather", {"label": "clue", "icon": "keep_jewel", "count": 4, "objective": "Follow the trail: find 4 clues in the forest",
		"spots": ["clearing+0,1", "left+0,0", "right+0,0", "back+0,0"]})
	await say(kk, "You've the eyes of a tracker, {name}. The bear's tracks lead to this cave. Wait for Me outside.", "smile")
	await scene("cave", {"vision": true, "time": "noon", "music": "danger", "mood": "violet"})
	var jb := actor("jambavan", "back+0,0", {"name": "Jāmbavān", "scale": 1.4})
	var kc := actor("krsna_prince", "front+0,0")
	await cam("center", 9.0, 0.01)
	await narrate("The cave is dark and winding. At the end, in the light of a single lamp, a nurse is rocking a baby: the child plays with the jewel. The nurse sees Kṛṣṇa and cries out in fear. Jāmbavān, the king of the bears, rushes out in a rage.")
	await say(jb, "Who are you, entering my cave?", "angry")
	await narrate("The fight lasts twenty-eight days. They strike each other with fists and trees and stones, and the sound rings off the cave walls. The people waiting outside, hearing nothing for twelve days, give up and go home, saying Kṛṣṇa has died.")
	var h := await play_game("rhythm", {"title": "The great duel", "hint": "Strike with the Lord!", "music": "battle", "beats": 24, "icon": "aff_sakha", "lanes": 2})
	await narrate("Jāmbavān grows weaker, and finally, bruised, folds his hands. 'You are no ordinary man. You must be my Lord Rāma, from long ago, who built the bridge to Laṅkā, and who gave me a boon: a fight with Him, one day.'")
	await say(jb, "My Lord! I knew it! The same Lord who killed Rāvaṇa — I have been waiting for this fight for ages.", "bliss")
	await say(kc, "I came for the jewel, to clear My name. Jāmbavān, I want nothing else.", "smile")
	await say(jb, "I will give the jewel, and something more: my daughter, Jāmbavatī.", "bliss")
	keepsake("jewel")
	flash(Color(1, 0.9, 0.5))
	await narrate("Kṛṣṇa takes the jewel, and Jāmbavatī, and returns to Dvārakā. The townspeople, who thought He was dead, shout with joy.")
	await scene("hall", {"vision": true, "time": "afternoon", "music": "story", "mood": "gold"})
	var sa2 := actor("king", "before_throne+0,1", {"name": "Satrājit"})
	var sb := actor("satyabhama", "left+0,1.5", {"name": "Satyabhāmā"})
	var k3 := actor("krsna_prince", "center+1,1.5")
	await cam("center", 9.0, 0.01)
	await say(k3, "Satrājit, here is your jewel. I did not take it. Here is the whole story.", "smile")
	await say(sa2, "What have I done? I accused the Lord of the world. Please forgive me. Take the jewel, and take my daughter, Satyabhāmā.", "cry")
	await say(k3, "I'll take your daughter, Satrājit. But keep the jewel. You are the sun-worshipper, and it suits you better than Me.", "smile")
	await scene("gokula", {"time": "afternoon", "music": "vraja_day", "mood": "warm"})
	gp = actor("gopa_elder", "courtyard", {"name": "Ghee-Uncle", "state": "sit"})
	s = actor("sridama", "courtyard+2,1")
	p = me("courtyard+0,2")
	await say(s, "And all because someone said He took it. Kṛṣṇa never took anything that wasn't given with love!", "angry")
	await say(gp, "Except butter. And clothes. And hearts.", "mischief")
	var q := await quiz(gp, "{name}, what did Jāmbavān say about the fight, when it was done?", ["That he'd waited for it since Lord Rāma's time", "That he wanted a rematch", "That Kṛṣṇa cheated"], 0,
		"Yes. Rāma and Kṛṣṇa are the same Lord.",
		"He said he knew his Lord, Rāma of old, in Kṛṣṇa's form, and had been waiting.")
	remember("Ghee-Uncle told us the story of the Syamantaka jewel, and I helped follow the trail. Kṛṣṇa was falsely accused, and He answered by going into a bear's cave.")
	await close_card()
