// src/story/chapters/ch15.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.15 - The Killing of Dhenuka, the Ass Demon.
// Read: https://vedabase.io/en/library/sb/10/15/
// First day herding the grown cows; the forest bows to Balarāma; the palm
// grove of Tālavana; then, on another day, the poisoned river.
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: 'Balarāma shook the palm trees and the sweetest fruit in the world came down - and so did a donkey the size of a hill.',
};

export default class Ch15 extends Leela {
  async play() {
    await this.open_card('Old enough now to herd the big cows! And Śrīdāmā has heard of a palm grove full of the sweetest fruit in the world - guarded by a donkey.');
    await this.scene('vrindavan', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    const n = this.actor('nanda', 'pen_gate+-2,0.4', { face: 1 });
    let k = this.actor('krsna', 'pen_gate+-0.6,1.2', { face: -1 });
    let b = this.actor('balarama', 'pen_gate+0.4,0.6', { face: -1 });
    this.actor('cow', 'pen_gate+2,0', { state: 'idle' });
    this.actor('cow_brown', 'pen_gate+3,1.2', { state: 'idle' });
    let p = this.me('pen_gate+-1.4,2.4', { face: 1 });
    await this.cam('pen_gate', 8.0, 0.01);
    await this.say(n, 'No more calves for you two. From today, you take the cows themselves. Look after them as if they were your mothers.', 'bliss');
    await this.say(k, 'Hear that, {name}? Big cows! A big cowherd needs a big horn.', 'happy');
    this.keepsake('horn');
    this.sfx('conch', 0.5);
    await this.narrate('Kṛṣṇa plays His flute as He leads the herd out into the forest, Balarāma at His side, the cowherd boys singing His praises behind.');

    // --- the forest bows
    await this.scene('pasture', { time: 'morning', music: 'forest', mood: 'warm' });
    k = this.actor('krsna', 'kadamba+1.6,0.6', { face: -1 });
    b = this.actor('balarama', 'kadamba+0.4,0.4', { face: 1 });
    let sri = this.actor('sridama', 'meadow+1,1.2', { face: -1 });
    let sub = this.actor('subala', 'meadow+2,0.4', { face: -1 });
    const st = this.actor('stoka', 'meadow+0.4,2', { face: -1, name: 'Stoka-kṛṣṇa' });
    this.actor('cow', 'herd', { state: 'graze' });
    this.actor('cow_brown', 'herd+2,1', { state: 'graze' });
    this.actor('peacock', 'far_left', { state: 'dance' });
    p = this.me('meadow+-0.4,2.4', { face: -1 });
    await this.cam('kadamba+2,1', 8.0, 0.01);
    await this.narrate("The trees are so heavy with fruit and flowers that their branches bend low, right down to the brothers' feet. Kṛṣṇa smiles and nudges Balarāma.");
    await this.say(k, 'Dāu, look - the trees are bowing to You, offering their fruit. The bees follow You humming, like sages chanting. The peacocks dance for You; the deer look at You as sweetly as the gopīs do. The cuckoos sing You welcome.', 'smile');
    await this.say(b, "To Me? Brother, they're all looking at You.", 'smile');
    await this.say(k, "Ha! {name}, let's answer them. I'll call like a bird - you call back!", 'mischief');
    this.pose(k, 'flute');
    const e = await this.play_game('echo', { title: 'Bird calls', hint: 'Kṛṣṇa imitates the parrots, cuckoos and peacocks. Copy His calls!', rounds: 3, start_len: 3 });
    this.pose(k, 'idle');
    if (e.score >= 0.7) {
      await this.say(k, 'The cuckoo is jealous of you now.', 'happy');
      this.affinity('forest', 1);
    } else {
      await this.say(k, 'That sounded like a frog with a cold. I love it.', 'mischief');
    }
    await this.narrate("All morning He plays: humming with the bees, quacking with the ducks, dancing like the peacocks, calling to far-off cows in a deep voice, and running away from 'tigers' with the little boys, shrieking.");
    await this.narrate("When Balarāma grows tired and lies down with His head on a friend's lap, Kṛṣṇa Himself presses His brother's feet. And later, Kṛṣṇa lies down too - and puts His head in your lap.");
    this.pose(b, 'sleep');
    k.teleport('meadow+-1.2,2.2');
    this.pose(k, 'lie');
    this.pose(p, 'sit');
    const c = await this.ask(k, "Mm. You're comfortable, {name}. What will you do for Me now?", [
      { text: 'Fan You with a big leaf.', aff: { sakha: 1 }, reply: "Ahh… the forest's best fan.", reply_expr: 'bliss' },
      { text: 'Sing You a song about the cows.', aff: { cows: 1 }, reply: 'Sing the one about the brown cow who ate the laundry.', reply_expr: 'happy' },
      { text: 'Sit perfectly still so You can sleep.', prema: 1, reply: '…', reply_expr: 'bliss' },
    ]);
    if (c === 2) {
      this.pose(k, 'sleep');
      await this.think("He's asleep. The Lord of everything is asleep on my lap, and there's a leaf in His hair.");
      await this.wait(0.8);
    }
    this.pose(k, 'idle');
    k.teleport('meadow+-1.6,1.6');
    this.pose(p, 'idle');
    this.pose(b, 'idle');

    // --- the request
    await this.walk_all([[sri, 'meadow+0.2,1.2'], [sub, 'meadow+1,0.4'], [st, 'meadow+0.8,2']]);
    await this.say(sri, "Rāma, Kṛṣṇa - not far from here there's a forest of palm trees called Tālavana, and the ground there is covered with fruit - sweet, ripe, smelling like nothing you've ever smelled!", 'happy');
    await this.say(sub, "But a demon lives there - Dhenuka. He's a donkey, a huge one, with a whole gang of donkey friends. He's eaten people. Even the birds won't fly there.", 'worried');
    await this.say(st, 'We can smell the fruit from here… Please?', 'sad');
    this.face(k, p);
    await this.ask(k, 'Well, {name}? Do you want those fruits?', [
      { text: "Yes! Let's go right now!", aff: { sakha: 1 }, reply: "That's My {sakha}! Dāu, lead the way.", reply_expr: 'happy' },
      { text: "Isn't it dangerous?", aff: { elders: 1 }, reply: "Very. That's why we'll bring Dāu.", reply_expr: 'mischief' },
      { text: 'Only if Balarāma goes first.', aff: { elders: 1 }, prema: 1, reply: 'Wise! He always goes first anyway.', reply_expr: 'happy' },
    ]);

    // --- Tālavana
    await this.scene('talavana', { time: 'noon', music: 'forest', mood: 'warm' });
    k = this.actor('krsna', 'front+-1,0', { face: 1 });
    b = this.actor('balarama', 'grove+0,1.4', { face: -1 });
    sri = this.actor('sridama', 'front+1.4,0.4', { face: -1 });
    sub = this.actor('subala', 'front+2.4,0.8', { face: -1 });
    p = this.me('front+0.4,1', { face: 1 });
    await this.cam('grove', 9.0, 0.01);
    await this.narrate('Balarāma walks in first. He takes hold of a palm trunk with both arms - and shakes it, like a wild elephant.');
    this.pose(b, 'lift');
    this.shake(0.5);
    this.sfx('rumble');
    this.fx('leaves', 'grove', { amount: 40 });
    await this.say(sri, 'Fruit! Fruit falling everywhere! Catch them!', 'happy');
    const cr = await this.play_game('catch', { title: 'The sweetest fruit in the world', hint: 'Catch the falling palm fruit - but not the falling branches!', item: 'keep_ball', bad: 'keep_stone', count: 14, seconds: 18 });
    if (cr.won) {
      this.item('butter', 1);
      await this.say(sub, 'Your arms are full! Save some for the cows!', 'happy');
    }
    this.pose(b, 'idle');

    // --- Dhenuka
    this.music('battle');
    this.sfx('rumble');
    this.shake(0.6);
    const dh = this.actor('dhenuka', 'right+-2,0', { face: -1, scale: 1.6 });
    await this.narrate('The noise brings Dhenuka. The ground shakes and the trees tremble as the great donkey charges, braying.');
    await this.walk(dh, 'grove+1.2,1.4', true);
    this.pose(dh, 'rear');
    this.flash(C(1, 0.8, 0.7));
    await this.narrate('He spins round and kicks Balarāma in the chest with both hind hooves - and brays in triumph. Then he turns and kicks again.');
    this.pose(b, 'fight');
    await this.narrate('This time Balarāma catches both hind legs in one hand. He whirls the demon round and round - and hurls him into the top of a palm tree.');
    this.sfx('whoosh');
    this.shake(0.8);
    this.sfx('thunder');
    this.fx('leaves', 'grove+2,-1', { amount: 60 });
    await this.narrate('The palm snaps and falls into the next palm, which falls into the next - a whole row crashing down, as if a great wind had passed.');
    await this.liberate(dh, b);
    const d2 = this.actor('dhenuka', 'right', { face: -1, scale: 1.1 });
    const d3 = this.actor('dhenuka', 'left', { face: 1, scale: 1.1 });
    d2.set_tint(C(0.85, 0.8, 0.75));
    d3.set_tint(C(0.85, 0.8, 0.75));
    await this.narrate("Now Dhenuka's donkey friends come charging from every side!");
    this.go(d2, 'front+2,0.6', true);
    this.go(d3, 'front+-2,0.6', true);
    const c2 = await this.ask('', 'The donkeys are galloping straight at you!', [
      { text: 'Climb a palm tree!', aff: { forest: 1 } },
      { text: 'Stand right behind Balarāma.', aff: { elders: 1 } },
      { text: "Run to Kṛṣṇa's side.", prema: 1 },
    ]);
    if (c2 === 0) {
      await this.think('From up here I can see everything - Kṛṣṇa and Balarāma catching donkeys by their hind legs like catching calves.');
    }
    this.pose(k, 'throw');
    this.pose(b, 'throw');
    await this.narrate('Kṛṣṇa and Balarāma catch them one by one by the hind legs and toss them into the palm tops. Soon the ground is covered with fruit and fallen trees, and the sky with flowers from the gods.');
    await this.liberate(d2, k);
    await this.liberate(d3, b);
    this.pose(k, 'idle');
    this.pose(b, 'idle');
    this.music('victory');
    this.flower_rain(5.0);
    await this.narrate('From that day on, people could eat the fruit of Tālavana without fear, and the cows grazed there freely.');

    // --- home in the evening
    await this.scene('vrindavan', { time: 'dusk', music: 'flute_call', mood: 'gold' });
    k = this.actor('krsna', 'path_west+3,0.6', { face: 1, state: 'flute' });
    const g1 = this.actor('gopi_a', 'neighbour+0,1', { face: -1 });
    const g2 = this.actor('gopi_b', 'neighbour2+0,1', { face: -1 });
    const y = this.actor('yasoda', 'door+1,0.6', { face: 1 });
    this.actor('rohini', 'door+2,0.4', { face: 1 });
    p = this.me('path_west+4.6,1.4', { face: 1 });
    await this.cam('courtyard+-2,1', 10.0, 0.01);
    await this.narrate("At sunset Kṛṣṇa comes home with the cows, dusty from their hooves, a peacock feather and forest flowers in His hair, playing His flute. The gopīs, who have missed Him all day, come out to look - and with one glance, the whole long day's separation is gone.");
    this.emote(g1, 'love');
    this.emote(g2, 'love');
    await this.say(y, 'Dust from head to toe again! Into the bath, both of you!', 'bliss');
    await this.narrate('Yaśodā and Rohiṇī bathe their sons, oil and dress them, feed them, and tuck them into bed.');

    // --- the poisoned river
    await this.scene('kaliya', { time: 'noon', music: 'vraja_day', mood: 'warm', poison: 0.6 });
    k = this.actor('krsna', 'bank+-1.6,0.6', { face: 1 });
    sri = this.actor('sridama', 'bank+0.6,0.2', { face: -1 });
    sub = this.actor('subala', 'bank+1.6,0.8', { face: -1 });
    const cw = this.actor('cow', 'right+-3,0.2', { face: -1 });
    p = this.me('bank+2.4,1.4', { face: -1 });
    await this.cam('bank', 8.0, 0.01);
    await this.caption('Another day - without Balarāma…', 2.0);
    await this.narrate('The summer heat is terrible. The cows are thirsty, the boys are thirsty, and here is the Yamunā, cool and dark.');
    await this.say(sri, 'Water! Finally!', 'happy');
    this.pose(sri, 'kneel');
    this.pose(sub, 'kneel');
    const c3 = await this.ask('', 'Your throat is dry as dust.', [
      { text: 'Drink with them.', aff: { sakha: 1 }, flag: 'drank_poison' },
      { text: 'Wait - why is the water so dark here?', aff: { forest: 1 } },
    ]);
    this.music('');
    await this.wait(0.6);
    this.pose(sri, 'lie');
    this.pose(sub, 'lie');
    this.pose(cw, 'lie');
    this.sfx('gasp');
    if (c3 === 0) {
      this.pose(p, 'lie');
      this.mood('sorrow');
      await this.narrate('The water burns. The world tips over. You lie on the bank with your friends and the cows, and everything goes still.');
    } else {
      await this.narrate('Śrīdāmā drinks - and falls. Subala falls. The cows sink to their knees. The water is poisoned!');
      await this.walk(p, 'bank+-0.6,1.0', true);
      await this.say('me', "Kṛṣṇa! Kṛṣṇa, they're not moving!", 'cry');
    }
    await this.narrate('Kṛṣṇa looks at His friends - who have no protector in the world but Him - with eyes full of nectar.');
    this.music('rasa');
    this.mood('gold');
    this.fx('sparkle', 'bank', { amount: 60 });
    this.sfx('sparkle');
    await this.wait(0.8);
    this.pose(sri, 'idle');
    this.pose(sub, 'idle');
    this.pose(cw, 'idle');
    this.pose(p, 'idle');
    await this.say(sri, "What happened? I drank, and then… I was gone. I was dead, wasn't I? And He just looked at us…", 'surprised');
    this.face(k, 'pool');
    await this.narrate("The boys understand: the poison killed them, and Govinda's glance brought them back. But Kṛṣṇa isn't listening. He is staring at the black water in the middle of the river, very quietly.");
    await this.say(k, 'Someone has poisoned My Yamunā.', 'angry');
    this.remember('Balarāma shook the palm trees and the sweetest fruit in the world came down - and so did a donkey the size of a hill.');
    await this.close_card();
  }
}
