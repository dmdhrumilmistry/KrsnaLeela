// src/story/vignettes/r_uddhava_tour.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Uddhava, Kṛṣṇa's friend from Mathurā, wants to see where Kṛṣṇa played. Show him.
import Kit from './_kit.js';

export const META = { title: 'Show Uddhava around', spot: 'sakhas', era: ['uddhava'], from: 47, to: 47, repeat: false };

export default class RUddhavaTour extends Kit {
  async play() {
    const s = this.cast.sridama;
    await this.begin(s);
    const u = this.extra('uddhava', this.near(s, 1.6, -0.6), { name: 'Uddhava', face: s });
    await this.say(s, "{name}, this is Uddhava - Kṛṣṇa's friend from Mathurā. He looks like Him, a bit, doesn't he? Same kind of yellow cloth.", 'smile');
    await this.say(u, "I came with a message, but I think I've learned more than I've taught. Will you show me where He played?", 'calm');
    const spots = {
      mortar: { at: 'mortar+0.6,0.8', label: 'Show him the mortar', icon: 'keep_rope' },
      cowshed: { at: 'cowshed+-2,1.2', label: 'Show him the cowshed', icon: 'aff_cows' },
      trees: { at: 'twin_trees+-1.4,0.6', label: 'Show him the twin trees', icon: 'aff_forest' },
    };
    await this.explore_all("Show Uddhava the places of Kṛṣṇa's play", spots, (...a) => this._show(...a, u));
    await this.walk(u, this.near(this.player, 1.2, 0.2));
    this.face(u, this.player);
    await this.say(u, "In Mathurā, they call Him the Lord of the Yadus. Kings bow to Him. But here - here He's the boy who steals butter and gets tied to mortars.", 'bliss');
    await this.ask(u, 'Which do you think He likes better?', [
      { text: 'Being the boy. Definitely the boy.', prema: 1, reply: 'I think so too. I saw His face when He spoke of you all. No king has ever made Him look like that.', reply_expr: 'bliss' },
      { text: "He's both. He doesn't have to choose.", aff: { elders: 1 }, reply: 'Wise words, little cowherd. He is both. But His heart lives here.', reply_expr: 'smile' },
    ]);
    await this.say(u, "I'd like to be born again as a blade of grass in Vṛndāvana, so the gopīs and cowherds would walk on me. Is that a strange wish?", 'calm');
    await this.say(s, 'Very strange. But nice.', 'smile');
    await this.leave();
  }

  async _show(id, u) {
    this.go(u, this.near(this.player, 1.2, 0.2));
    switch (id) {
      case 'mortar': {
        await this.say('me', "This is where Mother Yaśodā tied Him. Every rope in the village was two fingers too short - until it wasn't.");
        await this.say(u, "The one who can't be bound by anything, bound by love…", 'bliss');
        break;
      }
      case 'cowshed': {
        await this.say('me', "This is where He'd come every morning to wake the calves. And every evening, after counting them home.");
        await this.say(u, "And the cows - they're still looking toward the Mathurā road. Even now.", 'sad');
        break;
      }
      case 'trees': {
        await this.say('me', 'There were two great arjuna trees in Gokula. He dragged the mortar between them and they crashed down, and two shining people came out of them.');
        await this.say(u, "And now there are trees here too, and you call them the twin trees. You've brought your memories with you.", 'smile');
        break;
      }
    }
  }
}
