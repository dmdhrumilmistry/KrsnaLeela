// src/story/vignettes/g_first_steps.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Walking practice: little Kṛṣṇa totters after you across the courtyard.
import Kit from './_kit.js';

export const META = { title: 'Walking practice', spot: 'krsna', era: ['gokula'], from: 9, to: 10, repeat: false };

export default class GFirstSteps extends Kit {
  async play() {
    const k = this.krsna;
    const y = this.cast.yasoda;
    await this.begin(k, 1.6, 0.4);
    await this.narrate('Kṛṣṇa has decided that crawling is for babies. He pulls Himself up on your arm and stands - wobbling, ankle-bells jingling, extremely pleased.');
    this.pose(k, 'idle');
    this.expr(k, 'happy');
    await this.say(y, '{name}, help Him practise! Kneel a little way off and call Him to you. Not too far - those legs are new.', 'smile');
    const c = await this.ask('', 'How will you coax Him to walk to you?', [
      { text: 'Hold out your arms wide.', prema: 1 },
      { text: 'Hold up a lump of butter.', cost: { butter: 1 }, aff: { elders: 1 } },
      { text: 'Jingle your own ankle-bells back at Him.', aff: { sakha: 1 } },
    ]);
    const lure = ['your arms', 'the butter', 'the jingling'][c];
    const spots = {
      tulasi: { at: 'tulasi+0.8,0.6', label: 'Kneel by the tulasī and call Him', icon: 'hand' },
      mortar: { at: 'mortar+0.6,0.8', label: 'Kneel by the mortar and call Him', icon: 'hand' },
      mother: { at: this.near(y, 1.2, 0.8), label: 'Kneel beside Mother Yaśodā', icon: 'heart' },
    };
    await this.explore_all('Call Kṛṣṇa to you', spots, async (id) => {
      this.pose(this.player, 'kneel');
      this.face(this.player, k);
      await this.walk(k, this.near(this.player, -0.6, 0.1));
      this.face(k, this.player);
      switch (id) {
        case 'tulasi': {
          this.sfx('step_grass', 0.6);
          await this.narrate('Three steps, four… He sits down hard on His bottom, looks surprised, and decides that was on purpose.');
          break;
        }
        case 'mortar': {
          this.emote(k, 'star');
          await this.narrate(`He makes it all the way to you, grabs ${lure}, and laughs as if He has conquered the world.`);
          break;
        }
        case 'mother': {
          this.pose(y, 'hug');
          await this.narrate("This time He walks straight past you - into His mother's arms.");
          await this.say(y, "My little walker! Soon I won't be able to catch You at all.", 'bliss');
          this.pose(y, 'churn');
          break;
        }
      }
      this.pose(this.player, 'idle');
    });
    if (c === 1) {
      this.emote(k, 'butter');
      await this.narrate('The butter, of course, is gone. He never forgets a promise of butter.');
    }
    await this.say(k, '{name}! Again!', 'happy');
    await this.think('One day these feet will walk all over Vraja, and every path will remember them.');
    await this.leave();
  }
}
