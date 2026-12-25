// src/story/vignettes/r_river_lamp.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Float a little ghee lamp on the Yamunā, and make a wish.
import { V } from '../leela.js';
import Kit from './_kit.js';

export const META = {
  title: 'A lamp on the river',
  spot: 'forest',
  era: ['viraha', 'remembrance'],
  from: 48,
  to: 90,
  repeat: true,
};

export default class RRiverLamp extends Kit {
  async play() {
    const pk = this.cast.peacock;
    await this.begin(pk, -1.6, 0.8);
    await this.walk(this.player, 'riverside+0,2');
    await this.cam(this.stage.resolve('riverside+0,0.8').clone().add(V(0, 1.4, 0)), 4.5, 1.0);
    this.ambience('water_loop', true);
    await this.narrate("You've brought a little lamp made from a leaf-cup - a cotton wick, a spoonful of ghee. The gopīs say the Yamunā carries lamps all the way to wherever He is.");
    const r = await this.play_game('hold', { title: 'Set the lamp on the water', hint: 'Hold and release to lower it gently, keeping the flame inside the golden band.', seconds: 8, difficulty: 0.3, icon: 'keep_lamp' });
    const l = this.fx('light', 'riverside+0,0.5', { duration: 6.0 });
    if (r.score >= 0.5) {
      await this.narrate('It floats. The flame leans, steadies, and sails off downstream, small and brave.');
    } else {
      await this.narrate('It tips - rights itself - and the flame, against all odds, stays lit. It sails off downstream.');
    }
    const c = await this.ask('', 'What do you wish, as it goes?', [
      { text: "That He's happy, wherever He is.", prema: 2 },
      { text: 'That He comes home, even for one day.', aff: { elders: 1 }, prema: 1 },
      { text: 'That I never forget a single thing about Him.', aff: { forest: 1 }, prema: 1 },
    ]);
    if (c === 1 && this.chapter >= 66) {
      await this.think('Balarāma came home for two months. Maybe one day He will too. Maybe everyone will meet again, somewhere.');
    } else if (c === 0) {
      await this.think("If He's happy, then I am. That's the strange thing. I really am.");
    }
    if (!this.has_keep('lamp') && this.earned(['forest', 'elders'], 10)) {
      this.keepsake('lamp');
      this.remember('I floated a ghee lamp on the Yamunā and made a wish for Him. I kept the second lamp, to light again.');
    }
    this.ambience('water_loop', false);
    this.go(this.player, 'courtyard+0.8,1.6');
    await this.leave();
  }
}
