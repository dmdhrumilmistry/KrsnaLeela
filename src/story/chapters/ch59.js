// src/story/chapters/ch59.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.59 - The killing of the demon Naraka.
// Read: https://vedabase.io/en/library/sb/10/59/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Kṛṣṇa rode Garuḍa through six walls of fortress to free sixteen thousand women, and refused none of them.',
};

export default class Ch59 extends Leela {
  async play() {
    await this.open_card('The Yadu messenger arrives at the courtyard with sparks on his cloak: "The demon Naraka is no more."');
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    let m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    const s = this.actor('sridama', 'courtyard+2,1');
    const st = this.actor('subala', 'courtyard+3,1.8');
    let y = this.actor('yasoda', 'courtyard+-2,1');
    let p = this.me('courtyard+0,2');
    await this.cam(m, 8.0, 0.01);
    await this.narrate('The Yadu messenger shakes the dust off his cloak. In Dvārakā, he says, news came from Indra, king of heaven: a demon named Naraka had stolen the earrings of Aditi, the mother of the gods, and snatched sixteen thousand princesses from their homes.');
    await this.say(s, 'Sixteen thousand? How big is his palace?', 'surprised');
    await this.say(m, 'A fortress, Śrīdāmā. Layer on layer of defences: hills of rock, machines that shot weapons, barriers of water, fire and wind, and a net of wire cables. And a five-headed demon sleeping in the moat.', 'calm');
    const c = await this.ask(m, 'If you had to break into a fortress like that, what would you bring?', [
      { text: 'A very big club.', aff: { sakha: 1 }, reply: "Good. Kṛṣṇa's club and discus are both ready.", reply_expr: 'smile' },
      { text: 'A friend who can fly.', aff: { forest: 1 }, prema: 1, reply: 'Yes! He called Garuḍa, the great eagle.', reply_expr: 'happy' },
      { text: 'A good plan.', aff: { elders: 1 }, reply: 'He had one. It was: go straight through.', reply_expr: 'mischief' },
    ]);
    await this.scene('heaven', { vision: true, time: 'noon', music: 'story', mood: 'gold' });
    const k = this.actor('krsna_prince', 'center+0,1.5', { name: 'Kṛṣṇa' });
    const sb = this.actor('satyabhama', 'center+1.6,1.5', { name: 'Satyabhāmā' });
    const ga = this.actor('garuda', 'left+0,1', { name: 'Garuḍa' });
    await this.cam('center', 10.0, 0.01);
    await this.narrate("Kṛṣṇa mounts Garuḍa, the king of birds, with His wife Satyabhāmā beside Him. Together they fly over the sea and the mountains to Prāgjyotiṣa, Naraka's city.");
    await this.narrate("Kṛṣṇa smashes the rock hills with His club and the weapon-machines with His arrows. His discus cuts through the fire, water and wind, and His sword slices the wire cables. Then He blows His conch, and the fortress's spells shatter. Out of the moat, Mura the five-headed demon rises and attacks.");
    const r = await this.play_game('dodge', { hazard: 'fire', seconds: 9.0, density: 0.7 });
    await this.narrate("Mura swallows the world with his five mouths and roars. Kṛṣṇa takes aim with His discus, and in an instant, Mura's heads are gone. His seven sons rush out to avenge him. They, too, are finished.");
    await this.narrate("Naraka himself comes out on a huge elephant, with a spear in his hand, and fights. Satyabhāmā watches, smiling at the sight of her Lord facing an army alone. Kṛṣṇa's discus flies.");
    const ne = this.actor('sankhacuda', 'left+2,0', { name: 'Naraka', scale: 1.9 });
    await this.liberate(ne);
    await this.narrate("Naraka's mother, the Earth, comes up from the ground, lifting the golden earrings that he had stolen, and a garland, and the jewel-umbrella of Varuṇa, and with them she prays.");
    await this.say('Earth', "O Lord, my son's end was Your gift. Take these, and protect his son Bhagadatta, who is afraid.", 'cry');
    const d = await this.ask('Yadu messenger', "What should Kṛṣṇa do for Bhagadatta, Naraka's frightened son?", [
      { text: 'Make him king and be kind to him.', aff: { elders: 1 }, prema: 1, reply: 'Exactly. That is what He did.', reply_expr: 'happy' },
      { text: 'Let him go home.', aff: { forest: 1 }, reply: 'A fair answer. But Kṛṣṇa also gave him a kingdom.', reply_expr: 'smile' },
      { text: 'Send him to school.', aff: { sakha: 1 }, reply: 'He might have liked that. Probably he did.', reply_expr: 'mischief' },
    ]);
    await this.narrate("Then Kṛṣṇa walks into Naraka's palace. In every room is a princess, some looking out of windows, some on rooftops. Sixteen thousand, one hundred. They see the Lord come in, and each one says in her heart: 'This is the one I wished for. Let me serve Him.'");
    const q = await this.quiz('Yadu messenger', '{name}, what did Kṛṣṇa do with the sixteen thousand princesses?', ['Sent them all to Dvārakā, and married them, each in her own palace', 'Sent them back to their fathers', 'Left them in the fortress'], 0, 'Yes! They had been taken from their homes, and no one else would have them. He gave each one a palace, and a home, and His time.', 'He took them to Dvārakā and married them, each in her own palace. They had been taken from their homes and no longer had any.');
    await this.narrate("In Dvārakā He manifested in as many forms as there were wives, so that each had Him in her own palace, at the same time. Each queen thought: 'He is with me.' And each was right.");
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    m = this.actor('soldier', 'courtyard', { name: 'Yadu messenger' });
    y = this.actor('yasoda', 'courtyard+-2,1');
    p = this.me('courtyard+0,2');
    await this.say(y, 'Sixteen thousand wives, and every one thinks He is with her.', 'smile');
    await this.say(m, "And it's true, Mā. In every palace. Even His own mother would not know where to find Him.", 'smile');
    await this.say(y, 'I would know. I would know where to find Him.', 'mischief');
    const f = await this.ask(m, 'Do you think He remembers Vraja among so many?', [
      { text: "Yes, I'm sure He does.", aff: { gopi: 1 }, prema: 1, reply: 'He asks about Vraja every day. I swear it.', reply_expr: 'smile' },
      { text: "I don't know.", aff: { sakha: 1 }, reply: 'He does. He says so, to anyone who will listen.', reply_expr: 'smile' },
    ]);
    this.remember("The Yadu messenger told how Kṛṣṇa broke through the fortress's defences and freed sixteen thousand princesses. For each of them, He has a palace and a place. Surely, then, He has one for Vraja too.");
    await this.close_card();
  }
}
