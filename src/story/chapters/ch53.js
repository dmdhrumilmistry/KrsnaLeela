// src/story/chapters/ch53.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.53 - Kṛṣṇa kidnaps Rukmiṇī.
// Read: https://vedabase.io/en/library/sb/10/53/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'She walked out of the temple, and the Lord of the world was waiting at the gate with His chariot.',
};

export default class Ch53 extends Leela {
  async play() {
    await this.open_card('The Yadu messenger sits at the well and tells how a princess waited in a garden, and who came for her.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    let m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    const s = this.actor('sridama', 'courtyard+2,1');
    const st = this.actor('stoka', 'courtyard+3,1.8');
    let g = this.actor('gopi_c', 'courtyard+-2,1');
    let p = this.me('courtyard+0,2');
    await this.cam(m, 8.0, 0.01);
    await this.narrate("The messenger is back. He has changed his dust-covered cloak for one of Dvārakā's bright cottons. The children of Vraja haven't forgotten the last story, and they don't let him say a word.");
    await this.say(s, 'Did He go? Did He get there in time?', 'worried');
    await this.say(m, "In time, Śrīdāmā, but only just. Let's play it out. You will be the actors.", 'smile');
    const r = await this.ask(m, 'Who will be who? We need a Kṛṣṇa, a Rukmiṇī, and a very angry crowd of kings.', [
      { text: "I'll be the angry kings!", aff: { sakha: 1 }, reply: 'Stoka will be the other king. Glare, both of you.', reply_expr: 'happy' },
      { text: "I'll be Rukmiṇī.", aff: { gopi: 1 }, prema: 1, reply: 'A beautiful Rukmiṇī.', reply_expr: 'happy' },
      { text: "I'll watch and cheer.", aff: { elders: 1 }, reply: 'A good audience is a gift.', reply_expr: 'smile' },
    ]);
    await this.scene('hall', { vision: true, time: 'afternoon', music: 'story', mood: 'gold' });
    const rk = this.actor('rukmini', 'before_throne+0,1', { name: 'Rukmiṇī' });
    const br = this.actor('brahmana', 'front+0,0', { name: 'Brāhmaṇa messenger' });
    await this.cam('center', 9.0, 0.01);
    await this.narrate('In Kuṇḍina, the capital of Vidarbha, the city is dressed for a wedding: banners, flowers, sandalwood-sprinkled streets. The guest kings are arriving: Śiśupāla, Jarāsandha, Dantavakra, many others. And Rukmiṇī waits in her palace.');
    await this.say(rk, 'He has not come. The night is nearly over. The brāhmaṇa went to Dvārakā - did he reach Him? Is He angry with me? Did He change His mind?', 'worried');
    await this.narrate('Her left eye begins to flutter - a sign of good news in the old books. And then, in the door, the brāhmaṇa messenger appears, smiling.');
    await this.say(br, 'He has come! He will fetch you from the temple of Ambikā. He is already near the city.', 'happy');
    await this.say(rk, 'O brāhmaṇa, what can I give you? I have nothing but my gratitude and my bows.', 'cry');
    const q = await this.quiz('Yadu messenger', '{name}, where did Rukmiṇī go next, according to custom?', ['The temple of Goddess Ambikā', 'The marketplace', 'The riverbank'], 0, 'The temple! A bride visits the goddess before her wedding.', "The temple of Ambikā. That's the custom for a bride, and Kṛṣṇa knew it.");
    await this.narrate("Meanwhile Kṛṣṇa and Balarāma have come with the Yadu army. Kṛṣṇa's chariot, driven by Dāruka, raced through a single night to Kuṇḍina. Balarāma, who heard that the kings were gathered to fight, did not let His brother go alone.");
    const sneak_target = 'right';
    await this.scene('hall', { vision: true, time: 'evening', music: 'danger', mood: 'violet' });
    const temple_rukmini = this.actor('rukmini', 'center+0,0.5', { name: 'Rukmiṇī', state: 'walk' });
    const sis = this.actor('sisupala', 'left+1,1.5', { name: 'Śiśupāla' });
    const jar = this.actor('jarasandha', 'left+2.5,1', { name: 'Jarāsandha' });
    const sol = this.actor('soldier', 'center+-2,1', { name: 'Royal guard' });
    await this.cam('center', 10.0, 0.01);
    await this.narrate("Rukmiṇī comes out of Ambikā's temple, her friends around her. Her bangles chime. Her eyes look toward the kings, who stare at her, enchanted. Some drop their weapons. Some fall from their elephants. And she sees only the road ahead, and the single place where Kṛṣṇa should be.");
    const r2 = await this.play_game('sneak', { target: 'right', watchers: [sis, jar, sol], objective: "Play Kṛṣṇa's friends: slip Rukmiṇī past the watching kings to the chariot" });
    await this.narrate("The Lord of the Yadus steps from the shadow, takes her hand, and lifts her up onto His chariot, before the whole crowd of kings, as a lion carries off its prey from the jackals. 'Go!' says Dāruka, and they are gone.");
    const kk = this.actor('krsna_prince', 'right+0,0.5', { name: 'Kṛṣṇa' });
    await this.say(kk, 'Princess, are you ready?', 'smile');
    await this.say(temple_rukmini, 'I have been ready since I first heard Your name.', 'bliss');
    await this.narrate("The kings are furious. 'Our shame! Our reputation! A cowherd has taken the princess under our noses!' They arm themselves and pursue the chariot. But Balarāma and the Yadus are at the gate, and the pursuit is just beginning.");
    const d = await this.ask('Yadu messenger', 'What do you think of Kṛṣṇa taking her away in the middle of a wedding?', [
      { text: 'It was daring, and she asked Him to.', aff: { gopi: 1 }, prema: 1, reply: "That's right, little one. A bride who writes the invitation herself may choose her bridegroom.", reply_expr: 'happy' },
      { text: "It was exciting! I wish I'd been there.", aff: { sakha: 1 }, reply: 'I was there, and I was very afraid.', reply_expr: 'smile' },
      { text: 'It seems like a lot of trouble.', aff: { elders: 1 }, reply: 'It was. But love is often a lot of trouble.', reply_expr: 'smile' },
    ]);
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    g = this.actor('gopi_c', 'courtyard+-2,1');
    p = this.me('courtyard+0,2');
    await this.say(g, "He rides off with a stranger's bride, in front of kings. That is what He used to do in Vṛndāvana, with our clothes.", 'mischief');
    await this.say(m, 'Gopī, I cannot say anything to that.', 'worried');
    await this.narrate('The children laugh. Then the laughter fades, because every child knows what the gopīs also know: Kṛṣṇa has run off again, on a chariot, and the story ends with a stranger in His arms, and not them.');
    this.remember('The Yadu messenger had us act out how Kṛṣṇa carried Rukmiṇī away from the kings. I was part of the plan, and the plan worked.');
    await this.close_card();
  }
}
