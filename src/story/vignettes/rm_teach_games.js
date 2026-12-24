// src/story/vignettes/rm_teach_games.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Years later. The little ones of Vraja want to play the old games - and now YOU ask the riddles.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = {
  title: 'Teach the little ones',
  spot: 'sakhas',
  era: ['remembrance'],
  from: 85,
  to: 90,
  repeat: true,
};
const RIDDLES = [
  ['"I have a hundred eyes, and not one of them can see. I ride on Somebody\'s head. What am I?"', 'A peacock feather!'],
  ['"I\'m hollow and full of holes, but kiss me and I sing. What am I?"', 'A flute!'],
  ['"I\'m made of clay, I wear a rope necklace, I hang from the ceiling - and a certain boy still finds me."', 'A butter pot!'],
  ['"Who is the thief the whole village chases - and when they catch Him, they feed Him more?"', 'Kṛṣṇa!'],
];

export default class RmTeachGames extends Kit {
  async play() {
    const s = this.cast.sridama;
    await this.begin(s);
    const kid = this.extra('stoka', this.near(s, 1.6, 0.8), { name: 'Little Bhadra', face: this.player, scale: 0.8 });
    await this.say(s, "{name}! These little ones won't leave me alone. They want to hear about Him. You tell them - you remember the riddles better than I do.", 'smile');
    await this.say(kid, "Riddles! Riddles! Kṛṣṇa's riddles!", 'happy');
    const opts = [];
    for (const r of RIDDLES) {
      opts.push({ text: 'Ask: ' + String(r[0]), aff: { sakha: 1 } });
    }
    const c = await this.ask('', 'Which riddle will you ask?', opts);
    await this.me_say(RIDDLES[c][0]);
    this.expr(kid, 'calm');
    await this.wait(0.6);
    const guess = gd.randi() % 2;
    if (guess === 0) {
      await this.say(kid, RIDDLES[c][1], 'happy');
      await this.ask('', 'He got it right!', [
        { text: '"Yes! Kṛṣṇa would have given you butter for that."', aff: { sakha: 1 }, cost: { butter: 1 } },
        { text: '"Yes! You\'re as clever as the cowherds of old."', prema: 1 },
      ]);
    } else {
      await this.say(kid, 'Um… a cow?', 'worried');
      await this.ask('', 'Not quite. What will you say?', [
        { text: '"Close! Everything good in Vraja is a little bit cow." (Then tell the answer.)', aff: { cows: 1 } },
        { text: '"Ha! That\'s exactly what I said when He asked me."', prema: 1 },
      ]);
    }
    await this.say(kid, 'Now teach us a game! A real one, from when He was here!', 'happy');
    const g = await this.ask('', 'Which game will you teach them?', [
      { text: 'Hide-and-seek - the way He played it, always peeking.', aff: { sakha: 1 } },
      { text: 'Animal charades - frogs and monkeys and peacocks.', aff: { forest: 1 } },
      { text: 'Losers carry the winners, like at Bhāṇḍīra.', aff: { sakha: 1 } },
    ]);
    const r = await this.play_game('catch', { title: 'Play with the little ones', item: 'keep_ball', count: 6, seconds: 10 });
    await this.narrate('You play until the little ones are rolling in the dust, shrieking with laughter - and for a moment the courtyard sounds exactly the way it did, long ago.');
    await this.say(s, 'Did you hear that laugh, just now? The big one, from behind the cowshed? …No. Must have been the wind.', 'bliss');
    await this.leave();
  }
}
