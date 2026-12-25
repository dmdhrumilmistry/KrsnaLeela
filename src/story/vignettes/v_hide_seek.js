// src/story/vignettes/v_hide_seek.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Hide-and-seek: find Kṛṣṇa - then try to hide from Him.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = { title: 'Hide-and-seek', spot: 'krsna', era: ['vrindavan'], from: 11, to: 39, repeat: true };

export default class VHideSeek extends Kit {
  async play() {
    const k = this.krsna;
    const b = this.cast.balarama;
    await this.begin(k);
    await this.say(k, "Hide-and-seek! I hide, you seek. Dādā, cover {name}'s eyes!", 'mischief');
    await this.walk(b, this.near(this.player, 0.7, 0.2));
    this.face(b, this.player);
    await this.say(b, "One… two… three… I'm not peeking. Four…", 'smile');
    const hints = ['Something giggles - and stops giggling very suddenly.', 'A trail of tiny buttery handprints… leading nowhere.', 'A peacock is staring very hard at one particular spot.', 'You smell fresh butter on the breeze.'];
    gd.shuffle(hints);
    const r = await this.seek_game(k, { spots: ['cowshed+-2.2,1.2', 'cart+0.9,0.4', 'twin_trees+0.6,-1.2', 'butter_pots+0.8,0.6', 'neighbour2+-1.4,0.8'], objective: 'Find Kṛṣṇa!', hint_lines: hints });
    const tries = r.tries ?? 1;
    if (tries <= 2) {
      await this.say(k, 'Already?! How did you know? Nobody finds Me that fast. Not even Mother. …Well, Mother does.', 'surprised');
      this.prema(1);
    } else {
      await this.say(k, 'Found at last! I nearly fell asleep. I was about to come and find you instead.', 'mischief');
    }
    await this.walk(k, this.near(this.player, -1.0, 0.2));
    this.face(k, this.player);
    const c = await this.ask(k, "Your turn to hide. I'll count to ten - where will you go?", [
      { text: 'Inside the big grain basket by the cowshed.', aff: { cows: 1 } },
      { text: 'Up in the twin trees, flat on a branch.', aff: { forest: 1 } },
      { text: 'Right behind Mother Yaśodā.', aff: { elders: 1 } },
      { text: "Right behind Kṛṣṇa Himself - He'll never look there.", prema: 1 },
    ]);
    await this.narrate('You run, hide, hold your breath. Kṛṣṇa says "ten!" - and doesn\'t even look around.');
    switch (c) {
      case 0: {
        await this.say(k, "The grain basket! It's sneezing. Grain baskets don't sneeze, {name}.", 'happy');
        break;
      }
      case 1: {
        await this.say(k, "In the tree! Your foot is hanging down. It's a very recognisable foot.", 'happy');
        break;
      }
      case 2: {
        await this.say(k, "Behind Mother! Clever - but she's smiling at nothing, and Mother never smiles at nothing.", 'mischief');
        break;
      }
      case 3: {
        await this.say(k, "…Behind Me? That's the one place I can't see.", 'surprised');
        await this.say(k, "But I can always feel who's close to Me. Found you!", 'bliss');
        break;
      }
    }
    this.pose(k, 'laugh');
    this.sfx('laugh_child', 0.7);
    await this.say(b, "He always finds everyone. It's not fair. Tomorrow I'm hiding in the Yamunā.", 'mischief');
    this.pose(k, 'idle');
    await this.leave();
  }
}
