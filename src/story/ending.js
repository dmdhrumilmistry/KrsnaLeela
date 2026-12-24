// src/story/ending.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// After the ninetieth chapter: the evening in Vraja that never ends.
import { Leela, Game } from './leela.js';
import * as gd from './gd.js';

export default class Ending extends Leela {
  async play() {
    await this.scene('vrindavan', { time: 'dusk', music: 'flute_call', mood: 'gold' });
    const k = this.actor('krsna', 'twin_trees+-1,-0.5', { state: 'flute', glow: true });
    for (let i = 0; i < 4; i++) {
      this.actor(['cow', 'calf', 'cow_brown', 'cow'][i], gd.fmt('twin_trees+%d,%d', [1 + i * 1.5, -1.5 - i % 2]), { state: 'graze' });
    }
    const p = this.me('courtyard');
    await this.cam(k, 6.5, 2.0);
    await this.narrate('Śukadeva Gosvāmī finished the tenth canto, and the sages of Naimiṣa sat a long while without speaking.');
    await this.narrate('In the scriptures the story moves on. In Vraja it never did. Every evening the cows still come home at dusk, and every evening, somewhere in the forest, a flute.');
    await this.walk(p, 'twin_trees+0.8,1.2');
    this.face(p, k);
    await this.say(k, 'There you are, {name}. Where did you go all this time?', 'smile');
    await this.ask(k, '', [
      { text: 'Nowhere, Kṛṣṇa. I was always here.', prema: 1 },
      { text: 'I was remembering You.', prema: 1 },
      { text: '(Say nothing. Sit beside Him.)', prema: 1 },
    ]);
    this.pose(p, 'sit');
    await this.say(k, 'Then stay. The sun is going down, and the cows know the way home.', 'bliss');
    this.flower_rain(8.0);
    await this.caption('Kṛṣṇa Līlā - thank you for living in Vraja.', 4.0);
    await this.ui.card('Śrīmad-Bhāgavatam · Canto 10', 'Hari bol', 'Every chapter of the Tenth Canto is in your Leela Book, with a link to read it in full at vedabase.io.', `Your journal holds ${Game.journal.length} memories and ${Game.keepsakes.length} keepsakes.`, 'Return');
  }
}
