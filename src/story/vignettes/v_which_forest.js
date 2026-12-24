// src/story/vignettes/v_which_forest.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa can't decide where to take the cows today. You decide - then count them out.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = {
  title: 'Where shall we graze?',
  spot: 'krsna',
  era: ['vrindavan'],
  from: 16,
  to: 39,
  repeat: true,
};

export default class VWhichForest extends Kit {
  async play() {
    const k = this.krsna;
    const b = this.cast.balarama;
    await this.begin(k);
    await this.say(k, "{name}! The cows are restless and I can't decide. Dādā wants one forest, Subala wants another, and Śrīdāmā wants whichever one has the most fruit.", 'smile');
    const c = await this.ask(k, 'Where shall we take the herd today?', [
      { text: 'Bhāṇḍīravana - the giant banyan, perfect for games.', aff: { sakha: 1 } },
      { text: 'Kāmyavana - all those little lakes for the cows to drink.', aff: { cows: 1 } },
      { text: 'Tālavana - now the palm grove is safe, the fruit is ours!', aff: { forest: 1 } },
      { text: 'The slopes of Govardhana - the sweetest grass in Vraja.', prema: 1 },
    ]);
    switch (c) {
      case 0: {
        await this.say(k, "Bhāṇḍīra! Under that banyan there's room for every game ever invented. Losers carry winners on their backs!", 'happy');
        await this.say(b, 'Just make sure nobody strange joins the teams.', 'calm');
        break;
      }
      case 1: {
        await this.say(k, 'Kāmyavana. The cows will thank you - every lake there tastes different, and they want to try all of them.', 'smile');
        break;
      }
      case 2: {
        await this.say(k, 'Tālavana! Ever since Dādā shook out that donkey-demon, the palm fruits have been waiting for us. Mm. They smell like honey.', 'happy');
        await this.say(b, "I'll shake the trees again. Gently, this time.", 'mischief');
        break;
      }
      case 3: {
        await this.say(k, "Govardhana. He's the best of all of us who serve the cows - he gives them grass, and water, and caves to rest in. Good choice.", 'bliss');
        break;
      }
    }
    await this.say(k, "Now, before we go - Mother counts them back in every evening, so we have to count them out. Ready? Don't blink!", 'mischief');
    const r = await this.play_game('count', { animal: 'cow', total: 6 + gd.randi() % 4, question: 'How many cows went out to the pasture?' });
    if (r.correct ?? true) {
      await this.say(k, "Right! Not a single cow lost before we've even left. That's a good start.", 'happy');
      this.affinity('cows', 1);
    } else {
      await this.say(k, 'Hmm, I counted differently… but I may have counted one twice. She was very pretty.', 'mischief');
    }
    await this.ask(k, 'Will you walk with me at the front of the herd?', [
      { text: 'At the front, beside You.', prema: 1, reply: "Good. Then I'll have someone to talk to instead of the cows' tails.", reply_expr: 'happy' },
      { text: 'At the back, so no calf gets left behind.', aff: { cows: 1 }, reply: 'The most important place. The slowest calf is always the one who needs a friend.', reply_expr: 'smile' },
    ]);
    await this.leave();
  }
}
