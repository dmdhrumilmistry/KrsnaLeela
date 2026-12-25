// src/story/vignettes/v_lotus.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Since the serpent left, lotuses have come back to the Yamunā. Pick one - but which?
import { V } from '../leela.js';
import Kit from './_kit.js';

export const META = {
  title: 'Lotuses on the Yamunā',
  spot: 'forest',
  era: ['vrindavan'],
  from: 17,
  to: 39,
  repeat: false,
};

export default class VLotus extends Kit {
  async play() {
    const pk = this.cast.peacock;
    await this.begin(pk, -1.6, 0.8);
    await this.say('me', "The river's calling. I can smell the lotuses from here.", 'smile');
    await this.walk(this.player, 'riverside+0,1.6');
    await this.cam(this.stage.resolve('riverside+0,0.8').clone().add(V(0, 1.4, 0)), 4.5, 1.0);
    this.ambience('water_loop', true);
    await this.narrate('Where the water was black and poisoned not so long ago, the Yamunā is clear again - and full of lotuses, pink and white and blue, nodding on their long stems.');
    const spots = {
      pink: { at: 'riverside+-1.4,0.6', label: 'A pink lotus, wide open', icon: 'lotus' },
      white: { at: 'riverside+0,0.4', label: 'A white lotus, half asleep', icon: 'lotus' },
      blue: { at: 'riverside+1.4,0.6', label: 'A blue lotus, the colour of Him', icon: 'lotus' },
    };
    const pick = await this.explore('Choose one lotus to pick', spots);
    await this.cam(this.stage.resolve('riverside+0,0.8').clone().add(V(0, 1.4, 0)), 4.5, 0.6);
    this.sfx('splash', 0.5);
    switch (pick) {
      case 'pink': {
        await this.narrate('You lean out over the water and the pink lotus comes up dripping. A bee crawls out of it, offended, and flies away.');
        this.affinity('forest', 1);
        break;
      }
      case 'white': {
        await this.narrate('You pick the white one gently, careful not to wake it. It smells like early morning.');
        this.affinity('elders', 1);
        break;
      }
      case 'blue': {
        await this.narrate('You pick the blue one. Holding it is like holding a little piece of His colour.');
        this.prema(1);
        break;
      }
    }
    const c = await this.ask('', 'What will you do with your lotus?', [
      { text: 'Float it back on the river as a thank-you to the Yamunā.', aff: { forest: 1 } },
      { text: 'Take it to Mother Yaśodā.', aff: { elders: 1 } },
      { text: "Save it for Kṛṣṇa's feet.", prema: 1 },
    ]);
    if (c === 0) {
      await this.narrate("It spins once on the current and drifts off toward the bend in the river, toward Kāliya's lake, which is just a lake now.");
    } else {
      this.item('flower', 1);
      if (!this.has_keep('lotus') && this.earned(['forest'], 5)) {
        this.keepsake('lotus');
        this.remember('I picked a lotus from the Yamunā, where the poison used to be. The river is clear again because of Him.');
      }
    }
    await this.quiz('me', 'Why is the water clear again?', ['Kṛṣṇa danced on Kāliya and sent him away', 'The monsoon washed it', 'The cows drank the poison'], 0, "(Kṛṣṇa danced on the serpent's hoods until he left forever. And the river remembers.)", "(No - Kṛṣṇa danced on Kāliya's hoods and sent him away. How could I forget?)");
    this.ambience('water_loop', false);
    this.go(this.player, 'courtyard+0.8,1.6');
    await this.leave();
  }
}
