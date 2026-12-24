// src/story/chapters/ch86.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.86 - Subhadrā; Bahulāśva and Śrutadeva in Mithilā.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Kṛṣṇa went to the house of a king and a poor brāhmaṇa in the same day, and stayed with both.',
};

export default class Ch86 extends Leela {
  async play() {
    await this.open_card('A wandering brāhmaṇa from Mithilā arrives at dusk, with two stories that sound too good to be true.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let t = this.actor('brahmana', 'teller', { name: 'Pilgrim Janaśruti', state: 'talk' });
    let nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    let sri = this.actor('sridama', 'seat_l', { state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(t, "First, a wedding. Arjuna, the Pāṇḍava archer, saw Subhadrā, Kṛṣṇa's sister, and thought of nothing else. Balarāma wanted her to marry Duryodhana. But Kṛṣṇa saw how things stood.", 'smile');
    const c = await this.ask(t, 'What do you think Arjuna did?', [
      { text: 'Dressed up as a sannyāsī and hid in Dvārakā.', aff: { forest: 1 }, prema: 1, reply: "Yes! You've heard the story or you have the instincts of a thief.", reply_expr: 'laugh' },
      { text: 'Asked Balarāma politely.', aff: { elders: 1 }, reply: 'He tried that, in his way. Then came the disguise.', reply_expr: 'smile' },
      { text: 'Fought everyone.', aff: { sakha: 1 }, reply: 'He saved that for later.', reply_expr: 'smile' },
    ]);
    await this.scene('dvaraka', { time: 'afternoon', music: 'dvaraka', mood: 'gold', vision: true });
    const arj = this.actor('arjuna', 'street', { name: 'Arjuna (as a wandering sannyāsī)', state: 'walk' });
    const sub = this.actor('gopi_c', 'palace+-2,1', { name: 'Subhadrā', state: 'idle' });
    const k = this.actor('krsna_prince', 'palace+2,0', { state: 'idle' });
    await this.cam('street', 8.0, 0.01);
    await this.narrate('Arjuna spent the rains as a wandering monk in Dvārakā. The Yadus honoured him with gifts and food. One day Balarāma invited him to dinner at His home, and there Arjuna saw Subhadrā - and that was that.');
    await this.say(k, 'Subhadrā. Go ride to the Raivataka hills for the festival tomorrow. Take the chariot.', 'mischief');
    const r = await this.play_game('rhythm', { title: 'The chariot dash', hint: 'Keep the horses galloping!', music: 'dvaraka', beats: 18, icon: 'music', lanes: 1 });
    await this.narrate('As she rode out in the chariot, Arjuna drove up behind her, took her hand, and bore her away. Balarāma was furious; but Kṛṣṇa and the family calmed Him. Balarāma gave way, and sent the couple off with gifts of elephants, chariots, horses and servants.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    t = this.actor('brahmana', 'teller', { name: 'Pilgrim Janaśruti', state: 'talk' });
    nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    sri = this.actor('sridama', 'seat_l', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(t, "Now for my city, Mithilā. Two men loved Kṛṣṇa there: King Bahulāśva, rich and noble, and Śrutadeva, a poor, learned brāhmaṇa. Each wished for Kṛṣṇa's company - and Kṛṣṇa heard both.", 'smile');
    await this.scene('hall', { time: 'noon', music: 'dvaraka', mood: 'gold', vision: true });
    const k1 = this.actor('krsna_prince', 'throne', { state: 'sit' });
    const bahu = this.actor('king', 'before_throne+-2,0.4', { name: 'King Bahulāśva', state: 'bow' });
    const sru = this.actor('brahmana', 'before_throne+2,0.4', { name: 'Śrutadeva', state: 'bow' });
    await this.cam('throne', 8.0, 0.01);
    await this.narrate('Kṛṣṇa, with some sages, arrives in Mithilā in His chariot. The king welcomes Him in the palace; the brāhmaṇa welcomes Him in his hut. But Kṛṣṇa does not choose between them. He becomes two Kṛṣṇas: one for the king, one for the brāhmaṇa, and sits with each at the same time.');
    const d = await this.ask('', "The king's palace has jewelled couches. The brāhmaṇa's hut has straw mats. Where is the true welcome?", [
      { text: 'In both, because both welcomed with love.', aff: { gopi: 1 }, prema: 1 },
      { text: "In the palace - it's grander.", aff: { elders: 1 } },
      { text: "In the hut - it's simpler.", aff: { forest: 1 } },
    ]);
    await this.narrate("Śrutadeva, overwhelmed, lays out leaves and grass for the sages' seats, and brings fruit from his little garden. He wept with joy. And the king offered a feast fit for gods. Both made Kṛṣṇa feel as if He had never been welcomed so well.");
    await this.say(k1, 'I am present wherever I am loved, whether in a golden hall or a hut of leaves. What matters is how the heart is made.', 'smile');
    await this.narrate("A few days later Kṛṣṇa blessed both and departed, leaving them with the sages' teaching: that the Lord in the heart and the Lord at the door are one.");
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    t = this.actor('brahmana', 'teller', { name: 'Pilgrim Janaśruti', state: 'talk' });
    nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.quiz(t, 'How did Kṛṣṇa visit the king and the poor brāhmaṇa on the same day?', ['He appeared in two forms at once', 'He ran fast', 'He sent Balarāma', 'He visited the king first'], 0, 'In two forms, at the same moment. He is like that.', "In two forms, {name}. At the same moment. That's our Kṛṣṇa.");
    await this.say(nanda, 'Palace or hut - Vraja is a village of huts. So He will certainly stay with us.', 'bliss');
    this.remember('A brāhmaṇa from Mithilā told how Kṛṣṇa stayed with a king and a poor sage on the same day. Palace or hut, He loves the love.');
    await this.close_card();
  }
}
