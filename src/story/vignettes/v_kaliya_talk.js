// src/story/vignettes/v_kaliya_talk.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa wants to know what you felt when He jumped into Kāliya's lake.
import Kit from './_kit.js';

export const META = { title: 'After the serpent', spot: 'krsna', era: ['vrindavan'], from: 18, to: 39, repeat: false };

export default class VKaliyaTalk extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    this.pose(k, 'sit');
    this.pose(this.player, 'sit');
    await this.say(k, "{name}… can I ask you something? When I jumped from the kadamba tree into the black lake, and didn't come up for so long - what did you do?", 'calm');
    const c = await this.ask(k, '', [
      { text: 'I cried. Everyone cried. Even the cows.', aff: { cows: 1 } },
      { text: "I held on to Mother Yaśodā so she wouldn't jump in after You.", aff: { elders: 1 } },
      { text: 'I wanted to jump in after You.', aff: { sakha: 1 } },
      { text: "I kept saying Your name. I couldn't stop.", prema: 1 },
    ]);
    switch (c) {
      case 0: {
        await this.say(k, "I heard them. Even under the water. That's why I came up dancing - so everybody would stop crying at once.", 'smile');
        break;
      }
      case 1: {
        await this.say(k, 'Thank you. She would have. Balarāma had to hold her too.', 'sad');
        break;
      }
      case 2: {
        await this.say(k, "I know. That's why I had to be quick. Can you imagine - all of Vraja in that poison? Dādā would never forgive Me.", 'smile');
        break;
      }
      case 3: {
        await this.say(k, 'I know. I heard. It was like a rope pulling Me back up.', 'bliss');
        break;
      }
    }
    await this.say(k, 'All right - enough sad faces. Quiz! How well were you watching?', 'mischief');
    await this.quiz(k, 'How many hoods did that old serpent have?', ['A hundred and one', 'Seven', 'Just one, but very big'], 0, 'A hundred and one! And I danced on every single one. Like stepping stones.', 'A hundred and one! I should know - I danced on all of them.');
    await this.quiz(k, 'And why was Kāliya hiding in our Yamunā in the first place?', ["He was afraid of Garuḍa, who couldn't come here", 'He liked the taste of the water', 'He was looking for Me'], 0, "Right - Garuḍa, the great eagle, was kept away from that lake by an old curse. So the snake hid where the eagle couldn't follow.", 'No - he was hiding from Garuḍa, the great eagle. An old curse kept Garuḍa away from that lake.');
    await this.say(k, "Now Kāliya and his family live far out in the ocean, and Garuḍa won't touch him - he carries the marks of My feet.", 'calm');
    await this.ask(k, 'Do you think I was too hard on him?', [
      { text: 'No. He poisoned the river and the cows.', aff: { cows: 1 }, reply: 'He did. But his wives begged for him, and he finally bowed. That was enough for Me.', reply_expr: 'calm' },
      { text: 'You were kind to let him go.', prema: 1, reply: "Even a snake can be sorry. And once he was, I wasn't angry any more.", reply_expr: 'smile' },
    ]);
    this.pose(k, 'idle');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
