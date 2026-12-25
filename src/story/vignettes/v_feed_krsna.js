// src/story/vignettes/v_feed_krsna.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Help Mother Yaśodā fill Kṛṣṇa's plate - and get Him to actually eat it.
import Kit from './_kit.js';

export const META = { title: 'Feed Kṛṣṇa', spot: 'yasoda', era: ['vrindavan'], from: 12, to: 39, repeat: false };

export default class VFeedKrsna extends Kit {
  async play() {
    const y = this.cast.yasoda;
    const k = this.krsna;
    await this.begin(y);
    this.pose(y, 'idle');
    await this.say(y, "{name}, help me fill Lālā's plate. He's grown so thin running after those calves - look at His little arms!", 'worried');
    await this.think('His arms look perfectly fine to me. But I would never say so to Mother Yaśodā.');
    const r = await this.play_game('offer', { title: "Fill Kṛṣṇa's plate", need: 3, items: [
      { icon: 'item_butter', name: 'Fresh butter', good: true },
      { icon: 'keep_sweet', name: 'A laḍḍu', good: true },
      { icon: 'keep_rice', name: 'Sweet rice', good: true },
      { icon: 'keep_stone', name: 'A pebble', good: false },
      { icon: 'item_flower', name: 'A marigold', good: false },
      { icon: 'keep_horn', name: "Nanda's horn", good: false },
    ] });
    if ((r.score ?? 1.0) >= 0.8) {
      await this.say(y, 'Perfect! You know exactly what He likes.', 'happy');
      this.affinity('elders', 1);
    } else {
      await this.say(y, "A pebble?! {name}! …Well, He'd probably eat that too, if you told Him it was stolen.", 'mischief');
    }
    await this.walk(k, this.near(y, 1.0, 0.7));
    this.face(k, y);
    this.pose(k, 'sit');
    await this.say(k, 'Not hungry.', 'calm');
    await this.say(y, 'Not hungry! After a whole morning in the forest? {name}, help me.', 'worried');
    const c = await this.ask('', 'How will you get Him to eat?', [
      { text: '"Here comes a bee, looking for the lotus…" (Feed Him a bite.)', prema: 1 },
      { text: 'Pretend to eat it yourself - very slowly, with great delight.', aff: { sakha: 1 } },
      { text: '"Balarāma already ate two plates."', aff: { elders: 1 } },
    ]);
    switch (c) {
      case 0: {
        this.expr(k, 'happy');
        await this.narrate('The bee buzzes, circles, and lands. His mouth opens like a flower. He laughs with His mouth full.');
        break;
      }
      case 1: {
        this.expr(k, 'surprised');
        await this.say(k, "Hey! That's My laḍḍu!", 'surprised');
        await this.narrate('The plate is empty in moments.');
        break;
      }
      case 2: {
        await this.say(k, "Two?! Then I'll eat three.", 'mischief');
        break;
      }
    }
    this.emote(k, 'butter');
    await this.say(y, 'Every day the same play, and every day I fall for it. Thank you, child.', 'bliss');
    await this.say(k, "{name}, you eat too. I won't finish unless you do.", 'smile');
    this.item('butter', 1);
    this.pose(k, 'idle');
    this.pose(y, 'churn');
    await this.leave();
  }
}
