// src/story/vignettes/r_footprint.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// By the river, in the hardened clay, a small footprint with marks on its sole.
import { V } from '../leela.js';
import Kit from './_kit.js';

export const META = {
  title: 'A footprint by the river',
  spot: 'forest',
  era: ['viraha'],
  from: 48,
  to: 81,
  repeat: false,
};

export default class RFootprint extends Kit {
  async play() {
    const pk = this.cast.peacock;
    await this.begin(pk, -1.6, 0.8);
    await this.walk(this.player, 'riverside+0,2');
    await this.cam(this.stage.resolve('riverside+0,0.8').clone().add(V(0, 1.4, 0)), 4.5, 1.0);
    this.ambience('water_loop', true);
    const spots = {
      print: { at: 'riverside+-1.3,0.8', label: 'Something in the clay', icon: 'question' },
      reed: { at: 'riverside+1.3,0.6', label: 'A broken reed', icon: 'flute' },
    };
    await this.explore_all('Look along the riverbank', spots, this._found.bind(this));
    const c = await this.ask('', "The footprint is His. You're sure of it. What will you do?", [
      { text: "Build a little wall of stones around it, so the rains won't wash it away.", aff: { forest: 1 } },
      { text: 'Bring the gopīs to see.', aff: { gopi: 1 } },
      { text: 'Touch the dust of it to your forehead.', prema: 2 },
    ]);
    switch (c) {
      case 0: {
        await this.narrate('It takes you all morning. Afterwards, everyone in Vraja comes to look at it, and nobody ever steps inside the little wall.');
        break;
      }
      case 1: {
        const gp = this.cast.gopi_a;
        await this.walk(gp, 'riverside+-1.0,1.6');
        this.face(gp, 'riverside+-1.3,0.8');
        this.rename(gp, 'Lalitā');
        await this.say(gp, "Oh… oh, {name}. Look at the little flag on the sole. That's Him. That's His foot.", 'cry');
        break;
      }
      case 2: {
        await this.think("The dust is cool, and smells of the river. For a moment it's as if He just walked past.");
        break;
      }
    }
    this.ambience('water_loop', false);
    this.go(this.player, 'courtyard+0.8,1.6');
    await this.leave();
  }

  async _found(id) {
    await this.cam(this.stage.resolve('riverside+0,0.8').clone().add(V(0, 1.4, 0)), 4.5, 0.6);
    switch (id) {
      case 'print': {
        await this.narrate('A footprint, small and perfect, baked hard in the clay since the last rains. On its sole: tiny marks, like a flag, a lotus, a thunderbolt.');
        const r = await this.play_game('trace', { title: 'Trace the footprint', shape: 'footprints' });
        await this.quiz('me', '(Which marks are on the soles of His feet?)', ['A flag, a lotus, a thunderbolt', 'A cow, a butter pot, a flute', 'Nothing at all'], 0, '(A flag, a lotus, a thunderbolt - just like the old people say. It really is His.)', '(No - look: a flag, a lotus, a thunderbolt. Just like the old people always said.)');
        break;
      }
      case 'reed': {
        await this.narrate('A length of bamboo, broken off and thrown in the reeds. Someone has burned holes in it, one, two, three, four… and then given up.');
        await this.think('A flute He started and never finished. Or did He leave it for someone?');
        this.item('flower', 1);
        break;
      }
    }
  }
}
