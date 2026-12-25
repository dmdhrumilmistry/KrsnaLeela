// src/story/chapters/ch69.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.69 - Nārada in Kṛṣṇa's palaces.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Sixteen thousand palaces, and in each one He was the guest of honour - and still the same Kṛṣṇa.',
};

export default class Ch69 extends Leela {
  async play() {
    await this.open_card("Nārada Muni rests at Nanda's house. He has just come from Dvārakā - and he is not going to stop talking about it.");
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    let n = this.actor('narada', 'courtyard+1,0', { state: 'talk' });
    let nanda = this.actor('nanda', 'courtyard+-1.6,0', { state: 'sit' });
    let p = this.me('courtyard+-0.6,1.4');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(n, 'Nanda Mahārāja! May I rest my vīṇā here? I have just come from Dvārakā, where I was amazed.', 'happy');
    await this.say(n, 'Kṛṣṇa has married sixteen thousand queens. Every single queen has her own palace. I thought: how does He do it? Surely He must be in one at a time!', 'surprised');
    const c = await this.ask(n, '{name}, what do you think I found?', [
      { text: 'He was only in a few of them.', aff: { elders: 1 }, reply: 'That is what I expected.', reply_expr: 'smile' },
      { text: 'He was in every palace at once.', aff: { sakha: 1 }, prema: 1, reply: 'You have the knack, child.', reply_expr: 'bliss' },
      { text: 'He hid, and was playing.', aff: { forest: 1 }, reply: 'Ha! That too, I think.', reply_expr: 'mischief' },
    ]);
    await this.say(n, "Let me show you. Come. Look into my vīṇā's song.", 'smile');
    await this.scene('dvaraka', { time: 'morning', music: 'dvaraka', mood: 'gold', vision: true });
    const n2 = this.actor('narada', 'center+-2,0', { state: 'walk' });
    const found = [0];
    const lines = ['In this palace Kṛṣṇa is playing dice with His queen and with Uddhava.', 'In this one He is playing with His children, and the babies are climbing on Him.', 'Here He is performing a fire sacrifice, with chanting.', 'And here He is riding out on an elephant.'];
    const r = await this.play_game('seek', { who: 'krsna_prince', spots: ['shop', 'palace', 'left', 'right'], hint_lines: ['Look in the closest courtyard.', 'Try the next palace.', 'Another palace - He must be here somewhere.', 'Check the last one.'] });
    await this.narrate('Palace after palace Nārada looked. In one, Kṛṣṇa was playing dice with His queen and with His friend Uddhava. In another, He was playing with His little children. In another, performing a sacrifice. In another, riding out on elephants and horses while bards sang. In another, quietly sitting in meditation.');
    const k = this.actor('krsna_prince', 'palace', { state: 'idle', face: n2 });
    await this.say(k, 'Nārada! Welcome! I was just thinking of you. Please sit. What brings you?', 'happy');
    await this.narrate('And in every palace He honoured Nārada as though the sage had just that moment arrived, as if no other palace existed. Nārada folded his hands.');
    await this.say(n2, 'O Lord of all worlds, I see now that Your mystic power has no end. Please let me sing about it, wherever I go.', 'bliss');
    await this.say(k, 'Do sing, Nārada. And remind everyone: in every palace I am the same, and the heart is the same.', 'smile');
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    n = this.actor('narada', 'courtyard+1,0', { state: 'talk' });
    nanda = this.actor('nanda', 'courtyard+-1.6,0', { state: 'sit' });
    p = this.me('courtyard+-0.6,1.4');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(nanda, 'Sixteen thousand palaces. And I am afraid to ask… in any of them, Nārada, does He still sit on the ground and eat with His hands?', 'worried');
    await this.say(n, 'Dear Nanda, He eats with His hands. He says the sweetest thing is whatever someone brings Him with love. And He asked me whether the cows of Vraja still know His name.', 'smile');
    const q = await this.quiz(n, 'Quick, {name} - how many palaces had Kṛṣṇa?', ['Sixteen thousand', 'One', 'Twelve', 'Nine'], 0, 'Sixteen thousand - and in each, He was entirely at home.', 'Sixteen thousand! (One palace for each queen.)');
    const d = await this.ask(n, 'Shall I carry a message back?', [
      { text: 'Tell Him the cows still know His name.', aff: { cows: 1 }, flag: 'msg_narada_cows' },
      { text: 'Tell Him to come and see us.', aff: { gopi: 1 }, prema: 1 },
      { text: "Tell Him I've learned to play the flute badly.", aff: { sakha: 1 } },
    ]);
    await this.say(n, 'I will tell Him, child - in sixteen thousand palaces, if necessary.', 'bliss');
    this.remember('Nārada said Kṛṣṇa was in every one of sixteen thousand palaces at once, and I sent word that the cows still know His name.');
    await this.close_card();
  }
}
