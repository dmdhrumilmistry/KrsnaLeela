// src/story/chapters/ch27.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.27 - Lord Indra and Mother Surabhi offer prayers; Kṛṣṇa is named Govinda.
// Read: https://vedabase.io/en/library/sb/10/27/
import { Leela, C, V } from '../leela.js';

export const INFO = {
  remembrance: "The king of heaven laid his crown at a cowherd boy's feet, and a mother cow bathed Him in milk.",
};

export default class Ch27 extends Leela {
  async play() {
    await this.open_card('After the storm, a very embarrassed visitor comes down from the sky.');
    await this.scene('govardhana', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    const k = this.actor('krsna', 'foot+1,1.4', { face: 1 });
    const sd = this.actor('sridama', 'right+-4,0.6', { face: -1, state: 'laugh' });
    const st = this.actor('stoka', 'right+-3,1.6', { face: -1 });
    const sb = this.actor('subala', 'right+-5.4,1.2', { face: 1 });
    for (let i = 0; i < 4; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `left+${i * 2},${i % 2}`, { state: 'graze' });
    }
    let p = this.me('foot+2.2,2.2');
    await this.cam('foot+1,1.4', 8.0, 0.01);
    await this.narrate("A few days after the storm. Govardhana stands in its old place as if it had never moved. The boys are playing tag; the cows are grazing on the hill's fresh grass.");
    await this.walk(k, p.global_position.clone().add(V(0.9, 0, 0.2)));
    this.face(k, p);
    await this.say(k, '{name}. Psst. Someone is coming to see Me today - someone very important, and very embarrassed.', 'mischief');
    const c = await this.ask(k, "I'm going somewhere quiet to meet him. Want to come? But don't laugh at him.", [
      { text: 'I promise - not even a giggle.', prema: 1, reply: "Good. Then slip away without the others noticing. Śrīdāmā can't keep a secret to save his life.", reply_expr: 'mischief' },
      { text: 'Who is it? A demon?', aff: { sakha: 1 }, reply: 'Worse - a king. Come and see. Quietly!', reply_expr: 'laugh' },
    ]);
    await this.walk(k, 'left+-2,0');
    this.remove(k);
    const r = await this.play_game('sneak', { target: 'left+-1,0', watchers: [sd, st, sb], objective: 'Slip away after Kṛṣṇa without the boys noticing' });
    if (!(r.won ?? true)) {
      await this.say(sd, 'Hey, {name}! Where are you going? …Oh, a secret. Fine. Bring me back a mango.', 'mischief');
    }

    // The secluded place
    await this.scene('forest', { time: 'morning', music: 'story', mood: 'violet', seed: 127 });
    const k2 = this.actor('krsna', 'clearing+0.8,-0.4', { face: -1 });
    p = this.me('back+-5,1.4');
    await this.cam('clearing', 8.0, 0.01);
    await this.narrate('In a secluded glade, Kṛṣṇa sits alone on a rock. You hide behind a tree, as He told you.');
    this.sfx('chime');
    this.flash(C(1, 0.95, 0.8));
    const ind = this.actor('indra', 'clearing+-2.6,-0.4', { face: 1, glow: true });
    ind.set_alpha(0.0);
    await this.appear(ind, 1.0);
    await this.narrate('A blaze of light - and there stands Indra, king of the demigods, the one who sent the storm. He does not look like a king today. He looks like a boy who has broken something precious.');
    this.pose(ind, 'bow');
    await this.narrate("He falls flat at Kṛṣṇa's feet and lays his shining crown in the grass before them.");
    await this.wait(0.6);
    this.pose(ind, 'kneel');
    await this.say(ind, 'Lord, You are untouched by anger, by greed, by any of the things that move us. Yet You become a child among cowherds, and still You correct the proud - for their own good.', 'cry');
    await this.say(ind, 'I thought I was the master of the world. Proud of my position, I could not see You standing right in front of me. When they stopped my sacrifice, I sent the storm against Your own people. Forgive me. Let my mind never be so clouded again.', 'cry');
    await this.say(ind, 'You are the father and teacher of everyone. Your punishment is a gift. I take shelter of You.', 'sad');
    const rx = await this.ask('', 'From behind the tree you watch the king of heaven weep.', [
      { text: 'Feel sorry for him.', aff: { elders: 1 }, prema: 1 },
      { text: 'Remember the hail - and forgive him anyway.', prema: 2 },
      { text: 'Stifle a giggle at his wet crown.', aff: { sakha: 1 } },
    ]);
    if (rx === 2) {
      await this.narrate("Kṛṣṇa's eyes flick toward your tree. You stop giggling immediately.");
    }
    await this.say(k2, '(smiling, His voice deep as a cloud) Indra, I stopped your sacrifice out of kindness. You were drunk on your power, and you had forgotten Me. When I truly wish someone well, I take away the thing that is blinding him.', 'calm');
    await this.say(k2, 'Go back to heaven. Do your work. But rule without pride, and remember who you serve.', 'smile');

    // Surabhi
    this.sfx('cow_moo');
    const su = this.actor('surabhi', 'right+-3,0.4', { face: -1, glow: true });
    const cw1 = this.actor('cow', 'right+-1.6,1.2', { face: -1 });
    const cw2 = this.actor('cow_brown', 'right+-1.4,-0.4', { face: -1 });
    await this.walk(su, 'clearing+2.8,0.2');
    await this.narrate('Then comes Surabhi, the mother of all cows, down from her own world, with her herd behind her. She bows her great head to the cowherd boy.');
    await this.say(su, 'Lord of all the worlds - You protect us. Indra could not. Be our Indra, our king and protector, for the sake of the cows, the brāhmaṇas, the gods and the good. Lord Brahmā himself asked this of You.', 'bliss');
    await this.narrate('And Surabhi bathes Kṛṣṇa with her own milk, a warm white shower that shines in the sun.');
    this.fx('splash', k2.head_position().clone().add(V(0, 0.5, 0)), { amount: 40, color: C(1, 1, 0.96) });
    this.fx('sparkle', k2.head_position(), { amount: 40, color: C(1, 1, 0.9) });
    this.sfx('splash');
    await this.narrate('At the request of the mothers of the gods, Indra brings water of the heavenly Gaṅgā in the trunk of his elephant Airāvata and pours it over Kṛṣṇa - crowning Him in front of the sages and demigods.');
    this.fx('rain', k2.head_position().clone().add(V(0, 2, 0)), { amount: 60, radius: 1.0, duration: 3.0 });
    await this.caption('Govinda - the protector and joy of the cows.', 3.0);
    this.music('kirtan');
    this.sfx('conch');
    this.flower_rain(6.0);
    await this.narrate('Heavenly singers led by Tumburu and Nārada sing His glories. Siddhas and Cāraṇas sing; the wives of the gods dance in the sky.');

    // The world answers
    await this.narrate('And all over the earth, wonderful things happen.');
    const spots = {
      milk: { at: cw1, label: 'Look at the cow', icon: 'aff_cows' },
      honey: { at: 'left+3,-0.6', label: 'Look at the tree', icon: 'aff_forest' },
      rock: { at: 'back+2,0.8', label: 'Look at the rock', icon: 'star' },
    };
    const lines = { milk: "The cows' udders are so full that milk runs into the grass all by itself, making little white streams.", honey: 'The tree is dripping honey from every branch. Bees are too happy to even sting.', rock: 'A crack in the rock glitters - the hill is offering up jewels it hid for a thousand years.' };
    await this.explore_all('See what the world does for Govinda', spots, async (id) => {
      await this.narrate(lines[id]);
    });
    await this.narrate('Even creatures that are fierce by nature have forgotten to be angry. The rivers taste of sweet things; the crops ripen without anyone ploughing.');
    await this.say(cw2.display_name, 'Mooo!', 'happy');
    await this.narrate('A cow is so full of milk that she nudges you with her nose until you understand.');
    const m = await this.play_game('tap', { title: 'Milk the happy cow!', hint: 'Quick - before it all runs into the grass!', icon: 'aff_cows', taps: 22, seconds: 8.0, sound: 'splash' });
    this.affinity('cows', 1);
    this.pose(ind, 'bow');
    await this.narrate('Indra takes his leave, bows once more, and rises back to heaven with all the demigods.');
    await this.vanish(ind, 1.0);
    await this.vanish(su, 1.0);

    // Just the two of you
    await this.walk(p, k2.global_position.clone().add(V(1.0, 0, 0.8)));
    this.face(k2, p);
    await this.say(k2, "Well? You didn't laugh. I'm proud of you. …I'm all sticky with milk, though.", 'laugh');
    await this.quiz(k2, 'So - what does My new name mean, Govinda?', ['King of heaven', 'The one who protects and delights the cows', 'The one who lifts hills'], 1, "Yes! And the cows gave it to Me, not the gods. That's why I like it.", "Ha - no, that's Giridhārī! Govinda is the one who protects and delights the cows. The cows' own name for Me.");
    const nm = await this.ask(k2, 'Now everyone has a different name for Me. Which will you call Me?', [
      { text: 'Govinda.', aff: { cows: 1 }, reply: "Govinda. Say it when you call the herd - they'll think it's Me.", reply_expr: 'smile' },
      { text: 'Giridhārī.', aff: { forest: 1 }, reply: "Giridhārī! Then you'll have to carry My hill-stone everywhere, to remind you.", reply_expr: 'mischief' },
      { text: 'Just Kṛṣṇa. Like always.', aff: { sakha: 1 }, prema: 1, reply: "Just Kṛṣṇa. That's the one I come running for.", reply_expr: 'bliss' },
      { text: 'Kānhā - the way Mother Yaśodā says it.', aff: { elders: 1 }, prema: 1, reply: 'Only Mother calls Me that! …All right. You may too.', reply_expr: 'happy' },
    ]);
    this.set_flag('name_for_krsna', ['Govinda', 'Giridhārī', 'Kṛṣṇa', 'Kānhā'][nm]);
    await this.say(k2, "Now let's go back before Śrīdāmā sends search parties. And not a word about the crown in the grass.", 'mischief');
    this.remember("I hid behind a tree and saw the king of heaven lay his crown in the grass at Kṛṣṇa's feet. Mother Surabhi bathed Him in milk and the whole world began to overflow. They named Him Govinda.");
    await this.close_card();
  }
}
