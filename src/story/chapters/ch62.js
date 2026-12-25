// src/story/chapters/ch62.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.62 - Ūṣā and Aniruddha.
// Read: https://vedabase.io/en/library/sb/10/62/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A princess dreamed of a boy she had never seen, and a friend with a paintbrush found him.',
};

export default class Ch62 extends Leela {
  async play() {
    await this.open_card('Nārada sits under the kadamba tree and asks: "Have you ever had a dream so strange you went looking for it?"');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let nd = this.actor('narada', 'courtyard', { name: 'Nārada Muni', state: 'sit' });
    let g = this.actor('gopi_a', 'courtyard+-2,1.4', { state: 'sit' });
    const gb = this.actor('gopi_c', 'courtyard+2,1.4', { state: 'sit' });
    const s = this.actor('sridama', 'courtyard+3,2', { state: 'sit' });
    let p = this.me('courtyard+0,2');
    await this.cam(nd, 8.0, 0.01);
    await this.narrate('Nārada has come to Vraja again. This time he is lighter than ever, humming, as he does when a story is about love, and about trouble.');
    await this.say(nd, 'Shall I tell a story with a painting in it?', 'smile');
    const c = await this.ask(nd, 'Have you ever dreamed of someone you had never met, {name}?', [
      { text: 'Yes - and I woke up wishing it were true.', aff: { gopi: 1 }, prema: 1, reply: 'Then you will understand the princess.', reply_expr: 'smile' },
      { text: "No, but I've dreamed of Kṛṣṇa.", aff: { sakha: 1 }, prema: 1, reply: 'Ah! Everyone has. That one is almost always true.', reply_expr: 'happy' },
      { text: 'No. I forget my dreams.', aff: { elders: 1 }, reply: "Lucky you. Ūṣā couldn't.", reply_expr: 'smile' },
    ]);
    await this.scene('hall', { vision: true, time: 'night', music: 'story', mood: 'moon' });
    const us = this.actor('rukmini', 'before_throne+0,1', { name: 'Ūṣā', state: 'sleep' });
    const ci = this.actor('gopi_b', 'left+0,1', { name: 'Citralekhā' });
    await this.cam('center', 8.0, 0.01);
    await this.narrate('In the city of Śoṇitapura lives King Bāṇa, who has a thousand arms and a great devotion to Śiva. He has a daughter, Ūṣā. One night she dreams of a young man, dark and beautiful, with lotus eyes and long arms. She sees him, and is with him in the dream. Then she wakes, and he is not there.');
    await this.say(us, 'Where are you? Where did you go, my love? Where are you?', 'cry');
    await this.say(ci, 'Ūṣā, who are you speaking to?', 'surprised');
    await this.narrate("Ūṣā's friend Citralekhā, the minister's daughter, is a gifted artist, with a kind of magic in her brush. She says: 'I will paint every young man in the three worlds, and you must show me which one.'");
    const r = await this.play_game('memory', { title: "Citralekhā's portraits - match the pairs", icons: ['keep_lotus', 'keep_flute', 'keep_feather', 'keep_bell', 'keep_conch'], seconds: 40 });
    await this.narrate('She paints the gods, the gandharvas, the nāgas, the princes of many kingdoms. She paints Vasudeva and Śūrasena. She paints Balarāma, and Kṛṣṇa. When Ūṣā sees one of the paintings, she blushes, and lowers her head.');
    const q = await this.quiz('Nārada Muni', "Which one did Ūṣā choose, {name}? A hint: he is Kṛṣṇa's grandson.", ['Aniruddha', 'Pradyumna', 'Balarāma'], 0, "Aniruddha! Pradyumna's son, with eyes as dark as his grandfather's.", 'Aniruddha, grandson of Kṛṣṇa, son of Pradyumna. Do keep up.');
    await this.narrate("Citralekhā, who has mystic powers, flies at night to Dvārakā and finds Aniruddha asleep in his palace. She carries him back through the air, like a bird with a lotus, and lays him down in Ūṣā's chamber. There they stay, and are happy, for many days.");
    const d = await this.ask('Nārada Muni', "What do you think happened when King Bāṇa found a stranger in his daughter's rooms?", [
      { text: 'He was furious.', aff: { elders: 1 }, reply: 'He was, and quickly.', reply_expr: 'smile' },
      { text: 'He was too afraid of the stranger.', aff: { forest: 1 }, reply: 'No, he was not afraid.', reply_expr: 'smile' },
      { text: 'He laughed and blessed them.', aff: { gopi: 1 }, reply: "That would be lovely. It's not what happened.", reply_expr: 'smile' },
    ]);
    await this.narrate('The guards noticed. They told Bāṇa. And Bāṇa came with soldiers. Aniruddha, though only one man, fought bravely with an iron club, and for a while no one could touch him. But Bāṇa, in anger, bound him with the serpent-ropes of magic.');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    nd = this.actor('narada', 'courtyard', { name: 'Nārada Muni', state: 'sit' });
    g = this.actor('gopi_a', 'courtyard+-2,1.4', { state: 'sit' });
    p = this.me('courtyard+0,2');
    await this.say(g, 'A girl who dreams of someone, and Citralekhā who goes to find him. I would like a friend like that.', 'smile');
    await this.say(nd, 'You have one - right next to you.', 'mischief');
    const f = await this.ask(nd, "Would you fly across the sky for a friend's dream?", [
      { text: 'Without a second thought.', aff: { sakha: 1 }, prema: 1, reply: "That's Citralekhā's heart.", reply_expr: 'happy' },
      { text: "I'd paint the portraits instead.", aff: { gopi: 1 }, reply: 'Every friend has a gift.', reply_expr: 'smile' },
    ]);
    await this.say(nd, "And what became of Aniruddha, bound in Bāṇa's prison? That is for next time.", 'mischief');
    this.remember('Nārada told us the story of Ūṣā, who dreamed of a boy and sent her friend across the sky to find him. I wish I had a friend that brave.');
    await this.close_card();
  }
}
