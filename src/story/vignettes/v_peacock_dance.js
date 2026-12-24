// src/story/vignettes/v_peacock_dance.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The peacocks are dancing by the twin trees. Dance with them!
import Kit from './_kit.js';

export const META = {
  title: 'Dance with the peacocks',
  spot: 'forest',
  era: ['vrindavan'],
  from: 11,
  to: 39,
  repeat: true,
};

export default class VPeacockDance extends Kit {
  async play() {
    const pk = this.cast.peacock;
    await this.begin(pk, -1.6, 1.0);
    this.sfx('peacock', 0.9);
    this.pose(pk, 'dance');
    await this.narrate("A peacock has spread his tail - a great shivering fan of green and gold and a hundred blue eyes - and he's turning, slowly, to show it off.");
    const c = await this.ask('', 'He seems to be waiting for a partner.', [
      { text: 'Spread your arms like a tail and dance.', aff: { forest: 1 } },
      { text: "Sit very still so you don't scare him.", prema: 1 },
      { text: 'Run and fetch Kṛṣṇa - He has to see this!', aff: { sakha: 1 } },
    ]);
    if (c === 1) {
      await this.narrate('You sit. He turns, and turns, and comes closer, until the tips of his feathers brush your knees.');
    }
    const k = this.krsna;
    if (c === 2) {
      await this.walk(k, this.near(pk, -2.4, 0.4));
      this.face(k, pk);
      await this.say(k, "He's dancing for the clouds. Let's dance too - he likes company. Follow his steps!", 'happy');
    }
    this.pose(this.player, 'dance');
    const r = await this.play_game('rhythm', { title: 'The peacock dance', hint: 'Step in time - left foot, right foot, turn!', music: 'vraja_day', beats: 20, lanes: 2, icon: 'keep_feather' });
    this.pose(this.player, 'idle');
    this.pose(pk, 'idle');
    const score = r.score ?? 1.0;
    if (score >= 0.7) {
      await this.narrate("By the end, the peacock is copying you. Or you're copying him. Nobody can tell any more.");
      this.affinity('forest', 1);
    } else {
      await this.narrate('The peacock gives you a long look, as if to say: you have the spirit, but not the tail.');
    }
    if (c === 2) {
      await this.say(k, "You dance like a peacock who's had too much butter. I mean that kindly!", 'mischief');
    }
    this.emote(pk, 'love');
    this.item('flower', 1);
    await this.leave();
  }
}
