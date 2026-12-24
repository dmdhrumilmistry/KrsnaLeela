// src/story/vignettes/v_calf_bell.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The calf with the bell has wandered off again. Bring her back.
import Kit from './_kit.js';

export const META = { title: 'The wandering calf', spot: 'cows', era: ['vrindavan'], from: 12, to: 39, repeat: true };

export default class VCalfBell extends Kit {
  async play() {
    const cw = this.cast.cow;
    await this.begin(cw, -1.4, 1.0);
    const cn = this.flag('calf_name', 'Dhavalī');
    this.sfx('cow_moo', 0.9);
    await this.narrate(`The mother cow is lowing, long and worried. Her calf - ${cn}, the one with the little bell - has wandered off again.`);
    const c = await this.ask('', 'How will you find her?', [
      { text: 'Stand still and listen for the bell.', aff: { forest: 1 } },
      { text: 'Moo like her mother.', aff: { cows: 1 } },
      { text: "Ask the boys if they've seen her.", aff: { sakha: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.narrate('Ting… ting… ting. Faint, from somewhere past the twin trees.');
        break;
      }
      case 1: {
        await this.narrate('You moo, long and sad. From far off, a small, cross "Mmmaa!" answers.');
        break;
      }
      case 2: {
        await this.say(this.cast.subala, "The bell-calf? She went that way, following a butterfly. She's always following something.", 'smile');
        break;
      }
    }
    const r = await this.play_game('herd', { animal: 'calf', count: 1, pen: this.near(cw, -0.6, 0.6), objective: `Find ${cn} and lead her back to her mother` });
    this.sfx('cow_bell', 0.8);
    this.sfx('calf_moo', 0.8);
    this.emote(cw, 'love');
    await this.narrate('The calf rushes the last few steps and dives under her mother to drink, tail going round and round like a windmill.');
    const b = this.cast.balarama;
    if (!this.has_keep('bell') && this.earned(['cows'], 5)) {
      const k = this.krsna;
      await this.walk(k, this.near(this.player, 1.0, 0.1));
      this.face(k, this.player);
      await this.say(k, "{name}, you always find her. Here - her old bell, the first one. She's grown into a bigger one. Keep it.", 'smile');
      this.keepsake('bell');
      this.remember('Kṛṣṇa gave me the first bell of the calf who always wanders off - because I always find her.');
      this.prema(1);
    } else {
      this.face(b, this.player);
      await this.say(b, "Good work. A calf that wanders needs a friend who doesn't give up.", 'smile');
    }
    await this.ask('', `${cn} looks up at you, milk on her nose.`, [
      { text: '"Stay close now. No more butterflies."', aff: { cows: 1 } },
      { text: '"Go on, follow butterflies. I\'ll always come."', prema: 1 },
    ]);
    await this.leave();
  }
}
