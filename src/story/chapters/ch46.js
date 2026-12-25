// src/story/chapters/ch46.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.46 - Uddhava visits Vṛndāvana.
// Read: https://vedabase.io/en/library/sb/10/46/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A stranger came in a chariot, and found that in Vraja even the cows were waiting for Kṛṣṇa.',
};

export default class Ch46 extends Leela {
  async play() {
    await this.open_card('Dusk in Vṛndāvana. A chariot with the flag of Mathurā, and a visitor who looks exactly like Kṛṣṇa - almost.');
    await this.scene('gokula', { time: 'dusk', music: 'separation', mood: 'sorrow' });
    const y = this.actor('yasoda', 'door+0,0.5', { state: 'sit' });
    const n = this.actor('nanda', 'courtyard+1,0.5');
    const g1 = this.actor('gopi_a', 'neighbour+0,1');
    const p = this.me('path_east+-1,0');
    await this.cam(p, 8.0, 0.01);
    await this.narrate("Many weeks have passed since the cowherds came home from Mathurā. Vraja has not been the same. The cows lick their calves without lowing, the peacocks forget to dance, and the evening flute does not come from the forest. Only the cowherds' lamps still burn.");
    await this.say(g1, '{name}, look! A chariot on the road - the flag of Mathurā!', 'surprised');
    await this.narrate("A chariot comes up the road at the hour when the cows are being milked and the dust of their hooves is still hanging in the sunset. The charioteer's hands are on the reins, his eyes are dark, his chest broad. He wears yellow silk and a garland of lotuses. A person might almost think -");
    const u = this.actor('uddhava', 'path_east+4,0', { name: 'Uddhava' });
    await this.walk(u, 'path_east+0.5,0.6');
    await this.say(g1, "It's Kṛṣṇa!", 'happy');
    await this.say(u, 'Dear children, no, I am not Him. I am only His friend, Uddhava. Where is the house of Nanda Mahārāja?', 'smile');
    const c = await this.ask('', 'Uddhava is a stranger, and the whole village is peeking from doorways. What does {name} do?', [
      { text: "Offer to show him the way to Nanda's house.", aff: { elders: 1 }, prema: 1 },
      { text: 'Ask first: "Did Kṛṣṇa send you?"', aff: { sakha: 1 } },
      { text: 'Offer him water - he must be thirsty from the road.', aff: { cows: 1 } },
    ]);
    if (c === 1) {
      await this.say(u, 'He did. Every word that I carry is His.', 'smile');
    } else if (c === 2) {
      await this.say(u, "Water from Vraja! I'd rather have that than the king's wine.", 'happy');
    }
    await this.walk(p, 'courtyard+-1,1.2');
    await this.walk(u, 'courtyard+-2,0.4');
    await this.narrate("Nanda recognises him and rushes forward. He takes Uddhava's hands in both his own, as if he were embracing Kṛṣṇa Himself. The old chief of the cowherds seats him, brings food, washes his feet, offers him a bed, and when Uddhava has rested he asks, softly:");
    await this.say(n, 'Is Vasudeva well, now that he is out of prison? Are his friends happy? And - our Kṛṣṇa - does He remember His father and mother, and His friends, and the cows, and the hill, and the forest? Does He ever think of Vraja?', 'sad');
    await this.say(n, 'When will He come back? When will we see that face again, with those curls and that smile?', 'cry');
    await this.narrate('Yaśodā has come up behind them. When she hears these questions, her tears fall so fast that her milk falls too, wetting her clothes. She cannot say a word.');
    const q = await this.quiz(u, '{name}, I will ask you what Kṛṣṇa asked me, so I can answer Him. What does a mother like Yaśodā need most to hear about her son?', ['That He is a great king', 'That He is well and remembers her', 'That He killed many demons'], 1, "Yes. Kings and kills - He knows she doesn't care. She wants to hear that He is warm, fed, and thinks of her.", 'Not quite. She does not care about the crown. She wants to know that He is warm, fed - and remembers her.');
    await this.narrate("Uddhava tries to console them with what he has learned. 'Kṛṣṇa is the Lord of all. He is in every heart. He cannot be separated from anyone.' But Nanda and Yaśodā barely hear. Their eyes only fill with tears, and they look through him toward the dark road.");
    const spots = {
      yasoda: { at: y, label: 'Sit with Yaśodā', icon: 'talk' },
      cows: { at: 'cowshed', label: 'Take Uddhava to the cows', icon: 'hand' },
      mortar: { at: 'mortar', label: 'The mortar, where He was tied', icon: 'hand' },
      tulasi: { at: 'tulasi', label: 'Tulasī tree', icon: 'hand' },
    };
    await this.narrate('That night Uddhava hardly sleeps. In the morning, he finds that every part of Vraja has a story, and he wants to hear them all. You are his guide, {name}.');
    await this.explore_all('Show Uddhava the places Kṛṣṇa loved', spots, this._visit.bind(this));
    await this.narrate('Nanda and Yaśodā talk of Kṛṣṇa day and night. Uddhava listens, until the philosophy he carried from Mathurā melts like butter in the sun. He sees that he did not come to teach them, but to learn.');
    await this.say(u, "These cowherds have attained what great yogīs can't: pure love for the Lord. I have been a fool to think I had anything to teach them.", 'bliss');
    this.mood('gold');
    this.remember('Uddhava came at dusk looking like Kṛṣṇa, and I showed him the cows, the mortar and the tulasī. He came to teach us, and stayed to learn how to love.');
    await this.close_card();
  }

  async _visit(id) {
    const y = this.cast.yasoda;
    const u = this.cast.uddhava;
    switch (id) {
      case 'yasoda': {
        await this.say(y, "He used to sit right here with His head in my lap, and say, 'Ma, don't stop the story.' Tell me, Uddhava: is there someone who tells Him a story now?", 'cry');
        this.affinity('elders', 1);
        break;
      }
      case 'cows': {
        this.sfx('cow_moo');
        await this.say(u, 'The cows turn their heads to the road whenever someone passes. Even the calves?', 'worried');
        await this.say('me', "They are waiting for Him. They don't want to eat unless He is here.", 'sad');
        this.affinity('cows', 1);
        break;
      }
      case 'mortar': {
        await this.say(u, 'This is the mortar? The rope that bound the Lord of the worlds?', 'surprised');
        await this.say(y, 'He was only two. He broke the pot of curd and I tied Him up. I should have let Him go to the end.', 'cry');
        this.affinity('elders', 1);
        break;
      }
      case 'tulasi': {
        await this.say(u, 'I have never seen tulasī leaves so green.', 'smile');
        await this.say('me', 'They get watered by tears, I think.', 'sad');
        this.affinity('forest', 1);
        break;
      }
    }
  }
}
