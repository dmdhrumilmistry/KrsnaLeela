// src/story/chapters/ch13.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.13 - The Stealing of the Boys and Calves by Brahmā.
// Read: https://vedabase.io/en/library/sb/10/13/
// The player is one of the stolen children: the year in Vraja is seen as a
// dream, in which Kṛṣṇa - wearing the player's own face - goes home in their
// place.
import { Leela, C, Game } from '../leela.js';

export const INFO = {
  remembrance: 'For a whole year He went home in my place, and my mother loved me more than ever. I only learned it in a dream.',
};

export default class Ch13 extends Leela {
  async play() {
    await this.open_card('A picnic on the sandbank. Kṛṣṇa sits in the middle like the heart of a lotus. Then the calves wander off - and Lord Brahmā decides to play a trick.');
    await this.scene('yamuna', { time: 'noon', music: 'vraja_day', mood: 'warm' });
    const k = this.actor('krsna', 'bank+0,0.4', { state: 'sit', face: 1 });
    const sri = this.actor('sridama', 'bank+-1.6,0.8', { state: 'sit', face: 1 });
    const sub = this.actor('subala', 'bank+1.6,0.8', { state: 'sit', face: -1 });
    const st = this.actor('stoka', 'bank+-1,1.8', { state: 'sit', face: 1, name: 'Stoka-kṛṣṇa' });
    const p = this.me('bank+1,1.9', { state: 'sit', face: -1 });
    const cfs = [this.actor('calf', 'kadamba+0.6,0.8', { state: 'graze' }), this.actor('calf', 'kadamba+-1,1.4', { state: 'graze' }), this.actor('calf', 'ghat+0.4,0.6', { state: 'graze' })];
    await this.cam('bank', 6.5, 0.01);
    await this.say(k, 'Look at this place! Soft clean sand, lotuses smelling sweet, birds singing - this is where we eat today.', 'happy');
    await this.narrate("The calves drink from the river and munch fresh grass. The boys sit in a ring around Kṛṣṇa - like petals around the heart of a lotus - each one wriggling to sit where He'll look at them.");
    await this.narrate("Their plates are leaves, flowers, strips of bark, flat stones. Kṛṣṇa's flute is tucked in His belt, His horn and stick beside Him, and in His fingers He holds a lump of yogurt-rice with a bit of fruit pickle.");
    await this.say(sri, "Ugh, Subala's mother sent bitter gourd again!", 'mischief');
    await this.say(sub, 'Trade you for your sweet?', 'happy');
    this.pose(sub, 'laugh');
    this.face(k, p);
    const c = await this.ask(k, '{name}, what did your mother pack? Trade with Me?', [
      { text: 'My sweet for a bite of Your yogurt-rice!', aff: { sakha: 1 }, prema: 1, reply: "Done! …Mm. Your mother makes the best sweets in Vraja. Don't tell Mine.", reply_expr: 'happy' },
      { text: 'You can have it all, Kṛṣṇa.', prema: 1, reply: "All? Then I'll give you something better later. Remember I said that.", reply_expr: 'bliss' },
      { text: 'No way. Last time You ate everything!', aff: { sakha: 1 }, reply: "Ha! Then I'll steal it when you aren't looking.", reply_expr: 'mischief' },
    ]);
    await this.narrate("High above the clouds, the gods are watching in wonder: the Lord who accepts the offerings of every great sacrifice is sitting in the sand, eating the cowherd boys' leftovers and laughing.");

    // --- the calves wander
    for (const cf of cfs) {
      this.go(cf, 'left+-2,0');
    }
    await this.wait(0.8);
    this.pose(st, 'idle');
    await this.say(st, 'The calves! Where did the calves go?!', 'worried');
    this.pose(sri, 'idle');
    this.pose(sub, 'idle');
    await this.say(k, "Sit, sit. Keep eating. I'll find them Myself.", 'calm');
    await this.ask(k, '', [
      { text: 'Let me come with You!', aff: { sakha: 1 }, reply: "No - eat. I'll be back before you finish that bite.", reply_expr: 'smile' },
      { text: "All right. I'll save You some.", prema: 1, reply: "Save Me the best bit. I'll know if you don't.", reply_expr: 'mischief' },
    ]);
    this.pose(k, 'idle');
    await this.narrate('And off He goes into the forest, still holding His lump of yogurt-rice, searching the hills and caves and thickets.');
    await this.walk(k, 'left');
    this.remove(k);
    for (const cf of cfs) {
      this.remove(cf);
    }

    // --- Brahmā
    this.music('');
    await this.wait(0.6);
    let br = this.actor('brahma', 'far_water+0,0', { face: 1, snap: false });
    br.global_position.y = 3.0;
    br.set_alpha(0.0);
    await br.fade(0.6, 1.2);
    await this.narrate('Lord Brahmā, the creator, had watched Kṛṣṇa free everyone from Aghāsura. He couldn\'t believe a little cowherd boy could do such a thing. "Let me test Him," he thought.');
    this.flash(C(1, 1, 1));
    this.sfx('whoosh');
    this.mood('violet');
    await this.say(sub, '{name}? Why is everything so… white…', 'surprised');
    const outs = [sri, sub, st, p];
    for (const f of outs) {
      f.fade(0.0, 1.5);
    }
    await this.wait(1.6);
    await this.caption('…', 2.0);

    // --- the dream-year
    await this.scene('vrindavan', { vision: true, time: 'dusk', music: 'flute_call', mood: 'gold' });
    const mom = this.actor('gopi_elder', 'door+1.2,0.6', { face: 1, name: 'Your mother' });
    const twin = this.actor(Game.player_rig(), 'path_east+-1,0.8', { face: -1, name: this.pname() });
    twin.set_glow(true, C(0.6, 0.75, 1.0));
    const tc = this.actor('calf', 'path_east+0,1.4', { face: -1 });
    await this.cam('courtyard+2,1', 9.0, 0.01);
    await this.narrate("You are dreaming. You know you're dreaming, because you can see yourself - walking home at sunset, with your calf, your stick, your flute, your lunch bag, even the feather in your hair.");
    await this.walk_all([[twin, 'door+2.6,1.2'], [tc, 'door+3.6,1.8']]);
    await this.narrate("Your mother hears your flute and runs out. She holds you, and kisses you, and doesn't want to let go. She has never loved you this much.");
    await this.walk(mom, 'door+2,1');
    this.pose(mom, 'hug');
    this.pose(twin, 'hug');
    await this.wait(0.8);
    this.pose(mom, 'idle');
    this.pose(twin, 'idle');
    await this.narrate('Then the dream-you turns its head - and looks straight at you. And winks.');
    this.face(twin, 'front');
    await this.say(twin, "Shh. Your mother's love is sweet, {name}. I'm keeping your place warm.", 'mischief');
    const c2 = await this.ask(twin, '', [
      { text: 'Kṛṣṇa?! Is that You?', prema: 1, reply: 'Who else could be you better than Me?', reply_expr: 'happy' },
      { text: 'Give her an extra hug from me.', aff: { elders: 1 }, reply: 'Every night. Two hugs.', reply_expr: 'bliss' },
      { text: "Don't eat all my sweets!", aff: { sakha: 1 }, reply: 'No promises.', reply_expr: 'mischief' },
    ]);
    await this.narrate('When the boys and calves vanished, Kṛṣṇa simply became all of them - every boy, every calf, exactly as they were: their bodies and voices, sticks and flutes, ornaments and lunch bags, their names, their habits, their games.');
    await this.narrate('For one whole year, He went home as each of them. The mothers nursed their boys with overflowing love; the cows licked their calves and fed them. Without knowing why, all Vraja loved its own children as much as it loved Kṛṣṇa.');

    // --- the cows at Govardhana
    await this.scene('govardhana', { vision: true, time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    const b = this.actor('balarama', 'foot+-2,1.2', { face: 1 });
    let kk = this.actor('krsna', 'foot+-0.6,1.6', { face: -1 });
    const gm = this.actor('gopa_elder', 'left+2,0.4', { face: 1, name: 'Cowherd man' });
    await this.cam('foot', 10.0, 0.01);
    await this.narrate('Almost a year later, the grown cows are grazing high on Govardhana Hill when they spot their calves far below. They charge down the rocky slope - tails high, milk streaming - and lick and nurse calves far too old for milk.');
    const count = await this.play_game('count', { animal: 'cow', total: 7, rows: 3, question: 'How many cows came charging down the hill?' });
    await this.say(gm, 'Stop, you silly beasts! - Oh. Oh, my son…', 'angry');
    this.pose(gm, 'hug');
    await this.narrate('The cowherd men run after them, angry - but when they reach their own boys, the anger melts. They hug them, smell their heads, and can hardly bear to go back to work.');
    await this.say(b, "Brother, what is this? Everyone loves these boys the way they love You. Even I do. These aren't gods, or sages… They're all You. Aren't they?", 'surprised');
    await this.say(kk, "Yes, Dāu. Brahmā took the real ones. So I'm all of them.", 'smile');

    // --- Brahmā returns
    await this.scene('yamuna', { vision: true, time: 'afternoon', music: 'story', mood: 'violet' });
    br = this.actor('brahma', 'front+-2,0', { face: 1 });
    const b1 = this.actor('sridama', 'bank+-1.6,0.8', { face: -1 });
    const b2 = this.actor('subala', 'bank+1.6,0.8', { face: -1 });
    const b3 = this.actor('stoka', 'bank+0,1.6', { face: -1, name: 'Stoka-kṛṣṇa' });
    const b4 = this.actor(Game.player_rig(), 'bank+1,2.2', { face: -1, name: this.pname() });
    const cc = this.actor('calf', 'kadamba+0.6,0.8', { state: 'graze' });
    await this.cam('bank', 8.0, 0.01);
    await this.narrate("By Brahmā's clock, only a moment had passed. He came back - and found Kṛṣṇa playing with the boys and calves, exactly as before.");
    await this.say(br, "But… they're asleep in my cave. I left them there myself. So which ones are real? These - or those?", 'surprised');
    const m = await this.play_game('memory', { title: "Brahmā's puzzle", hint: "Brahmā can't tell the boys apart. Can you match the pairs?", icons: ['aff_sakha', 'aff_cows', 'keep_flute', 'keep_horn', 'keep_feather', 'keep_bell'], seconds: 60 });
    await this.narrate('He tried to puzzle it out until his four heads spun. He had tried to cover the Lord with his own magic - and got covered by it himself, like fog trying to hide the sun.');
    this.music('kirtan');
    this.flash(C(0.7, 0.8, 1.0));
    this.sfx('conch');
    for (const f of [b1, b2, b3, b4, cc]) {
      f.set_tint(C(0.55, 0.65, 1.0), 1.0);
      f.set_glow(true, C(0.6, 0.75, 1.0));
    }
    this.fx('stars', 'bank', { amount: 80 });
    await this.narrate('Then every boy and every calf turned blue as a rain cloud, in yellow silk, with four arms holding conch, disc, club and lotus, crowned, jeweled, garlanded with tulasī - and every one of them was being worshipped by all the beings of the universe, by time and nature themselves, and by countless Brahmās.');
    this.pose(br, 'kneel');
    await this.narrate('Brahmā stood there silent and stiff as a clay doll in front of a village shrine.');
    await this.wait(0.6);
    for (const f of [b1, b2, b3, b4, cc]) {
      await this.vanish(f, 0.3);
    }
    this.mood('warm');
    await this.narrate('Then Kṛṣṇa lifted the curtain of His Yogamāyā. Brahmā woke as if from death, and saw - Vṛndāvana. Trees, birds, the river. And one dark cowherd boy, all alone, holding a lump of yogurt-rice, still searching for His calves and His friends.');
    kk = this.actor('krsna', 'bank+0.4,0.4', { face: -1 });
    await this.walk(br, 'bank+-1.2,0.8');
    this.pose(br, 'bow');
    this.fx('sparkle', br, { amount: 30, color: C(1, 0.85, 0.3) });
    await this.narrate("Brahmā jumped down from his swan and fell at the boy's feet like a golden rod, washing them with tears. He rose, and fell again, and rose, and fell - and then, trembling, with folded hands, he began to pray.");
    this.set_flag('brahma_year');
    this.remember('For a whole year He went home in my place, and my mother loved me more than ever. I only learned it in a dream.');
    await this.close_card();
  }
}
