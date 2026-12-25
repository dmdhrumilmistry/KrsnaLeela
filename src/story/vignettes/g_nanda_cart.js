// src/story/vignettes/g_nanda_cart.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The cart that a baby kicked over - and the elders who won't believe it.
import Kit from './_kit.js';

export const META = { title: 'The broken cart', spot: 'elders', era: ['gokula'], from: 8, to: 10, repeat: false };

export default class GNandaCart extends Kit {
  async play() {
    const n = this.cast.nanda;
    await this.begin(n);
    const up = this.extra('gopa_elder', 'cart+1.4,-0.8', { name: 'Upananda', face: 'cart' });
    await this.say(n, '{name}, come - walk with me. I want to look at that cart again.', 'calm');
    await this.walk_all([[n, 'cart+-1.2,0.6'], [this.player, 'cart+0.4,1.2']]);
    this.face(n, 'cart');
    this.face(this.player, 'cart');
    await this.cam('cart', 6.5, 0.8);
    await this.say(up, "Brother, I've looked at it ten times. The axle snapped clean through, the wheels flew off, every pot on it smashed. And the baby asleep right underneath without a scratch.", 'worried');
    await this.say(n, 'The children keep saying He kicked it. One little kick, they say, because He wanted His milk.', 'calm');
    this.face(n, this.player);
    const c = await this.ask(n, 'You were playing there with the others. Tell me truly - what did you see?', [
      { text: 'He kicked it, Bābā. With one tiny foot. I saw it.', prema: 1, reply: "…The same story. Ha! A foot no bigger than my thumb, and a cart full of pots. Well. Children don't lie together so well unless it's true.", reply_expr: 'surprised' },
      { text: 'It must have been an old wheel.', aff: { elders: 1 }, reply: "That's what I'd like to believe. It's easier on an old man's heart.", reply_expr: 'smile' },
      { text: 'Maybe some evil spirit tried to hurt Him, and failed.', aff: { gopi: 1 }, reply: 'Hm. First that woman Pūtanā, now this… You may be right, child.', reply_expr: 'worried' },
    ]);
    await this.say(up, "Pūtanā. Then the cart. Next it'll be the sky falling on us. Mark my words, brother - one day we'll have to leave Gokula.", 'worried');
    await this.say(n, 'Maybe so. But today we have a cart to mend. Hold the wheel steady, {name}, while I knock the pin in.', 'smile');
    this.pose(this.player, 'hold');
    const r = await this.play_game('tap', { title: 'Mend the cart', hint: 'Hold the wheel steady while Nanda Bābā hammers - tap in time!', icon: 'aff_elders', taps: 16, seconds: 8.0, sound: 'drum_na' });
    this.pose(this.player, 'idle');
    if (r.won) {
      await this.say(n, "Straight and true. It'll roll to Mathurā and back.", 'happy');
      this.affinity('elders', 1);
    } else {
      await this.say(n, "A little crooked. Never mind - it'll roll, and it'll squeak, and we'll always know which cart is ours.", 'smile');
    }
    await this.say(n, 'Whatever happened here, Lord Nārāyaṇa protected my son. That is all I need to know.', 'bliss');
    await this.leave();
  }
}
