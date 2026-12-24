// src/story/chapters/ch89.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.89 - Bhṛgu's test; the brāhmaṇa's sons; Arjuna beyond the universe.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Arjuna boasted he could save a child; it was Kṛṣṇa who took him past the darkness to a place where all the children are kept.',
};

export default class Ch89 extends Leela {
  async play() {
    await this.open_card('The ghee-seller Dāmu is back, with a story so tall that the children make him swear to it three times.');
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    let gh = this.actor('gopa_elder', 'courtyard+1,0', { name: 'Ghee-seller Dāmu', state: 'talk' });
    let sri = this.actor('sridama', 'courtyard+-1.6,0.6', { state: 'sit' });
    const ga = this.actor('gopi_a', 'courtyard+0,1.8', { state: 'sit' });
    let p = this.me('courtyard+-0.6,1.4');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(gh, 'First, a test. Once the sages gathered at a sacrifice and asked: which of the three great gods is greatest? They sent the sage Bhṛgu to find out.', 'smile');
    await this.say(gh, 'He went to Brahmā and was rude on purpose: no bow, no greeting. Brahmā grew angry, then calmed since Bhṛgu was his son. Then Śiva: Śiva rushed to embrace him; Bhṛgu pulled away, and Śiva grew furious, until Pārvatī calmed him.', 'mischief');
    const c = await this.ask(gh, 'And Viṣṇu? What do you think Bhṛgu did to Him, {name}?', [
      { text: 'Kicked Him on the chest!', aff: { sakha: 1 }, reply: 'He did! Viṣṇu was sleeping with Lakṣmī, and Bhṛgu kicked Him right on the chest.', reply_expr: 'laugh' },
      { text: 'Bowed respectfully.', aff: { elders: 1 }, reply: 'No, he did the opposite, on purpose.', reply_expr: 'mischief' },
      { text: 'Told Him a riddle.', aff: { forest: 1 }, reply: 'No - something much ruder.', reply_expr: 'smile' },
    ]);
    await this.say(gh, "Viṣṇu rose and bowed to the sage. 'Forgive me, did my hard chest hurt your foot?' He rubbed the sage's foot. And Bhṛgu knew: here is the Lord who forgives. The sages praised Him as the greatest.", 'bliss');
    await this.say(gh, "Now the real tale. In Dvārakā, a brāhmaṇa's wife gave birth, and the baby died at once. Again and again, nine times. The brāhmaṇa cried out at the king's door: 'A false king ruins the land!'", 'worried');
    await this.scene('dvaraka', { time: 'afternoon', music: 'dvaraka', mood: 'gold', vision: true });
    const arj = this.actor('arjuna', 'street', { state: 'idle' });
    const br = this.actor('brahmana', 'street+-2,0.6', { name: 'The grieving brāhmaṇa', state: 'cry' });
    const k = this.actor('krsna_prince', 'palace', { state: 'idle' });
    await this.cam('street', 8.0, 0.01);
    await this.say(arj, 'Brāhmaṇa, I am Arjuna. When the tenth child comes, I will guard him with my bow - and if I fail, I will enter the fire.', 'angry');
    await this.narrate('When the tenth baby is about to be born, the brāhmaṇa runs to Arjuna. Arjuna builds a cage of arrows around the house, tighter than a shell. But the child is born, cries once, and disappears into the sky.');
    const r = await this.play_game('dodge', { hazard: 'debris', seconds: 7.0, density: 0.4 });
    await this.say(arj, '…I failed.', 'cry');
    const d = await this.ask('', 'Arjuna has made a vow he cannot keep. What do you say to him?', [
      { text: 'Ask Kṛṣṇa for help.', aff: { sakha: 1 }, prema: 1 },
      { text: "Don't give up. Try again.", aff: { elders: 1 } },
      { text: "It's all right to be wrong.", aff: { gopi: 1 } },
    ]);
    await this.narrate("Kṛṣṇa takes Arjuna in His chariot. They cross the seven oceans, the seven mountain ranges, the end of the world, the boundary beyond the sun, until the world is an endless darkness. Only Kṛṣṇa's disc lights the way.");
    await this.scene('heaven', { time: 'night', music: 'danger', mood: 'violet', vision: true });
    this.fx('stars', 'center', { amount: 120 });
    const kk = this.actor('krsna_prince', 'center+-1,0', { state: 'idle', glow: true });
    const aa = this.actor('arjuna', 'center+1,0', { state: 'idle' });
    await this.cam('center', 8.0, 0.01);
    const h = await this.play_game('hold', { title: 'Hold steady through the darkness', hint: 'Hold the chariot steady', seconds: 8.0, difficulty: 0.5, icon: 'star' });
    await this.narrate('Then, a great light, brighter than a million suns. A vast palace, a serpent bed with a hundred thousand hoods, and on it a gigantic Person, blue as a cloud, adorned with jewels.');
    await this.say(kk, "Great Person, You brought the brāhmaṇa's children here. Now, give them back, please.", 'smile');
    await this.narrate("The great Person smiles, says He took the children only because He longed to see the two of Them, and gives back all ten children, healthy and bright. Arjuna is astonished, and understands that any power anyone shows is only Kṛṣṇa's mercy.");
    const q = await this.ask('', 'Arjuna bows to the vast Person and to Kṛṣṇa. What do you think he feels?', [
      { text: 'Humbled and amazed.', aff: { elders: 1 }, prema: 1 },
      { text: 'Afraid.', aff: { forest: 1 } },
      { text: 'More in love with Kṛṣṇa than ever.', aff: { gopi: 1 }, prema: 1 },
    ]);
    await this.narrate("They return to Dvārakā. The brāhmaṇa receives his ten sons and is overjoyed. Arjuna's pride is gone, and in its place something quiet and true.");
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    gh = this.actor('gopa_elder', 'courtyard+1,0', { name: 'Ghee-seller Dāmu', state: 'talk' });
    sri = this.actor('sridama', 'courtyard+-1.6,0.6', { state: 'sit' });
    p = this.me('courtyard+-0.6,1.4');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.quiz(gh, "Who actually returned the brāhmaṇa's sons?", ["Mahā-Viṣṇu, at Kṛṣṇa's request", 'Arjuna', 'Balarāma', 'Śiva'], 0, 'The great Person beyond the universe. And Kṛṣṇa asked Him with a smile.', 'Mahā-Viṣṇu, {name}, the Lord beyond the darkness. Kṛṣṇa only had to ask.');
    await this.say(sri, "So Kṛṣṇa is the one who even the great Viṣṇu looks at with love! Of course. He's the boy who stole our butter.", 'laugh');
    await this.say(gh, 'And did Kṛṣṇa ever say a word about it? Not one. Arjuna told it all.', 'smile');
    this.keepsake('lamp');
    this.remember("Dāmu told how Kṛṣṇa drove Arjuna beyond the darkness to bring back the brāhmaṇa's sons. I held the chariot steady in the dark.");
    await this.close_card();
  }
}
