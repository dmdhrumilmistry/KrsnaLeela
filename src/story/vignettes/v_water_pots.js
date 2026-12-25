// src/story/vignettes/v_water_pots.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Fetch water from the Yamunā with the gopīs - balance the pot, survive the teasing.
import { V } from '../leela.js';
import Kit from './_kit.js';

export const META = {
  title: 'Fetch water with the gopīs',
  spot: 'gopis',
  era: ['vrindavan'],
  from: 11,
  to: 39,
  repeat: true,
};

export default class VWaterPots extends Kit {
  async play() {
    const gp = this.cast.gopi_b;
    await this.begin(gp);
    this.rename(gp, 'Viśākhā');
    const g2 = this.extra('gopi_c', this.near(gp, 1.3, -0.3), { name: 'Lalitā', face: gp, state: 'carry' });
    await this.say(gp, "{name}! Come to the river with us. Take this little pot - and don't drop it, it was my grandmother's.", 'smile');
    await this.walk_all([[gp, 'riverside+-0.9,1.2'], [g2, 'riverside+0.9,1.4'], [this.player, 'riverside+0,2.2']]);
    await this.cam(this.stage.resolve('riverside+0,0.8').clone().add(V(0, 1.4, 0)), 4.5, 0.8);
    this.ambience('water_loop', true);
    this.sfx('splash', 0.5);
    await this.narrate('The Yamunā is dark and cool and slow. You dip the pot, lift it - heavier than it looks - and set it on your head.');
    if (this.gopi()) {
      await this.say(g2, 'So, {name}. This morning, by the kadamba tree. Who were you looking at?', 'mischief');
      await this.ask(g2, '', [
        { text: 'The peacocks. Obviously.', aff: { forest: 1 }, reply: 'One very blue peacock, with a flute.', reply_expr: 'mischief' },
        { text: 'Same as you, Lalitā.', aff: { gopi: 1 }, reply: '…Hmph. Well. Yes.', reply_expr: 'bliss' },
        { text: '(Go red and say nothing.)', prema: 1, reply: "Ha! That's an answer!", reply_expr: 'happy' },
      ]);
    } else {
      await this.say(g2, "{name}, you're His friend. Tell Him to stop throwing pebbles at our pots from behind the bushes!", 'angry');
      await this.ask(g2, '', [
        { text: "I'll tell Him. He won't listen.", aff: { gopi: 1 }, reply: "Of course He won't. …Tell Him anyway.", reply_expr: 'smile' },
        { text: "If He stops, you'll be sad.", prema: 1, reply: "…Don't you dare tell Him that.", reply_expr: 'bliss' },
        { text: "I'll throw pebbles back at Him for you.", aff: { sakha: 1 }, reply: "You'd never hit Him. Nobody ever does.", reply_expr: 'mischief' },
      ]);
    }
    await this.say(gp, 'Now - back up the bank. Steady, steady!', 'smile');
    const r = await this.play_game('hold', { title: 'Balance the water pot', hint: 'Hold and release to keep the pot steady inside the golden band.', seconds: 12, difficulty: 0.35, icon: 'keep_pot' });
    if (r.score >= 0.5) {
      await this.say(gp, this.g('Not a drop! Most boys spill half before the first step.', 'Not a drop spilled! You walk like a real Vraja girl.'), 'happy');
      this.affinity('gopi', 1);
    } else {
      this.sfx('splash', 0.6);
      await this.say(gp, 'Splash! Never mind - the Yamunā will give us more. She always does.', 'smile');
    }
    this.sfx('peacock', 0.5);
    this.fx('notes', 'twin_trees', { once: true });
    await this.narrate('From somewhere beyond the village, a flute begins to play. All three of you stop walking at once.');
    await this.say(g2, "…We'll be late home. I don't mind.", 'bliss');
    this.ambience('water_loop', false);
    this.go(this.player, 'courtyard+0.8,1.6');
    await this.leave();
  }
}
