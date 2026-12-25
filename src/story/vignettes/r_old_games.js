// src/story/vignettes/r_old_games.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Hide-and-seek, the old way - and Śrīdāmā asks, "What would Kṛṣṇa have said?"
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = {
  title: 'The old games',
  spot: 'sakhas',
  era: ['viraha', 'remembrance'],
  from: 48,
  to: 90,
  repeat: true,
};
const SAYINGS = [
  [
    'When someone was too slow to find Him',
    ['"I was right here the whole time! Behind your back!"', '"Give up and I\'ll give you butter."', '"I\'m not hiding. I\'m resting."'],
  ],
  [
    'When Śrīdāmā dropped the ball in the river',
    ['"Never mind - the Yamunā wanted to play too."', '"Go and get it, slowpoke!"', '"Balarāma will fetch it."'],
  ],
  [
    'When a calf ran off during lunch',
    ['"Keep eating, I\'ll bring them all back."', '"Calves first, lunch later."', '"Everyone, find a calf!"'],
  ],
];

export default class ROldGames extends Kit {
  async play() {
    const s = this.cast.sridama;
    await this.begin(s);
    await this.say(s, "{name}, let's play hide-and-seek. Like before. I'll hide - you seek. No peeking!", 'smile');
    const hints = ['You hear someone trying very hard not to sneeze.', 'A calf is staring at a bush, very interested.', "Somebody's dhoti is sticking out from behind a post."];
    const r = await this.seek_game(s, { spots: ['cowshed+-2.2,1.2', 'cart+0.9,0.4', 'twin_trees+0.6,-1.2', 'neighbour2+-1.4,0.8'], objective: 'Find Śrīdāmā', hint_lines: hints });
    await this.say(s, 'Found me! You were always good at this.', 'happy');
    const i = gd.randi() % SAYINGS.length;
    const item_ = SAYINGS[i];
    const opts = item_[1].slice();
    const c = await this.ask(s, `${item_[0]} - what would Kṛṣṇa have said? Do you remember?`, opts);
    if (c === 0) {
      await this.say(s, 'Yes! Exactly that! You even said it in His voice.', 'bliss');
      this.prema(1);
    } else {
      await this.say(s, `Ha! Maybe. But I think He'd have said ${opts[0]}`, 'smile');
    }
    await this.say(s, "Whenever we play, I feel Him peeking. He always peeked. And then said He didn't.", 'smile');
    await this.ask(s, 'Again tomorrow?', [
      { text: 'Every day. For Him.', aff: { sakha: 1 }, prema: 1 },
      { text: 'Every day - and next time I hide.', aff: { sakha: 1 } },
    ]);
    await this.leave();
  }
}
