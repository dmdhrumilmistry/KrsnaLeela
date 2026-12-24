// src/story/chapters/ch58.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.58 - Kṛṣṇa marries five princesses.
// Read: https://vedabase.io/en/library/sb/10/58/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: "A girl on the Yamunā's bank doing penance, seven bulls that had to be tamed at once - and a Lord who answers every prayer.",
};

export default class Ch58 extends Leela {
  async play() {
    await this.open_card('Nārada stops by the Yamunā. He has just come from Indraprastha with five love stories in his bag.');
    await this.scene('yamuna', { time: 'evening', music: 'story', mood: 'gold' });
    let nd = this.actor('narada', 'bank+0,1', { name: 'Nārada Muni' });
    let g = this.actor('gopi_a', 'bank+-2,0.8');
    const gb = this.actor('gopi_b', 'bank+2,0.8');
    const s = this.actor('sridama', 'bank+0,2.4');
    let p = this.me('bank+-1,2.2');
    await this.cam(nd, 8.0, 0.01);
    await this.narrate("It is evening at the Yamunā's ghat, where the gopīs have come to fetch water. The sage Nārada sits on the steps. He tunes his vīṇā and says, as if to nobody:");
    await this.say(nd, 'Funny river. It reminds me of one I saw not long ago, where a girl stood in the water and prayed for a husband.', 'smile');
    await this.say(g, 'Who? Which girl? Whose river?', 'surprised');
    await this.narrate('The gopīs and children sit down around him on the warm stone, and Nārada tells it as a story - five stories, in fact, and he starts with the river.');
    const c = await this.ask(nd, 'Which story would you like first, {name}?', [
      { text: 'The girl on the river (Kālindī).', aff: { gopi: 1 }, prema: 1, reply: 'A girl after your own heart. Very well!', reply_expr: 'happy' },
      { text: 'The seven bulls (Satyā).', aff: { sakha: 1 }, reply: "A cowherd's choice! We'll come to the bulls.", reply_expr: 'happy' },
      { text: 'All of them, quickly!', aff: { elders: 1 }, reply: "Quick? I'm Nārada. Quickly is my speed.", reply_expr: 'mischief' },
    ]);
    await this.scene('yamuna', { vision: true, time: 'morning', music: 'story', mood: 'gold' });
    const k = this.actor('krsna_prince', 'bank+0,1.5');
    const ar = this.actor('arjuna', 'bank+1.5,1.5', { name: 'Arjuna' });
    const kl = this.actor('rukmini', 'water+0,0.5', { name: 'Kālindī', state: 'pray' });
    await this.cam('center', 10.0, 0.01);
    await this.narrate('Kṛṣṇa has come to Indraprastha to visit His cousins, the Pāṇḍavas. One day He and Arjuna go hunting in the forest by the Yamunā. By the water they see a young woman, standing in the current, praying with eyes closed.');
    await this.say(ar, 'Kṛṣṇa, who is she? She has been standing there a long time.', 'surprised');
    await this.say(k, 'Go and ask her, Arjuna.', 'smile');
    await this.say(kl, 'I am Kālindī, daughter of the Sun. I want the Lord Himself for my husband. I will live in this water, doing penance, until He takes my hand.', 'calm');
    await this.say(k, "Then I'll take it.", 'smile');
    await this.narrate("He took her in His chariot to Yudhiṣṭhira and, with the king's blessings, later married her.");
    const q1 = await this.quiz('Nārada Muni', "Who was Kālindī's father?", ['The Sun', 'The Moon', 'The Wind'], 0, "Yes. And so she lives in the Yamunā, the Sun's own daughter's river.", "The Sun. That's why she is called a Sūrya-kanyā, and why the Yamunā is hers too.");
    await this.narrate('Then, in Avantī, Kṛṣṇa won Mitravindā, His cousin, who chose Him in front of her brothers. They objected; He took her anyway.');
    await this.scene('pasture', { vision: true, time: 'afternoon', music: 'story', mood: 'gold' });
    const ks = this.actor('krsna_prince', 'center+0,1.5');
    await this.cam('center', 10.0, 0.01);
    await this.narrate('In Kosala, King Nagnajit had a daughter, Satyā. Her swayamvara was this: whoever could tame seven wild bulls, who stood fierce as thunder, would marry her. Many princes had tried. All had been thrown.');
    await this.say(ks, 'Seven bulls. I grew up with bulls.', 'mischief');
    await this.narrate('The Lord multiplies Himself into seven forms, and ties all seven bulls at once, pulling them like a boy plays with wooden toy-bulls. The people shout. King Nagnajit gives his daughter with joy.');
    const d = await this.ask('Nārada Muni', 'You grew up with bulls, {name}. How would you tame one?', [
      { text: 'Walk up slowly and speak softly.', aff: { cows: 1 }, prema: 1, reply: 'Bulls know kindness.', reply_expr: 'smile' },
      { text: 'Rope it and hold on.', aff: { sakha: 1 }, reply: 'Strong, but risky.', reply_expr: 'mischief' },
      { text: 'Hold out some grain.', aff: { elders: 1 }, reply: 'Practical! It often works.', reply_expr: 'happy' },
    ]);
    const r = await this.play_game('herd', { animal: 'cow', count: 4, pen: 'herd', objective: 'Steady the bulls and lead them into the pen' });
    await this.narrate("Two more: Bhadrā, Kṛṣṇa's cousin from Kekaya, whose brothers gave her to Him gladly; and Lakṣmaṇā, princess of Madra, whom He carried off in front of many kings, as He had done for Rukmiṇī.");
    await this.scene('yamuna', { time: 'evening', music: 'story', mood: 'gold' });
    nd = this.actor('narada', 'bank+0,1', { name: 'Nārada Muni' });
    g = this.actor('gopi_a', 'bank+-2,0.8');
    p = this.me('bank+-1,2.2');
    await this.say(g, 'All these brides, and each one doing a hundred things to win Him. And we only lost Him by letting Him leave.', 'sad');
    await this.say(nd, "Gopī, you did not lose Him. He has marked your names in a place where no queen's name can be written.", 'smile');
    await this.ask(nd, 'Do you think Kṛṣṇa has room in His heart for all of them?', [
      { text: 'Yes, He has room for everyone.', aff: { gopi: 1 }, prema: 1, reply: 'Yes, a heart as big as the sky.', reply_expr: 'smile' },
      { text: 'But He loved Vraja first.', aff: { sakha: 1 }, prema: 1, reply: 'Vraja is the first love. Never forgotten.', reply_expr: 'smile' },
    ]);
    this.remember("Nārada sat on the ghat and told us how Kṛṣṇa married five princesses. The Yamunā ran quietly beside us - she was one of the brides' home, too.");
    await this.close_card();
  }
}
