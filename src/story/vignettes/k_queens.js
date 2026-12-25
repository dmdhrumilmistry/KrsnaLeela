// src/story/vignettes/k_queens.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The gopīs are curious about the queens of Dvārakā. Lalitā wants your honest opinion.
import Kit from './_kit.js';

export const META = {
  title: 'The queens of Dvārakā',
  spot: 'gopis',
  era: ['kurukshetra'],
  from: 83,
  to: 84,
  repeat: false,
};

export default class KQueens extends Kit {
  async play() {
    const gp = this.cast.gopi_a;
    await this.begin(gp);
    this.rename(gp, 'Lalitā');
    const g2 = this.extra('gopi_b', this.near(gp, 1.3, -0.4), { name: 'Viśākhā', face: gp });
    await this.say(g2, '{name}, did you see them? Rukmiṇī, Satyabhāmā, all the queens - sitting with Draupadī, telling how each of them came to marry Him.', 'surprised');
    await this.say(gp, 'Rukmiṇī wrote Him a letter, they say, and He came on His chariot and carried her off in front of all the kings.', 'calm');
    const c = await this.ask(gp, 'What did you think of them?', [
      { text: "They're kind. And they love Him very much.", aff: { gopi: 1 }, prema: 1, reply: "…Yes. They do. I could see it. Then we're all one family, in a strange way.", reply_expr: 'smile' },
      { text: 'They have palaces. You have the kadamba tree.', aff: { forest: 1 }, reply: 'Ha! And He came to the kadamba tree every single day. Let them keep their palaces.', reply_expr: 'mischief' },
      { text: 'They kept asking about you. About Vraja.', prema: 1, reply: 'About us? …What could a queen want to know about cowherd girls?', reply_expr: 'surprised' },
    ]);
    if (c === 2) {
      await this.say(g2, 'Maybe they\'ve heard Him talk in His sleep. "Vraja… Vraja…" Ha!', 'mischief');
    }
    await this.quiz(gp, 'And do you know what the first queen, Rukmiṇī, did to call Him to her?', ['She sent Him a secret letter with a brāhmaṇa', 'She played a flute', 'She waited at the gate'], 0, 'A letter! Brave girl. We never needed letters. We had the flute.', 'She sent a letter, with a brāhmaṇa messenger. We never needed letters - we had His flute.');
    await this.say(gp, "Let's go and sit with them this evening. Love is love, whether it lives in a palace or a cowshed.", 'bliss');
    await this.leave();
  }
}
