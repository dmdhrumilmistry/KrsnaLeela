// src/story/chapters/ch09.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.9 - Mother Yaśodā binds Lord Kṛṣṇa (the Dāmodara-līlā).
// Read: https://vedabase.io/en/library/sb/10/9/
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: 'No rope in Gokula was long enough to tie Him, until He saw how tired His mother was.',
};

export default class Ch09 extends Leela {
  async play() {
    await this.open_card('Kārttika month. A pot of yogurt, a churning rope, and a mother who cannot stop singing about her son.');
    await this.scene('gokula', { time: 'dawn', music: 'vraja_morning', mood: 'warm' });
    const y = this.actor('yasoda', 'churn', { state: 'churn', face: -1 });
    const k = this.actor('krsna_baby', 'door+0.6,0.4', { state: 'sleep' });
    const g1 = this.actor('gopi_a', 'neighbour', { state: 'carry' });
    const p = this.me('courtyard+1.5,1.8');
    await this.cam(y, 7.0, 0.01);
    await this.narrate('Before sunrise, while the maidservants are busy elsewhere, Mother Yaśodā churns the yogurt herself - and as she churns, she sings about everything her little boy did yesterday.');
    await this.say(y, '♪ …and then He tipped the whole pot over the calf, and laughed, and said the calf did it… ♪', 'bliss');
    await this.walk(p, 'churn+2,1');
    this.face(p, y);
    await this.say(y, "{name}! Up so early? Come, take the other end of the rope. My Gopāla is sleeping - let's have fresh butter waiting when He wakes.", 'smile');
    this.pose(p, 'churn');
    const r = await this.play_game('tap', { title: 'Churn the butter', hint: 'Pull the churning rope in rhythm with Yaśodā - tap, tap, tap!', icon: 'aff_elders', taps: 22, seconds: 9.0, sound: 'drum_dha' });
    this.pose(p, 'idle');
    if (r.won) {
      await this.say(y, 'Look how quickly the butter came! Your arms are stronger than mine.', 'happy');
      this.affinity('elders', 1);
    } else {
      await this.say(y, "Slowly, slowly - butter comes to those who wait. It's nearly there.", 'smile');
    }
    this.item('butter', 1);

    // Kṛṣṇa wakes up hungry
    await this.narrate('Then - small footsteps. Kṛṣṇa has woken, hungry, and toddles straight to His mother and grabs the churning rod so she must stop.');
    this.pose(k, 'idle');
    await this.walk(k, 'churn+-0.8,0.6');
    this.face(k, y);
    this.expr(k, 'sad');
    this.pose(y, 'idle');
    await this.say(k, 'Ma… Ma! Milk!', 'sad');
    await this.say(y, 'My hungry one.', 'bliss');
    this.pose(y, 'hug');
    await this.wait(1.0);
    this.sfx('splash', 0.4);
    await this.narrate('Just then, on the stove, the milk begins to boil over. Yaśodā sets Kṛṣṇa down - before He is finished - and rushes off to save it.');
    await this.walk(y, 'home+-2,0', true);
    this.remove(y);

    // The broken pot
    this.expr(k, 'angry');
    await this.say(k, 'Hmph.', 'angry');
    await this.narrate('Kṛṣṇa bites His red lips. His eyes fill with false tears. He picks up a stone-');
    this.sfx('pot_break');
    this.shake(0.15);
    this.fx('butter', 'churn');
    await this.wait(0.6);
    this.expr(k, 'mischief');
    await this.narrate('- and the yogurt pot breaks. Then He scoops up the fresh butter, and slips away into the house.');
    await this.walk(k, 'mortar+0.2,0.3');
    this.pose(k, 'sit');
    await this.wait(0.5);
    await this.narrate('A moment later He is sitting on an upturned wooden mortar, handing butter out to a crowd of monkeys, glancing around like a little thief.');
    await this.walk(p, 'mortar+1.4,1.2');
    this.face(p, k);
    this.face(k, p);
    await this.say(k, "Shh! {name}! You didn't see anything.", 'mischief');
    const c = await this.ask(k, '', [
      { text: 'I saw nothing at all, Kṛṣṇa.', aff: { sakha: 1 }, reply: 'Good! A real friend. Here - this lump is the best one.', reply_expr: 'happy' },
      { text: 'Mother Yaśodā will be sad about the pot…', aff: { elders: 1 }, reply: "She'll laugh. She always laughs. …Mostly.", reply_expr: 'mischief' },
      { text: 'Can I have some butter too?', aff: { forest: 1 }, prema: 1, reply: "Monkeys first - they're poorer than you. …All right, one for you.", reply_expr: 'happy' },
    ]);
    this.item('butter', 1);
    this.emote(k, 'butter');
    this.set_flag('damodara_secret', c === 0);

    // Yaśodā returns
    const y2 = this.actor('yasoda', 'home+-2,0');
    await this.walk(y2, 'churn+0,0.5');
    this.face(y2, 'mortar');
    await this.narrate('Mother Yaśodā comes back to find the broken pot - and smiles. She knows exactly who did this. The trail of buttery footprints leads to the mortar.');
    await this.say(y2, 'So. The thief has taken his loot to the monkeys.', 'mischief');
    this.pose(y2, 'idle');
    await this.walk(y2, 'mortar+-2.2,0.2');
    this.expr(k, 'surprised');
    this.emote(k, '!');
    await this.narrate('Kṛṣṇa sees her coming with a stick in her hand. He jumps down and runs - as if afraid.');
    this.pose(k, 'idle');
    this.go(k, 'yard_right+2,1', true);
    const c2 = await this.ask('', 'Kṛṣṇa is running right toward you!', [
      { text: 'Spread your arms and catch Him for Mother.', aff: { elders: 1 } },
      { text: 'Step aside and let Him escape!', aff: { sakha: 1 } },
      { text: 'Run with Him!', aff: { sakha: 1 }, prema: 1 },
    ]);
    if (c2 === 2) {
      this.go(p, 'yard_right+3,1.6', true);
    }
    await this.walk(y2, 'yard_right+0.8,1', true);
    await this.narrate('Yogīs cannot catch Him even in meditation. But His mother, her braid coming loose and flowers falling from her hair, runs after Him and catches His hand.');
    this.face(k, y2);
    this.expr(k, 'cry');
    this.pose(k, 'cry');
    await this.say(y2, 'Naughty one! What shall I do with you?', 'angry');
    await this.narrate('He rubs His eyes with His fists, smearing the black kajal. Seeing Him so frightened, she throws the stick away. Instead she decides simply to tie Him up, so He cannot run off while she works.');
    await this.say(y2, '{name}, bring me a rope - any rope!', 'worried');

    // Two fingers short
    await this.walk(y2, 'mortar+-0.8,0.4');
    this.go(k, 'mortar+0.3,0.5');
    this.pose(k, 'idle');
    const tries = [0];
    const r2 = await this.play_game('gather', {
      label: 'rope',
      icon: 'keep_rope',
      count: 4,
      objective: 'Gather ropes from the houses of Gokula',
      spots: ['neighbour+0,1', 'neighbour2+0,1', 'cart+0.8,0', 'cowshed+-2,1.6'],
      on_pick: async (i) => {
        tries[0] = i;
        await this.say(y2, ['Still two fingers short! Bring another.', 'Again two fingers short? How is this possible?', "I've tied ten ropes together - still two fingers!", 'Every rope in Gokula… and still just two fingers short.'][Math.min(i - 1, 3)], 'surprised');
      },
    });
    const g2 = this.actor('gopi_b', 'mortar+2.2,-0.6');
    this.face(g1, 'mortar');
    this.face(g2, 'mortar');
    await this.say(g2, "Yaśodā, look - the whole village's ropes, and your son's little waist is still not tied!", 'happy');
    this.pose(g2, 'laugh');
    await this.narrate('The gopīs laugh. Yaśodā laughs too, but she is tired now. Her face is wet with perspiration, and the flowers have fallen from her hair.');
    this.pose(g2, 'idle');
    this.expr(y2, 'sad');
    await this.wait(0.5);
    await this.narrate("Kṛṣṇa sees His mother's tiredness. And then - out of His own mercy - the rope is long enough.");
    this.flash(C(1, 0.95, 0.85));
    this.fx('sparkle', k.head_position(), { amount: 40 });
    this.sfx('sparkle');
    this.expr(k, 'bliss');
    this.expr(y2, 'bliss');
    await this.caption('Dāmodara - the one whose waist is bound with a rope.', 3.0);
    await this.narrate("The Lord of the universe, who cannot be bound by anything, is bound by His mother's love.");
    await this.walk(p, 'mortar+1.2,1.0');
    this.face(p, k);
    this.face(k, p);
    await this.say(k, '{name}… I let her, you know.', 'smile');
    const ok = await this.quiz(k, 'Tell me - how short was every rope?', ['Two fingers', "One arm's length", 'Just a little', 'It was long enough'], 0, "Two fingers! One finger was Mother's effort, and one was My mercy. Without both, no rope is long enough.", "Two fingers! Mother's effort and My mercy - one finger each. Remember that.");
    this.keepsake('rope');
    this.remember('I carried every rope in Gokula to the mortar, and none was long enough - until He saw His mother was tired.');
    await this.narrate('Yaśodā goes back to her housework. And Kṛṣṇa, tied to the heavy mortar, looks across the yard at two tall arjuna trees…');
    await this.cam('twin_trees', 8.0, 2.0);
    await this.close_card();
  }
}
