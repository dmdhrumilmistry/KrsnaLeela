// src/story/vignettes/v_katyayani.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The month of Mārgaśīrṣa: the unmarried gopīs keep a vow to goddess Kātyāyanī. A secret.
import Kit from './_kit.js';

export const META = {
  title: "The gopīs' secret vow",
  spot: 'gopis',
  era: ['vrindavan'],
  from: 22,
  to: 22,
  repeat: false,
};

export default class VKatyayani extends Kit {
  async play() {
    const gp = this.cast.gopi_b;
    await this.begin(gp);
    this.rename(gp, 'Viśākhā');
    await this.narrate("It's the cold month of Mārgaśīrṣa. Every dawn, before anyone is awake, the young gopīs slip down to the Yamunā to bathe, singing.");
    if (this.gopi()) {
      await this.say(gp, "{name}! There you are. You're coming tomorrow? We bathe at dawn, then make the goddess Kātyāyanī out of river sand, and pray.", 'smile');
      await this.say(gp, 'We eat only plain rice and ghee all month. And we all ask for the same thing…', 'bliss');
      const c = await this.ask(gp, 'Will you keep the vow with us?', [
        { text: 'Yes. Every single dawn.', prema: 2, aff: { gopi: 1 } },
        { text: 'Yes - but how cold is the water?', aff: { gopi: 1 }, reply: "Freezing! You'll forget it the moment you start singing.", reply_expr: 'mischief' },
      ]);
      if (c === 0) {
        await this.say(gp, 'Then you\'ll pray with us: "O goddess, let the son of Nanda be our husband." Shh. Not a word to anyone.', 'bliss');
      }
    } else {
      await this.say(gp, "{name}… can you keep a secret? We need flowers and sandal paste for our worship at dawn, but we can't be seen carrying them.", 'worried');
      await this.say(gp, "Leave them under the kadamba tree by the bathing place. And don't tell - especially not your friend with the flute.", 'mischief');
    }
    const r = await this.play_game('offer', { title: 'Offerings for Kātyāyanī', need: 3, items: [
      { icon: 'item_flower', name: 'Fresh flowers', good: true },
      { icon: 'keep_lamp', name: 'A ghee lamp', good: true },
      { icon: 'lotus', name: 'A lotus', good: true },
      { icon: 'item_butter', name: 'A stolen butter ball', good: false },
      { icon: 'keep_horn', name: 'A cow horn', good: false },
    ] });
    if ((r.score ?? 1.0) >= 0.8) {
      await this.say(gp, 'Lovely. The goddess will be pleased.', 'smile');
    } else {
      await this.say(gp, "A stolen butter ball? {name}! …I suppose it would remind us of who we're praying for.", 'mischief');
    }
    const d = await this.ask(gp, 'Do you think He knows? About the vow?', [
      { text: "He knows everything. He's probably smiling right now.", prema: 1, reply: '…Then He knows how much we mean it.', reply_expr: 'bliss' },
      { text: 'Not from me. My lips are sealed.', aff: { gopi: 1 }, reply: 'Good. Let Him find out at the very end of the month.', reply_expr: 'smile' },
    ]);
    this.set_flag('katyayani_secret', true);
    await this.leave();
  }
}
