// src/story/vignettes/r_balarama_yamuna.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// By the Yamunā, you remember Balarāma's visit - and the day the river was told to come closer.
import { V } from '../leela.js';
import Kit from './_kit.js';

export const META = {
  title: 'Balarāma and the river',
  spot: 'forest',
  era: ['viraha'],
  from: 66,
  to: 81,
  repeat: false,
};

export default class RBalaramaYamuna extends Kit {
  async play() {
    const pk = this.cast.peacock;
    await this.begin(pk, -1.6, 0.8);
    await this.walk(this.player, 'riverside+0.6,2');
    await this.cam(this.stage.resolve('riverside+0,0.8').clone().add(V(0, 1.4, 0)), 4.5, 1.0);
    this.ambience('water_loop', true);
    const s = this.cast.sridama;
    await this.walk(s, 'riverside+-1,2.2');
    this.face(s, 'riverside');
    await this.say(s, 'Look how the river bends here, {name}. Do you remember why?', 'mischief');
    await this.quiz(s, "When Balarāma came home to visit, and called the Yamunā to come and play, and she didn't come - what did he do?", ['He dragged her over with the tip of his plough', 'He cried until she came', 'He asked Kṛṣṇa to bring her'], 0, "With his plough! Ha! She came running then, all apologies. That's why the river bends here.", "No - he hooked her with the tip of his plough and dragged her over! That's the bend.");
    await this.say(s, 'Two whole months he stayed. And every night he told us: "Kṛṣṇa asks about you. Every one of you, by name."', 'bliss');
    const c = await this.ask(s, 'Do you think He really asked about me?', [
      { text: 'By name. Śrīdāmā first, probably.', aff: { sakha: 1 }, reply: '…Probably. I was always the best at hide-and-seek.', reply_expr: 'happy' },
      { text: "He asked about all of us. He doesn't forget anyone.", prema: 1, reply: "No. He doesn't. Not even the calves.", reply_expr: 'bliss' },
    ]);
    await this.say(s, "Let's float some flowers on the bend. For Dādā, and for Him.", 'smile');
    const d = await this.ask('', '', [
      { text: 'Float a flower.', cost: { flower: 1 }, aff: { forest: 1 }, prema: 1 },
      { text: 'Just watch the water.', aff: { forest: 1 } },
    ]);
    if (d === 0) {
      this.fx('petals', 'riverside', { amount: 12, once: true });
      await this.narrate('The flower spins once, and the current takes it - round the bend that Balarāma made, toward Mathurā.');
    }
    this.ambience('water_loop', false);
    this.go(this.player, 'courtyard+0.8,1.6');
    await this.leave();
  }
}
