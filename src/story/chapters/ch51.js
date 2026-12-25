// src/story/chapters/ch51.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.51 - The deliverance of Mucukunda.
// Read: https://vedabase.io/en/library/sb/10/51/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Kṛṣṇa ran from a demon so that an old king could wake and see Him.',
};

export default class Ch51 extends Leela {
  async play() {
    await this.open_card('Nārada comes to the firelight with a story about running away - on purpose.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let nd = this.actor('narada', 'teller', { name: 'Nārada Muni' });
    const y = this.actor('yasoda', 'seat_l');
    let s = this.actor('sridama', 'seat_r');
    const g = this.actor('gopi_b', 'seat_l2');
    let p = this.me('seat_front');
    await this.cam(nd, 8.0, 0.01);
    await this.narrate('A bright light comes down the village road, and the dogs do not bark. It is Nārada Muni, the sage who wanders the three worlds with his vīṇā, carrying news and mischief in equal parts. He has stopped in Vraja for the night. The villagers seat him by the fire.');
    await this.say(nd, 'Nārāyaṇa, Nārāyaṇa. I have just come from Dvārakā. Shall I tell you what your Kṛṣṇa did when the barbarian king Kālayavana stood at the gates of Mathurā?', 'smile');
    const c = await this.ask(nd, 'Take a guess, {name}. What does a hero do when an enemy comes who cannot be killed by Him?', [
      { text: 'Fights him anyway.', aff: { sakha: 1 }, reply: 'A good guess. But Kṛṣṇa is cleverer.', reply_expr: 'smile' },
      { text: 'Runs away.', aff: { forest: 1 }, prema: 1, reply: 'Yes! Raṇachoḍa - ‘the one who leaves the battlefield’. And He did it on purpose.', reply_expr: 'happy' },
      { text: 'Calls the gods.', aff: { elders: 1 }, reply: 'Not this time. He did it Himself.', reply_expr: 'smile' },
    ]);
    await this.scene('mathura', { vision: true, time: 'noon', music: 'battle', mood: 'storm' });
    const k = this.actor('krsna_prince', 'gate+0,0');
    const kl = this.actor('jarasandha', 'gate+0,-4', { name: 'Kālayavana', scale: 1.3 });
    await this.cam('center', 10.0, 0.01);
    await this.narrate("Kālayavana, the barbarian king Nārada has sent against the Yadus, stands outside Mathurā asking for a fight. Kṛṣṇa walks out alone, unarmed, a garland round His neck. The Yavana sees Him and says: 'That is Nārada's Kṛṣṇa! I will fight Him bare-handed. It is not fair to use weapons on a man with none.' He throws down his own weapons.");
    await this.say(kl, 'Come, Kṛṣṇa! Fight me!', 'angry');
    await this.say(k, 'Catch Me first, if you can.', 'mischief');
    this.go(k, 'left+0,0.5', true);
    this.go(kl, 'gate+0,-2', true);
    const h = await this.play_game('herd', { animal: 'cow', count: 3, pen: 'left', objective: 'Run with Kṛṣṇa over the hills, keep Kālayavana close behind!' });
    await this.narrate('Kṛṣṇa runs, and the Yavana runs behind, hand almost touching His heel, but never quite. Over hills, through gorges, across a river - the chase draws on until Kṛṣṇa slips into a cave in the mountain. The Yavana follows, and sees in the dark a figure lying on the floor.');

    await this.scene('cave', { vision: true, time: 'noon', music: 'mathura', mood: 'violet' });
    const mu = this.actor('king', 'back+0,0', { name: 'Mucukunda', state: 'sleep' });
    const kl2 = this.actor('jarasandha', 'front+0,0', { name: 'Kālayavana', scale: 1.3 });
    await this.cam('center', 8.0, 0.01);
    await this.narrate("The sleeper is Mucukunda, an ancient king, born in the family of the Sun. Long ago he helped the gods in a war, and when they asked what boon he wanted, he asked only to sleep. 'Whoever wakes you,' said Indra, 'will be burned by your glance.'");
    await this.say(kl2, 'So, You hide from me, hmm? Having a rest in a dark corner?', 'angry');
    this.sfx('step_grass');
    await this.narrate('The Yavana kicks the sleeper - and the old king, from his sleep of centuries, wakes slowly. He looks around in anger. His eyes fall on Kālayavana, and from his gaze a flame comes out, and consumes the king of the barbarians to ashes.');
    await this.liberate(kl2);
    const d = await this.ask('Nārada Muni', 'Wait. Before Mucukunda sees Kṛṣṇa, what does he feel?', [
      { text: 'Confused: he has just woken from a very long nap.', aff: { sakha: 1 }, reply: "Ha! Yes. He can't tell what year it is.", reply_expr: 'happy' },
      { text: 'Wonder: the cave is full of light.', aff: { forest: 1 }, prema: 1, reply: 'Yes. Light that does not come from the sun.', reply_expr: 'smile' },
    ]);
    const kv = this.actor('krsna_prince', 'center+0,1.5', { glow: true });
    await this.say('Mucukunda', 'Who are You? The light of Your face, Your yellow cloth, Your Śrīvatsa mark! Are You the Lord Himself? Is it You?', 'cry');
    await this.say(kv, 'Yes, I am. You are free from your sleep and from all that. Ask any boon.', 'smile');
    await this.say('Mucukunda', 'My Lord, I do not want a kingdom. I do not want heaven. I want to stay with You. I want only to be free from desire. I want to be Your servant.', 'cry');
    await this.say(kv, 'You have served Me well, as a king. Now go to the ends of the earth, and do penance, and after another life, you will come to Me.', 'smile');
    await this.narrate('Mucukunda, who has slept for ages, looks out of the cave and sees that the people of that age are small and weak, and the trees are small. He bows to Kṛṣṇa, walks north to the Himālayas, and sits in meditation at Badarikāśrama.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    nd = this.actor('narada', 'teller', { name: 'Nārada Muni' });
    s = this.actor('sridama', 'seat_r');
    p = this.me('seat_front');
    await this.say(s, 'Kṛṣṇa ran away, so that someone old could have what he wanted most. That is very Kṛṣṇa.', 'happy');
    await this.say(nd, 'Smart boy. Kṛṣṇa will take all kinds of unusual routes, if it means a devotee gets his wish.', 'smile');
    const q = await this.quiz(nd, 'What did Mucukunda ask for?', ['Nothing but devotion', 'A kingdom', 'To go back to sleep'], 0, 'Yes! After a thousand lifetimes of sleep, he asked only for love.', 'Nothing but devotion. Though I suspect he would also have liked a nap.');
    this.remember('Nārada told us how Kṛṣṇa ran away from Kālayavana on purpose, straight into a cave where an old king lay sleeping.');
    await this.close_card();
  }
}
