// src/story/chapters/ch71.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.71 - Uddhava's counsel; Kṛṣṇa goes to Indraprastha.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Uddhava wrote that Kṛṣṇa chose to go, and the city of the Pāṇḍavas turned out with flowers to meet Him.',
};

export default class Ch71 extends Leela {
  async play() {
    await this.open_card('Another letter from Uddhava - this time about wise counsel, a long chariot road, and a joyful welcome.');
    await this.scene('gokula', { time: 'evening', music: 'vraja_evening', mood: 'warm' });
    let nanda = this.actor('nanda', 'courtyard', { state: 'sit' });
    let u = this.actor('uddhava', 'courtyard+1.8,0.2', { name: 'Uddhava (visiting)', state: 'talk' });
    let p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(u, 'Dear Nanda, I have come in person this time, to read to you what I could not put in a letter.', 'smile');
    await this.say(u, "Kṛṣṇa asked me: 'Should I go to Indraprastha for the Pāṇḍavas' sacrifice, or first free the imprisoned kings?' I gave Him my opinion.", 'calm');
    const c = await this.ask(u, 'What would you have advised, {name}?', [
      { text: 'Do both - free the kings, then go.', aff: { elders: 1 }, prema: 1, reply: 'That is what I said! The sacrifice cannot be complete unless Jarāsandha is defeated, and defeating him frees the kings.', reply_expr: 'happy' },
      { text: 'Go to the sacrifice first.', aff: { sakha: 1 }, reply: 'A kind thought. But the kings were waiting.', reply_expr: 'smile' },
      { text: 'Free the kings first, no matter what.', aff: { gopi: 1 }, reply: 'The same compassion He has. Yes.', reply_expr: 'smile' },
    ]);
    await this.say(u, 'Nārada, the elders and Kṛṣṇa all agreed. Then He ordered the chariots. Come see the journey.', 'bliss');
    await this.scene('dvaraka', { time: 'dawn', music: 'dvaraka', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'street', { state: 'walk' });
    this.actor('rukmini', 'palace+-1,0', { state: 'idle' });
    this.actor('soldier', 'left', { state: 'idle' });
    this.actor('soldier', 'right', { state: 'idle' });
    await this.cam(k, 7.0, 0.01);
    await this.narrate('The conches blow. Kṛṣṇa takes leave of Balarāma and Ugrasena and rides out under the Garuḍa banner. Queens and children follow in palanquins, with elephants and horses, drums and trumpets, crossing the land from the western sea to Indraprastha.');
    const r = await this.play_game('rhythm', { title: 'The chariot procession', hint: 'Keep the drums beating as the army marches!', music: 'dvaraka', beats: 20, icon: 'music', lanes: 1 });
    await this.scene('hall', { time: 'noon', music: 'dvaraka', mood: 'gold', vision: true });
    const yud = this.actor('king', 'center+-1.5,0', { name: 'Yudhiṣṭhira', state: 'idle' });
    const bh = this.actor('arjuna', 'center+2,0.4', { name: 'Bhīma', state: 'idle' });
    const kk = this.actor('krsna_prince', 'door', { state: 'walk' });
    await this.narrate('At the gates of Indraprastha, the city of the Pāṇḍavas, the whole town comes out. Yudhiṣṭhira, the eldest, hears the news and almost loses his breath for joy.');
    await this.walk(kk, 'center');
    await this.say(yud, 'Kṛṣṇa! O Kṛṣṇa, how long we have waited! Now I understand why a house is blessed when You visit.', 'cry');
    await this.say(kk, 'Dear cousin. I am glad too. I have come to help you, and to help others who have been waiting for help.', 'smile');
    await this.narrate('Kuntī embraces her nephew, and Draupadī and Subhadrā bow to Him. Kṛṣṇa is given a splendid palace to rest in, and the city feels, for weeks, like a festival.');
    const d = await this.ask('', 'The Pāṇḍavas want to welcome Kṛṣṇa. What gift would you hand Him from Vraja?', [
      { text: 'Butter, wrapped in a banana leaf.', aff: { elders: 1 }, prema: 1 },
      { text: 'A garland of forest flowers.', aff: { gopi: 1 } },
      { text: 'My laughter.', aff: { sakha: 1 } },
    ]);
    await this.scene('gokula', { time: 'evening', music: 'vraja_evening', mood: 'warm' });
    nanda = this.actor('nanda', 'courtyard', { state: 'sit' });
    u = this.actor('uddhava', 'courtyard+1.8,0.2', { name: 'Uddhava', state: 'talk' });
    p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.quiz(u, 'Why did Kṛṣṇa want to go to Indraprastha and free the kings first?', ['Both goals could be served together', 'He loves long journeys', 'He was told to by Nārada', 'Because He was bored'], 0, 'Exactly. A sacrifice of love cannot start while others are suffering.', 'Both goals could be served together, {name}.');
    await this.say(nanda, 'And did He wear a crown at the gate?', 'smile');
    await this.say(u, 'A crown, Mahārāja. But I think He was thinking of a peacock feather.', 'smile');
    this.remember("Uddhava came and read of Kṛṣṇa's long journey to Indraprastha. I said what I would give Him from Vraja.");
    await this.close_card();
  }
}
