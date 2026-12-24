// src/story/vignettes/v_riddles.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa tries three riddles on you, then dares you to stump Him.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = { title: "Kṛṣṇa's riddles", spot: 'krsna', era: ['vrindavan'], from: 11, to: 39, repeat: true };
const RIDDLES = [
  { q: "I have a hundred eyes, and not one of them can see. I dance in the rain, and then I ride on Somebody's head. What am I?", a: ['A peacock feather', 'A butterfly', 'A fishing net', "Mother's sari"], yes: "A peacock feather! And this Somebody wears it very handsomely, doesn't He?" },
  { q: 'I am hollow, and full of holes, and I hold nothing at all. But kiss me, and I sing so sweetly the cows stop chewing. What am I?', a: ['A flute', 'A sieve', 'A bamboo basket', 'A conch shell'], yes: 'The flute! Empty things make the best music. Remember that, {name}.' },
  { q: 'You beat me and spin me and pull me all morning long. At the end I give you my heart - soft and white. What am I?', a: ['Yogurt in the churning pot', 'A drum', 'A spinning top', "Balarāma's wrestling partner"], yes: "Yogurt! And its heart is butter - which is why I'm always looking for its heart." },
  { q: "I run all day and never leave my bed. I'm dark, like someone you know, and I sing to Him whenever He comes near. What am I?", a: ['The Yamunā river', 'A sleepy calf', 'A dark cloud', 'The road to Mathurā'], yes: 'The Yamunā! She runs all day and still stays right here in Vraja.' },
  { q: "I'm a little red jewel with a black cap. Every cowherd wears me, and no merchant in the world will buy me. What am I?", a: ['A guñjā seed', 'A ladybird', 'A ruby', 'A cherry'], yes: 'A guñjā seed! Worth nothing in Mathurā, worth everything in Vṛndāvana.' },
  { q: 'Born in the mud, I live in the water, but the water can never make me wet. What am I?', a: ['A lotus', 'A frog', 'A fish', 'A water pot'], yes: 'A lotus! Mud underneath, sunshine on top, and not a drop sticks to it.' },
  { q: "I'm made of clay. I wear a rope necklace and hang from the ceiling to stay safe. And still a certain boy finds me. What am I?", a: ['A butter pot', 'A swing', 'A temple bell', "A bird's nest"], yes: 'A butter pot! The rope was a good try. A mortar and a stool are a better one.' },
  { q: 'Who is the thief that the whole village chases - and when they catch Him, they feed Him even more?', a: ['You, Kṛṣṇa!', 'A monkey', 'Balarāma', 'The wind'], yes: 'Shh! Shh! The answer is… a monkey. Definitely a monkey. Say it with Me.' },
  { q: "I'm a ball of gold that grows on a tree. Bees sing to me, and I smell of rain. What am I?", a: ['A kadamba flower', 'A mango', 'The sun', 'A laḍḍu'], yes: 'A kadamba flower! My favourite tree to climb - and to jump from.' },
  { q: 'I go to the forest every morning and come home every evening, and I never take a single step. What am I?', a: ['Your lunch bundle', 'A bird', 'The sun', 'A cart'], yes: 'Your lunch bundle! It rides on your stick. Mine never comes home full.' },
];

export default class VRiddles extends Kit {
  // answer first; it is shuffled among the others
  async play() {
    const k = this.krsna;
    await this.begin(k);
    await this.say(k, "{name}! You look like someone with a sharp mind today. Let's test it.", 'mischief');
    await this.say(k, "Three riddles. Get them right and you're the cleverest cowherd in Vraja - after Me, of course.", 'smile');
    const order = gd.range(RIDDLES.length);
    gd.shuffle(order);
    let score = 0;
    for (let i = 0; i < 3; i++) {
      const rd = RIDDLES[order[i]];
      const opts = rd.a.slice();
      const answer = opts[0];
      gd.shuffle(opts);
      const ok = await this.quiz(k, rd.q, opts, opts.indexOf(answer), rd.yes, `Ha! No, no - it's ${answer.toLowerCase()}. Think about it… you'll laugh in a moment.`);
      if (ok) {
        score += 1;
        this.emote(this.player, 'star');
      }
    }
    if (score === 3) {
      await this.say(k, "All three! I'll have to find harder ones. Here - a reward from My own secret supply.", 'happy');
      this.emote(k, 'butter');
      this.item('butter', 1);
    } else if (score === 0) {
      await this.say(k, 'Not one! Never mind - you were thinking about lunch. I could tell.', 'mischief');
    } else {
      await this.say(k, `${score} out of three. Not bad for someone who just woke up.`, 'smile');
    }
    const c = await this.ask(k, "Now it's your turn. Ask Me one - try to stump Me!", [
      { text: '"What is darker than a monsoon cloud, and sweeter than butter?"', prema: 1, reply: "Hmm… a cloud made of butter? No? …Oh. Oh! You mean Me. That's not a riddle, that's flattery.", reply_expr: 'bliss' },
      { text: '"What has four legs in the morning and none at night?"', aff: { sakha: 1 }, reply: 'A calf who gets so tired from playing that it lies flat on the grass. Easy!', reply_expr: 'happy' },
      { text: '"What do you call a boy who eats all the butter?"', aff: { elders: 1 }, reply: "…Mother's favourite. Ha! You thought I'd say 'thief'.", reply_expr: 'mischief' },
    ]);
    if (c === 0) {
      this.emote(k, 'love');
    }
    await this.say(k, "Come back tomorrow. I'll have a riddle not even Balarāma can answer - and he knows everything. He says.", 'smile');
    await this.leave();
  }
}
