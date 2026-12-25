// src/story/chapters/ch60.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.60 - Kṛṣṇa teases Queen Rukmiṇī.
// Read: https://vedabase.io/en/library/sb/10/60/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'He teased her to hear her say it, and she said it, with tears: there was never anyone else.',
};

export default class Ch60 extends Leela {
  async play() {
    await this.open_card('A pilgrim tells a quiet story in the evening: of a queen, a fan, and a joke that went too far.');
    await this.scene('gokula', { time: 'dusk', music: 'vraja_evening', mood: 'warm' });
    let br = this.actor('brahmana', 'courtyard', { name: 'Pilgrim from Dvārakā', state: 'sit' });
    let y = this.actor('yasoda', 'courtyard+-2,1', { state: 'sit' });
    let g = this.actor('gopi_a', 'courtyard+2,1', { state: 'sit' });
    const gb = this.actor('gopi_b', 'courtyard+2.8,1.6', { state: 'sit' });
    let p = this.me('courtyard+0,2');
    await this.cam(br, 8.0, 0.01);
    await this.narrate("The pilgrim is staying at Nanda's house for a few nights. At dusk, with the cows coming home, he sits with the women and tells a story that he heard in Rukmiṇī's palace itself.");
    await this.say(br, 'I will tell it quietly, because it is a private story, between husband and wife, and I overheard it only by the grace of a good memory.', 'smile');
    const c = await this.ask(br, 'Do you think the Lord of the world ever teases someone He loves?', [
      { text: 'Of course He does.', aff: { sakha: 1 }, prema: 1, reply: 'A friend of Kṛṣṇa speaks! Yes.', reply_expr: 'happy' },
      { text: "I'm not sure He would.", aff: { elders: 1 }, reply: "You'll see.", reply_expr: 'mischief' },
      { text: 'He teased us in Vraja all the time.', aff: { gopi: 1 }, reply: 'He did, and He still does.', reply_expr: 'smile' },
    ]);
    await this.say(g, 'Butter, bangles, clothes - oh yes.', 'mischief');
    await this.scene('dvaraka', { vision: true, time: 'evening', music: 'dvaraka', mood: 'gold' });
    const k = this.actor('krsna_prince', 'palace+0,1', { state: 'sit' });
    const rk = this.actor('rukmini', 'palace+1.4,1', { name: 'Rukmiṇī' });
    await this.cam('palace', 8.0, 0.01);
    await this.narrate("Rukmiṇī's palace is full of jewels, pearl canopies, lamps, and fragrance. Kṛṣṇa is sitting on a couch. Rukmiṇī, His chief queen, stands by with a white chowrī in her hand, fanning Him. Her servants wait on the walls.");
    await this.narrate('Kṛṣṇa, who always knows the nicest way to speak, begins to laugh. He wants to hear her say something she has never said out loud.');
    await this.say(k, 'Princess, kings desired you: Śiśupāla, Jarāsandha, many more. They were strong, rich, handsome. Why did you choose Me instead? I am afraid of the kings, I live in the sea, I have no throne. Might you not have done better?', 'mischief');
    await this.say(k, "And I'm an odd husband: I'm poor in friends, I do not follow custom, I have no riches… Perhaps you should find someone who suits you.", 'mischief');
    await this.narrate('Rukmiṇī, who had never heard such words from her husband, stops fanning. Her heart sinks. Her eyes fill with tears, and she can hardly breathe. She drops the fan, and sinks to the floor.');
    const d = await this.ask('Pilgrim from Dvārakā', 'What should Kṛṣṇa do, now that she has fainted?', [
      { text: 'Run to her at once and lift her.', aff: { gopi: 1 }, prema: 1, reply: 'He did. He leapt from the couch.', reply_expr: 'happy' },
      { text: 'Say: it was only a joke!', aff: { sakha: 1 }, reply: 'He said that too, but first He picked her up.', reply_expr: 'smile' },
      { text: 'Wait a moment to see what she says.', aff: { elders: 1 }, reply: 'No. He is not that unkind.', reply_expr: 'sad' },
    ]);
    await this.narrate("Kṛṣṇa leaps down from His couch, gathers her in His arms, and wipes her tears with His hand, stroking her hair. 'Dear one,' He says, 'I was only joking, to hear the sound of your voice when you were angry. Forgive Me.'");
    await this.say(rk, "…You said such things. You don't know what they did to me.", 'cry');
    await this.narrate('Then, with her voice breaking, but steadily, she speaks. She says what a person says when she means it with her whole heart. She says that Kṛṣṇa is perfect and complete, that He is the Lord of all, that there is no other husband she would take, that kings are like jackals to the Lord who is a lion, that she gave up all other protection, and that if He dismisses her she has nowhere to go.');
    const r = await this.play_game('trace', { title: 'Draw a lotus for Rukmiṇī', shape: 'lotus' });
    await this.say(rk, 'I chose You. I will always have chosen You.', 'bliss');
    await this.say(k, 'I wanted to hear you say it. That is all. And I knew it was true. I always knew.', 'smile');
    await this.narrate('And He holds her, and she smiles through her tears.');
    await this.scene('gokula', { time: 'dusk', music: 'vraja_evening', mood: 'warm' });
    br = this.actor('brahmana', 'courtyard', { name: 'Pilgrim from Dvārakā', state: 'sit' });
    y = this.actor('yasoda', 'courtyard+-2,1', { state: 'sit' });
    g = this.actor('gopi_a', 'courtyard+2,1', { state: 'sit' });
    p = this.me('courtyard+0,2');
    await this.say(g, 'She said what we have always known. There is nobody else.', 'sad');
    await this.say(y, 'Yes. There is nobody else.', 'calm');
    const q = await this.quiz(br, '{name}, what did Kṛṣṇa say He wanted when He teased her?', ['To hear her speak her heart', 'To test whether she was clever', 'To make her leave'], 0, 'Exactly. A love is never so sweet as when it is spoken.', 'He wanted to hear her speak her heart. Pure love hides itself until it is asked.');
    await this.say(br, 'And that is the end of the story.', 'smile');
    this.remember('The pilgrim told a private story of a Lord who teased His queen to hear her say what she felt. I sat in the dusk and thought: I would say the same.');
    await this.close_card();
  }
}
