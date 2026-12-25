// src/story/chapters/ch63.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.63 - Kṛṣṇa fights with Bāṇāsura.
// Read: https://vedabase.io/en/library/sb/10/63/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Even the great god Śiva came to the battlefield for his devotee, and then bowed to Kṛṣṇa.',
};

export default class Ch63 extends Leela {
  async play() {
    await this.open_card('The Yadu messenger returns, fresh from a battlefield, with a cloth tied round his arm.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    let m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    let s = this.actor('sridama', 'courtyard+2,1');
    const st = this.actor('subala', 'courtyard+3,1.8');
    const y = this.actor('yasoda', 'courtyard+-2,1');
    let p = this.me('courtyard+0,2');
    await this.cam(m, 8.0, 0.01);
    await this.narrate('The messenger looks tired. His left arm is bound with a cloth. He sits on the edge of the well and drinks three cups of water before he says a word.');
    await this.say(m, "Last time you heard of Aniruddha, grandson of Kṛṣṇa, who was taken in the night and bound in Bāṇa's prison. Dvārakā was in alarm for four months. Then Nārada came with the news.", 'calm');
    const c = await this.ask(m, 'If your grandson were taken, {name}, what would the Yadus do?', [
      { text: 'March to get him back.', aff: { sakha: 1 }, prema: 1, reply: 'They did. Twelve full armies.', reply_expr: 'happy' },
      { text: 'Send a message first.', aff: { elders: 1 }, reply: 'Wise! But Bāṇa did not answer.', reply_expr: 'smile' },
      { text: 'Ask Kṛṣṇa to decide.', aff: { forest: 1 }, reply: 'Yes - Kṛṣṇa led the way.', reply_expr: 'smile' },
    ]);
    await this.scene('battlefield', { vision: true, time: 'morning', music: 'battle', mood: 'fire' });
    const k = this.actor('krsna_prince', 'center+-2,1.5');
    const bl = this.actor('balarama_prince', 'center+0.2,1.7');
    const pr = this.actor('sudama', 'center+2,1.5', { name: 'Pradyumna' });
    const si = this.actor('siva', 'back+0,-1', { name: 'Lord Śiva', scale: 1.3 });
    const ba = this.actor('jarasandha', 'back+3,-2', { name: 'Bāṇāsura', scale: 1.5 });
    await this.cam('center', 14.0, 0.01);
    await this.narrate('The army of the Yadus, led by Kṛṣṇa, Balarāma, Pradyumna and Sātyaki, surrounds Śoṇitapura, the city of Bāṇa. Bāṇa has a devotion for Lord Śiva, and Śiva has promised to protect him. So Śiva himself rides out on his bull, with his son Kārttikeya, and his troops of spirits, to meet the Yadus.');
    await this.narrate('The battle is wild. Kṛṣṇa and Śiva meet in the field, each with his weapons. Arrow against arrow, and the heavens shake. Sages and gods watch from above.');
    const r = await this.play_game('rhythm', { title: 'The clash of armies', hint: "Strike with Kṛṣṇa's army!", music: 'battle', beats: 28, icon: 'aff_sakha', lanes: 2 });
    await this.narrate("In the end, Kṛṣṇa uses a weapon that makes Śiva yawn, and Śiva, seeing it, rests on his chariot, not able to fight. Pradyumna drives off Kārttikeya. Balarāma breaks Bāṇa's soldiers. And Bāṇa himself comes forward against Kṛṣṇa, driving a chariot, with a thousand arms and five hundred bows.");
    const d = await this.ask('Yadu messenger', 'A thousand arms! How do you fight someone with a thousand arms?', [
      { text: 'Cut them off one by one.', aff: { sakha: 1 }, reply: 'That is what He did, and Bāṇa shouted in surprise.', reply_expr: 'happy' },
      { text: 'Stay out of reach.', aff: { forest: 1 }, reply: "He couldn't. The arms were too long.", reply_expr: 'smile' },
      { text: 'Talk to him.', aff: { elders: 1 }, prema: 1, reply: 'Not with a thousand arms swinging!', reply_expr: 'happy' },
    ]);
    await this.narrate('Kṛṣṇa raises His discus. One by one, He sends it through the arms of Bāṇa like a gardener pruning branches: all but four.');
    await this.say(ba, '…!', 'surprised');
    await this.narrate("Then Lord Śiva himself steps forward, folds his hands, and prays to Kṛṣṇa: 'You are the Supreme Truth. I have given Bāṇa my word to protect him. Please spare his life, and I will bow to You.'");
    await this.say('Lord Śiva', 'Kṛṣṇa, he is my devotee. He is foolish, but he is mine. Let him live.', 'calm');
    await this.say(k, "Since you ask, Lord Śiva, so be it. He is Prahlāda's descendant, and for that reason, I will not kill him. The arms are gone; he will keep four, and be free of pride.", 'smile');
    await this.narrate('Bāṇa bows to Kṛṣṇa, and in humility brings Aniruddha and Ūṣā out in a chariot, richly dressed. The Yadus take them home with a great procession of drums and horns.');
    const q = await this.quiz('Yadu messenger', 'How many arms did Kṛṣṇa leave Bāṇa?', ['Four', 'One', 'A hundred'], 0, 'Four. He was left to dance for Śiva - with four hands.', "Four. Enough for Śiva's dance; not enough for pride.");
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    s = this.actor('sridama', 'courtyard+2,1');
    p = this.me('courtyard+0,2');
    await this.say(s, 'Śiva came to fight Kṛṣṇa, and then he bowed to Him! I knew it!', 'happy');
    await this.say(m, 'A great god can fight for a friend, and still know who is greatest. Remember that.', 'smile');
    await this.ask(m, 'Which part would you like to see for yourself?', [
      { text: 'The thousand arms, one by one.', aff: { sakha: 1 }, reply: 'You would have been a good soldier.', reply_expr: 'smile' },
      { text: 'Śiva bowing to Kṛṣṇa.', aff: { forest: 1 }, prema: 1, reply: 'That moment was very quiet. Everyone stopped.', reply_expr: 'calm' },
      { text: "Ūṣā and Aniruddha's reunion.", aff: { gopi: 1 }, reply: 'It was sweet. She never let go of his hand.', reply_expr: 'smile' },
    ]);
    this.remember("The Yadu messenger told how Kṛṣṇa cut down Bāṇa's thousand arms except four, and how Lord Śiva himself folded his hands and bowed. Even the gods rest in Kṛṣṇa.");
    await this.close_card();
  }
}
