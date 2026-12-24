// src/story/chapters/ch24.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.24 - Worshiping Govardhana Hill.
// Read: https://vedabase.io/en/library/sb/10/24/
import { Leela, V } from '../leela.js';

export const INFO = {
  remembrance: 'We cooked for Indra, and fed a hill instead - and the hill ate everything.',
};

export default class Ch24 extends Leela {
  async play() {
    await this.open_card('The whole village is cooking for a great sacrifice. Kṛṣṇa has questions.');
    await this.scene('vrindavan', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    const n = this.actor('nanda', 'courtyard+0.6,-0.4', { face: 1 });
    const ge = this.actor('gopa_elder', 'courtyard+2,-0.8', { face: -1 });
    const y = this.actor('yasoda', 'churn', { face: 1, state: 'churn' });
    const ga = this.actor('gopi_a', 'butter_pots+1,0.6', { face: 1, state: 'carry' });
    const k = this.actor('krsna', 'yard_right+1,0.4', { face: -1 });
    const b = this.actor('balarama', 'yard_right+2,0', { face: -1 });
    let p = this.me('yard_right+0.4,1.4');
    await this.cam('courtyard+1,0', 8.5, 0.01);
    await this.narrate('Everyone in Vraja is busy. Carts of grain roll in, pots of ghee are lined up, sweets are frying in every kitchen. The cowherd men are preparing their yearly sacrifice to Indra, king of heaven and lord of rain.');
    await this.say(k, '{name}, what is all this? Have you ever seen so many sweets in one place?', 'mischief');
    const c = await this.ask(k, "Let's go and ask Father. You ask first - he'll laugh less at you.", [
      { text: 'Bow to Nanda Mahārāja and ask politely.', aff: { elders: 1 } },
      { text: '"Baba, who are all these sweets for?"', aff: { sakha: 1 } },
    ]);
    await this.walk_all([[k, 'courtyard+1.6,0.6'], [p, 'courtyard+2.4,1.2']]);
    this.face(n, k);
    await this.say(k, "Father, what is this sacrifice for? Who will it please, and how? Is it in the scriptures, or is it only a custom? Please tell Me - wise people don't keep secrets from those close to them.", 'calm');
    await this.say(n, "My son, it is for Indra. He commands the clouds, and the clouds bring the rain that feeds every living thing. We offer him what his rain has grown, and eat what is left. This is our family's tradition. Whoever gives it up out of pride or greed will not prosper.", 'smile');
    await this.narrate("Then Kṛṣṇa - wanting Indra to become angry, so that Indra's pride can be broken - begins to argue.");
    await this.say(k, 'But Father, every creature is born and dies, is happy and sad, because of its own actions. Even if Indra hands out the rewards, he can only give what people have earned. So why worship him?', 'calm');
    await this.say(k, "And the clouds are driven by nature itself - they rain on the sea and on the rocks, wherever they are pushed. Indra doesn't make them rain.", 'calm');
    await this.say(k, "We are cowherds. We don't live in cities. Our home is the forest and the hills. Our work is the cows. So let us worship what really keeps us: the cows, the brāhmaṇas - and Govardhana Hill.", 'smile');
    await this.narrate('The men fall silent. Nanda looks at his son for a long time.');
    const o = await this.ask(n, '{name}, you are always with Him in the forest. What do you think?', [
      { text: 'The hill gives us grass, water, caves and fruit every day.', aff: { forest: 1 }, prema: 1, reply: '…That is true. Every single day.', reply_expr: 'calm' },
      { text: 'The cows feed all of Vraja - they deserve a festival!', aff: { cows: 1 }, reply: 'Ha! Spoken like a cowherd.', reply_expr: 'smile' },
      { text: "I'll do whatever Kṛṣṇa says.", aff: { sakha: 1 }, reply: 'So will we all, it seems.', reply_expr: 'smile' },
    ]);
    await this.say(k, "It's only a suggestion, Father. Use the same things you gathered for Indra. Feed the brāhmaṇas, feed everyone - even the dogs - give grass to the cows, offer food to the hill, and then walk around them all in your finest clothes.", 'smile');
    await this.say(n, "Then so be it. Let's do it His way.", 'happy');
    await this.say(ge, 'A festival for the hill! Bring out everything!', 'happy');

    // Preparing offerings
    await this.narrate('Every kitchen in Vraja doubles its work. Sweet rice, vegetable soups, fried and baked cakes, butter, yogurt, milk sweets - the food is heaped up like little mountains.');
    this.pose(y, 'idle');
    await this.say(y, "{name}, help me choose what goes on Govardhana's plate.", 'smile');
    const r = await this.play_game('offer', { title: 'Offerings for Govardhana', need: 4, items: [
      { icon: 'item_butter', name: 'Fresh butter', good: true },
      { icon: 'item_flower', name: 'Jasmine flowers', good: true },
      { icon: 'keep_sweet', name: 'Laḍḍus', good: true },
      { icon: 'keep_rice', name: 'Sweet rice', good: true },
      { icon: 'keep_pot', name: 'Cracked pot', good: false },
      { icon: 'keep_stone', name: 'Plain pebble', good: false },
    ] });
    await this.say(y, 'Perfect. The hill will be as fat as a temple bull by evening!', 'laugh');
    await this.say(ga, "And a garland! A hill needs a garland, doesn't it?", 'happy');
    await this.play_game('gather', { label: 'flower', icon: 'item_flower', count: 5, objective: "Gather flowers for Govardhana's garland", spots: ['tulasi+0.8,0.6', 'twin_trees+-1,0.4', 'neighbour+1,1', 'path_west+2,0', 'yard_left+0,1'] });
    await this.play_game('trace', { title: 'String the garland', shape: 'lotus' });
    this.item('flower', 1);

    // At the hill
    await this.scene('govardhana', { time: 'afternoon', music: 'kirtan', mood: 'gold' });
    const k2 = this.actor('krsna', 'foot+1.6,1.6', { face: -1 });
    const n2 = this.actor('nanda', 'offering+-1,0.8', { face: 1 });
    const y2 = this.actor('yasoda', 'offering+-1.8,1.6', { face: 1 });
    const b2 = this.actor('balarama', 'foot+2.6,1.2', { face: -1 });
    const br = this.actor('brahmana', 'offering+1.2,1', { face: -1, state: 'pray', name: 'Village priest' });
    const cows = [];
    for (let i = 0; i < 4; i++) {
      cows.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `right+${-i * 2},${i % 2}`, { face: -1 }));
    }
    p = this.me('front+1,0');
    this.fx('fire', 'offering+0.6,-0.6', { amount: 14, radius: 0.3 });
    await this.cam('hill', 12.0, 0.01);
    await this.narrate('At the foot of Govardhana, the brāhmaṇas light the sacred fire and chant. The food is offered to the hill, the priests are fed and given cows, the cows are given heaps of fresh grass.');
    await this.walk(p, 'offering+0.4,1.6');
    const gv = await this.ask(k2, '{name}, the garland you strung - where shall it go?', [
      { text: "On the hill's highest rock.", aff: { forest: 1 } },
      { text: 'Around the neck of the oldest cow.', aff: { cows: 1 } },
      { text: 'Around Your neck, Kṛṣṇa.', prema: 1 },
    ]);
    if (gv === 2) {
      await this.say(k2, "On Me? But this is the hill's festival! …Well - if you insist. Later you'll see why it's not so wrong.", 'mischief');
      this.emote(k2, 'flower');
    } else {
      await this.say(k2, 'Good. Whatever you give to those who serve Me, you give to Me.', 'smile');
    }
    this.set_flag('govardhana_garland', gv);
    await this.narrate('Then everyone puts on fine clothes and sandalwood, and the whole of Vraja walks around the hill: cows and calves in front, the cowherds behind, the women riding in ox carts singing about Kṛṣṇa, the brāhmaṇas chanting blessings.');
    await this.play_game('herd', { animal: 'calf', count: 3, pen: 'right+-2,1', objective: 'Lead the calves around the hill with the procession' });

    // The giant form
    this.music('story');
    this.mood('violet');
    this.sfx('rumble');
    this.shake(0.3);
    await this.narrate('And then - on top of the hill - someone appears. A huge, shining form, dark like Kṛṣṇa, smiling like Kṛṣṇa, as big as the hill itself.');
    const gk = this.actor('krsna', 'hill_top+0,-2', { snap: false, glow: true, name: 'Govardhana', face: 1 });
    gk.set_alpha(0.0);
    gk.grow(4.0, 0.01);
    await this.appear(gk, 1.2);
    await this.cam('hill_top', 18.0, 1.5);
    await this.say(gk, 'I AM GOVARDHANA!', 'bliss');
    await this.narrate('The great form reaches down and eats - all of it. Mountains of rice, rivers of yogurt, every sweet in Vraja, gone.');
    this.fx('sparkle', gk.head_position(), { amount: 60, radius: 3.0 });
    await this.cam('foot+1,1', 9.0, 1.2);
    this.pose(k2, 'bow');
    await this.narrate('And little Kṛṣṇa, standing among the cowherds, bows down to the giant - to Himself - along with everyone else.');
    this.pose(p, 'bow');
    await this.say(k2, "See? The hill has come in person and accepted our offering! He can take any form he likes. Let's honour him always - for our own good and our cows' good.", 'happy');
    this.pose(k2, 'idle');
    this.pose(p, 'idle');
    await this.vanish(gk, 1.2);
    this.mood('gold');
    this.music('kirtan');
    await this.walk(k2, p.global_position.clone().add(V(0.9, 0, 0.3)));
    this.face(k2, p);
    await this.quiz(k2, '{name}, tell Me honestly - who ate all that food?', ['The hill', 'Kṛṣṇa', "Both - they're the same", 'The monkeys'], 2, "Shh! You'll get Me in trouble. …But yes.", 'Hmm. Think about whose face the hill had. …Never mind. Have a laḍḍu.');
    await this.narrate("A last garland of flowers was left on the hill's lowest rock. Kṛṣṇa picks it up and loops it over your head.");
    this.keepsake('garland');
    await this.say(k2, "Five kinds of flowers - the way I like them. Keep it. It's been eaten from by a mountain.", 'laugh');
    await this.narrate('Far above, beyond the clouds, someone has been watching all of this - and his face is growing dark with anger.');
    this.sfx('thunder', 0.4);
    this.remember("We cooked for Indra and offered it all to Govardhana instead. A giant with Kṛṣṇa's face ate everything - and Kṛṣṇa bowed to Him with the rest of us.");
    await this.close_card();
  }
}
