// src/story/vignettes/r_quiz_remember.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Nanda Bābā tests your memory of the old days. Every right answer makes him smile.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = { title: 'Do you remember?', spot: 'elders', era: ['viraha'], from: 48, to: 81, repeat: true };
const POOL = [
  [
    'When Yaśodā tried to tie Him to the mortar, how short was every rope?',
    ['Two fingers', "One arm's length", 'A whole cubit'],
    'Two fingers. Every rope in Gokula, tied end to end - still two fingers!',
  ],
  [
    'How many days did He hold up Govardhana Hill?',
    ['Seven', 'Three', 'Forty'],
    'Seven days and seven nights, on one little finger, and He never once complained of being hungry.',
  ],
  [
    'How many hoods did the serpent Kāliya have?',
    ['A hundred and one', 'Seven', 'Nine'],
    'A hundred and one. And He danced on them like a boy hopping on stepping stones.',
  ],
  [
    'The demoness Pūtanā came to Gokula disguised as…?',
    ['A beautiful woman', 'An old beggar', 'A cow'],
    "A beautiful woman, all smiles. Even she was given a mother's place in the end, because she fed Him.",
  ],
  [
    'When Brahmā hid the calves and boys, how long were they gone?',
    ['A whole year - though it felt like a moment', 'One night', 'Seven days'],
    'A whole year! And Kṛṣṇa became every one of them - every calf, every boy - and we never noticed. We just loved them all more.',
  ],
  [
    'What did the demon Aghāsura turn himself into?',
    ['A giant snake with his mouth open like a cave', 'A great crane', 'A whirlwind'],
    'A snake as long as a road, mouth open like a mountain cave. And the boys walked right in, laughing.',
  ],
  [
    'Who was taken to the palace of Varuṇa, under the Yamunā?',
    ['Nanda Bābā himself', 'Balarāma', 'Śrīdāmā'],
    'Me! An old fool bathing at the wrong hour. And my son came to fetch me home.',
  ],
  [
    'What did Kṛṣṇa do when the forest fire surrounded the cowherds?',
    ['He told everyone to close their eyes - and swallowed it', 'He called the rain', 'He led them through the river'],
    'Swallowed it! Like a sip of water. Then said, "Open your eyes," and we were all home.',
  ],
];

export default class RQuizRemember extends Kit {
  // question, options (right first), what Nanda says after
  async play() {
    const n = this.cast.nanda;
    await this.begin(n, 1.2, 0.7);
    this.pose(this.player, 'sit');
    await this.say(n, "{name}. Sit with your old Bābā. My memory is going - test it for me. No… you be tested. I'll check.", 'smile');
    const order = gd.range(POOL.length);
    gd.shuffle(order);
    let right = 0;
    for (let i = 0; i < 3; i++) {
      const q = POOL[order[i]];
      const opts = q[1].slice();
      const answer = opts[0];
      gd.shuffle(opts);
      if (await this.quiz(n, q[0], opts, opts.indexOf(answer), q[2], `No, no - ${answer.toLowerCase()}. ${q[2]}`)) {
        right += 1;
      }
    }
    if (this.flag('damodara_secret', false)) {
      await this.say(n, "And I know one more thing. On the day of the rope, you helped Him hide from His mother first. Didn't you? Ha! Yaśodā told me. She knew all along.", 'mischief');
    }
    if (right === 3) {
      await this.say(n, 'Every one! You keep Him in your heart better than I keep the cow-count in my head.', 'bliss');
      this.affinity('elders', 1);
    } else {
      await this.say(n, "It doesn't matter. Even remembering wrongly is remembering Him.", 'smile');
    }
    await this.ask(n, 'Which one do you remember best of all, child?', [
      { text: 'The day of the rope.', aff: { elders: 1 } },
      { text: 'The seven days under the hill.', aff: { sakha: 1 } },
      { text: 'Just His face, coming home with the cows at dusk.', prema: 1 },
    ]);
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
