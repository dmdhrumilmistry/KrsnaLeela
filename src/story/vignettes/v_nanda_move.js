// src/story/vignettes/v_nanda_move.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Nanda remembers the day all Gokula packed its carts and moved to Vṛndāvana.
import Kit from './_kit.js';

export const META = {
  title: 'Why we came to Vṛndāvana',
  spot: 'elders',
  era: ['vrindavan'],
  from: 12,
  to: 23,
  repeat: false,
};

export default class VNandaMove extends Kit {
  async play() {
    const n = this.cast.nanda;
    await this.begin(n, 1.2, 0.7);
    this.pose(n, 'sit');
    this.pose(this.player, 'sit');
    await this.say(n, "Do you miss Gokula, {name}? Sometimes I wake up and reach for my old door, and it isn't there.", 'calm');
    await this.say(n, 'But after the whirlwind, and the cart, and those two great trees crashing down beside my son - my brother Upananda said: enough. We go somewhere safer.', 'worried');
    await this.quiz(n, 'Do you remember why Upananda chose Vṛndāvana?', ['Fresh grass, hills, and the Yamunā - good for the cows', 'It was close to Mathurā', 'Kaṁsa ordered us to go'], 0, "Exactly. Grass for the cows, a hill for shade, a river to drink. A cowherd's heaven.", 'No, no - the grass, the hill and the river. Everything the cows could wish for.');
    await this.say(n, 'All those carts! The women singing in the front, the cows lowing behind, the children waving from the top of the grain sacks…', 'bliss');
    const c = await this.ask(n, 'What do you remember most about the journey?', [
      { text: 'Riding on the cart with the baby calves.', aff: { cows: 1 } },
      { text: 'Kṛṣṇa and Balarāma laughing the whole way.', prema: 1 },
      { text: 'The mothers singing about Kṛṣṇa as we went.', aff: { gopi: 1 } },
      { text: 'Being scared to leave home.', aff: { elders: 1 } },
    ]);
    if (c === 3) {
      await this.say(n, 'Me too, child. Me too. But home is wherever He is. I learned that on the road.', 'bliss');
    } else {
      await this.say(n, "Yes… and when we arrived and saw the forest, His face - like He'd come home after a long, long time away.", 'bliss');
    }
    this.pose(n, 'idle');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
