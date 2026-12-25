// src/story/chapters/ch48.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.48 - Kṛṣṇa pleases His devotees (Trivakrā, Akrūra).
// Read: https://vedabase.io/en/library/sb/10/48/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: "A promise to a hunchbacked woman, a visit to an uncle's house - Kṛṣṇa keeps every promise, even the small ones.",
};

export default class Ch48 extends Leela {
  async play() {
    await this.open_card('A Yadu messenger rides into the village with dust on his boots, and news that begins: "He keeps His promises."');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    let y = this.actor('yasoda', 'courtyard+-2,0.8');
    const s = this.actor('sridama', 'courtyard+2,0.8');
    const gp = this.actor('gopi_b', 'courtyard+0.2,2');
    let p = this.me('courtyard+-1,1.8');
    await this.cam(m, 8.0, 0.01);
    await this.narrate("Months after Uddhava went back, a messenger from the Yadu court of Mathurā comes into the courtyard of Nanda's house. Yaśodā brings him water. The children gather round, because messengers always carry news.");
    await this.say(m, "I come from Mathurā, with Kṛṣṇa's love. He is well. He wants me to tell you what He did the week after the festival.", 'smile');
    await this.say(y, 'Does He eat? Does He sleep? Does He still like butter?', 'worried');
    await this.say(m, 'He eats everything He is given, Mā - and yes, He asks for butter.', 'happy');
    await this.say(y, 'Hah! I knew it.', 'bliss');
    const guess = await this.ask(m, 'Before I tell you - what do you think Kṛṣṇa did first, once He was free to do whatever He liked?', [
      { text: 'Went straight to the palace.', aff: { elders: 1 }, reply: 'No, He did not go to the palace.', reply_expr: 'smile' },
      { text: 'Kept a promise to someone.', aff: { sakha: 1 }, prema: 1, reply: 'Right! You know Him well.', reply_expr: 'happy' },
      { text: 'Went looking for butter.', aff: { cows: 1 }, reply: 'Ha. Eventually. But first, something else.', reply_expr: 'mischief' },
    ]);
    await this.scene('mathura', { vision: true, time: 'evening', music: 'story', mood: 'gold' });
    const k = this.actor('krsna_prince', 'center+-1,1.5');
    const u = this.actor('uddhava', 'center+1,1.5');
    const t = this.actor('gopi_c', 'shop+0,1', { name: 'Trivakrā' });
    await this.cam('center', 9.0, 0.01);
    await this.narrate('Kṛṣṇa, with Uddhava beside Him, walks to the home of Trivakrā - the woman He straightened on the day He entered Mathurā. Her house is full of lamps and incense, and a bed spread with silk.');
    await this.say(t, 'My Lord! Come in! Sit, here, on the best seat. I have waited, as You said I should.', 'bliss');
    await this.say(k, 'I came, as I promised. It was a small promise, but I kept it.', 'smile');
    await this.say(t, "Stay with me a while, dear one. Don't go! Please don't leave me alone tonight.", 'cry');
    const c = await this.ask('Yadu messenger', "What would you have done in Kṛṣṇa's place?", [
      { text: 'Stayed a little to keep her happy.', aff: { gopi: 1 }, reply: 'He gave her a little time, and a lot of love.', reply_expr: 'smile' },
      { text: 'Said, "Another day, I have work."', aff: { elders: 1 }, reply: 'He said something like that, with such sweetness she did not feel refused.', reply_expr: 'smile' },
      { text: 'Brought her to Vraja.', aff: { sakha: 1 }, reply: 'A lovely thought. But her home was in Mathurā, so He stayed and promised again.', reply_expr: 'smile' },
    ]);
    await this.narrate('Kṛṣṇa blessed her, gave her the happiness she wished for, and then left her, with her whole heart still smiling.');
    await this.narrate('Next the brothers go to the house of Akrūra, the uncle who came to Vraja to fetch them. He receives them with joy.');
    const a = this.actor('akrura', 'palace+-1,1', { name: 'Akrūra' });
    this.remove(t);
    await this.say(a, "Lord! It is a blessing that You came to my house. You and Balarāma have ended Kaṁsa and lifted the earth's burden, and now You honour my house with Your feet. I am the luckiest man in Mathurā.", 'cry');
    const r = await this.play_game('offer', { title: "Welcome Kṛṣṇa to Akrūra's house", items: [
      { icon: 'keep_lotus', name: 'Lotus flowers', good: true },
      { icon: 'keep_lamp', name: 'A lamp', good: true },
      { icon: 'keep_garland', name: 'A garland', good: true },
      { icon: 'keep_ball', name: 'A rough dice game', good: false },
      { icon: 'keep_horn', name: 'A war horn', good: false },
    ], need: 3 });
    await this.say(k, "Uncle, you are like a father and a teacher to Us, and We depend on you. The Pāṇḍavas, My aunt Kuntī's sons, live in Hastināpura now under Dhṛtarāṣṭra, and I hear they are not treated fairly. Go and see them. See how things are in Hastināpura, and bring Me news.", 'smile');
    await this.narrate('That is how Kṛṣṇa honours devotees: with His time, with His presence, and with an errand that makes them feel important.');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    y = this.actor('yasoda', 'courtyard+-2,0.8');
    p = this.me('courtyard+-1,1.8');
    await this.say(y, "He kept His promise to Trivakrā? Then He will keep His promise to me. 'I will come.' He said it, you know.", 'cry');
    await this.say(m, "He will come. I don't know when. But I never heard Him say something and not mean it.", 'smile');
    const q = await this.quiz(m, 'Quick quiz, {name}: who did Kṛṣṇa send Akrūra to visit?', ['The Pāṇḍavas in Hastināpura', 'The king of Dvārakā', 'Jarāsandha'], 0, "Yes - the sons of Pāṇḍu, His aunt Kuntī's children.", "The Pāṇḍavas in Hastināpura - Kuntī's sons. Dvārakā wasn't built yet.");
    this.remember('A Yadu messenger told us that Kṛṣṇa kept His promise to Trivakrā and visited Akrūra. Yaśodā asked whether He still likes butter. He does.');
    await this.close_card();
  }
}
