// src/story/vignettes/v_milking.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Milking with Nanda Bābā: the old cowherd's lessons, one pail at a time.
import Kit from './_kit.js';

export const META = {
  title: 'Milk the cows with Nanda',
  spot: 'elders',
  era: ['vrindavan'],
  from: 11,
  to: 39,
  repeat: true,
};

export default class VMilking extends Kit {
  async play() {
    const n = this.cast.nanda;
    const cw = this.cast.cow;
    await this.begin(n);
    await this.say(n, "{name}! Good. The cows have been waiting and so have I. Bring the pail - let's see if your hands have learned anything.", 'smile');
    await this.walk_all([[n, this.near(cw, -1.4, 0.6)], [this.player, this.near(cw, -0.6, 1.2)]]);
    this.face(n, cw);
    this.face(this.player, cw);
    await this.cam(cw, 6.0, 0.8);
    const c = await this.ask(n, 'First lesson. Before you milk her, what do you do?', [
      { text: 'Let her calf drink first.', aff: { cows: 1 }, reply: "Yes! The calf first, always. What's left is the cow's gift to us.", reply_expr: 'happy' },
      { text: 'Speak to her and stroke her neck.', prema: 1, reply: 'Good. A cow gives her milk to a friend, not to a stranger.', reply_expr: 'smile' },
      { text: 'Just start milking - the pails are waiting.', aff: { elders: 1 }, reply: "Ho! Try that and you'll get a hoof in your pail. Patience, child.", reply_expr: 'mischief' },
    ]);
    this.pose(this.player, 'kneel');
    const r = await this.play_game('tap', { title: 'Milk the cow', hint: 'Squeeze in a steady rhythm - tap, tap, tap!', icon: 'aff_cows', taps: 20, seconds: 9.0, sound: 'splash' });
    this.pose(this.player, 'idle');
    this.sfx('cow_moo', 0.6);
    if (r.won) {
      await this.say(n, 'A full pail! Foam on top like a cloud. She likes you.', 'happy');
      this.affinity('cows', 1);
    } else {
      await this.say(n, "Half a pail and half on your feet. That's how I started too.", 'smile');
    }
    await this.say(n, 'You know, my son can milk a cow faster than any man in Vraja - and then He drinks it straight from the pail. Every time.', 'mischief');
    await this.ask(n, 'What will we do with this pail?', [
      { text: "Make yogurt for tomorrow's butter.", aff: { elders: 1 }, reply: 'Spoken like a sensible cowherd.', reply_expr: 'smile' },
      { text: 'Give it to the families who have no cows.', aff: { gopi: 1 }, reply: 'My heart likes that one. Take it to the house by the river.', reply_expr: 'bliss' },
      { text: 'Hide it somewhere Kṛṣṇa can find it.', prema: 1, reply: "Ha! Anywhere you put it, He'll find it. Leave it by the door.", reply_expr: 'happy' },
    ]);
    await this.leave();
  }
}
