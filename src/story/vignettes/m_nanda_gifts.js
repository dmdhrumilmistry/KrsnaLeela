// src/story/vignettes/m_nanda_gifts.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The cowherds brought tribute for the king's festival: pots of yogurt and ghee. Help Nanda count them.
import Kit from './_kit.js';

export const META = {
  title: 'Count the tribute pots',
  spot: 'elders',
  era: ['mathura'],
  from: 41,
  to: 44,
  repeat: false,
};

export default class MNandaGifts extends Kit {
  async play() {
    const n = this.cast.nanda;
    await this.begin(n);
    await this.say(n, '{name}, help me. The king expects his tribute - ghee, yogurt, milk-sweets - and the city men will count every pot twice.', 'calm');
    await this.play_game('gather', { label: 'pots', icon: 'keep_pot', count: 3, objective: 'Bring the tribute pots to Nanda', spots: ['shop+0.8,1.2', 'left+2,0.5', 'gate+2,0.8'] });
    await this.walk(this.player, this.near(n, 1.2, 0.6));
    this.face(this.player, n);
    await this.say(n, 'Good. All here. All the best of Vraja, for a king who never smiled at a cow in his life.', 'sad');
    const c = await this.ask(n, 'Should we have saved some for the children at home?', [
      { text: "We'll make more, Bābā. The cows will help.", aff: { cows: 1 }, reply: 'They always do. Good mothers, all of them.', reply_expr: 'smile' },
      { text: 'I hid one small pot of butter. For Kṛṣṇa.', aff: { sakha: 1 }, prema: 1, reply: "…Ha! Good. Good. Keep it hidden. Don't tell the tax men.", reply_expr: 'happy' },
      { text: "It's right to pay what we owe.", aff: { elders: 1 }, reply: 'Yes. A cowherd keeps his word, even to a bad king.', reply_expr: 'calm' },
    ]);
    if (c === 1) {
      this.item('butter', 1);
    }
    await this.narrate('A city merchant walks past and wrinkles his nose at the smell of the cows. Nanda straightens up very tall, and looks at him until he hurries away.');
    await this.say(n, "These city people. They don't know that everything good in the world comes from a cow and a cowherd.", 'mischief');
    await this.leave();
  }
}
