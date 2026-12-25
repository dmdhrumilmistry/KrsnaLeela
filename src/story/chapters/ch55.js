// src/story/chapters/ch55.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.55 - The history of Pradyumna.
// Read: https://vedabase.io/en/library/sb/10/55/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: "A baby stolen on the sixth night, swallowed by a fish, raised in a demon's kitchen, and then home - looking so much like Kṛṣṇa that even His wives blushed.",
};

export default class Ch55 extends Leela {
  async play() {
    await this.open_card('The pilgrim from Dvārakā comes back to the well, and asks the children a strange question: "Which one is Kṛṣṇa?"');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let br = this.actor('brahmana', 'courtyard', { name: 'Pilgrim from Dvārakā' });
    const s = this.actor('sridama', 'courtyard+2,1');
    let g = this.actor('gopi_a', 'courtyard+-2,1');
    let p = this.me('courtyard+0,2');
    await this.cam(br, 8.0, 0.01);
    await this.narrate('The pilgrim has come back, this time with a bag of sea shells for the children. He pulls out a conch, a spiral, a tiny pearl. The children pick their favourites. Then he sits on the stone by the well and says:');
    await this.say(br, 'In Dvārakā, last spring, I saw a young man ride in at the gate, and all the queens of the palace ran out to greet Him, with veils half-drawn. Then they stopped, and blushed, and hid. Do you know why?', 'mischief');
    const c = await this.ask(br, 'Why do you think the queens ran, then hid?', [
      { text: 'He looked exactly like Kṛṣṇa.', aff: { sakha: 1 }, prema: 1, reply: "You've guessed it. He wasn't Kṛṣṇa. He was Kṛṣṇa's son.", reply_expr: 'happy' },
      { text: 'He was a thief.', aff: { forest: 1 }, reply: 'Ha! No. But He had a very tricky story.', reply_expr: 'smile' },
      { text: 'He was a demon in disguise.', aff: { elders: 1 }, reply: "He was once a demon's captive, certainly. But no.", reply_expr: 'smile' },
    ]);
    await this.scene('dvaraka', { vision: true, time: 'morning', music: 'dvaraka', mood: 'gold' });
    const k = this.actor('krsna_prince', 'palace+0,1');
    const rk = this.actor('rukmini', 'palace+-2,1', { name: 'Rukmiṇī' });
    await this.cam('center', 10.0, 0.01);
    await this.narrate("Long before, when Lord Śiva burned Kāmadeva, the god of love, to ashes, Kāmadeva's wife Rati prayed to be reunited. A promise was made: he would be reborn as Kṛṣṇa's son. Now Rukmiṇī has a son: Pradyumna.");
    await this.narrate("Before the baby was ten days old, a demon named Śambara - who knew the baby was his future killer - came in disguise, and snatched the infant from his mother's lap. He threw the child into the sea. A giant fish swallowed him.");
    const tr = await this.play_game('catch', { title: "The fisherman's net", item: 'keep_pot', count: 6, seconds: 12.0 });
    await this.narrate("Fishermen caught the big fish and took it to Śambara's palace. The cooks cut it open, and found a baby inside, alive and glowing. A maidservant named Māyāvatī took it into her arms. Who was she? Rati herself, who had been living as Śambara's cook, waiting for this day.");
    await this.narrate("Nārada came and told her all. 'This is your husband, Kāmadeva, reborn. Raise him.' She did. She taught him every mystic art, and when he was a youth she told him what the demon had done.");
    const d = await this.ask('Pilgrim from Dvārakā', 'What should the young Pradyumna do about the demon who stole him?', [
      { text: 'Challenge him to fight.', aff: { sakha: 1 }, prema: 1, reply: 'That is just what he did.', reply_expr: 'happy' },
      { text: 'Run home to his mother.', aff: { gopi: 1 }, reply: 'He would, but first he wanted to free the world of Śambara.', reply_expr: 'smile' },
      { text: 'Ask the demon why he did it.', aff: { elders: 1 }, reply: 'You would find the demon had no good answer.', reply_expr: 'smile' },
    ]);
    const sm = this.actor('kesi', 'left+0,0', { name: 'Śambara', scale: 1.8 });
    await this.narrate("Pradyumna challenged Śambara. The demon sent out all his tricks - weapons, illusions, storms of fire. Pradyumna, using the spell Māyāvatī taught him, broke them one by one and cut off Śambara's head.");
    await this.liberate(sm);
    await this.narrate("Then, with Māyāvatī, he flew up through the sky and landed in the inner chambers of Kṛṣṇa's palace. He was dark, wearing a yellow cloth, with long arms and lotus eyes, and the queens looked, and saw Kṛṣṇa - as a young man. The wives blushed and hid.");
    await this.say(rk, 'Whose son is this? His eyes and arms and walk - he is like my Lord. He would be the age of my own son, if the boy had not been stolen. Could it be…?', 'cry');
    const kk = this.actor('krsna_prince', 'center+2,1.5', { name: 'Kṛṣṇa' });
    const pr = this.actor('krsna_prince', 'center-2,1.5', { name: 'Pradyumna', scale: 0.95 });
    const pick = await this.ask('Pilgrim from Dvārakā', 'Two young men stand in the courtyard. One is Kṛṣṇa, the other is Pradyumna. Which is Kṛṣṇa, {name}?', [
      { text: 'The one on the left.', aff: { sakha: 1 }, reply: 'That one was Pradyumna!', reply_expr: 'mischief' },
      { text: 'The one on the right.', aff: { sakha: 1 }, prema: 1, reply: 'Yes! It was Kṛṣṇa on the right. How did you know?', reply_expr: 'happy' },
      { text: "I couldn't tell - they look just alike.", aff: { gopi: 1 }, reply: 'Neither could the queens!', reply_expr: 'happy' },
    ]);
    await this.narrate("Then Devakī and Vasudeva came, and Nārada, and told the whole story, and Rukmiṇī fell on her son's neck and wept. The city rejoiced, because the baby stolen so long before was back, a hero, with a beautiful wife of his own.");
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    br = this.actor('brahmana', 'courtyard', { name: 'Pilgrim from Dvārakā' });
    g = this.actor('gopi_a', 'courtyard+-2,1');
    p = this.me('courtyard+0,2');
    await this.say(g, 'So many years! Mother Rukmiṇī waited all that time for her son. Yaśodā has waited - how long, now?', 'sad');
    await this.say(br, "She is not the only mother who has waited and been rewarded. I've often thought: your Yaśodā is among the great ones.", 'smile');
    const q = await this.quiz(br, '{name}, who was the maidservant Māyāvatī, really?', ["Rati, Kāmadeva's wife", "Rukmiṇī's sister", 'A goddess of the sea'], 0, 'Yes! She was waiting for her husband to be reborn.', 'She was Rati, the wife of Kāmadeva, waiting for him to be reborn as Pradyumna.');
    this.remember("The pilgrim made us guess which one was Kṛṣṇa and which was His son. I guessed. It is hard to see Kṛṣṇa's face on another and not be fooled.");
    await this.close_card();
  }
}
