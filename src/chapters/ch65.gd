extends Leela
## SB 10.65 — Balarāma visits Vṛndāvana.
## Read: https://vedabase.io/en/library/sb/10/65/

const INFO := {
	"remembrance": "Dāū Bhaiyā came home, and Vraja remembered how to laugh. Even the river bowed to His plough.",
}


func play() -> void:
	await open_card("A tall man in blue silk is walking up the road to Vraja, and the cows have started to run.")
	await scene("gokula", {"time": "morning", "music": "vraja_morning", "mood": "warm"})
	var y := actor("yasoda", "door+0,0.8")
	var n := actor("nanda", "courtyard+1.5,0.5")
	var ro := actor("rohini", "door+1.5,0.8")
	var s := actor("sridama", "courtyard+3,1.6")
	var g := actor("gopi_a", "neighbour+0,1")
	var p := me("path_east+-2,0")
	await cam(p, 8.0, 0.01)
	await narrate("It is early spring in Vṛndāvana. Months have turned into years since Kṛṣṇa left. Then one morning, at the edge of the village, {name} sees a man walking: very tall, very fair, in a blue silk cloth, with a plough on His shoulder, and a smile as broad as the road.")
	var b := actor("balarama_prince", "path_east+4,0", {"name": "Balarāma"})
	await say(b, "Is no one going to say hello to the oldest brother?", "happy")
	emote(p, "!")
	sfx("cow_moo")
	await say(s, "Dāū Bhaiyā! It's Dāū Bhaiyā!", "happy")
	await walk(b, "path_east+0,0.8")
	var c := await ask("", "Balarāma is walking up the road toward you. What do you do?", [
		{"text": "Run to Him and jump into His arms.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Run to tell Mother Yaśodā.", "aff": {"elders": 1}},
		{"text": "Stand and wave. You cannot quite believe it.", "aff": {"gopi": 1}},
	])
	if c == 0:
		go(p, b.global_position + Vector3(0, 0, 0.8), true)
		pose(p, "hug")
	await wait(0.6)
	await narrate("The whole village runs. Nanda, who knows Balarāma's steps in the dust from far away, hurries out. Yaśodā, who was churning curd, drops the rope.")
	await walk_all([[b, "courtyard+-0.5,1.5"], [n, "courtyard+0.8,1.4"], [y, "courtyard+-1.8,1.4"]])
	await say(n, "Rāma! Rāma, my son! You have come!", "cry")
	await say(b, "Bābā. Mā. My dear father, my dear mother. I've come home.", "cry")
	await narrate("Balarāma bows to the elder cowherds and is embraced by the young ones. He touches the feet of Nanda and Yaśodā. They sit Him on a seat, wash His feet, bring Him cold water, and weep for joy; then ask Him, one after another, the same question.")
	await say(y, "Rāma, tell me: is my Kṛṣṇa well? Does He remember us? Does He sleep at night, or does He stay awake, like us?", "cry")
	var q := await ask(b, "What shall I tell her, {name}? You tell me. What does she most need to hear?", [
		{"text": "That Kṛṣṇa speaks of her every day.", "aff": {"elders": 1}, "prema": 1, "reply": "Yes. That's the truth. I will say it.", "reply_expr": "smile"},
		{"text": "That He is well and eats enough.", "aff": {"cows": 1}, "reply": "A mother's questions! He is, He does.", "reply_expr": "smile"},
		{"text": "That He promised to come, and He will.", "aff": {"sakha": 1}, "reply": "He did promise. I am here to remind Him. Or to remind you.", "reply_expr": "smile"},
	])
	await say(b, "Mā, He thinks of Vraja every day. Every day. He speaks of you in His sleep.", "smile")
	await say(y, "…In His sleep. Always the same boy.", "cry")
	await narrate("The gopīs, who have been waiting at their windows and doors since the dawn, come to the courtyard in twos and threes, their eyes red. They stand at the edge of the circle. They do not push forward. They only ask — and when they ask, the whole village falls quiet.")
	var gb := actor("gopi_b", "courtyard+3,2.4")
	var gc := actor("gopi_c", "courtyard+4,1.2")
	await say(g, "Balarāma, tell us true. Does Kṛṣṇa remember the village girls? Does He remember our fathers and mothers? Does He remember the nights by the river? Does He ever think of us, or has He forgotten?", "sad")
	await say(gb, "Is it true what they say, that the women of Dvārakā are very beautiful? That He has so many wives He cannot count?", "worried")
	await say(gc, "Does He ever mention us?", "sad")
	await narrate("Balarāma looks at the gopīs and for a moment He cannot answer. Then, gently, in a voice that does not seem like His own, He passes on every message Kṛṣṇa gave Him, and some He did not.")
	await say(b, "He does remember. He does not forget the dust of Vraja, or the voice of the flute. I have never heard Him say your names without His voice changing.", "cry")
	var d := await ask(b, "Some gopīs want to send something back. What should they give Me for Kṛṣṇa?", [
		{"text": "A garland of wildflowers from the forest.", "aff": {"gopi": 1}, "prema": 1, "reply": "I'll carry it close to My heart.", "reply_expr": "smile"},
		{"text": "A pot of fresh butter.", "aff": {"sakha": 1}, "reply": "He'll eat it before I can say whose it was!", "reply_expr": "happy", "cost": {"butter": 0}},
		{"text": "A peacock feather.", "aff": {"forest": 1}, "reply": "I know just where He will put it.", "reply_expr": "smile"},
	])
	if d == 2:
		keepsake("feather")
	await narrate("Balarāma stays in Vraja for two months. Every day He goes out with the cowherds and grazes the cows. He climbs the hill. He plays and wrestles with Śrīdāmā. He brings back the cheer of Gokula. In the spring nights the forest is full of sweet blossom scents, and the moon shines on the Yamunā. One of those nights, He walks by the river with the gopīs.")
	await scene("yamuna", {"time": "moonlit", "music": "rasa", "mood": "moon"})
	var bl := actor("balarama_prince", "bank+0,1", {"name": "Balarāma"})
	var g1 := actor("gopi_a", "bank+-2,1")
	var g2 := actor("gopi_b", "bank+2,1")
	var pl := me("bank+-1,2.4")
	await cam(bl, 9.0, 0.01)
	await narrate("The Yamunā glitters under the moon. The air is sweet, the water cool. Balarāma, who has been sipping the sweet vāruṇī that a hollow tree nearby sends down for Him, is happy, and a little more playful than usual. He turns to the river and calls.")
	await say(bl, "Yamunā! Come here! I want to bathe with the gopīs!", "happy")
	await wait(1.0)
	await narrate("The river does not come. She laughs a little, in ripples, but she does not move. She thinks the sweet drink has gone to His head.")
	await say(bl, "You disobey Me? Then I'll drag you with My plough.", "mischief")
	var r := await ask("", "The Yamunā is the gopīs' friend, and she is not coming. What does {name} do?", [
		{"text": "Whisper to the river: \"Please come. He means it.\"", "aff": {"forest": 1}, "prema": 1},
		{"text": "Warn Balarāma: \"She's only teasing!\"", "aff": {"sakha": 1}},
		{"text": "Stand back and watch.", "aff": {"gopi": 1}},
	])
	await narrate("Balarāma plants the tip of His plough at the bank and pulls. The ground cracks, and the river curves, runs sideways, follows Him in a long bend toward Him.")
	sfx("rumble")
	shake(0.4)
	var rm := await play_game("hold", {"title": "Steady the plough", "hint": "Hold the plough with Balarāma, keep the marker in the band!", "seconds": 8.0, "difficulty": 0.4, "icon": "aff_sakha"})
	fx("splash", "water", {"amount": 40, "radius": 3.0})
	sfx("splash")
	await narrate("The Yamunā, in the form of a river-goddess, rises from the water, trembling. She folds her hands. 'Dear Rāma, mighty-armed, I forgot Your power. Please let me go. I am Your servant.'")
	await say(bl, "Come then. You are forgiven.", "smile")
	await narrate("Balarāma sports in the water with the gopīs. When He climbs out, the Yamunā offers Him garments of blue silk, an ornament, a necklace of lotuses. He puts them on. And to this day, they say, the Yamunā follows a curving path, where Balarāma's plough once pulled her, the River of Vraja.")
	await say(bl, "{name}, thank you for being here. Whenever you see a bend in the river, remember. And when you see Kṛṣṇa, tell Him I miss Vraja, too.", "smile")
	remember("Balarāma came to Vraja. The gopīs asked Him if Kṛṣṇa remembered them. He said yes, and I believed Him. He pulled the Yamunā with His plough, and she bowed.")
	await close_card()
