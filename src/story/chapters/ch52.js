// src/story/chapters/ch52.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.52 - Rukmiṇī's message to Kṛṣṇa.
// Read: https://vedabase.io/en/library/sb/10/52/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: "A princess wrote a letter to the cowherd's son, and sent it with a brāhmaṇa who ran all the way.",
};

export default class Ch52 extends Leela {
  async play() {
    await this.open_card('Old Ghee-Uncle comes back from Dvārakā with sore knees, and a story that begins: "There was a girl who wrote a letter…"');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let gp = this.actor('gopa_elder', 'courtyard', { name: 'Ghee-Uncle', state: 'sit' });
    let y = this.actor('yasoda', 'courtyard+-2,1');
    const g = this.actor('gopi_a', 'courtyard+2,1');
    const s = this.actor('sridama', 'courtyard+2.6,2');
    let p = this.me('courtyard+0,2');
    await this.cam(gp, 8.0, 0.01);
    await this.narrate('Ghee-Uncle is an old cowherd who went all the way to Dvārakā with a cart of ghee, to see if Kṛṣṇa would take some. He has just come back, and the village has gathered at the courtyard, as the villagers always do for news.');
    await this.say(y, 'Did you see Him? Did He look well? Did He ask about us?', 'worried');
    await this.say(gp, "I saw Him, Mā. He bought all my ghee. Wouldn't let me give it free! And then He sat down on the floor of His own palace and ate bread and ghee with His fingers, and asked about every cow in Vraja, by name.", 'happy');
    await this.say(y, 'By name?', 'cry');
    await this.say(gp, 'Every one. Śyāmalī, Piṅgalī. Even the ones who have passed on. Now - about this letter.', 'smile');
    const c = await this.ask(gp, 'Do you want the story of the letter now, or after you have fed me some of your butter?', [
      { text: 'Now, please!', aff: { sakha: 1 }, reply: 'Eager as a calf. Very well.', reply_expr: 'happy' },
      { text: 'Butter first, story after.', aff: { cows: 1 }, reply: "Ha! You're a Vraja child. Both then.", reply_expr: 'happy' },
    ]);
    await this.narrate("(In the story, things are happening fast. First, Jarāsandha's armies chase the brothers up to the mountain Pravarṣaṇa. He sets the forest on fire. But Kṛṣṇa and Balarāma leap from the peak, unseen, and go down to Dvārakā. Jarāsandha thinks they have burned, and goes home pleased.)");
    await this.scene('hall', { vision: true, time: 'morning', music: 'story', mood: 'gold' });
    const rk = this.actor('rukmini', 'before_throne+0,1', { name: 'Rukmiṇī' });
    const kg = this.actor('king', 'throne', { name: 'King Bhīṣmaka' });
    await this.cam('center', 9.0, 0.01);
    await this.narrate('In Vidarbha, a kingdom to the east, lives King Bhīṣmaka. He has five sons and one daughter: Rukmiṇī. She is as lovely as the moon. She has heard stories of Kṛṣṇa from the people who come to the palace, the stories of His beauty and His power, and has promised herself to Him in her heart.');
    await this.say(rk, 'I have chosen Kṛṣṇa. No one else.', 'calm');
    await this.narrate('But her eldest brother Rukmī is a friend of Śiśupāla, the king of Cedi, who hates Kṛṣṇa. Rukmī has promised his sister to Śiśupāla, and the wedding is set. The king is torn, but he cannot argue with his son.');
    const d = await this.ask('Ghee-Uncle', 'What would you do, if you were Rukmiṇī? There are five days until the wedding.', [
      { text: 'Write to Kṛṣṇa and ask for help.', aff: { gopi: 1 }, prema: 1, reply: 'Exactly what she did.', reply_expr: 'happy' },
      { text: 'Tell her father again.', aff: { elders: 1 }, reply: 'She tried. Rukmī shouted him down.', reply_expr: 'sad' },
      { text: 'Run away to the forest.', aff: { forest: 1 }, reply: 'A good thought, but where would she go?', reply_expr: 'smile' },
    ]);
    await this.narrate("She calls an old brāhmaṇa she trusts. She writes her message to Kṛṣṇa and gives it to him. 'Go to Dvārakā. Put this in His hands.' And the brāhmaṇa runs.");
    const spots = {
      road: { at: 'path_west+0,1', label: 'Cross the long road to the sea', icon: 'hand' },
      river: { at: 'riverside+0,1', label: 'Cross the river', icon: 'hand' },
      gate: { at: 'gate+0,1', label: 'Reach the gates of Dvārakā', icon: 'hand' },
    };
    await this.narrate("(Ghee-Uncle says: 'You are the brāhmaṇa now, {name}. Run!')");
    await this.scene('dvaraka', { time: 'morning', music: 'dvaraka', mood: 'warm' });
    const pr = this.me('gate+0,3');
    const gd_ = this.actor('soldier', 'gate+2,1', { name: 'Gate guard' });
    const kp = this.actor('krsna_prince', 'palace+0,1');
    await this.explore('Carry the letter to Kṛṣṇa', {
      palace: { at: kp, label: 'Give Kṛṣṇa the letter', icon: 'talk' },
      shop: { at: 'shop+0,1', label: 'Ask the way', icon: 'talk' },
    });
    await this.say(kp, 'O brāhmaṇa, I hope your journey was comfortable. Is the king of your land well? Why have you come?', 'smile');
    await this.narrate('The brāhmaṇa, tired, hands Kṛṣṇa the scroll. Kṛṣṇa reads it aloud.');
    await this.say(kp, '"O Acyuta, I have heard of You, and I have given my heart to You. A lion should not be robbed by jackals. Come, take me before Śiśupāla can. Tomorrow I will go to the temple of Ambikā, as is our custom. Come then - and take me. If You do not, I will fast until my life is gone."', 'calm');
    await this.say(kp, "I, too, have thought of her, every night, and could not sleep. Brāhmaṇa, I will go. Let's ride tonight.", 'smile');
    const q = await this.quiz(kp, 'Quick, {name} - what does the princess ask of Me?', ['To come and take her, before the wedding', 'To send an army', 'To forget her'], 0, 'Yes. And I am on My way.', 'She asks Me to come and take her, before it is too late. I am going.');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    gp = this.actor('gopa_elder', 'courtyard', { name: 'Ghee-Uncle', state: 'sit' });
    y = this.actor('yasoda', 'courtyard+-2,1');
    p = this.me('courtyard+0,2');
    await this.say(y, 'A girl who writes to Kṛṣṇa because her heart is already His. She is a bhaktā after my own heart.', 'smile');
    await this.say(gp, "It's a good letter, Mā. I've heard it said that Kṛṣṇa kept it near Him.", 'smile');
    this.remember("Ghee-Uncle sold ghee to Kṛṣṇa in Dvārakā, and told us the story of Rukmiṇī's letter. For one short minute, I was the brāhmaṇa who ran with it.");
    await this.close_card();
  }
}
