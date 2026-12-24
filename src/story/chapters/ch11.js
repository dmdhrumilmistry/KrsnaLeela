// src/story/chapters/ch11.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.11 - The Childhood Pastimes of Kṛṣṇa.
// Read: https://vedabase.io/en/library/sb/10/11/
// The gopīs make Him dance; the fruit-seller's basket of jewels; Upananda's
// council and the move to Vṛndāvana; the first days of calf-herding;
// Vatsāsura and Bakāsura.
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: 'We packed all of Gokula into carts and went to Vṛndāvana. There He gave me a bell for my calf, and threw a demon into a tree.',
};

export default class Ch11 extends Leela {
  async play() {
    await this.open_card('The gopīs pay Kṛṣṇa in sweets to dance. A fruit-seller makes the best trade of her life. And all of Gokula packs up and moves.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    const kb = this.actor('krsna_baby', 'courtyard+0.4,0.8', { face: 1 });
    const g1 = this.actor('gopi_a', 'courtyard+-1.4,1.4', { face: 1 });
    const g2 = this.actor('gopi_b', 'courtyard+2.2,1.6', { face: -1 });
    let y = this.actor('yasoda', 'churn', { state: 'churn', face: 1 });
    let p = this.me('courtyard+1,2.6', { face: -1 });
    await this.cam('courtyard', 7.0, 0.01);
    await this.narrate('These days the gopīs have found a way to make the little Lord of the universe do anything they like. It costs exactly one sweet.');
    await this.say(g1, 'Dance for us, Kṛṣṇa! One dance - one laḍḍu!', 'happy');
    await this.say(g2, "{name}, clap for Him, or He'll say the music isn't good enough!", 'happy');
    this.pose(kb, 'dance');
    const r = await this.play_game('rhythm', { title: "Clap for Kṛṣṇa's dance", hint: 'Clap on the beat while the little cowherd dances!', music: 'vraja_day', beats: 18, icon: 'heart', lanes: 1 });
    this.pose(kb, 'idle');
    this.emote(kb, 'love');
    if (r.score >= 0.6) {
      await this.say(kb, 'That was a good clap. Two sweets!', 'happy');
      this.affinity('gopi', 1);
    } else {
      await this.say(kb, "Your clapping is crooked - I'll dance crooked to match!", 'mischief');
    }
    await this.narrate('The Lord whom great yogīs cannot find dances like a wooden puppet on a string - for a sweet, for a clap, for a smile from the women of Vraja.');
    await this.say(y, 'Kṛṣṇa, bring me that little measuring pot!', 'smile');
    this.pose(kb, 'carry');
    await this.say(kb, "Ooh… it's sooo heavy, Ma… I can't…", 'sad');
    this.pose(kb, 'cheer');
    await this.say(kb, 'Ha! Just joking. Look at my arms! Strong!', 'mischief');
    this.pose(kb, 'idle');

    // --- the fruit-seller
    const fs = this.actor('gopi_elder', 'path_east+-1,0.6', { name: 'Fruit-seller', state: 'carry', face: -1 });
    await this.say(fs, "Fruits! Ripe fruits! Who'll buy my fruits?", 'smile');
    this.expr(kb, 'surprised');
    await this.narrate("Kṛṣṇa's ears prick up. He runs inside, scoops up two little hands full of grain - that's how Vraja buys things - and runs out to trade.");
    await this.walk(kb, 'courtyard+3,1', true);
    this.fx('dust', kb, { amount: 8, color: C(0.9, 0.8, 0.5) });
    await this.narrate('But little hands are little hands. By the time He reaches her, almost all the grain has trickled out between His fingers.');
    this.face(kb, p);
    const c = await this.ask(kb, "{name}… there's only a few grains left. Do you think she'll still give me fruit?", [
      { text: 'Of course she will! Look at her face.', prema: 1, reply: "You think so? …Yes. She's smiling.", reply_expr: 'happy' },
      { text: 'Here - take some of my grain too.', aff: { sakha: 1 }, reply: "No, no. Let's see what she does with Mine.", reply_expr: 'mischief' },
      { text: 'Run back and get more!', aff: { elders: 1 }, reply: "No time! She'll go away!", reply_expr: 'worried' },
    ]);
    await this.walk(kb, 'path_east+-2,0.8');
    this.face(fs, kb);
    this.pose(fs, 'idle');
    await this.say(fs, 'Oh, you darling! Hold out your hands. Both of them. There - and there - as much as you can carry!', 'bliss');
    this.emote(kb, 'love');
    await this.narrate('She fills His hands with fruit. And the moment He turns away, her empty basket is suddenly heavy - full to the brim with gold and jewels.');
    this.flash(C(1, 0.95, 0.7));
    this.fx('sparkle', fs, { amount: 40, color: C(1, 0.85, 0.3) });
    this.sfx('sparkle');
    await this.say(fs, '…!', 'surprised');
    await this.walk(kb, 'courtyard+1.6,1.6');
    await this.say(kb, '{name}, here - one for you. The sweetest one.', 'happy');
    this.set_flag('fruit_seller_seen');
    this.remove(fs);

    // --- Upananda's council
    await this.scene('gokula', { time: 'afternoon', music: 'story', mood: 'warm' });
    const upa = this.actor('gopa_elder', 'courtyard', { name: 'Upananda', face: 1 });
    let n = this.actor('nanda', 'courtyard+2,0.4', { face: -1 });
    this.actor('gopa_elder', 'courtyard+3,1.4', { face: -1, name: 'Cowherd elder' });
    this.actor('brahmana', 'courtyard+-1.8,0.8', { face: 1 });
    p = this.me('courtyard+1,2.6', { face: -1 });
    await this.cam('courtyard+1,0.6', 7.0, 0.01);
    await this.say(upa, "Friends. Pūtanā. The cart. The whirlwind. And now two great trees falling - right next to the children. Each time the boy was saved - by the Lord's mercy alone.", 'worried');
    await this.say(upa, 'Some hidden enemy is after our children. We must leave Gokula before something worse comes. Today.', 'worried');
    await this.say(upa, 'There is a forest called Vṛndāvana, between Nandīśvara and Mahāvana. Fresh grass, hills, gardens, a clean river. Paradise for cows - and for children.', 'calm');
    await this.say(n, 'Then we go. Yoke the carts!', 'calm');
    this.face(n, p);
    await this.ask(n, '{name}, what will you carry for the journey?', [
      { text: 'The butter pots! Somebody has to guard them.', aff: { sakha: 1 }, reply: 'With Kṛṣṇa coming along? Good luck.', reply_expr: 'happy' },
      { text: "I'll walk with the calves so they don't get lost.", aff: { cows: 1 }, reply: 'Good. Little legs for little legs.', reply_expr: 'smile' },
      { text: "I'll help Nānī into the cart.", aff: { elders: 1 }, reply: "She'll like that. She says the bulls don't listen to her.", reply_expr: 'smile' },
    ]);

    // --- the journey
    await this.scene('pasture', { time: 'afternoon', music: 'kirtan', mood: 'gold' });
    this.actor('cow', 'path_west+3,0.2', { state: 'walk', face: 1 });
    this.actor('cow_brown', 'path_west+1.6,1', { state: 'walk', face: 1 });
    this.actor('gopa_elder', 'path_west+-0.6,0.4', { state: 'walk', face: 1, name: 'Cowherd' });
    this.actor('gopi_b', 'path_west+-1.6,1.4', { state: 'walk', face: 1 });
    p = this.me('path_west+0.6,2', { face: 1 });
    await this.cam('center+-8,1', 10.0, 0.01);
    await this.narrate("The cows go first, bells ringing. The men follow with bows and arrows, blowing their buffalo horns. In the carts the women sit in their best clothes, singing about Kṛṣṇa all the way - and Yaśodā and Rohiṇī ride with the two boys, so they're never out of sight.");
    await this.walk(p, 'center+-4,2');
    await this.ask('', 'Where do you walk?', [
      { text: "Beside Yaśodā's cart, near the boys.", prema: 1 },
      { text: 'Up front with the cows and their bells.', aff: { cows: 1 } },
      { text: 'Singing with the gopīs.', aff: { gopi: 1 } },
    ]);

    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    this.actor('cow', 'cowshed+-1,1', { state: 'graze' });
    this.actor('calf', 'cowshed+0.6,1.8', { state: 'graze' });
    p = this.me('courtyard+2,2', { face: -1 });
    await this.cam('courtyard', 10.0, 0.01);
    await this.narrate('In Vṛndāvana they set their carts in a great half-moon, and a new home begins. The Yamunā sparkles. Govardhana Hill rises green in the distance. Peacocks dance on every roof.');
    await this.explore('Explore your new home', {
      river: { at: 'riverside+0,1.5', label: 'Run to the Yamunā', icon: 'lotus' },
      hill: { at: 'path_west+2,0', label: 'Look toward Govardhana', icon: 'star' },
      flowers: { at: 'twin_trees', label: 'Smell the flowering trees', icon: 'item_flower' },
    });
    await this.think("Everything smells of flowers and river water. I think I'm going to like it here.");

    // --- calf-herding
    await this.scene('pasture', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    let k = this.actor('krsna', 'meadow+-1,0.6', { face: 1 });
    let b = this.actor('balarama', 'meadow+-2.2,0.2', { face: 1 });
    let sri = this.actor('sridama', 'meadow+1.4,1.2', { face: -1 });
    const sub = this.actor('subala', 'meadow+2.4,0.2', { face: -1 });
    p = this.me('meadow+0.4,2.2', { face: -1 });
    await this.cam('meadow', 8.0, 0.01);
    await this.narrate('The boys are bigger now, and the elders have given them a job: taking the calves out to graze. They play their flutes, swing fruit-picking ropes, imitate every bird and animal, and play ball with fruits.');
    await this.say(k, "{name}! You're one of the calf-herders now. And every herder needs this.", 'happy');
    this.keepsake('bell');
    this.sfx('cow_bell');
    const cname = this.flag('calf_name', '');
    if (cname !== '') {
      await this.say(k, `Tie it on ${cname}. If she wanders, we'll hear her.`, 'smile');
    } else {
      await this.say(k, "Tie it on your calf. If she wanders, we'll hear her.", 'smile');
    }
    await this.say(k, 'Now - the calves have wandered all over. Bring them to the herd!', 'mischief');
    const h = await this.play_game('herd', { animal: 'calf', count: 5, pen: 'herd', objective: 'Gather the calves to the herd by the rock' });
    if (h.won) {
      await this.say(k, "All of them! You're a born cowherd.", 'happy');
      this.affinity('cows', 1);
    } else {
      await this.say(k, "Not bad! I'll whistle the rest in. Watch.", 'smile');
      this.sfx('calf_moo');
    }

    // --- Vatsāsura
    const c1 = this.actor('calf', 'herd+-1.2,0.6', { state: 'graze', face: 1 });
    const c2 = this.actor('calf', 'herd+1.2,0.4', { state: 'graze', face: -1 });
    const va = this.actor('vatsasura', 'herd+0,1.2', { state: 'idle', face: -1 });
    await this.cam('herd', 7.0, 1.0);
    this.music('danger');
    await this.narrate("By the Yamunā, a strange calf slips in among the herd. It doesn't graze. It doesn't play. It just watches Kṛṣṇa.");
    await this.walk(k, 'herd+-1.6,2');
    this.face(k, p);
    const c3 = await this.ask(k, "{name}, look at the calves. One of them isn't a calf. Which?", [
      { text: 'The one grazing on the left.', reply: "That one? She's only greedy. Look again.", reply_expr: 'mischief' },
      { text: 'The one in the middle - staring at You with red eyes.', prema: 1, reply: "Sharp eyes! Now - pretend you haven't noticed.", reply_expr: 'happy' },
      { text: 'The one with the bell.', reply: "That's yours! Ha! Look at the middle one.", reply_expr: 'happy' },
    ]);
    await this.narrate("Kṛṣṇa strolls up behind it, whistling, as if He hasn't noticed a thing. Then - quick as a hawk - He grabs its hind legs and tail.");
    await this.walk(k, 'herd+0.6,1.6');
    this.pose(k, 'throw');
    va.flash(C(1, 0.3, 0.2));
    this.shake(0.4);
    this.sfx('whoosh');
    await this.narrate("He whirls the demon round and round over His head - Vatsāsura, Kaṁsa's servant in disguise - and flings him into a big wood-apple tree. The tree comes crashing down.");
    this.sfx('rumble');
    this.fx('leaves', 'rock', { amount: 40 });
    await this.liberate(va);
    await this.say(sri, 'He threw it into the tree! The whole tree!', 'happy');
    this.pose(k, 'idle');
    await this.say(sub, 'Wood-apples everywhere - catch them!', 'happy');
    const cr = await this.play_game('catch', { title: 'Falling wood-apples!', hint: 'Catch the wood-apples tumbling from the broken tree.', item: 'keep_ball', count: 12, seconds: 16 });
    if (cr.won) {
      this.item('butter', 1);
    }
    this.flower_rain(4.0);
    this.music('vraja_day');

    // --- Bakāsura
    await this.scene('yamuna', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    k = this.actor('krsna', 'bank+0.6,0.6', { face: -1 });
    b = this.actor('balarama', 'bank+-1.4,1', { face: 1 });
    sri = this.actor('sridama', 'bank+2.4,1.4', { face: -1 });
    this.actor('calf', 'shallows+-1,0.6', { state: 'graze' });
    this.actor('calf', 'shallows+1,0.8', { state: 'graze' });
    p = this.me('bank+1.6,2.4', { face: -1 });
    await this.cam('bank', 8.0, 0.01);
    await this.narrate('Another day the boys lead the calves down to a pond to drink. On the far bank sits something huge and white, still as a mountain whose peak has broken off.');
    const bk = this.actor('bakasura', 'ghat+-1,-0.6', { face: -1, scale: 2.2 });
    await this.say(sri, "What is that? A crane? It's as big as a hill!", 'surprised');
    this.music('danger');
    this.pose(bk, 'attack');
    this.sfx('whoosh');
    this.shake(0.5);
    await this.narrate("It is Bakāsura - Pūtanā's brother. With one lunge of his sharp beak, he swallows Kṛṣṇa whole.");
    this.remove(k);
    this.pose(b, 'scared');
    this.pose(sri, 'scared');
    await this.narrate('Balarāma and the boys stand frozen, like bodies with no life in them.');
    await this.ask('', 'Kṛṣṇa is gone - swallowed!', [
      { text: 'Shout His name as loud as you can!', prema: 1 },
      { text: 'Grab a stick and run at the bird!', aff: { sakha: 1 } },
      { text: 'Look at Balarāma - why is He so calm now?', aff: { elders: 1 } },
    ]);
    bk.flash(C(1, 0.5, 0.1));
    this.sfx('rumble');
    await this.narrate("But Kṛṣṇa burns inside the bird's throat like fire. Bakāsura chokes, and coughs Him out - unhurt, dusting Himself off.");
    k = this.actor('krsna', 'ghat+-2.2,0.6', { face: 1 });
    await this.say(k, 'That was rude.', 'mischief');
    this.pose(bk, 'attack');
    await this.narrate('The demon lunges again, beak open. Kṛṣṇa catches the two halves of the beak - one in each hand - and pulls them apart as easily as a child splits a blade of grass.');
    this.pose(k, 'fight');
    this.flash(C(1, 1, 0.9));
    this.sfx('thunder');
    this.shake(0.6);
    await this.liberate(bk, k);
    this.pose(k, 'idle');
    this.music('victory');
    this.flower_rain(5.0);
    this.pose(b, 'idle');
    this.pose(sri, 'cheer');
    await this.narrate('Flowers fall from the sky, and the gods play their drums. The boys feel as if their lives have come back into their bodies. They run and throw their arms around Him.');
    await this.walk(p, 'ghat+-1.2,1.6', true);
    this.face(k, p);
    await this.ask(k, '{name}, were you scared?', [
      { text: "Terrified! Don't ever do that again!", aff: { elders: 1 }, reply: "I'll try. But the demons keep inviting Me in.", reply_expr: 'mischief' },
      { text: "No. I knew You'd come out.", prema: 1, reply: "…You did, didn't you. I saw your face.", reply_expr: 'bliss' },
      { text: 'A bit. Can I hug You anyway?', aff: { sakha: 1 }, reply: 'Always.', reply_expr: 'happy' },
    ]);

    // --- evening in Vṛndāvana
    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    n = this.actor('nanda', 'courtyard', { face: 1 });
    y = this.actor('yasoda', 'door+0.6,0.8', { face: 1 });
    k = this.actor('krsna', 'courtyard+2,1', { face: -1 });
    p = this.me('courtyard+3.4,1.8', { face: -1 });
    await this.cam('courtyard+1,1', 7.0, 0.01);
    await this.narrate('The boys herd the calves home, shouting the story before they even reach the village. All Vṛndāvana comes out to hear it.');
    await this.say(n, 'Demon after demon comes to kill Him, and they fall into Him like moths into a lamp. Garga Muni said it would be so.', 'bliss');
    await this.narrate('And the people of Vraja, telling and retelling these stories, forget every trouble of the world.');
    this.remember('We packed all of Gokula into carts and went to Vṛndāvana. There He gave me a bell for my calf, and threw a demon into a tree.');
    await this.close_card();
  }
}
