// src/story/chapters/ch07.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.7 - The Killing of the Demon Tṛṇāvarta.
// Read: https://vedabase.io/en/library/sb/10/7/
// The utthāna festival and the toppled handcart; a year later the whirlwind
// demon; and Yaśodā glimpses the universe in a yawn.
import { Leela, C, Game, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'The grown-ups said the cart fell by itself. We children knew better. Nobody ever believes the children.',
};

export default class Ch07 extends Leela {
  async _rise(f, h, dur) {
    const tw = this.create_tween().set_trans(gd.Tween.TRANS_SINE).set_ease(gd.Tween.EASE_IN_OUT);
    tw.tween_property(f, 'global_position:y', f.global_position.y + h, Game.fast() ? 0.01 : dur);
    await tw.finished;
  }

  async play() {
    await this.open_card('The baby turned over all by Himself! Mother Yaśodā is throwing a party - and the old handcart is about to have a very bad day.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'gold' });
    let y = this.actor('yasoda', 'cart+2,0.6', { face: -1 });
    let kb = this.actor('krsna_baby', 'cart+0.6,0.8', { state: 'sleep', face: 1 });
    this.actor('brahmana', 'tulasi+-1,0.4', { state: 'pray', face: 1 });
    const g1 = this.actor('gopi_b', 'courtyard+1,1', { face: -1 });
    const sri = this.actor('sridama', 'cart+3.2,1.6', { scale: 0.8, face: -1 });
    const sub = this.actor('subala', 'cart+4,0.8', { scale: 0.8, face: -1 });
    let p = this.me('cart+3.6,2.4', { face: -1 });
    await this.cam('cart', 7.0, 0.01);
    await this.narrate('Three months old, and today He rolled over by Himself! So Yaśodā holds a festival - priests chanting, musicians playing, the moon in the lucky star Rohiṇī.');
    await this.narrate("She has bathed Him, and now He's asleep in a cradle in the shade, under the big wooden handcart, which is piled with pots of milk and yogurt and metal pans.");
    await this.say(y, '{name}, Śrīdāmā, Subala - play quietly here and keep an eye on Him while I greet the guests. Call me if He wakes!', 'smile');
    await this.walk(y, 'courtyard+1.6,0.6');
    this.face(y, g1);
    await this.say(sri, "Let's play pebbles! {name}, you go first.", 'happy');
    await this.wait(0.6);
    this.pose(kb, 'idle');
    this.expr(kb, 'sad');
    this.sfx('laugh_child', 0.2);
    await this.narrate("A little whimper. He's awake - and hungry - and His mother is busy across the courtyard laughing with her friends.");
    const c = await this.ask('', 'The baby starts to cry.', [
      { text: 'Run and fetch Yaśodā.', aff: { elders: 1 } },
      { text: 'Sing Him a song.', aff: { gopi: 1 } },
      { text: 'Give Him your finger to hold.', prema: 1 },
    ]);
    if (c === 0) {
      this.go(p, 'courtyard+2.4,1', true);
      await this.say(y, 'In a moment, child, in a moment - the guests…', 'smile');
    } else if (c === 1) {
      await this.think("♪ Little cloud, little cloud, don't rain on me… ♪ - He's only crying louder.");
    } else {
      await this.think('He grabs my finger, looks at the cart above Him - and I see a twinkle in His wet eyes.');
    }
    this.expr(kb, 'angry');
    await this.narrate('He kicks His little legs, the way babies do. Just once. Just a tiny kick against the wheel.');
    this.sfx('pot_break');
    this.sfx('rumble');
    this.shake(0.6);
    this.fx('dust', 'cart', { amount: 30 });
    this.fx('butter', 'cart', { amount: 20 });
    await this.narrate('CRASH! The whole heavy cart flips over and smashes to pieces. Wheels roll away. Pots break. Milk and yogurt flood the yard. Pans clang everywhere.');
    this.pose(sri, 'scared');
    this.pose(sub, 'scared');
    this.expr(kb, 'cry');
    await this.walk(y, 'cart+1.4,0.8', true);
    this.pose(y, 'hold');
    await this.say(y, 'My baby! Is He hurt? Oh, my baby!', 'cry');
    let n = this.actor('nanda', 'courtyard', { face: -1 });
    const upa = this.actor('gopa_elder', 'courtyard+-1,1', { name: 'Upananda', face: -1 });
    await this.walk_all([[n, 'cart+3,0'], [upa, 'cart+4.4,0.4']], true);
    await this.say(n, "How did the cart fall? There's no wind. Nobody touched it!", 'surprised');
    await this.say(upa, 'Some demon? Some bad planet frowning on the child?', 'worried');
    this.pose(sri, 'idle');
    this.pose(sub, 'idle');
    await this.say(sub, 'The baby did it! He kicked it with His foot!', 'surprised');
    await this.say(upa, 'Ha! Little ones and their stories. A baby, kicking over a cart full of pots?', 'smile');
    const c2 = await this.ask(n, '{name}, you were right here. What happened?', [
      { text: "It's true! He kicked it! I saw it with my own eyes!", aff: { sakha: 1 }, flag: 'cart_witness', reply: 'Hm. You children have big eyes and bigger imaginations.', reply_expr: 'smile' },
      { text: "I… don't know. It just fell.", aff: { elders: 1 }, reply: "Then it was a bad omen. We'll call the priests.", reply_expr: 'worried' },
      { text: 'Look at His face. Does He look innocent to you?', prema: 1, reply: '…He does, actually. Completely innocent.', reply_expr: 'bliss' },
    ]);
    await this.narrate('No grown-up could believe it. They thought some evil planet was troubling the boy, so the priests chanted and made offerings of grain, water and yogurt into the sacred fire, and Nanda gave them cows hung with gold.');
    await this.say(upa, 'First things first - the cart. Everyone lift!', 'calm');
    const r = await this.play_game('tap', { title: 'Lift the cart', hint: 'Heave together with the cowherd men - tap as fast as you can!', icon: 'aff_elders', taps: 24, seconds: 8.0, sound: 'drum_dha' });
    if (r.won) {
      await this.say(upa, 'Hup! Strong little arms. Up she goes!', 'happy');
      this.affinity('elders', 1);
    } else {
      await this.say(upa, "Nearly - there! We'll call you Bhīma when you're bigger.", 'smile');
    }

    // --- a year later: the whirlwind
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    y = this.actor('yasoda', 'courtyard+-0.6,0.4', { state: 'sit', face: 1 });
    kb = this.actor('krsna_baby', 'courtyard+0.2,0.8', { state: 'sit', face: -1 });
    const g2 = this.actor('gopi_c', 'neighbour', { state: 'carry' });
    p = this.me('courtyard+2.6,1.6', { face: -1 });
    await this.cam('courtyard', 7.0, 0.01);
    await this.caption('About a year later…', 2.0);
    await this.narrate("Yaśodā is sitting with her boy on her lap when suddenly He becomes heavy - heavier than a child, heavier than a cow, heavy as a mountain peak. She can't hold Him at all.");
    await this.say(y, 'Ah! What is this? Some ghost has got into Him! {name}, help me set Him down…', 'worried');
    await this.walk(p, 'courtyard+1,1.2');
    this.pose(p, 'hold');
    await this.think("I can't even lift His little foot! It's like pushing a rock!");
    this.pose(p, 'idle');
    await this.say(y, "Let Him sit on the ground. I'll fetch the priests. Narāyaṇa, protect Him!", 'worried');
    await this.walk(y, 'door');
    this.remove(y);
    this.music('danger');
    this.mood('storm');
    this.ambience('wind_loop', true);
    this.sfx('whoosh');
    const ww = this.fx('whirlwind', kb, { amount: 60 });
    await this.narrate("Then a wind comes roaring out of nowhere - a whirlwind, black with dust. It is Tṛṇāvarta, another of Kaṁsa's demons. It swallows the baby and spins up into the sky.");
    await this._rise(kb, 4.0, 1.5);
    this.remove(kb);
    this.stop(ww);
    this.fx('dust', 'courtyard', { amount: 80, duration: 14.0 });
    await this.narrate("All Gokula vanishes in dust. People can't see each other; for a moment the whole pasture is dark as night. Things are flying everywhere!");
    const r2 = await this.play_game('dodge', { hazard: 'debris', seconds: 14.0, density: 1.0, objective: 'Dodge the flying debris in the whirlwind!' });
    if (gd.int(r2.hits ?? 0) > 2) {
      await this.think("Ow - a pot, a basket, a whole bundle of hay… I'm all right. I'm all right.");
    }
    await this.narrate('The wind dies down. Somewhere, Yaśodā is crying out like a cow that has lost her calf.');
    y = this.actor('yasoda', 'courtyard', { state: 'cry', face: 1 });
    await this.say(y, 'Where is He? Where is my child?! He was right here!', 'cry');
    const found = await this.explore('Search for the baby in the settling dust', {
      tree: { at: 'twin_trees+-1,0.6', label: 'Look by the trees', icon: 'question' },
      shed: { at: 'cowshed+-2,1.6', label: 'Look by the cowshed', icon: 'question' },
      sky: { at: 'yard_right+0,0.4', label: 'Look up at the sky', icon: 'question' },
    });
    if (found === 'sky') {
      await this.think("Up there - a dark shape, sinking, as if it's carrying something far too heavy…");
    } else {
      await this.think("Nothing here - but there's a shadow growing on the ground… something is falling!");
    }

    // --- the demon falls
    const tr = this.actor('trnavarta', 'yard_right+1,-0.4', { name: 'Tṛṇāvarta', snap: false, scale: 2.2 });
    tr.set_tint(C(0.45, 0.4, 0.4));
    tr.global_position.y = 8.0;
    await this.narrate("High in the sky, the demon has a problem. The baby has grown heavy as a mountain, as iron - and has grabbed him by the neck. He can't throw Him off. He can't even cry out.");
    await this._rise(tr, -8.0, 0.8);
    this.sfx('thunder');
    this.shake(0.8);
    this.fx('dust', tr, { amount: 40 });
    this.pose(tr, 'lie');
    this.music('story');
    this.mood('warm');
    this.ambience('wind_loop', false);
    await this.narrate('Down he crashes onto a big stone slab, limbs broken, lifeless - and sitting on his chest, without a scratch, is the baby.');
    kb = this.actor('krsna_baby', tr, { state: 'sit', face: -1 });
    kb.global_position = tr.global_position.clone().add(V(0.2, 0.0, 0.3));
    await this.liberate(tr, kb);
    const g3 = this.actor('gopi_a', 'yard_right+-2,1.6');
    await this.walk(g3, 'yard_right+-0.4,1', true);
    await this.narrate('The gopīs lift Him up and run Him to His mother, and all of Gokula weeps with relief.');
    await this.walk(p, 'yard_right+1.4,1.6', true);
    this.face(p, kb);
    this.face(kb, p);
    await this.say(kb, 'Up! Up! Wind! Again!', 'happy');
    await this.ask(kb, '', [
      { text: 'Swing Him gently up and down - just a little "flying".', aff: { sakha: 1 }, prema: 1, reply: 'Wheee!', reply_expr: 'happy' },
      { text: '"No more flying for you, little one!"', aff: { elders: 1 }, reply: 'Hmph!', reply_expr: 'angry' },
      { text: 'Hug Him tight.', aff: { gopi: 1 }, reply: 'Mm.', reply_expr: 'bliss' },
    ]);
    n = this.actor('nanda', 'courtyard+-1,1', { face: 1 });
    await this.say(n, 'Again He is saved! It must be the good deeds of our ancestors, our prayers, our charity… And Vasudeva warned me. Everything he said has come true.', 'bliss');

    // --- the yawn
    await this.scene('gokula', { time: 'dusk', music: 'vraja_evening', mood: 'warm' });
    y = this.actor('yasoda', 'door+0.6,0.8', { state: 'sit', face: 1 });
    kb = this.actor('krsna_baby', 'door+1.2,0.9', { state: 'lie', face: -1 });
    p = this.me('door+3,1.4', { face: -1 });
    await this.cam('door', 5.5, 0.01);
    await this.narrate("That evening, Yaśodā feeds her son and gazes at His face, so sweet that her eyes can't get enough of it. He's sleepy. He yawns -");
    this.music('');
    this.flash(C(0.6, 0.7, 1.0));
    this.mood('violet');
    this.fx('stars', kb.head_position(), { amount: 80 });
    this.sfx('sparkle');
    this.expr(y, 'surprised');
    await this.narrate('- and inside His little mouth, Yaśodā sees the sky, the sun and moon, the stars, the oceans and mountains and forests, fire and wind, every living thing… the whole universe.');
    await this.say(y, '…!', 'surprised');
    await this.think('What is she looking at? Her eyes are so wide. Her hands are trembling.');
    await this.ask(y, '', [
      { text: '"Ma, what\'s wrong? What did you see?"', aff: { elders: 1 }, reply: "I… nothing. I don't know. It must be the light. He's just sleepy.", reply_expr: 'worried' },
      { text: 'Say nothing. Just sit close beside her.', prema: 1, reply: "…Stay with us a little, {name}. I don't want to be alone just now.", reply_expr: 'calm' },
    ]);
    this.mood('warm');
    this.music('vraja_evening');
    await this.narrate('Her heart is pounding. She closes her eyes. And when she opens them - there is only her baby, fast asleep, milk on His chin.');
    this.expr(y, 'bliss');
    this.pose(kb, 'sleep');
    this.remember('The grown-ups said the cart fell by itself. We children knew better. Nobody ever believes the children.');
    await this.close_card();
  }
}
