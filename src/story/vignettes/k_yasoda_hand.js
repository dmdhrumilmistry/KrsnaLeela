// src/story/vignettes/k_yasoda_hand.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// After all these years, Yaśodā has His hand again - and isn't letting go.
import Kit from './_kit.js';

export const META = {
  title: "Mother won't let go",
  spot: 'yasoda',
  era: ['kurukshetra'],
  from: 83,
  to: 84,
  repeat: false,
};

export default class KYasodaHand extends Kit {
  async play() {
    const y = this.cast.yasoda;
    const k = this.krsna;
    await this.begin(y);
    k.teleport(this.near(y, 3.5, -1.5));
    await this.walk(k, this.near(y, 1.0, 0.4));
    this.face(k, y);
    this.face(y, k);
    await this.narrate("Kṛṣṇa has slipped away from the kings again. He's sitting beside His mother, and she is holding His hand in both of hers, as if it might fly off.");
    await this.say(y, "{name}! Look - His hands are still soft. Kings' hands. But there's the little scar from the mortar rope. Do you see?", 'bliss');
    await this.say(k, "Mā, You'll wear out My hand. I have another one, you know. You could hold that one for a while.", 'mischief');
    await this.say(y, "Then I'll hold both. Hush.", 'bliss');
    const c = await this.ask(k, "{name}, help Me. She's been feeding Me since sunrise. Tell her I'm full.", [
      { text: '"He\'s full, Mother." (He\'s not.)', aff: { sakha: 1 }, reply: 'Traitor! …Thank you. …Is there more butter?', reply_expr: 'mischief' },
      { text: '"Feed Him more, Mother. He\'s thin."', aff: { elders: 1 }, reply: '{name}! You were supposed to be on My side!', reply_expr: 'surprised' },
      { text: '"Let her, Kṛṣṇa. She waited so long."', prema: 1, reply: "…You're right. I'll eat until she's tired of feeding Me. So - forever.", reply_expr: 'bliss' },
    ]);
    this.pose(y, 'hug');
    this.fx('hearts', y.head_position(), { amount: 10, once: true });
    await this.narrate('She pulls Him close, crown and all, the way she used to pull a dusty little boy into her lap.');
    await this.say(y, 'Every morning I churned butter, in case You came. Every single morning.', 'cry');
    await this.say(k, 'I know, Mā. I tasted every one.', 'calm');
    await this.think("I believe Him. I don't know how, but I believe Him completely.");
    this.prema(1);
    this.pose(y, 'idle');
    await this.leave();
  }
}
