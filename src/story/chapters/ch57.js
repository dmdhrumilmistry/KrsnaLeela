// src/story/chapters/ch57.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.57 - Satrājit murdered, the jewel returned.
// Read: https://vedabase.io/en/library/sb/10/57/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'The jewel went from hand to hand, bringing drought and grief wherever it was hidden, until the one who held it told the truth.',
};

export default class Ch57 extends Leela {
  async play() {
    await this.open_card("Nanda reads Uddhava's third letter: a murder, a chase, and a jewel that no one could keep.");
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let n = this.actor('nanda', 'teller', { name: 'Nanda' });
    let y = this.actor('yasoda', 'seat_l');
    const s = this.actor('sridama', 'seat_r');
    const g = this.actor('gopi_c', 'seat_l2');
    let p = this.me('seat_front');
    await this.cam(n, 8.0, 0.01);
    await this.narrate('Another night, another letter. Nanda unrolls it slowly. This one has a muddy corner, as if it has been in a hurry.');
    await this.say(n, '"Dear Nanda: we have Kṛṣṇa\'s keepsake, the jewel. But some people still want it, and there has been trouble."', 'worried');
    const c = await this.ask(n, '{name}, you remember the jewel from last time. Who do you think still wants it?', [
      { text: "Someone who didn't get Satyabhāmā.", aff: { sakha: 1 }, prema: 1, reply: 'Nanda raises an eyebrow. Sharp!', reply_expr: 'smile' },
      { text: 'Jāmbavān.', aff: { forest: 1 }, reply: 'No, Jāmbavān gave it freely.', reply_expr: 'smile' },
      { text: "No one. It's too dangerous.", aff: { elders: 1 }, reply: "You'd think so. But greed is stubborn.", reply_expr: 'sad' },
    ]);
    await this.scene('dvaraka', { vision: true, time: 'night', music: 'danger', mood: 'violet' });
    const sh = this.actor('king', 'shop+0,1', { name: 'Śatadhanvā' });
    const sa = this.actor('king', 'left+0,1', { name: 'Satrājit', state: 'sleep' });
    await this.cam('center', 10.0, 0.01);
    await this.narrate('The princes Akrūra and Kṛtavarmā, who had wanted to marry Satyabhāmā, were angry that Satrājit gave her to Kṛṣṇa. They urged a man called Śatadhanvā to steal the jewel.');
    await this.narrate('One night, while Satrājit slept, Śatadhanvā crept into his house and killed him, taking the jewel. The household cried out. Kṛṣṇa was away in Hastināpura, mourning with the Kauravas over a false report that the Pāṇḍavas had burned in the lac house. Satyabhāmā went there and told Him what had happened.');
    await this.say('Nanda', 'He is the first person she has run to. Does that tell you something?', 'smile');
    const d = await this.ask('Nanda', 'What would Kṛṣṇa do, hearing this news?', [
      { text: 'Return at once.', aff: { elders: 1 }, prema: 1, reply: 'He did. With Balarāma, at once.', reply_expr: 'happy' },
      { text: 'Stay and finish His visit.', aff: { sakha: 1 }, reply: 'He cannot. Nothing is more important than justice.', reply_expr: 'smile' },
    ]);
    await this.narrate('Śatadhanvā, afraid, went to Akrūra for help. But Akrūra, the same Akrūra who wept at the Yamunā, would not shelter a murderer against Kṛṣṇa. He refused. Śatadhanvā fled on a mare that could run a hundred leagues, leaving the jewel with Akrūra, to be safe.');
    const r = await this.play_game('dodge', { hazard: 'debris', seconds: 8.0, density: 0.5 });
    await this.narrate('Kṛṣṇa and Balarāma chased him in a chariot until the mare dropped dead of exhaustion. Śatadhanvā ran on foot. Kṛṣṇa ran after him on foot, and killed him with His discus. Searching his clothes, they found nothing: no jewel.');
    await this.say('Balarāma', "Kṛṣṇa, he gave it to Akrūra. I'm sure of it. Go to the city and look. I will go to Mithilā and visit our old friend King Janaka.", 'calm');
    await this.narrate('Balarāma went to Mithilā and stayed for a time. There He taught the mace to Duryodhana. Meanwhile, in Dvārakā, calamities of body and mind began to plague the city.');
    await this.scene('hall', { vision: true, time: 'morning', music: 'story', mood: 'gold' });
    const kk = this.actor('krsna_prince', 'before_throne+0,1.5');
    const ak = this.actor('akrura', 'center+0,1.5', { name: 'Akrūra' });
    await this.cam('center', 9.0, 0.01);
    await this.narrate('Some old men remembered that wherever Akrūra lived, rain fell, and sickness stayed away. Akrūra had left the city in fear. Kṛṣṇa invited him back, with kind words.');
    await this.say(kk, 'Uncle Akrūra, the jewel is with you. I knew it all along. Please take it out so that everyone sees.', 'smile');
    await this.say(ak, 'I was afraid, Lord. I thought You might not trust me. Here is the jewel - I kept it because I did not know what else to do.', 'cry');
    const j = await this.ask('Nanda', 'How should Kṛṣṇa treat Akrūra now?', [
      { text: 'Forgive him and give him the jewel.', aff: { elders: 1 }, prema: 1, reply: 'He did exactly that.', reply_expr: 'happy' },
      { text: 'Scold him for hiding it.', aff: { sakha: 1 }, reply: 'He teased him, a little, with a smile.', reply_expr: 'smile' },
      { text: 'Ask Akrūra to tell the truth publicly.', aff: { forest: 1 }, reply: 'That too, because the rumours were the problem.', reply_expr: 'smile' },
    ]);
    await this.narrate("Akrūra showed the jewel in an assembly of Yadus. Kṛṣṇa's good name was cleared of the old accusation, and He gave the jewel back to Akrūra to keep. It shone on his chest like the sun at dawn.");
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    n = this.actor('nanda', 'teller', { name: 'Nanda' });
    y = this.actor('yasoda', 'seat_l');
    p = this.me('seat_front');
    await this.say(y, 'All that trouble, for a stone.', 'sad');
    await this.say(n, 'And a cowherd needs no stone. Our jewel is the one who walks barefoot in the dust.', 'smile');
    const q = await this.quiz(n, 'What was the sign that Akrūra was staying near?', ['Rain and health in the city', 'A rainbow', 'The jewel glowed'], 0, 'Yes. The old men said that where Akrūra lived, rain fell.', 'Rain and health. And that is why they went to bring him back.');
    this.remember("Nanda read the letter of the jewel's return. Even Akrūra, who wept in the Yamunā, once got scared and hid something. Kṛṣṇa forgave him.");
    await this.close_card();
  }
}
