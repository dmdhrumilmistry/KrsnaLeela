// src/story/vignettes/g_cradle.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Rocking baby Kṛṣṇa's cradle - and the tiny fist that will not let go.
import Kit from './_kit.js';

export const META = { title: 'Rock the cradle', spot: 'krsna', era: ['gokula'], from: 6, to: 8, repeat: true };

export default class GCradle extends Kit {
  async play() {
    const k = this.krsna;
    const y = this.cast.yasoda;
    await this.begin(k, 1.0, 0.7);
    this.pose(k, 'lie');
    this.expr(k, 'sad');
    await this.narrate('The baby is lying in His swinging cradle under the eaves, kicking His feet and working up to a very serious cry.');
    await this.say(y, '{name}! My hands are all butter - rock Him for me? Gently, gently, the way the river rocks a lotus.', 'smile');
    this.pose(this.player, 'kneel');
    const r = await this.play_game('hold', { title: 'Rock the cradle', hint: 'Hold to push the cradle, let go to let it swing back. Keep it gentle - inside the golden band.', seconds: 14, difficulty: 0.25, icon: 'heart' });
    if (r.score >= 0.5) {
      this.expr(k, 'bliss');
      await this.narrate('Back and forth, back and forth. The crying turns into a yawn, and the yawn into a sleepy little smile.');
      this.affinity('elders', 1);
    } else {
      this.expr(k, 'happy');
      this.sfx('laugh_child', 0.7);
      await this.narrate('You swing a little too high - and He loves it. He squeals and waves both fists for more. So much for sleep.');
      this.affinity('sakha', 1);
    }
    await this.ask('', 'He seems to be waiting for something. A song?', [
      { text: 'Sing about the moon who wants to come down and drink His milk.', aff: { elders: 1 } },
      { text: 'Sing the names of all the cows, one by one.', aff: { cows: 1 } },
      { text: 'Just hum, softly, without any words.', prema: 1 },
    ]);
    await this.wait(0.4);
    await this.narrate(`Halfway through, a tiny hand shoots out of the blankets and catches hold of your ${this.g('finger', 'braid')} - and holds on tight.`);
    this.emote(k, 'love');
    const c = await this.ask('', `His whole fist is wrapped around your ${this.g('finger', 'braid')}. He is not letting go.`, [
      { text: 'Stay very still and let Him hold on as long as He likes.', prema: 1 },
      { text: 'Tickle His palm until He giggles.', aff: { sakha: 1 } },
      { text: 'Whisper, "Mother Yaśodā, come and look!"', aff: { elders: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.think('The hand that holds the whole world is holding on to me.');
        break;
      }
      case 1: {
        this.sfx('laugh_child', 0.8);
        await this.narrate("He giggles so hard His feet kick the cradle - and still He doesn't let go.");
        break;
      }
      case 2: {
        this.pose(y, 'idle');
        await this.walk(y, this.near(k, -1.0, 0.4));
        this.face(y, k);
        await this.say(y, "Look at that! He holds on to you just the way He holds on to me. He's decided you're His.", 'bliss');
        break;
      }
    }
    await this.narrate('Long after His eyes close, the little fist stays shut. You wait until it opens by itself.');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
