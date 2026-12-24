// src/story/chapters/ch50.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.50 - Jarāsandha's sieges; the city of Dvārakā.
// Read: https://vedabase.io/en/library/sb/10/50/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A whole city built in a night on the sea, so that no one else would be hurt for His sake.',
};

export default class Ch50 extends Leela {
  async play() {
    await this.open_card('A brāhmaṇa pilgrim arrives at the well with sand from the western sea on his feet, and stories of a city that floats.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    let br = this.actor('brahmana', 'courtyard', { name: 'Pilgrim from Dvārakā' });
    const gp = this.actor('gopa_elder', 'courtyard+-2,1');
    let s = this.actor('sridama', 'courtyard+2,1');
    const st = this.actor('stoka', 'courtyard+2.8,1.6');
    let p = this.me('courtyard+0,2');
    await this.cam(br, 8.0, 0.01);
    await this.narrate('A wandering brāhmaṇa stops at the village well for water. His sandals are worn through, and he has the salt of a faraway sea on his clothes. The children, who never let a traveller pass without questions, surround him.');
    await this.say(br, 'I come from Dvārakā, on the western shore. It is a city that has only been standing a short while, but the story of how it came to be is already old.', 'smile');
    await this.say(s, 'Is that where Kṛṣṇa lives now?', 'surprised');
    await this.say(br, 'It is. Sit, children. Shall I tell it?', 'smile');
    const c = await this.ask(br, "First, a riddle. A king named Jarāsandha, Kaṁsa's father-in-law, was furious when Kaṁsa died. He came with armies. How many times do you think Kṛṣṇa and Balarāma defeated him?", [
      { text: 'Once.', aff: { sakha: 1 }, reply: 'If only! Try again, little one - more.', reply_expr: 'smile' },
      { text: 'Seventeen times.', aff: { elders: 1 }, prema: 1, reply: 'Seventeen! You must have been listening. Seventeen armies, each defeated - and each time Jarāsandha, whom They let live, came back with another.', reply_expr: 'happy' },
      { text: 'A hundred times.', aff: { forest: 1 }, reply: 'Close, in spirit, but it was seventeen.', reply_expr: 'smile' },
    ]);
    await this.scene('mathura', { vision: true, time: 'dusk', music: 'battle', mood: 'storm' });
    const k = this.actor('krsna_prince', 'center+-1,1.5');
    const b = this.actor('balarama_prince', 'center+1,1.5');
    const j = this.actor('jarasandha', 'gate+0,-2', { name: 'Jarāsandha', scale: 1.3 });
    await this.cam('center', 10.0, 0.01);
    await this.narrate("Twenty-three full armies of horses, elephants, chariots and foot soldiers ring Mathurā. The brothers ride out, break the lines like Indra breaking mountains. Balarāma seizes Jarāsandha and is about to finish him - but Kṛṣṇa stops Him. 'Let him go, Brother. He will bring other armies, and those armies will come to be broken.' So the Lord lets the wicked king live, so that the earth's burden might be gathered up and removed.");
    await this.say(j, 'I will come again. I will come again!', 'angry');
    await this.narrate("Seventeen times this happens. Then, as the eighteenth army forms, a new enemy arrives, from the west: Kālayavana, whom Nārada had sent against the Yadus, and who now stood at Mathurā's gates with three crores of barbarian soldiers.");
    await this.say(k, 'Brother, two armies at once, and our people will be caught in the middle. Mathurā is a land-city. We need a fortress they cannot reach, where no mortal siege can touch the Yadus.', 'worried');
    const d = await this.ask('Pilgrim from Dvārakā', 'If you could pick a place for a city that no army could reach, where would you put it?', [
      { text: 'On top of a mountain.', aff: { forest: 1 }, reply: 'Very natural. But the sea is better.', reply_expr: 'smile' },
      { text: 'In the middle of the sea.', aff: { sakha: 1 }, prema: 1, reply: 'That is just what Kṛṣṇa chose!', reply_expr: 'happy' },
      { text: 'Up in the sky.', aff: { gopi: 1 }, reply: 'Imaginative! But Kṛṣṇa kept His city on the sea.', reply_expr: 'smile' },
    ]);
    await this.scene('dvaraka', { vision: true, time: 'dawn', music: 'dvaraka', mood: 'gold' });
    const vk = this.actor('krsna_prince', 'shore+0,1.5');
    const vsh = this.actor('demigod', 'center+0,1', { name: 'Viśvakarmā, architect of the gods', scale: 1.1 });
    await this.cam('center', 12.0, 0.01);
    await this.narrate('The Lord calls on Viśvakarmā, the architect of the gods. In an instant, twelve leagues of land rise from the sea, and on them Viśvakarmā builds a city by the book: wide avenues, a thousand golden towers, wells and parks, markets and docks, gates with silver doors, Vedic temples. Every home has its garden. The gods themselves send gifts.');
    const mem = await this.play_game('memory', { title: 'Plan the city of Dvārakā', icons: ['keep_lotus', 'keep_lamp', 'keep_conch', 'keep_bell', 'keep_pot', 'keep_garland'], seconds: 40 });
    await this.narrate('When the city is ready, Kṛṣṇa uses His mystic power to move all His subjects to it in one night, while they sleep. Balarāma stays behind to protect Mathurā, and Kṛṣṇa Himself walks out unarmed through the gate to meet Kālayavana.');
    await this.say(vk, 'Kālayavana! Come on, then!', 'mischief');
    await this.narrate("But that is a story for another evening. For now: when Mathurā's people woke, they were all in Dvārakā, in beds under painted ceilings, and the first thing they smelled was the sea.");
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    br = this.actor('brahmana', 'courtyard', { name: 'Pilgrim from Dvārakā' });
    s = this.actor('sridama', 'courtyard+2,1');
    p = this.me('courtyard+0,2');
    await this.say(s, 'A city on the sea? Does it have a Govardhana?', 'surprised');
    await this.say(br, 'It has its own beauty. But no hill like yours, little friend. I have not seen one.', 'smile');
    const q = await this.quiz(br, 'Who built Dvārakā?', ["Viśvakarmā, at Kṛṣṇa's order", 'Jarāsandha', 'The villagers of Mathurā'], 0, "Yes! The gods' own architect.", 'Viśvakarmā. Jarāsandha only tried to knock down Mathurā.');
    await this.ask(s, 'Śrīdāmā looks at you. "Do you think He misses us there, in His big shining city?"', [
      { text: 'Yes. I know He does.', aff: { gopi: 1 }, prema: 1, reply: 'Me too. I know it too.', reply_expr: 'sad' },
      { text: 'Maybe, but He is busy.', aff: { elders: 1 }, reply: 'He is always busy for someone else.', reply_expr: 'sad' },
      { text: "Let's play a game and not think about it.", aff: { sakha: 1 }, reply: 'Good idea. Kṛṣṇa would say so too.', reply_expr: 'smile' },
    ]);
    this.remember('A pilgrim told us that Kṛṣṇa built a whole city on the sea in one night. Even with all its towers, I would trade it for one afternoon in our pasture.');
    await this.close_card();
  }
}
