// src/story/chapters/ch42.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.42 - Trivakrā; the bow of Kaṁsa is broken.
// Read: https://vedabase.io/en/library/sb/10/42/
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: "Even a bow that ten thousand men couldn't draw bent like a reed in His hand.",
};

export default class Ch42 extends Leela {
  async play() {
    await this.open_card('A hunchbacked woman with a bowl of sandalwood, and a bow that is guarded like a god.');
    await this.scene('mathura', { time: 'afternoon', music: 'mathura', mood: 'warm' });
    let k = this.actor('krsna', 'street+0,1');
    let b = this.actor('balarama', 'street+1.4,1.2');
    const s = this.actor('sridama', 'street+-1.2,1.4');
    let p = this.me('street+0.2,2.2');
    await this.cam(k, 8.0, 0.01);
    await this.narrate('Wearing their silks and garlands, the brothers walk on down the royal road. Soon they see a young woman coming toward them, carrying a bowl of ointment: sandalwood, saffron, and sweet-smelling paste. Her back is bent and her body twisted in three places. People call her Trivakrā.');
    const t = this.actor('gopi_c', 'shop+0,1', { name: 'Trivakrā' });
    await this.walk(t, 'street+-1,0.4');
    await this.say(k, 'Beautiful lady, who is this fragrant ointment for? Please tell us the truth. Give some to us and you will be greatly blessed.', 'smile');
    await this.say(t, 'It is for Kaṁsa. I am his favourite ointment-maker. But I know no one else on this earth has Your hands, Your eyes… Take it all, and have it, dear one.', 'happy');
    const a = await this.ask(k, 'She has given everything. Shall we thank her with a gift?', [
      { text: 'Straighten her back - You can do it!', aff: { gopi: 1 }, prema: 1, reply: 'Yes. Hold her feet down for Me, {name}?', reply_expr: 'mischief' },
      { text: 'Just say thank you. A kind word is enough.', aff: { elders: 1 }, reply: 'Thank you is nice, but I think I have a bigger gift in mind.', reply_expr: 'smile' },
      { text: 'Ask her to dance with us.', aff: { sakha: 1 }, reply: 'Dancing is for later - we have something to fix first.', reply_expr: 'mischief' },
    ]);
    await this.narrate('Smeared with sandalwood and saffron, the two brothers shine. Kṛṣṇa puts His toes on her feet and two fingers under her chin, and gently pulls her up. In an instant her back is straight, her limbs are even, and she is the loveliest woman in the street.');
    await this.walk(k, 'street+0.5,0.8');
    this.flash(C(1, 0.95, 0.8));
    this.sfx('sparkle');
    this.pose(t, 'dance');
    await this.say(t, "I am straight! I'm - oh. I'm straight. Please come to my home, dear one. You must not leave me like this!", 'cry');
    await this.say(k, 'I have a task to do first, lady. When it is done, I promise I will visit you. Wait for Me.', 'smile');
    this.set_flag('promise_to_trivakra', true);
    this.remove(t);

    // street / merchants
    await this.narrate('As the three friends walk, the merchants of Mathurā honour them with betel nut, garlands, gifts of all kinds. Women who see them forget their pots and their hair. Soon the brothers ask a passer-by where the great bow of sacrifice is kept.');
    const q = await this.quiz(k, '{name}, quick - what do you think a king does with a bow that a crowd of guards watches day and night?', ['Shows it off', 'Hides it from thieves', 'Lets cowherds play with it'], 0, "Yes, a big bow means a big ego. Let's go see it.", "Mostly he shows it off. Let's see whether it likes visitors.");
    await this.scene('arena', { time: 'afternoon', music: 'mathura', mood: 'warm' });
    k = this.actor('krsna', 'center+0,2');
    b = this.actor('balarama', 'center+1.4,2.2');
    p = this.me('center+0.2,3');
    const bow = this.actor('soldier', 'dais+-2,0', { name: 'Bow guard' });
    const bow2 = this.actor('soldier', 'dais+2,0', { name: 'Bow guard' });
    await this.cam('dais', 10.0, 1.0);
    await this.narrate("Inside the great hall is the bow, wide as a house and decorated with jewels, shining like Indra's rainbow. Guards stand around it with their hands on their swords.");
    await this.walk_all([[k, 'dais+0,1.5'], [b, 'center+1.2,2.0']]);
    await this.say(bow, "Boy! Stop! That is the king's bow! No one touches it, on pain of death!", 'angry');
    await this.say(k, 'Is it very heavy? I have lifted heavier - a mountain, a few years ago. Well, I am only a boy…', 'mischief');
    const d = await this.ask(k, 'What should I do, {name}? The guards look nervous.', [
      { text: "Lift it - they can't stop You.", aff: { sakha: 1 }, prema: 1, reply: 'Thank you for believing in Me.', reply_expr: 'happy' },
      { text: 'Wait a moment - just to be polite.', aff: { elders: 1 }, reply: "I waited a full breath. That's polite enough.", reply_expr: 'smile' },
      { text: 'Distract the guards while He does it.', aff: { forest: 1 }, reply: 'A cunning plan! Do it.', reply_expr: 'mischief' },
    ]);
    if (d === 2) {
      const r = await this.play_game('tap', { title: 'Distract the guards', hint: 'Tap to shout and wave and make a ruckus!', icon: 'aff_sakha', taps: 12, seconds: 6.0, sound: 'laugh_child' });
      await this.say(bow, "Who's making that noise? Ha - silly children!", 'angry');
    }
    await this.narrate('Before the guards can act, Kṛṣṇa lifts the mighty bow with one hand, strings it in an instant, draws it, and snaps it in two as an elephant snaps a stalk of sugarcane - and the crack shakes Mathurā to its walls.');
    this.sfx('thunder');
    this.shake(0.7);
    this.flash(C(1, 1, 1));
    this.fx('sparkle', 'dais', { amount: 40 });
    await this.wait(0.6);
    await this.narrate("The sound fills the sky and the earth. Kaṁsa, in his palace, trembles. His guards cry out in rage and rush at the brothers, shouting, 'Seize them! Kill them!'");
    const r2 = await this.play_game('dodge', { hazard: 'debris', seconds: 8.0, density: 0.6 });
    await this.narrate("But the brothers, with the broken pieces of the bow in hand, strike down the guards and the king's soldiers fall back. Kṛṣṇa and Balarāma walk out, smiling, to the outskirts of the town, where the cowherds are camped.");
    this.remove(bow);
    this.remove(bow2);
    await this.say(b, 'That was a very expensive stick, Kanhā.', 'mischief');
    await this.say(k, 'Dada, I think it was.', 'smile');
    await this.scene('mathura', { time: 'night', music: 'mathura', mood: 'violet' });
    const kam = this.actor('kamsa', 'palace+0,1', { name: 'Kaṁsa' });
    await this.narrate('Meanwhile, Kaṁsa, hearing that the bow is broken, cannot sleep. Every time he shuts his eyes he sees his own head missing, or a shadow without a body. He sees stars where there should be none. He sees a hundred bad signs in the darkness.');
    await this.say(kam, 'Who are they? Who ARE those boys?', 'worried');
    await this.think('(The brothers are sleeping now, in the cowherd camp outside the walls. Kṛṣṇa lies on His side, the way He used to in Gokula, perfectly at peace.)');
    this.remember("I saw Kṛṣṇa straighten Trivakrā with His two fingers, and snap Kaṁsa's great bow like a bean pod. That night, only the king stayed awake.");
    await this.close_card();
  }
}
