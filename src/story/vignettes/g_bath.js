// src/story/vignettes/g_bath.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Bath time for the baby: warm water, turmeric, and a great deal of splashing.
import Kit from './_kit.js';

export const META = { title: 'Bath time', spot: 'yasoda', era: ['gokula'], from: 6, to: 10, repeat: false };

export default class GBath extends Kit {
  async play() {
    const y = this.cast.yasoda;
    const k = this.krsna;
    await this.begin(y);
    this.pose(y, 'idle');
    await this.say(y, 'Bath time for my little cowherd! {name}, fetch what I need - quickly, before He crawls off into the cowshed again.', 'smile');
    const lines = ["The turmeric paste - good. That's for His skin to shine.", "Rose water! You remembered. He'll smell like a garden.", "And the soft cloth. Now we're ready."];
    await this.play_game('gather', {
      label: 'bath things',
      icon: 'item_flower',
      count: 3,
      objective: 'Fetch the bath things for Mother Yaśodā',
      spots: ['butter_pots+0.5,0.8', 'tulasi+0.8,0.4', 'home+1.2,1.0'],
      on_pick: async (i) => {
        await this.say(y, lines[Math.min(i - 1, 2)], 'smile');
      },
    });
    await this.walk_all([[y, this.near(k, -1.0, 0.3)], [this.player, this.near(k, 1.0, 0.6)]]);
    this.face(y, k);
    this.face(this.player, k);
    const c = await this.ask(y, 'Test the water for me. Is it right?', [
      { text: 'Dip your elbow in. "Just warm, Mother."', aff: { elders: 1 }, reply: 'Just as my mother taught me. Good.', reply_expr: 'smile' },
      { text: 'Dip His toe in and watch His face.', aff: { sakha: 1 }, reply: "He's frowning - no, He's laughing. He's decided it's good.", reply_expr: 'happy' },
    ]);
    await this.narrate('Yaśodā pours the water over Him from a little brass pot. He kicks - and both of you are soaked.');
    this.sfx('splash');
    this.fx('splash', k.global_position, { once: true });
    this.sfx('laugh_child', 0.8);
    this.expr(k, 'happy');
    const d = await this.ask('', "You're dripping wet. Kṛṣṇa is delighted with Himself.", [
      { text: 'Splash Him back, very gently.', aff: { sakha: 1 }, prema: 1 },
      { text: 'Laugh and wring out your clothes.', aff: { elders: 1 } },
      { text: "Pretend to cry so He'll feel sorry.", aff: { gopi: 1 } },
    ]);
    if (d === 2) {
      this.expr(k, 'worried');
      await this.narrate('His face falls at once - and He pats your cheek with a wet hand until you stop. Then He splashes you again.');
    }
    await this.say(y, 'Every day the same battle, and every day I lose. Thank you, {name}. Go and dry in the sun.', 'bliss');
    this.item('flower', 1);
    await this.leave();
  }
}
