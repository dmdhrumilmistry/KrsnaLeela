// src/story/chapters/ch49.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.49 - Akrūra in Hastināpura.
// Read: https://vedabase.io/en/library/sb/10/49/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A blind king who knew what was right and could not do it, and a mother who wept to a Lord far away.',
};

export default class Ch49 extends Leela {
  async play() {
    await this.open_card('Nanda reads aloud a letter that came from Mathurā. It is about a city of kings, and a mother who cries.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let n = this.actor('nanda', 'teller', { name: 'Nanda' });
    let y = this.actor('yasoda', 'seat_l');
    let s = this.actor('sridama', 'seat_r');
    const g = this.actor('gopi_a', 'seat_l2');
    let p = this.me('seat_front');
    await this.cam(n, 8.0, 0.01);
    await this.narrate('A messenger brought a scroll, and Nanda, who reads slowly and carefully, holds it close to the firelight. It is a letter from Uddhava, and it tells what Akrūra learned in the city of Hastināpura.');
    await this.say(n, '"To Nanda Mahārāja and Mother Yaśodā, from Uddhava. Kṛṣṇa is well. He sends you all His love. I will tell you what happened to Akrūra."', 'smile');
    await this.say(y, "Read it all, don't skip.", 'smile');
    const c = await this.ask(n, 'Before I read on: who lives in Hastināpura, {name}? Do you remember what Kṛṣṇa said?', [
      { text: 'Kuntī and her five sons, the Pāṇḍavas.', aff: { elders: 1 }, prema: 1, reply: 'Sharp ears! And their uncle the king, who is blind.', reply_expr: 'happy' },
      { text: 'Demons.', aff: { forest: 1 }, reply: "Worse - relatives. But we'll see.", reply_expr: 'mischief' },
      { text: "I don't know.", aff: { sakha: 1 }, reply: "Then listen. It is the sons of Pāṇḍu, His father's sister Kuntī, and their blind uncle Dhṛtarāṣṭra.", reply_expr: 'smile' },
    ]);
    await this.scene('hall', { vision: true, time: 'morning', music: 'story', mood: 'gold' });
    const ak = this.actor('akrura', 'before_throne+-1,1.5', { name: 'Akrūra' });
    const dh = this.actor('king', 'throne', { name: 'Dhṛtarāṣṭra' });
    await this.cam('before_throne', 9.0, 0.01);
    await this.narrate('In the court of Hastināpura, Akrūra meets Bhīṣma, the old grandsire; Vidura, the wise; Droṇa; Karṇa; Duryodhana. And he meets Kuntī, who is both the aunt of Kṛṣṇa and the mother of the five Pāṇḍavas. She runs to him when she hears he is from Mathurā.');
    const ku = this.actor('gopi_elder', 'left+0,1', { name: 'Kuntī' });
    await this.say(ku, 'Does my brother Vasudeva remember me? Does my nephew Kṛṣṇa remember me? When will He come to see my five sons, who have no father? We are in great trouble.', 'cry');
    await this.say(ku, 'Kṛṣṇa, Govinda, Lord of yogīs - I take refuge in You. My sons are in danger.', 'cry');
    await this.say(ak, 'Do not weep, Aunt. Those two are the Lord of the universe, and Their love for you is great.', 'calm');
    await this.say('Teller (Nanda)', 'Akrūra lived a few months in Hastināpura. He saw that Dhṛtarāṣṭra was kind to his own sons, and not to the Pāṇḍavas.', 'sad');
    await this.narrate("Kuntī and Vidura told Akrūra how the Pāṇḍavas had been poisoned and cheated by Dhṛtarāṣṭra's sons, and how the people whispered about it. Akrūra went to the king himself.");
    await this.say(ak, 'O king, to be good is to be fair. If you love your own sons, love your nephews as well. Do not let the best of the family be cast out.', 'calm');
    await this.say(dh, 'Akrūra, what you say is very true. And I will tell you what I know: my heart is like the lightning, here and gone. I cannot help my attachment. I know what is right, and I cannot do it.', 'sad');
    const d = await this.ask('Nanda', 'What would you say to such a king, {name}?', [
      { text: 'That the Lord will see everything he does.', aff: { forest: 1 }, prema: 1, reply: 'Nanda nods slowly. Yes. That is what Akrūra also said.', reply_expr: 'calm' },
      { text: 'Be brave and do what is right!', aff: { sakha: 1 }, reply: 'Brave words, little one. It is harder than it sounds.', reply_expr: 'smile' },
      { text: 'I feel sorry for Kuntī and her sons.', aff: { elders: 1 }, reply: 'So did Akrūra. So does Kṛṣṇa.', reply_expr: 'sad' },
    ]);
    const r = await this.play_game('sneak', { target: 'left', watchers: [dh], objective: 'Slip to Kuntī with a message from Akrūra, unseen by the court' });
    await this.say(ku, 'Take my love to Kṛṣṇa. Tell Him I think of Him every day.', 'cry');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    n = this.actor('nanda', 'teller', { name: 'Nanda' });
    y = this.actor('yasoda', 'seat_l');
    s = this.actor('sridama', 'seat_r');
    p = this.me('seat_front');
    await this.narrate('Akrūra returned to Mathurā and told Kṛṣṇa everything. Nanda lowers the scroll. The fire pops. No one says anything for a while.');
    await this.say(y, 'She, too, is a mother who waits for Him. I understand her.', 'sad');
    const q = await this.quiz(n, '{name}, what did Dhṛtarāṣṭra say about his heart?', ['That he could not overcome his attachment', 'That he did not care', 'That he was a tyrant'], 0, 'Yes. He knew, and could not. That is a very human thing.', 'He said he could not overcome his attachment, even knowing what was right.');
    await this.say(s, 'Kṛṣṇa is so far away, helping everyone but us.', 'sad');
    await this.say(n, 'He is not far from anyone who calls Him, Śrīdāmā. Even in Hastināpura.', 'calm');
    this.remember("Nanda read us a letter by firelight. In a far city a mother called Kṛṣṇa's name. Mine was not the only heart waiting.");
    await this.close_card();
  }
}
