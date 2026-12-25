// src/story/chapters/ch25.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.25 - Lord Kṛṣṇa lifts Govardhana Hill.
// Read: https://vedabase.io/en/library/sb/10/25/
import { Leela, C, Game, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'For seven days the sky fell, and a seven-year-old boy held up a mountain with one hand, smiling at us.',
};
const LIFT_SCALE = 0.3;

export default class Ch25 extends Leela {
  _hill_home = [];

  async play() {
    await this.open_card('The king of heaven has noticed that no one is worshiping him.');

    // Indra's anger - a vision
    await this.scene('heaven', { time: 'noon', music: 'danger', mood: 'storm', vision: true });
    const ind = this.actor('indra', 'lotus+0,1', { face: 1, scale: 1.3 });
    await this.cam(ind, 6.0, 0.01);
    await this.narrate('High above the clouds, Indra, king of the demigods and lord of rain, has seen the cowherds feed his offerings to a hill.');
    await this.say(ind, 'These forest people have grown fat and proud! They throw away my sacrifice on the word of a chattering child who thinks himself wise.', 'angry');
    await this.say(ind, 'Sāṁvartaka clouds - you who drown the worlds at the end of time - go to Vraja! Destroy their pride and their cattle. I will follow on Airāvata with the winds.', 'angry');
    this.sfx('thunder');
    this.flash(C(0.8, 0.85, 1.0));
    this.shake(0.4);

    // The storm hits Vraja
    await this.scene('vrindavan', { time: 'afternoon', music: 'danger', mood: 'storm', ambience: ['rain_loop', 'wind_loop'] });
    const rain = this.fx('rain', 'center', { amount: 400, radius: 18.0 });
    const y = this.actor('yasoda', 'home+1,1', { face: 1, state: 'scared' });
    const n = this.actor('nanda', 'courtyard+1,0', { face: 1 });
    const ga = this.actor('gopi_a', 'neighbour+0,1.2', { face: -1, state: 'scared' });
    const gel = this.actor('gopi_elder', 'tulasi+1.6,0.6', { face: -1 });
    const cows = [];
    for (let i = 0; i < 4; i++) {
      cows.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', gd.fmt('cowshed+%d,%d', [-i * 1.6, i % 2 * 1.4]), { face: -1, state: 'run' }));
    }
    const calf = this.actor('calf', 'yard_right+1,1', { face: -1 });
    let p = this.me('courtyard+-1,1.6');
    await this.cam('courtyard+1,0', 10.0, 0.01);
    this.sfx('thunder');
    this.shake(0.5);
    await this.narrate('The sky turns black at midday. Rain falls in columns as thick as pillars, with hail, and a wind that bends the trees flat. Lightning, thunder, lightning. The paths become rivers; you can no longer tell the high ground from the low.');
    await this.play_game('dodge', { hazard: 'hail', seconds: 10.0, density: 0.6 });
    const c = await this.ask('', 'Everyone is screaming. What do you grab first?', [
      { text: 'The little calf, shivering by the wall.', aff: { cows: 2 } },
      { text: "The old gopī's hand - she can't see the path.", aff: { elders: 2 } },
      { text: 'Run for Kṛṣṇa!', prema: 1, aff: { sakha: 1 } },
    ]);
    if (c === 0) {
      await this.walk(p, calf.global_position.clone().add(V(-0.6, 0, 0.4)), true);
      this.pose(p, 'carry');
      await this.narrate('You scoop her up. She is soaked and trembling and very heavy.');
    } else if (c === 1) {
      await this.walk(p, gel.global_position.clone().add(V(-0.6, 0, 0.4)), true);
      await this.say(gel, "Bless you, child. Take me to Nanda's boy. He'll know what to do.", 'worried');
    }
    const k = this.actor('krsna', 'gate+-1,0', { face: -1 });
    const b = this.actor('balarama', 'gate+-0.2,0.8', { face: -1 });
    await this.walk(k, 'yard_right+2,0.4');
    for (const cw of cows) {
      this.go(cw, k.global_position.clone().add(V(gd.randf_range(0.8, 2.6), 0, gd.randf_range(-1.2, 1.2))));
    }
    await this.narrate('The cows run to Kṛṣṇa and huddle around His feet, ducking their heads, trying to cover their calves with their bodies.');
    this.walk_all([
      [n, k.global_position.clone().add(V(-1.4, 0, 0.6))],
      [y, k.global_position.clone().add(V(-2.2, 0, 1.2))],
      [ga, k.global_position.clone().add(V(-1.0, 0, 1.6))],
    ]);
    await this.say(n, 'Kṛṣṇa! Indra is angry - save the cows! Save us all!', 'worried');
    await this.say(ga, "You love those who love You. Please - there's nowhere else to go!", 'cry');
    await this.narrate('Kṛṣṇa looks at His people, drenched and shaking. He knows exactly whose doing this is. Indra thinks himself the master of the world - that pride must be broken. And these are His own family; He has promised to protect those who take shelter of Him.');
    this.pose(p, 'idle');
    await this.walk(p, k.global_position.clone().add(V(-0.6, 0, 1.2)));
    this.face(k, p);
    const t = await this.ask(k, '{name}. Do you trust Me?', [
      { text: 'With my whole life.', prema: 2, reply: 'Then follow Me - and bring everyone.', reply_expr: 'calm' },
      { text: 'Yes - but what can You do against the sky?', aff: { elders: 1 }, reply: 'Watch. Come - everyone, to Govardhana!', reply_expr: 'mischief' },
      { text: "Always. Let's go!", aff: { sakha: 1 }, prema: 1, reply: "That's My {sakha}. Everyone, to the hill!", reply_expr: 'happy' },
    ]);
    this.stop(rain);

    // The lifting
    await this.scene('govardhana', { time: 'afternoon', music: 'danger', mood: 'storm', ambience: ['rain_loop', 'wind_loop'] });
    const hill = this.stage.get_meta('hill');
    this._hill_home = [hill.position.clone(), hill.scale.clone()];
    const rain2 = this.fx('rain', 'center', { amount: 400, radius: 18.0 });
    const k2 = this.actor('krsna', 'under+0,0', { face: 1 });
    const b2 = this.actor('balarama', 'under+-2.6,1.4', { face: 1 });
    const n2 = this.actor('nanda', 'left+3,0.6', { face: 1 });
    const y2 = this.actor('yasoda', 'left+2.2,1.4', { face: 1 });
    const g1 = this.actor('gopi_a', 'left+4,1.8', { face: 1 });
    const g2 = this.actor('gopi_b', 'right+-3,1.4', { face: -1 });
    const ge2 = this.actor('gopa_elder', 'right+-2,0.4', { face: -1 });
    const sd = this.actor('sridama', 'right+-4,0.2', { face: -1 });
    const st = this.actor('stoka', 'right+-4.6,1.6', { face: -1 });
    const herd = [];
    for (let i = 0; i < 5; i++) {
      herd.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `front+${i * 2 - 4},1`, { face: 1 }));
    }
    p = this.me('front+0.6,0');
    await this.cam('hill', 14.0, 0.01);
    this.sfx('thunder');
    this.shake(0.4);
    await this.narrate('At the foot of Govardhana, Kṛṣṇa - seven years old - walks up to the hill, as if He were going to pick a flower.');
    await this.cam(k2, 7.0, 1.0);
    await this.say(k2, 'Hold on, Govardhana. Today you become an umbrella.', 'mischief');
    this.pose(k2, 'lift');
    this.sfx('rumble');
    this.shake(0.8);
    await this.narrate('He slips one hand under the great hill - and lifts it. The way a child lifts a mushroom out of the grass.');
    await this._lift(hill, k2, 3.0);
    this.fx('dust', 'under', { amount: 60, radius: 6.0 });
    this.fx('light', k2.head_position().clone().add(V(0, 1.0, 0)), { amount: 20 });
    // Under the hill it is dry, and the light is warm.
    this.fx('glow', 'under', { radius: 8, amount: 7 });
    this.music('victory');
    await this.cam(this.stage.local(0, 1.4, 2.5), 13.0, 1.5);
    await this.caption('Giridhārī - the lifter of the hill.', 3.0);
    await this.say(k2, "Mother! Father! Everyone of Vraja - come under! Bring the cows, the carts, everything. Don't be afraid - this hill won't fall. I'm holding it. Your rescue was arranged long ago.", 'happy');
    this.music('kirtan');
    this.walk_all([
      [n2, 'under+-2,0.6'],
      [y2, 'under+-1.2,1.4'],
      [g1, 'under+-3,1.8'],
      [g2, 'under+2.4,1.6'],
      [ge2, 'under+3,0.4'],
      [sd, 'under+1.8,0.4'],
      [st, 'under+3.4,1.8'],
    ]);
    await this.play_game('herd', { animal: 'calf', count: 3, pen: 'under', objective: 'Lead the calves in under the hill, out of the hail' });
    for (let i = 0; i < herd.length; i++) {
      this.go(herd[i], gd.fmt('under+%f,%f', [-4.0 + i * 2.0, -0.6 + i % 2 * 0.8]));
    }
    await this.narrate('Under the hill it is dry. The rain drums on the stone above like a thousand drums, but not a drop gets through.');
    this.stop(rain2);
    const rain_edge = this.fx('rain', 'front+0,2', { amount: 200, radius: 14.0 });

    // Propping it up
    await this.say(sd, "Everyone! Get your herding sticks! We'll help hold it up!", 'happy');
    await this.narrate('The cowherd boys wedge their long sticks against the underside of the hill, straining with all their might, absolutely sure they are helping.');
    this.pose(sd, 'hold');
    this.pose(st, 'hold');
    await this.walk(p, 'under+1,1');
    this.pose(p, 'hold');
    const h = await this.play_game('hold', { title: 'Prop up Govardhana!', hint: "Hold your stick steady against the rock - don't let it slip!", seconds: 10.0, difficulty: 0.5, icon: 'keep_stone' });
    this.pose(p, 'idle');
    this.face(k2, p);
    this.expr(k2, 'mischief');
    const q = await this.ask(k2, "{name}! Thank goodness you came - My arm was getting SO tired. …Who's really holding it up, do you think?", [
      { text: 'Us, of course! Look at my stick!', aff: { sakha: 2 }, reply: "Ha! Yes, you. Don't let go now - if you let go, it might fall!", reply_expr: 'laugh' },
      { text: "You are. We're just leaning on our sticks.", prema: 1, reply: "Shh. Don't tell Śrīdāmā. He's so proud of his stick.", reply_expr: 'mischief' },
      { text: 'Both of us. Your hand and our love.', prema: 2, reply: "Now that's the real answer. Love holds up more than hills.", reply_expr: 'bliss' },
    ]);
    this.set_flag('govardhana_stick', q);

    // Seven days
    await this.caption('The first day.', 2.0);
    await this.say(y2, "Gopāla, You haven't eaten anything. Here - a little butter…", 'worried');
    await this.say(k2, "Mother, I'm not hungry, truly. Feed the little ones. I'm happy just looking at all of you.", 'smile');
    const d1 = await this.ask('', "Kṛṣṇa won't eat. What can you give Him instead?", [
      { text: 'Sing Him a song about the cows.', aff: { cows: 1 }, prema: 1 },
      { text: 'Tell Him the story of the fire He swallowed.', aff: { sakha: 1 } },
      { text: 'Just sit at His feet and look at Him.', prema: 1 },
    ]);
    await this.say(k2, ["Moo-oo! That's My favourite song. Again!", "And then I opened My mouth like THIS… careful, I'll drop the hill laughing!", "You're looking at Me the way the calves do. I like it."][d1], 'happy');
    await this.caption('The third day.', 2.0);
    await this.narrate('Nobody is hungry. Nobody is tired. Nobody even feels the cold. All of Vraja simply sits and gazes at Him - His smile, His raised arm, His little finger under the mountain - and the days go by like moments.');
    await this.quiz(k2, "{name}, riddle! What's bigger than this hill, but fits inside a cowherd's heart?", ['The sky', "Mother Yaśodā's love", "Balarāma's appetite"], 1, "Right! Mother's love. It even fits inside Me.", "Ha! Close - but it's Mother Yaśodā's love. Look at her - she hasn't blinked in three days.");
    this.emote(y2, 'love');
    await this.caption('The fifth day.', 2.0);
    await this.say(k2, '{name}, come closer. Can I ask you something?', 'calm');
    const d5 = await this.ask(k2, 'If I set this hill down right now - would you be afraid?', [
      { text: "Not if You're here.", prema: 1, reply: 'Then you understand the whole secret of Vraja.', reply_expr: 'bliss' },
      { text: "Yes! Please don't!", aff: { elders: 1 }, reply: "Don't worry. I'd never drop anything you love.", reply_expr: 'smile' },
      { text: "I'd catch it with my stick.", aff: { sakha: 1 }, reply: "My brave {sakha}! I believe you'd try.", reply_expr: 'laugh' },
    ]);
    await this.caption('The seventh day.', 2.0);
    await this.cam('hill', 16.0, 1.5);
    await this.narrate("Far above, Indra has watched for seven days as his storms broke against one child's hand. At last he understands. His pride is gone. He calls back his clouds.");
    this.stop(rain_edge);
    this.ambience('rain_loop', false);
    this.ambience('wind_loop', false);
    await this.time('morning', 2.0);
    this.mood('gold');
    this.music('victory');
    await this.say(k2, "It's over! The wind has stopped, the rivers are going down. Everyone come out - take your cows, your carts, your children. Slowly!", 'happy');
    this.walk_all([
      [n2, 'left+3,0.6'],
      [y2, 'front+-1.4,0.6'],
      [g1, 'left+4,1.8'],
      [g2, 'right+-3,1.4'],
      [ge2, 'right+-2,0.4'],
      [sd, 'front+2.4,0.6'],
      [st, 'front+3,1.4'],
      [p, 'front+0.6,0.6'],
    ]);
    for (let i = 0; i < herd.length; i++) {
      this.go(herd[i], `front+${i * 2 - 4},1`);
    }
    await this.wait(0.6);
    await this.narrate('And while everyone watches, Kṛṣṇa sets Govardhana back down exactly where it was, as gently as a mother laying down a sleeping child.');
    await this._lift(hill, k2, 2.5, true);
    this.pose(k2, 'idle');
    this.sfx('rumble', 0.4);

    // Celebration
    await this.cam('under+0,2', 10.0, 1.0);
    this.walk_all([
      [y2, k2.global_position.clone().add(V(-0.8, 0, 0.5))],
      [n2, k2.global_position.clone().add(V(-1.6, 0, 0.2))],
      [b2, k2.global_position.clone().add(V(0.9, 0, 0.6))],
    ], true);
    this.pose(y2, 'hug');
    await this.narrate('Then everyone rushes to Him: some embrace Him, some bow at His feet. The gopīs bless Him with yogurt and unbroken barley. Mother Yaśodā, Mother Rohiṇī, Nanda and Balarāma hold Him and bless Him with tears in their eyes.');
    this.sfx('conch');
    this.flower_rain(6.0);
    await this.narrate('In the sky the demigods blow conches, beat drums and shower flowers, and the heavenly singers sing of the boy who held up a hill.');
    this.pose(y2, 'idle');
    await this.walk(p, k2.global_position.clone().add(V(1.1, 0, 1.0)));
    this.face(k2, p);
    await this.narrate('Kṛṣṇa bends down and picks up a small smooth stone that fell from the hill - warm, as if it had been sitting in the sun, not the storm.');
    this.keepsake('stone');
    await this.say(k2, "For you. A piece of My umbrella. If you're ever afraid, hold it and remember these seven days.", 'smile');
    const last = await this.ask(k2, 'So - shall we go back to the cows?', [
      { text: 'Yes! The cows have been waiting a whole week!', aff: { cows: 1 } },
      { text: 'First, let Mother Yaśodā feed You!', aff: { elders: 1 }, prema: 1 },
    ]);
    if (last === 1) {
      await this.say(y2, 'Seven days without a crumb! Come home this instant, Giridhārī.', 'happy');
    }
    await this.narrate('Soon Kṛṣṇa is herding cows with His friends as if nothing had happened - and the gopīs go home singing about the day He lifted the hill.');
    this.remember('For seven days the sky fell, and a seven-year-old boy held up Govardhana with one hand. We propped it with our sticks. He let us think we were helping.');
    await this.close_card();
  }

  // Lift the hill over Kṛṣṇa's raised hand (or set it back home).
  async _lift(hill, k, dur, down = false) {
    let pos = this._hill_home[0];
    let scl = this._hill_home[1];
    if (!down) {
      // Rest the bottom of the hill's earthy underside on Kṛṣṇa's raised hand.
      scl = scl.clone().multiplyScalar(LIFT_SCALE);
      const hand_y = k.global_position.y + k.height_m() * 1.3;
      pos = V(k.global_position.x, hand_y - 0.65 - (hill.bottom ?? 0) * scl.y, k.global_position.z - 0.25);
    }
    if (Game.fast()) {
      hill.position.copy(pos);
      hill.scale.copy(scl);
      return;
    }
    const tw = this.create_tween().set_trans(gd.Tween.TRANS_SINE).set_ease(gd.Tween.EASE_IN_OUT);
    tw.tween_property(hill, 'position', pos, dur);
    tw.parallel().tween_property(hill, 'scale', scl, dur);
    await tw.finished;
  }
}
