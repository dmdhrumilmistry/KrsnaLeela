// src/story/chapters/ch41.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.41 - Kṛṣṇa and Balarāma enter Mathurā; washerman, weaver, Sudāmā the florist.
// Read: https://vedabase.io/en/library/sb/10/41/
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: "Mathurā's streets were gold and marble, but the only thing anyone looked at was two boys from the cowherd village.",
};

export default class Ch41 extends Leela {
  async play() {
    await this.open_card('Mathurā at last: tall gates, silk banners, and a washerman who should have said yes.');
    await this.scene('mathura', { time: 'afternoon', music: 'mathura', mood: 'warm' });
    const k = this.actor('krsna', 'gate+0,2');
    const b = this.actor('balarama', 'gate+1.4,2.2');
    const s = this.actor('sridama', 'gate+-1.2,2.4');
    const p = this.me('gate+0.2,3.2');
    await this.cam(k, 9.0, 0.01);
    await this.narrate("Nanda's carts have stopped outside the city, where the cowherds will camp. Kṛṣṇa and Balarāma, with a few friends and {name}, slip in through the great gate to see the town. Mathurā is huge: white mansions with gold doors, crystal courtyards, flags on every roof, and wide streets sprinkled with fragrant water.");
    await this.say(s, 'So many houses! Do all these people have cows?', 'surprised');
    await this.say(k, "They have something much bigger than cows, Śrīdāmā: a king. Let's see what that looks like.", 'mischief');
    const c = await this.ask(k, 'Where shall we begin?', [
      { text: 'Walk down the main street like we own it.', aff: { sakha: 1 }, reply: 'Boldly, then! Our friends the cows would be proud.', reply_expr: 'happy' },
      { text: 'Stay close to You and watch the people.', aff: { elders: 1 }, prema: 1, reply: 'Good. Stay near, and look up. You will see something.', reply_expr: 'smile' },
      { text: 'Look for something to eat.', aff: { cows: 1 }, reply: 'Ha! Be patient. Today the whole city will want to feed us.', reply_expr: 'mischief' },
    ]);
    await this.walk_all([[k, 'street+0,1'], [b, 'street+1.4,1.2'], [s, 'street+-1.2,1.4'], [p, 'street+0.2,2.2']]);
    await this.narrate('As they walk, women run up to the rooftops and balconies. They have heard of the dark boy who lifted a mountain and tamed a serpent. Some forget half-done work; one leaves one earring unfastened and rushes to the window. They shower the boys with flowers, and sigh that their eyes have finally found their reward.');
    this.fx('petals', 'street', { amount: 40, duration: 5.0 });
    const g1 = this.actor('gopi_a', 'palace+-2,1', { name: 'Mathurā lady' });
    await this.say(g1, 'Look! That one with the peacock feather, the lotus eyes… Surely He is the one!', 'happy');
    await this.say(k, "Do I look like a boy who is going to get lost, {name}? Someone said I'm a lost cowherd.", 'mischief');
    this.remove(g1);

    // washerman
    const w = this.actor('king', 'shop+0,1', { name: 'Royal washerman', scale: 1.0 });
    await this.narrate("Then they meet a washerman of Kaṁsa's, carrying a bundle of fine silk clothes, dyed in splendid colours. He is proud of himself.");
    await this.walk(k, 'shop+-1.6,1.4');
    await this.say(k, 'Sir, we are only cowherds, and our clothes are plain. Will you lend us some of those beautiful robes for the festival? You will be very happy that you did.', 'smile');
    await this.say(w, "Cowherd urchins asking for the king's robes?! Get out of here, or I'll call the guards. These belong to Kaṁsa!", 'angry');
    const d = await this.ask(k, 'He did not like My politeness. What should I do now, {name}?', [
      { text: 'Ask again, even more politely.', aff: { elders: 1 }, reply: 'I did. Twice. He has trouble hearing kindness.', reply_expr: 'smile' },
      { text: "Take the clothes. It is for the king's enemy, after all.", aff: { sakha: 1 }, reply: 'You read My mind.', reply_expr: 'mischief' },
      { text: 'Run before the guards come!', aff: { forest: 1 }, reply: "No need. We will not run from someone who can't say please.", reply_expr: 'mischief' },
    ]);
    await this.narrate('With the edge of one hand, Kṛṣṇa strikes him, and the proud washerman falls to the ground, his pride and his life gone in a moment. His helpers throw away the bundles and run.');
    this.fx('dust', 'shop+0,1');
    this.remove(w);
    await this.narrate('The cowherd boys pick the clothes up. Balarāma and Kṛṣṇa put on blue and yellow silks, and the friends dress up too. Your turn, {name}.');
    const r = await this.play_game('tap', { title: 'Wrap the silk', hint: 'Help everyone tuck and tie! Tap fast!', icon: 'aff_sakha', taps: 15, seconds: 7.0, sound: 'ui_click' });
    await this.say(b, "Dada's silks! Look at Śrīdāmā, he looks like a prince!", 'happy');
    await this.say(s, 'I feel like a Yadu king!', 'happy');
    this.pose(s, 'dance');
    await this.wait(0.8);
    this.pose(s, 'idle');

    // weaver
    await this.narrate('The cowherd friends leave with their bundle. But a weaver soon runs up and, without being asked, dresses the brothers in splendid, perfectly fitting robes and ornaments.');
    const wv = this.actor('brahmana', 'street+2,1', { name: 'Weaver' });
    await this.say(wv, 'These sleeves - yes - and this gold border! I have waited my whole life to dress someone as beautiful as You.', 'bliss');
    await this.say(k, '{name}, he did not ask for anything. What shall we give him?', 'smile');
    await this.ask(k, '', [
      { text: "A blessing - that he'll be rich and happy.", aff: { elders: 1 }, prema: 1, reply: 'He will have wealth, strength, memory - and in the end, Me. Done.', reply_expr: 'bliss' },
      { text: 'A hug.', aff: { gopi: 1 }, reply: 'A hug and a blessing. He is already full.', reply_expr: 'happy' },
    ]);
    this.remove(wv);

    // Sudāma florist
    await this.walk_all([[k, 'shop2+-1.8,1'], [b, 'shop2+-0.6,1.2']]);
    const sd = this.actor('sudama', 'shop2+0.6,0', { name: 'Sudāmā the florist', state: 'idle' });
    await this.narrate('In the next street is the house of Sudāmā, a florist. He sees the brothers walk in, and drops everything. He bows with his forehead on the ground, then seats them on fine cushions, washes their feet, and brings garlands, sandalwood paste, betel and fragrant oils.');
    await this.say(sd, 'My Lords, today my father and mother and all my ancestors are satisfied. You have come to my house! Order me. I am Your servant.', 'cry');
    const fl = await this.play_game('gather', { label: 'flower', icon: 'keep_garland', count: 5, objective: 'Help Sudāmā pick the best flowers for the garlands', spots: ['shop2+-2,1.6', 'shop2+2,1.6', 'shop2+0,2.6', 'shop+0,1', 'street+1,1'] });
    await this.say(sd, 'Such skilled hands for a young cowherd! Look how the garlands came out.', 'happy');
    const bl = await this.ask(k, 'Sudāmā has done everything right. What blessing shall we give?', [
      { text: 'That he always remembers Kṛṣṇa.', prema: 1, reply: 'Yes. And that he is never poor in friendship.', reply_expr: 'bliss' },
      { text: 'That his garlands never fade.', aff: { gopi: 1 }, reply: 'A Sudāmā garland will stay fresh for a thousand years, then.', reply_expr: 'happy' },
      { text: 'That he has many customers!', aff: { sakha: 1 }, reply: 'He will - everyone in Mathurā will want flowers by tomorrow.', reply_expr: 'mischief' },
    ]);
    await this.say(k, 'Sudāmā, ask for any boon.', 'smile');
    await this.say(sd, 'Only that my heart stays fixed on You, that I may be a friend to Your friends, and kind to every living creature.', 'bliss');
    this.flash(C(1, 0.95, 0.8));
    await this.narrate('The Lord grants him strength, long life, beauty and everything he could want - and a mind that rests on Kṛṣṇa. Sudāmā goes back to his flowers, a new man.');
    this.keepsake('garland');
    this.set_flag('sudama_florist', true);
    this.remember('In Mathurā the washerman said no, the weaver and Sudāmā said yes. Kṛṣṇa taught me that love needs only one kind word at the door.');
    await this.close_card();
  }
}
