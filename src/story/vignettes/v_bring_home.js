// src/story/vignettes/v_bring_home.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Yaśodā sends you to fetch Kṛṣṇa for His meal. He has other ideas.
import Kit from './_kit.js';

export const META = { title: 'Bring Kṛṣṇa to eat', spot: 'yasoda', era: ['vrindavan'], from: 11, to: 39, repeat: true };

export default class VBringHome extends Kit {
  async play() {
    const y = this.cast.yasoda;
    const k = this.krsna;
    await this.begin(y);
    this.pose(y, 'idle');
    await this.say(y, "{name}, the food is getting cold and Nanda Bābā won't eat a bite until his boys sit down beside him. Go and find my Kṛṣṇa!", 'worried');
    await this.say(y, "He was here a moment ago. He's always here a moment ago.", 'sad');
    const r = await this.seek_game(k, { spots: ['cart+0.9,0.4', 'cowshed+-2.4,1.4', 'twin_trees+-0.4,-1.2', 'path_east+-2,0.5', 'neighbour2+-1.4,0.8'], objective: 'Find Kṛṣṇa and bring Him home to eat', hint_lines: ['A calf is looking at something with great interest.', 'You hear a flute - two notes - then nothing.', 'Somebody has eaten all the berries off this bush.'] });
    await this.say(k, 'Oh! {name}. What a surprise. I was just… counting the cows. Very important.', 'mischief');
    const c = await this.ask(k, 'Do I really have to come in? We were right in the middle of a game.', [
      { text: "Father is waiting and won't eat without You.", aff: { elders: 1 }, reply: "…Bābā's waiting? Then I'm coming. He gets so hungry, and he'd never say so.", reply_expr: 'sad' },
      { text: "There's fresh butter. Lots of it.", aff: { sakha: 1 }, reply: "Why didn't you say that first?!", reply_expr: 'happy' },
      { text: 'Race you there!', prema: 1, reply: "You'll lose! …Go!", reply_expr: 'mischief' },
    ]);
    const run = c === 2;
    await this.walk_all([[k, this.near(y, 1.0, 0.6)], [this.player, this.near(y, 2.0, 1.0)]], run);
    this.face(k, y);
    this.face(y, k);
    if (run) {
      await this.narrate("He wins, of course. He always wins. But only by a little bit, so you'll race Him again.");
    }
    await this.say(y, 'Look at You! Dust in Your hair, a leaf in Your ear… Sit. Eat. Then You can be dusty again.', 'smile');
    this.pose(y, 'hug');
    await this.wait(0.6);
    await this.say(y, "Thank you, {name}. You're the only one who ever finds Him. Here - take this for your trouble.", 'happy');
    this.item('butter', 1);
    this.pose(y, 'churn');
    await this.leave();
  }
}
