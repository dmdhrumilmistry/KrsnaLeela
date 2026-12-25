// src/story/vignettes/m_city.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Śrīdāmā dares you to explore the great city of Mathurā. What will you bring back?
import Kit from './_kit.js';

export const META = { title: 'Explore the city', spot: 'sakhas', era: ['mathura'], from: 42, to: 44, repeat: false };

export default class MCity extends Kit {
  async play() {
    const s = this.cast.sridama;
    await this.begin(s);
    await this.say(s, "{name}! Look at it - walls taller than Govardhana, gates of gold, and everyone wearing shoes. Shoes! Let's look around.", 'happy');
    await this.say(s, "We'll stay together. If we get lost, moo, and I'll moo back.", 'mischief');
    const spots = {
      sweets: { at: 'shop+0.6,1.4', label: 'A sweet shop', icon: 'keep_sweet' },
      garlands: { at: 'shop2+-0.6,1.4', label: 'A garland seller', icon: 'item_flower' },
      palace: { at: 'palace+-2.5,2.5', label: 'The palace gates', icon: 'question' },
    };
    await this.explore_all('Explore Mathurā with Śrīdāmā', spots, this._visit.bind(this));
    await this.walk(s, this.near(this.player, 1.0, 0.2));
    this.face(s, this.player);
    await this.ask(s, 'Well? Do you like the city?', [
      { text: "It's grand. But it doesn't smell of cows.", aff: { cows: 1 }, reply: 'Exactly! How do they live without cows?', reply_expr: 'happy' },
      { text: "I'd like it if Kṛṣṇa were walking with us.", prema: 1, reply: "Everything's better when He's walking with us.", reply_expr: 'sad' },
    ]);
    await this.leave();
  }

  async _visit(id) {
    const s = this.cast.sridama;
    switch (id) {
      case 'sweets': {
        await this.narrate('Towers of laḍḍus, golden and round, stacked higher than your head. The shopkeeper eyes your dusty feet.');
        const c = await this.ask('', "The shopkeeper says he'll trade one laḍḍu for a lump of fresh Vraja butter.", [
          { text: 'Trade - and save the laḍḍu for Kṛṣṇa.', cost: { butter: 1 }, prema: 1 },
          { text: "No thanks. Mother Yaśodā's sweets are better.", aff: { elders: 1 } },
        ]);
        if (c === 0) {
          this.set_flag('saved_laddu', true);
          await this.think("I'll keep it wrapped in a leaf until I see Him.");
        }
        break;
      }
      case 'garlands': {
        await this.narrate('A garland seller is threading jasmine at astonishing speed. He tells you, glowing, that two cowherd boys came by and he gave them his best garlands - and they blessed him.');
        await this.say(s, "Two cowherd boys! That's them! Even here, everyone loves them in one minute flat.", 'happy');
        this.affinity('sakha', 1);
        break;
      }
      case 'palace': {
        await this.narrate('Guards with spears, and walls so high the sun goes behind them early. Somewhere inside is the king who sent all the demons to Vraja.');
        await this.say(s, "I don't like it here. Let's go back to the carts.", 'worried');
        break;
      }
    }
  }
}
