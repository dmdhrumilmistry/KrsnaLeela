// src/story/vignettes/g_cows_name.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// A calf is born in Nanda's cowshed in the same season as Kṛṣṇa. You get to name her.
import Kit from './_kit.js';

export const META = { title: 'A newborn calf', spot: 'cows', era: ['gokula'], from: 6, to: 9, repeat: false };
const NAMES = ['Gaurī', 'Śyāmalī', 'Makhanī', 'Gopālī'];

export default class GCowsName extends Kit {
  async play() {
    const cw = this.cast.cow;
    await this.begin(cw, -1.4, 1.0);
    const calf = this.extra('calf', this.near(cw, -0.9, 0.5), { name: 'Calf', face: cw, state: 'lie' });
    this.sfx('calf_moo', 0.7);
    await this.narrate('In the straw beside her mother lies a calf, born this morning - all knees and eyelashes, trying to work out what legs are for.');
    this.pose(calf, 'idle');
    await this.wait(0.4);
    await this.narrate('She stands. Wobbles. Stands again. Her mother licks her so hard she nearly falls over.');
    const n = this.cast.nanda;
    await this.say(n, "{name}! A girl calf, in the same season as my son. That's a lucky calf. You found her - you name her.", 'happy');
    const c = await this.ask('', 'What will you call her?', [
      { text: "Gaurī - she's pale as fresh milk.", aff: { cows: 1 } },
      { text: 'Śyāmalī - she has a dark patch like a little rain cloud.', prema: 1 },
      { text: 'Makhanī - "Little Butter".', aff: { sakha: 1 } },
      { text: 'Let the baby Kṛṣṇa choose.', aff: { elders: 1 } },
    ]);
    if (c === 3) {
      await this.narrate('You carry the question to the courtyard. The baby listens, considers, and says, "Gaa!"');
      await this.say(n, "Gaa! Then she's Gopālī - she belongs to Gopāla. Ha ha!", 'happy');
    }
    this.set_flag('calf_name', NAMES[c]);
    await this.say(n, `${NAMES[c]} it is. Tie a bell on her, {name} - a calf with a bell never gets lost for long.`, 'smile');
    await this.explore(`Tie the little bell on ${NAMES[c]}`, { calf: { at: calf, label: 'Tie the bell', icon: 'keep_bell' } });
    this.sfx('cow_bell', 0.8);
    this.emote(calf, 'love');
    await this.narrate('Ting. She shakes her head, surprised at the sound, then does it again on purpose. Ting, ting.');
    await this.ask('', `${NAMES[c]} nuzzles your hand, looking for milk.`, [
      { text: 'Laugh and guide her back to her mother.', aff: { cows: 1 } },
      { text: "Promise her she'll be the best-loved calf in Vraja.", prema: 1 },
    ]);
    await this.leave();
  }
}
