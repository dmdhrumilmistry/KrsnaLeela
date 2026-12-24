// src/story/chapters/ch74.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.74 - The first worship, and Śiśupāla's end.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Insults heard in silence, and at the end a light that went straight into Him.',
};

export default class Ch74 extends Leela {
  async play() {
    await this.open_card("A tired Yadu soldier arrives at Nanda's gate with news from the great Rājasūya sacrifice.");
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    let s = this.actor('soldier', 'gate+0,1', { name: 'Yadu messenger', state: 'idle' });
    let nanda = this.actor('nanda', 'courtyard', { state: 'sit' });
    let p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.walk(s, 'courtyard+1.4,0.5');
    await this.say(s, 'Mahārāja, forgive my dust. I come from Indraprastha. I was told: tell Nanda first. The sacrifice is done, and something extraordinary happened at it.', 'smile');
    await this.scene('hall', { time: 'noon', music: 'mathura', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'center+-2.5,0', { state: 'sit' });
    const yud = this.actor('king', 'center+0.5,-1', { name: 'Yudhiṣṭhira', state: 'idle' });
    const sis = this.actor('sisupala', 'center+3,0.5', { state: 'idle' });
    this.actor('narada', 'left', { state: 'idle' });
    await this.cam('center', 9.0, 0.01);
    await this.narrate('The hall is full of kings, sages and grandfathers. Before the sacrifice can begin, a question: who should be honoured first? Sahadeva, the wise young Pāṇḍava, answers at once: it should be Kṛṣṇa.');
    const c = await this.ask('', 'A guest of honour should be the best of all. Who, in your heart, deserves the first offering?', [
      { text: 'Kṛṣṇa, obviously.', aff: { sakha: 1 }, prema: 1 },
      { text: 'The eldest king present.', aff: { elders: 1 } },
      { text: 'The strongest warrior.', aff: { forest: 1 } },
    ]);
    await this.narrate('The sages cry "Sādhu!" Yudhiṣṭhira washes Kṛṣṇa\'s feet and sprinkles the water on his head. Flowers fall from the sky.');
    this.flower_rain(3.0);
    await this.narrate("But Śiśupāla - Kṛṣṇa's cousin, and a king of Cedi - leaps to his feet, red with anger.");
    await this.say(sis, 'A cowherd! A mere cowherd, honoured above great kings! A crow in a temple of swans!', 'angry');
    await this.say(sis, 'He has no family and no clan! He steals butter and robs the poor!', 'angry');
    const insults = [0];
    const r = await this.play_game('catch', { title: 'Offer flowers faster than the insults', item: 'item_flower', bad: 'heart', count: 6, seconds: 12.0 });
    await this.narrate('Śiśupāla goes on and on. Kṛṣṇa does not answer. He is silent, like a lion ignoring a jackal. Some kings cover their ears and walk out. The Pāṇḍavas and their allies rise with weapons, and Bhīma stands ready to fight. Śiśupāla draws his sword.');
    await this.say(k, 'Please be calm, friends, and lower your weapons. I will answer him Myself.', 'calm');
    const d = await this.ask(k, '{name}, tell Me: what would you do with someone who shouts at you without end?', [
      { text: 'Listen, as You did.', aff: { elders: 1 }, prema: 1, reply: 'Listening is half of love.', reply_expr: 'smile' },
      { text: 'Shout back.', aff: { sakha: 1 }, reply: 'I know the feeling. But I made a promise.', reply_expr: 'mischief' },
      { text: 'Walk away and play flute.', aff: { forest: 1 }, reply: 'Not bad!', reply_expr: 'laugh' },
    ]);
    await this.narrate("The disc Sudarśana flies from His hand like a small sun, and in one clean stroke the king's head falls. Everyone gasps. Then everyone sees: from Śiśupāla's body a bright light rises and slips into Kṛṣṇa's own feet.");
    await this.liberate(sis, k);
    await this.say(k, 'He thought of Me every day, even with hatred. Nothing else was in his mind. So he came to Me.', 'calm');
    await this.narrate('Yudhiṣṭhira completes the sacrifice. Everyone bathes in the river, and kings take their leave with praise on their lips. The Pāṇḍavas bid Kṛṣṇa goodbye, reluctantly.');
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    s = this.actor('soldier', 'courtyard+1.4,0.5', { name: 'Yadu messenger', state: 'talk' });
    nanda = this.actor('nanda', 'courtyard', { state: 'sit' });
    p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.quiz(s, 'What did Kṛṣṇa do while Śiśupāla insulted Him?', ['Stayed silent and held His friends back', 'Shouted back', 'Left the hall', 'Fought at once'], 0, 'Silent, like a lion ignoring a jackal, until Śiśupāla drew his sword.', 'He stayed silent and held His friends back, {name}.');
    await this.say(nanda, 'Even an enemy, thinking of Him, finds Him. Then what of us, who love Him?', 'bliss');
    this.remember('A Yadu soldier told us how Śiśupāla fell after his insults, and his light entered Kṛṣṇa. Nanda said we should love Him more, not less.');
    await this.close_card();
  }
}
