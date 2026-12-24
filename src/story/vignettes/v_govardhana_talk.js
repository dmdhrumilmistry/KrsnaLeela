// src/story/vignettes/v_govardhana_talk.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Seven days under the hill. Kṛṣṇa wants to know how your stick held up.
import Kit from './_kit.js';

export const META = { title: 'Under the hill', spot: 'krsna', era: ['vrindavan'], from: 26, to: 39, repeat: false };

export default class VGovardhanaTalk extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    await this.say(k, "{name}! How's your arm? You held your stick up against the hill for seven whole days. I saw you.", 'mischief');
    const c = await this.ask(k, 'Was it heavy?', [
      { text: 'Very heavy! I think I helped a lot.', aff: { sakha: 1 } },
      { text: "It didn't feel heavy at all. It felt like holding up a flower.", prema: 1 },
      { text: 'I was too busy watching Your face to notice.', aff: { gopi: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.say(k, 'You did! Without your stick, the whole hill might have wobbled. …Probably not. But it might have.', 'mischief');
        break;
      }
      case 1: {
        await this.say(k, "A flower. Yes. That's exactly how it felt to Me too.", 'bliss');
        break;
      }
      case 2: {
        await this.say(k, 'Everyone was! Seven days, and not one of you got hungry or thirsty. Do you know why? Because you forgot to.', 'smile');
        break;
      }
    }
    await this.quiz(k, 'Who sent all that rain?', ['Indra, the king of heaven', 'The Yamunā', 'A demon from Mathurā'], 0, "Indra! He was angry because we worshipped the hill and the cows instead of him. Now he's sorry, and we're friends.", 'It was Indra, the king of heaven. He was cross that we worshipped the hill instead of him.');
    await this.quiz(k, 'And how many hands did I need to hold it up?', ['Just one', 'Both of them', 'None - it floated'], 0, 'Just one! Like a little boy holding up a mushroom for an umbrella. The other hand was free for a laḍḍu.', 'Just one! Like a boy holding up a mushroom. The other hand was free for a laḍḍu.');
    await this.say(k, 'Now you try. Balance your stick on one finger, the way I balanced Govardhana. Steady… steady…', 'happy');
    this.pose(this.player, 'lift');
    const r = await this.play_game('hold', { title: 'Balance like Giridhārī', hint: 'Hold and release to keep the stick upright inside the golden band.', seconds: 12, difficulty: 0.45, icon: 'keep_stone' });
    this.pose(this.player, 'idle');
    if (r.score >= 0.5) {
      await this.say(k, "Look at that! Giridhārī the Second. I'll call you when the next storm comes.", 'happy');
      this.affinity('sakha', 1);
    } else {
      await this.say(k, 'It fell on your head! Never mind. Hills are easier than sticks. Really.', 'mischief');
    }
    if (!this.has_keep('stone')) {
      await this.say(k, 'Here - a little stone from Govardhana. He wanted you to have it. I asked him.', 'smile');
      this.keepsake('stone');
    }
    await this.leave();
  }
}
