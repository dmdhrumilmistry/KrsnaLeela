// src/story/vignettes/v_gunja.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Stringing guñjā seeds with Kṛṣṇa by the twin trees.
import Kit from './_kit.js';

export const META = { title: 'String guñjā seeds', spot: 'forest', era: ['vrindavan'], from: 12, to: 39, repeat: true };

export default class VGunja extends Kit {
  async play() {
    const k = this.krsna;
    const pk = this.cast.peacock;
    await this.begin(pk, -1.8, 0.8);
    await this.narrate('The ground under the twin trees is scattered with guñjā seeds - tiny and shining, bright red with a black cap, like a thousand little eyes.');
    this.go(k, this.near(this.player, 1.0, 0.2));
    await this.play_game('gather', { label: 'guñjā seeds', icon: 'item_gunja', count: 3, objective: 'Pick up guñjā seeds', spots: ['twin_trees+-2.2,-0.6', 'twin_trees+1.8,-1.2', 'twin_trees+-0.6,1.6'] });
    this.item('gunja', 2);
    await this.walk(k, this.near(this.player, 1.0, 0.1));
    this.face(k, this.player);
    this.face(this.player, k);
    await this.say(k, "Guñjā! Let's make necklaces. You string yours, I'll string Mine, and we'll see whose is better. (Mine.)", 'mischief');
    this.pose(k, 'sit');
    this.pose(this.player, 'sit');
    const r = await this.play_game('trace', { title: 'String the guñjā', shape: 'lotus' });
    const c = await this.ask(k, 'Whose is better, {name}? Be honest.', [
      { text: 'Yours, Kṛṣṇa. Obviously.', aff: { sakha: 1 }, reply: 'Obviously! …But yours has more love in it. I can tell by the knots.', reply_expr: 'happy' },
      { text: 'Mine! Look at the colours.', aff: { forest: 1 }, reply: "Hm! It is good. Very good. I'm a little jealous.", reply_expr: 'surprised' },
      { text: "Let's tie them together into one long one.", prema: 1, reply: 'Yes! Then it goes twice around the neck - or once around two necks.', reply_expr: 'bliss' },
    ]);
    if (!this.has_keep('gunja_mala') && this.earned(['forest', 'sakha'], 6)) {
      await this.narrate('He holds up His necklace, looks at it, looks at you - and slips it over your head.');
      await this.say(k, "Swap! You wear Mine, I'll wear yours. That way we'll each be wearing the other one all day.", 'smile');
      this.keepsake('gunja_mala');
      this.remember('Kṛṣṇa and I strung guñjā necklaces side by side under the twin trees, and then we swapped.');
      this.prema(1);
    } else {
      await this.say(k, 'The red is for the morning, and the black is for the night. So a guñjā mālā is a whole day, on a string.', 'smile');
    }
    this.pose(k, 'idle');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
