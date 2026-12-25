// src/story/vignettes/v_nanda_varuna.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Nanda tells you what he saw at the bottom of the Yamunā, in Varuṇa's palace.
import Kit from './_kit.js';

export const META = {
  title: "Nanda's strange night",
  spot: 'elders',
  era: ['vrindavan'],
  from: 29,
  to: 39,
  repeat: false,
};

export default class VNandaVaruna extends Kit {
  async play() {
    const n = this.cast.nanda;
    await this.begin(n, 1.2, 0.7);
    this.pose(n, 'sit');
    this.pose(this.player, 'sit');
    await this.say(n, '{name}. Sit by me. I want to tell someone, and the grown-ups just nod and say "yes, yes, Nanda".', 'calm');
    await this.say(n, 'I went to bathe in the Yamunā before dawn after the Ekādaśī fast. A little too early - the wrong hour. And a servant of Varuṇa, lord of the waters, seized me and carried me down.', 'worried');
    await this.say(n, 'Down, down, into a palace under the river, all pearls and blue light. And then - my boy walked in. My Kṛṣṇa.', 'surprised');
    await this.say(n, 'And the great lord of the waters bowed down to Him! Bowed to my son! And begged His pardon for troubling His father.', 'bliss');
    const c = await this.ask(n, 'Do you believe me, child?', [
      { text: "Of course, Bābā. I've seen what He can do.", prema: 1, reply: "You have. We all have. And still, every evening, He's just my boy who needs His feet washed.", reply_expr: 'bliss' },
      { text: 'It sounds like a wonderful dream.', aff: { elders: 1 }, reply: 'Maybe so. But my clothes were wet, and He was holding my hand when I woke.', reply_expr: 'smile' },
      { text: 'Did they have butter in the palace?', aff: { sakha: 1 }, reply: "Ha! I didn't look. He did, I'm sure.", reply_expr: 'happy' },
    ]);
    await this.quiz(n, "Why did Varuṇa's servant take me, do you think?", ['I bathed at the wrong hour, in the dark', 'I forgot to give a gift', 'I spoke rudely to the river'], 0, "Yes. The demons' hour, they said. A foolish old man in a hurry.", 'No - I bathed too early, in the dark hour. A foolish old man in a hurry.');
    await this.say(n, 'Everyone says, "Nanda, your son must be the Lord Himself." Maybe. But who will tie His dhoti in the morning if I start bowing to Him?', 'smile');
    this.pose(n, 'idle');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
