// src/story/chapters/ch70.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.70 - Kṛṣṇa's daily routine in Dvārakā; the messenger of the captive kings.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: "He rises before dawn, bathes, gives cows away by the thousand - and still has time for one caged king's letter.",
};

export default class Ch70 extends Leela {
  async play() {
    await this.open_card('A ghee-seller returns from Dvārakā with a day-in-the-life of the King of kings - and everyone has questions.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    let gh = this.actor('gopa_elder', 'courtyard+1,0', { name: 'Ghee-seller Dāmu', state: 'talk' });
    const g1 = this.actor('gopi_a', 'neighbour', { state: 'carry' });
    let p = this.me('courtyard+-1,1.2');
    await this.cam('courtyard', 7.0, 0.01);
    await this.narrate("Dāmu sells ghee in the far cities. He has been to Dvārakā itself. All Vraja's children surround him before he can set down his pots.");
    await this.say(gh, 'I saw the King of Dvārakā going about His day! Before the sun is up, the rooster crows - and the queens complain, because the rooster has woken Him and He must leave their arms.', 'happy');
    await this.say(gh, 'He sits quiet in meditation on Himself - imagine! - then bathes in the sacred water, and prays at dawn.', 'smile');
    const c = await this.ask(gh, 'Guess what He does after His worship, {name}?', [
      { text: 'He goes to milk the cows.', aff: { cows: 1 }, reply: 'Not quite - He gives cows away. Thirteen thousand and eighty-four, with gold-covered horns, to brāhmaṇas.', reply_expr: 'smile' },
      { text: 'He eats a big breakfast.', aff: { forest: 1 }, reply: 'Soon - after He has given gifts.', reply_expr: 'mischief' },
      { text: 'He looks at Himself in the mirror.', aff: { gopi: 1 }, reply: 'Ha! He is far too busy for mirrors. He greets the sun and gives gifts.', reply_expr: 'laugh' },
    ]);
    const r = await this.play_game('count', { animal: 'cow', total: 7, question: 'Dāmu shows how cows are given. How many cows passed in the line?' });
    await this.say(gh, 'Then He goes to the assembly hall, Sudharmā. The minstrels sing, dancers dance, even the demigods watch. And His wisdom settles every dispute - I saw the kings listen to Him like children.', 'smile');
    await this.scene('hall', { time: 'noon', music: 'dvaraka', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'throne', { state: 'sit', face: 'front' });
    const m = this.actor('king', 'door', { name: 'Messenger', state: 'bow' });
    await this.cam(k, 7.0, 0.01);
    await this.narrate('A stranger enters, scratched with the road: a messenger of the twenty thousand kings that Jarāsandha, the king of Magadha, keeps in his mountain fort.');
    await this.say(m, 'O Kṛṣṇa, protector of those who surrender: the captive kings fold their hands. We are weary. Our pride is gone. Please free us, though we are small before You.', 'cry');
    await this.say(k, 'Your message is heard, friend.', 'calm');
    await this.narrate('In that very moment the sage Nārada steps in, bringing news of the Pāṇḍavas: Yudhiṣṭhira wishes to perform the Rājasūya, a royal sacrifice, and begs Kṛṣṇa to come.');
    const d = await this.ask(k, 'I am asked for two things at once: to help the Pāṇḍavas and to free the kings. Which of them should I do first?', [
      { text: 'Free the kings.', aff: { gopi: 1 }, reply: 'My heart goes there first too.', reply_expr: 'smile' },
      { text: 'Go to the sacrifice.', aff: { elders: 1 }, reply: 'Duty calls. Yes.', reply_expr: 'smile' },
      { text: 'Ask Uddhava.', aff: { sakha: 1 }, reply: 'Exactly. He is wise. Let Me ask him.', reply_expr: 'happy' },
    ]);
    await this.scene('gokula', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    gh = this.actor('gopa_elder', 'courtyard+1,0', { name: 'Ghee-seller Dāmu', state: 'talk' });
    p = this.me('courtyard+-1,1.2');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(gh, "A king who gives to thousands, listens to thousands, and still hears one prisoner's cry. That is Kṛṣṇa of Dvārakā.", 'bliss');
    await this.ask(p, 'Dāmu looks at you kindly. "Did you want to ask something?"', [
      { text: 'Does He still eat with His hands?', prema: 1, reply: "Yes, dear. And when no one's looking, He says: 'There's no butter like Mother's.'", reply_expr: 'bliss' },
      { text: 'Does He ever speak of us?', prema: 1, aff: { sakha: 1 }, reply: "Once I saw Him gaze north at the fading light, and He said, softly, 'Vraja'.", reply_expr: 'smile' },
    ]);
    this.remember("A ghee-seller told us of Kṛṣṇa's day in Dvārakā, thirteen thousand cows given in gift. I asked if He still eats with His hands.");
    await this.close_card();
  }
}
