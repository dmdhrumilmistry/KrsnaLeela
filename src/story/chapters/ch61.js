// src/story/chapters/ch61.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.61 - Balarāma slays Rukmī.
// Read: https://vedabase.io/en/library/sb/10/61/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Even a very large family can have one wedding go wrong, and a patient elder brother can lose his patience at last.',
};

export default class Ch61 extends Leela {
  async play() {
    await this.open_card('Nanda reads a fourth letter, from a Dvārakā so full of children that Uddhava stopped counting.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let n = this.actor('nanda', 'teller', { name: 'Nanda' });
    let y = this.actor('yasoda', 'seat_l');
    let s = this.actor('sridama', 'seat_r');
    const g = this.actor('gopi_b', 'seat_l2');
    let p = this.me('seat_front');
    await this.cam(n, 8.0, 0.01);
    await this.narrate("Nanda is no longer so quick at reading, but he reads this letter slowly, enjoying it. It begins with a count. Each of Kṛṣṇa's thousands of wives has ten sons; the sons have grown up, married, and had children of their own.");
    await this.say(y, 'So many grandchildren! Does He know all their names?', 'surprised');
    await this.say(n, '"He knows every one. Today I will tell you of a wedding, and of a game of dice, and of Balarāma\'s anger."', 'smile');
    const c = await this.ask(n, 'Why do you think a wedding might go wrong, {name}?', [
      { text: 'Someone is rude.', aff: { elders: 1 }, prema: 1, reply: 'Yes, someone was.', reply_expr: 'smile' },
      { text: 'Someone cheats at a game.', aff: { sakha: 1 }, reply: "Ha! That's closer.", reply_expr: 'happy' },
      { text: "Someone doesn't get invited.", aff: { gopi: 1 }, reply: 'Not this time.', reply_expr: 'smile' },
    ]);
    await this.scene('hall', { vision: true, time: 'afternoon', music: 'story', mood: 'gold' });
    const bl = this.actor('balarama_prince', 'before_throne+0,1');
    const kk = this.actor('krsna_prince', 'right+0,1.5');
    const rm = this.actor('sisupala', 'left+0,1.5', { name: 'Rukmī' });
    const an = this.actor('sudama', 'center+0,1.5', { name: 'Aniruddha' });
    await this.cam('center', 10.0, 0.01);
    await this.narrate("Rukmī, Rukmiṇī's elder brother, once had his head shaved, half-bald, by Kṛṣṇa. He still lives in anger, but he has a lovely granddaughter, Rocanā, and he now gives her in marriage to Aniruddha, Kṛṣṇa's grandson (his own daughter had already chosen Aniruddha's father, Pradyumna). Kṛṣṇa and Balarāma go to the wedding in Bhojakaṭa, with all the Yadu family.");
    await this.say(rm, "So the cowherd's clan has arrived. I hope they can sit properly at a king's table.", 'angry');
    await this.narrate("After the wedding, the kings of Kaliṅga advise Rukmī: 'Challenge Balarāma to dice. He is weak at it, though He loves it.' Rukmī, who loves a quarrel, agrees.");
    const d = await this.ask('Nanda', 'What would you do if challenged to dice by someone who has insulted you?', [
      { text: "Refuse. It isn't a good game to play angry.", aff: { elders: 1 }, prema: 1, reply: 'Wise! Balarāma, alas, did not.', reply_expr: 'smile' },
      { text: "Accept. Show him how it's done.", aff: { sakha: 1 }, reply: 'Balarāma did, and began to win.', reply_expr: 'mischief' },
      { text: 'Ask someone neutral to watch.', aff: { forest: 1 }, reply: 'That would have saved a lot of trouble.', reply_expr: 'smile' },
    ]);
    const r = await this.play_game('memory', { title: 'The dice game - match the pairs', icons: ['keep_ball', 'keep_bell', 'keep_stone', 'keep_lamp'], seconds: 30 });
    await this.narrate("Rukmī wins the first round, and the king of Kaliṅga laughs out loud at Balarāma. Balarāma wins the next, at a hundred thousand coins, but Rukmī cries that it was his by cheating. Balarāma wins again, at a hundred million in gold, and again Rukmī cries 'It was mine!' The kings of Kaliṅga laugh and say: 'Cowherds don't understand dice. They know only cows.'");
    await this.say(bl, 'Rukmī, you cheat.', 'angry');
    await this.say(rm, 'A cowherd! Roaming in forests with cattle! What do you know of dice? Kings alone play it well.', 'angry');
    await this.narrate("A voice from the sky says: 'Balarāma has won, fairly.' But Rukmī rejects even that. Balarāma's eyes turn red. His anger rises, and, as the sun at noon, His patience ends.");
    await this.narrate('He takes up a club. He strikes once. Rukmī, who had mocked and cheated, falls to the ground, and his life ends. The kings, afraid, flee. No one dares to follow.');
    await this.vanish(rm);
    await this.narrate("Kṛṣṇa, who was present, said nothing. He could not approve of the insult to His brother, nor of His brother's anger. He thought of Rukmiṇī, and was silent. Balarāma and the Yadus put Aniruddha and his bride in a chariot, and rode back to Dvārakā.");
    const q = await this.quiz('Nanda', '{name}, why did Kṛṣṇa not take a side?', ['He loved both His brother and His wife, and her brother had been the wrong one', 'He was asleep', 'He had left already'], 0, 'Yes. It is hard to be the one who loves both parties of a quarrel.', "He loved both Balarāma and Rukmiṇī. Rukmiṇī's brother was the one at fault, but He could not rejoice.");
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    n = this.actor('nanda', 'teller', { name: 'Nanda' });
    y = this.actor('yasoda', 'seat_l');
    s = this.actor('sridama', 'seat_r');
    p = this.me('seat_front');
    await this.say(s, 'Dāū Bhaiyā has such a temper! I remember when He pulled the Yamunā with His plough.', 'happy');
    await this.say(n, 'He is the strongest of us. He has never learned how to be afraid. And for the same reason He has never learned how to forgive an insult.', 'smile');
    await this.ask(n, 'Do you think Balarāma was right?', [
      { text: 'Rukmī deserved it.', aff: { sakha: 1 }, reply: 'Perhaps. But a quiet heart is a stronger one.', reply_expr: 'calm' },
      { text: 'He should have been more patient.', aff: { elders: 1 }, prema: 1, reply: 'Yes, even a hero must learn that.', reply_expr: 'smile' },
    ]);
    this.remember("Nanda read us the letter of Rukmī's dice game. Even Balarāma has a limit. Kṛṣṇa, who loves everyone, has none.");
    await this.close_card();
  }
}
