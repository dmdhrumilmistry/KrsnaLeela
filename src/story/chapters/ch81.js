// src/story/chapters/ch81.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.81 - The Lord blesses Sudāmā.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'One handful of flat rice, and a hut became a palace. Sudāmā never asked, and so he received everything.',
};

export default class Ch81 extends Leela {
  async play() {
    await this.open_card('The next evening, the pilgrim finishes his story. This time Yaśodā asks you to bring something to wrap.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let t = this.actor('brahmana', 'teller', { name: 'Pilgrim Śrutadatta', state: 'talk' });
    let yas = this.actor('yasoda', 'seat_l', { state: 'sit' });
    let nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(t, 'Last night: Sudāmā, ashamed, hid the bundle. But Kṛṣṇa - who sees into every heart - knew.', 'smile');
    await this.say(yas, 'Of course He knew. When He was small He knew where every butter-pot was hidden.', 'smile');
    await this.scene('hall', { time: 'noon', music: 'dvaraka', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'throne+-1,0', { state: 'sit' });
    const rk = this.actor('rukmini', 'throne+1.4,0', { state: 'idle' });
    const sud = this.actor('sudama', 'throne+-2.5,0.8', { name: 'Sudāmā', state: 'sit' });
    await this.cam('throne', 7.0, 0.01);
    await this.say(k, "What is this you hold behind you, dear friend? I think it is exactly what I'm hungry for.", 'mischief');
    const c = await this.ask('', 'Sudāmā is shy. What do you do - you, who are watching from the corner?', [
      { text: 'Whisper: "Give it to Him, He wants it."', aff: { sakha: 1 }, prema: 1 },
      { text: 'Stay quiet and let him decide.', aff: { elders: 1 } },
      { text: 'Walk over and hand it to Kṛṣṇa yourself.', aff: { gopi: 1 }, prema: 1 },
    ]);
    await this.narrate('Kṛṣṇa snatches the bundle, opens the torn cloth, and takes a handful of the flat rice. He pops it in His mouth.');
    await this.say(k, "Mm! This is the sweetest thing I've tasted. This makes Me content, and the whole universe with Me.", 'bliss');
    const r = await this.play_game('offer', { title: 'What would you pack for Kṛṣṇa?', items: [
      { icon: 'keep_rice', name: 'Flat rice', good: true },
      { icon: 'item_butter', name: 'Butter', good: true },
      { icon: 'keep_sweet', name: 'A sweet', good: true },
      { icon: 'keep_jewel', name: 'A jewel', good: false },
    ], need: 3 });
    await this.narrate('He takes a second handful - and Rukmiṇī, the goddess of fortune, gently grips His wrist: one handful is enough, she says, for all fortune already rests on His being pleased.');
    await this.say(rk, 'That is enough, my Lord. One has already made him richer than he could dream.', 'smile');
    await this.narrate('Sudāmā stays the night. He asks for nothing. He does not even think of asking. The next morning, honoured by Kṛṣṇa, he starts for home, too shy to ask for anything.');
    await this.scene('gokula', { time: 'dawn', music: 'vraja_morning', mood: 'gold', vision: true });
    const sud2 = this.actor('sudama', 'path_west', { name: 'Sudāmā', state: 'walk' });
    await this.cam(sud2, 8.0, 0.01);
    await this.narrate('All the way home he wonders: "I have not asked for a thing, and I am happy. How shameful that I thought of asking at all." He nears his village. Where his hut stood, there is a palace of gold with jewelled doors, and singing within.');
    await this.say(sud2, 'Have I lost my way?', 'surprised');
    const q = await this.ask('', 'A shining woman steps out in jewelled robes: his wife. Which of them do you think said it first?', [
      { text: 'Sudāmā: "I\'m so grateful, my Lord."', aff: { elders: 1 } },
      { text: 'His wife: "Welcome home!"', aff: { gopi: 1 } },
      { text: 'Both, together.', aff: { sakha: 1 }, prema: 1 },
    ]);
    await this.narrate("Sudāmā enters the palace. He lives simply, though he has wealth, thinking all day of Kṛṣṇa's tenderness. He eats lightly, gives away freely and remains devoted, and in time he goes to a destination beyond.");
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    t = this.actor('brahmana', 'teller', { name: 'Pilgrim Śrutadatta', state: 'talk' });
    yas = this.actor('yasoda', 'seat_l', { state: 'sit' });
    nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.quiz(t, 'Why did Rukmiṇī stop Him from taking the second handful?', ['The first had already given Sudāmā great fortune', 'She wanted it for herself', 'It was gone', "She didn't like it"], 0, 'Yes. A handful of love is more than a mountain of gold.', 'The first handful had already blessed Sudāmā greatly, {name}.');
    await this.say(yas, 'Child, bring a cloth. We shall wrap a little rice too, and send it to my Gopāla with the next traveller.', 'bliss');
    this.keepsake('rice');
    this.set_flag('sent_rice_to_krsna');
    await this.ask(yas, 'What shall we tuck inside with it?', [
      { text: 'A little butter.', aff: { elders: 1 }, prema: 1, reply: 'Of course. For His hands.', reply_expr: 'smile' },
      { text: 'A tiny peacock feather.', aff: { forest: 1 }, reply: "He'll know whose it is.", reply_expr: 'smile' },
      { text: "A message: 'We remember.'", aff: { gopi: 1 }, prema: 1, reply: 'That is the best of all.', reply_expr: 'bliss' },
    ]);
    this.remember('I wrapped a bundle of flat rice for Kṛṣṇa, like Sudāmā. Yaśodā said a loving handful is worth more than all the gold in Dvārakā.');
    await this.close_card();
  }
}
