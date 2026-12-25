// src/story/vignettes/g_churn.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Churning with Mother Yaśodā while she sings about her son.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = {
  title: 'Churn with Mother',
  spot: 'yasoda',
  era: ['gokula', 'vrindavan'],
  from: 6,
  to: 39,
  repeat: true,
};

export default class GChurn extends Kit {
  async play() {
    const y = this.cast.yasoda;
    const older = this.chapter >= 12;
    await this.begin(y, 1.6, 0.9);
    if (older) {
      await this.say(y, '♪ …and the calves run to Him faster than to their own mothers… ♪', 'bliss');
    } else {
      await this.say(y, '♪ …and when He wakes He looks for me first, before the sun… ♪', 'bliss');
    }
    await this.say(y, 'Oh - {name}! Take the other end of the rope. Two pairs of arms make butter come twice as fast.', 'smile');
    this.pose(this.player, 'churn');
    const r = await this.play_game('tap', { title: 'Churn the yogurt', hint: 'Pull the rope in rhythm with Mother Yaśodā - tap, tap, tap!', icon: 'item_butter', taps: 20, seconds: 9.0, sound: 'drum_dha' });
    this.pose(this.player, 'idle');
    if (r.won) {
      await this.say(y, 'Look at it! Golden as a sunrise. You have good strong arms.', 'happy');
      this.affinity('elders', 1);
    } else {
      await this.say(y, "Slowly is fine. Butter can't be hurried - only boys can.", 'smile');
    }
    this.fx('butter', 'churn', { once: true });
    this.item('butter', 1);
    let topics = ['the day the cart broke', 'how He grabs my braid when I feed Him', 'how He laughs in His sleep'];
    if (older) {
      topics = ['how He comes home dusty with cow-dust', 'how He plays His flute at the edge of the forest', 'how all the gopīs complain and then come back for more'];
    }
    const c = await this.ask(y, 'What shall I sing about next?', [
      { text: `Sing about ${topics[0]}.`, aff: { elders: 1 } },
      { text: `Sing about ${topics[1]}.`, prema: 1 },
      { text: `Sing about ${topics[2]}.`, aff: { gopi: 1 } },
    ]);
    await this.say(y, `♪ …${gd.capitalize(topics[c])}… ♪`, 'bliss');
    await this.narrate('She sings and churns, and forgets she is working at all.');
    const d = await this.ask(y, 'This lump is yours, {name}. Will you eat it now?', [
      { text: 'Thank you, Mother! (Eat it.)', aff: { elders: 1 }, reply: "Good. You're too thin. All of you are too thin.", reply_expr: 'smile' },
      { text: "Put it in His pot instead. He'll be hungry later.", cost: { butter: 1 }, prema: 1, reply: "You sweet thing. He will find it - He always finds it - and He'll never know it was yours. Or perhaps He will.", reply_expr: 'bliss' },
    ]);
    this.pose(y, 'churn');
    await this.leave();
  }
}
