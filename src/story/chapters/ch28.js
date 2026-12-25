// src/story/chapters/ch28.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.28 - Kṛṣṇa rescues Nanda Mahārāja from the abode of Varuṇa.
// Read: https://vedabase.io/en/library/sb/10/28/
import { Leela, C, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'Nanda Baba went into the river before dawn and did not come up. Kṛṣṇa went down after him, all the way to the bottom of the sea.',
};

export default class Ch28 extends Leela {
  async play() {
    await this.open_card('Ekādaśī. Nanda Mahārāja has fasted all day, and the night is almost over.');
    await this.scene('yamuna', { time: 'night', music: 'vraja_evening', mood: 'moon' });
    const n = this.actor('nanda', 'bank+1,0.6', { face: -1 });
    const ge = this.actor('gopa_elder', 'bank+3,1', { face: -1, name: 'Sunanda' });
    let p = this.me('bank+2,2');
    await this.cam('bank+1,0.5', 7.0, 0.01);
    await this.narrate('Nanda Mahārāja has kept the Ekādaśī fast - no food, not even water, the whole of the eleventh day of the moon. He must break it on the twelfth, and to do that, he must first bathe.');
    await this.narrate('But very little of the night is left. So he walks down to the Yamunā in the dark, before the proper hour - at a time the scriptures say is not auspicious for bathing.');
    await this.say(n, "{name}, you came to hold my lamp? Good child. Wait here; I'll be quick.", 'smile');
    const c = await this.ask(n, '', [
      { text: "Baba, isn't it too early to bathe?", aff: { elders: 1 }, reply: "It is a little early. But the fast must be broken on time. Don't worry.", reply_expr: 'smile' },
      { text: "I'll hold the lamp high so you can see.", aff: { elders: 1 }, reply: 'Bless you.', reply_expr: 'smile' },
    ]);
    await this.walk(n, 'shallows');
    this.sfx('splash', 0.6);
    await this.narrate('He wades in up to his chest and dips under the water…');
    await this.wait(0.6);
    this.shake(0.15);
    this.sfx('splash');
    this.fx('splash', 'shallows', { amount: 40 });
    await this.vanish(n, 0.4);
    await this.narrate('…and does not come up.');
    this.sfx('heartbeat');
    await this.wait(0.8);
    await this.say(ge, 'Nanda? NANDA!', 'worried');
    await this.narrate("A servant of Varuṇa, the lord of the waters, has seized him for bathing at the forbidden hour and dragged him away to his master's kingdom under the sea.");

    // Searching at dawn
    await this.time('dawn', 2.0);
    this.music('danger');
    const g1 = this.actor('gopa_elder', 'left+3,1', { face: 1, name: 'Cowherd' });
    const g2 = this.actor('gopi_elder', 'left+2,1.8', { face: 1 });
    await this.narrate('By dawn the whole village is on the riverbank, calling his name.');
    const r = await this.play_game('gather', {
      label: 'clue',
      icon: 'question',
      count: 3,
      objective: 'Search the riverbank for Nanda',
      spots: ['ghat+0.6,0.6', 'kadamba+0.6,1.4', 'right+-3,0.6'],
      on_pick: async (i) => {
        await this.narrate(['His towel, still folded on the steps.', 'His sandals under the kadamba tree, side by side.', 'Nothing. Only ripples, and a heron staring at the water.'][i - 1]);
      },
    });
    await this.say(ge, 'Kṛṣṇa! Balarāma! Your father is gone - the river has taken him!', 'cry');
    const k = this.actor('krsna', 'right', { face: -1 });
    const b = this.actor('balarama', 'right+0.8,0.6', { face: -1 });
    await this.walk(k, 'bank+1.6,0.8', true);
    await this.narrate('Kṛṣṇa comes running. He looks at the water for one moment, and He knows exactly what has happened and where His father is.');
    this.face(k, p);
    const t = await this.ask(k, "{name}. Don't cry. I'm going to fetch him. Will you wait here and keep everyone calm?", [
      { text: 'Yes. Go - bring Baba home.', aff: { elders: 1 }, prema: 1, reply: 'Before the sun clears the trees. Promise.', reply_expr: 'calm' },
      { text: 'Let me come with You!', aff: { sakha: 1 }, reply: "Not this time - you'd need gills. Hold Mother Yaśodā's hand for Me.", reply_expr: 'smile' },
    ]);
    await this.walk(k, 'shallows');
    this.fx('light', 'shallows', { amount: 30 });
    this.sfx('splash');
    await this.vanish(k, 0.6);

    // Varuṇa's court
    await this.scene('yamuna', { time: 'night', music: 'dvaraka', mood: 'teal', vision: true, seed: 59 });
    this.stage.set_water_dark(0.6);
    const va = this.actor('king', 'bank+0,0.4', { face: 1, name: 'Varuṇa, lord of the waters', glow: true });
    const nn = this.actor('nanda', 'bank+-2.4,0.8', { face: 1, state: 'sit' });
    const k2 = this.actor('krsna', 'left+3,1', { face: 1, glow: true });
    await this.cam('bank+-1,0.6', 7.0, 0.01);
    this.fx('fireflies', 'bank', { amount: 40, color: C(0.6, 0.9, 1.0) });
    await this.narrate('Deep beneath the waves, in the shining palace of Varuṇa, Kṛṣṇa walks in. Varuṇa sees Him and almost drops his crown.');
    await this.walk(k2, 'bank+-1.2,0.6');
    this.pose(va, 'bow');
    await this.say(va, 'Today my life has become complete - the Lord Himself has come to my house! Whoever takes shelter of Your feet crosses this whole ocean of birth and death.', 'bliss');
    await this.say(va, "One of my servants, a foolish one, didn't know his duty and brought Your father here. Please forgive us. Govinda, You love Your father - take him home.", 'worried');
    this.pose(va, 'idle');
    await this.walk(nn, k2.global_position.clone().add(V(-0.8, 0, 0.4)));
    this.pose(k2, 'hug');
    await this.say(nn, 'My son! You came all the way down here - for me?', 'cry');
    this.pose(k2, 'idle');

    // Back home
    await this.scene('yamuna', { time: 'morning', music: 'victory', mood: 'gold' });
    const n3 = this.actor('nanda', 'bank+0.6,0.6', { face: 1 });
    const k3 = this.actor('krsna', 'bank+1.6,0.4', { face: -1 });
    const y3 = this.actor('yasoda', 'bank+-0.6,1.2', { face: 1 });
    const g3 = this.actor('gopa_elder', 'bank+3,1.4', { face: -1, name: 'Sunanda' });
    const g4 = this.actor('gopa_elder', 'bank+3.8,0.4', { face: -1, name: 'Cowherd' });
    p = this.me('bank+2,2.2');
    await this.cam('bank+1,0.8', 7.5, 0.01);
    this.fx('splash', 'shallows', { amount: 30 });
    await this.narrate('Before the sun clears the trees, Kṛṣṇa walks out of the river leading His father by the hand. Both of them perfectly dry.');
    this.pose(y3, 'hug');
    await this.say(n3, 'Brothers, you should have seen it! Palaces under the sea, gold and jewels everywhere. And the great Varuṇa - king of all the waters - bowing to my boy, folding his hands like a servant!', 'surprised');
    this.pose(y3, 'idle');
    await this.say(g3, 'Then He really is the Supreme Lord.', 'surprised');
    await this.say(g4, 'If even Varuṇa bows to Him - do you think He might show us His own world? The place He really comes from?', 'bliss');
    const w = await this.ask(g4, '{name}, what do you think His world looks like?', [
      { text: 'Like Vṛndāvana - only more so.', aff: { forest: 1 }, prema: 1 },
      { text: 'Full of light, and no one ever gets old.', aff: { elders: 1 } },
      { text: "Wherever He is, that's His world.", prema: 2 },
    ]);
    await this.narrate('Kṛṣṇa hears their wish. He thinks: people wander up and down through so many worlds, chasing what they want, and never know where they are really going. Let My people see.');

    // Brahma-hrada
    await this.say(k3, 'Come. All of you. To the lake called Brahma-hrada.', 'calm');
    await this.scene('yamuna', { time: 'dawn', music: 'story', mood: 'violet', seed: 53 });
    const k4 = this.actor('krsna', 'bank+0,0.6', { face: 1 });
    const n4 = this.actor('nanda', 'bank+-1.4,1.2', { face: 1 });
    const g5 = this.actor('gopa_elder', 'bank+1.6,1.2', { face: -1, name: 'Sunanda' });
    p = this.me('bank+0.8,2.2');
    await this.cam('bank+0,1', 7.0, 0.01);
    await this.narrate('At the lake, He asks them to go under the water. One by one they dip beneath the surface…');
    const d = await this.ask('', "The water is dark and still. It's your turn.", [
      { text: 'Hold your breath and go under.', prema: 1 },
      { text: "Take Kṛṣṇa's hand first.", aff: { sakha: 1 }, prema: 1 },
    ]);
    this.sfx('splash');
    this.flash(C(1, 0.97, 0.9));
    await this.scene('heaven', { time: 'noon', music: 'kirtan', mood: 'gold', vision: true });
    const kk = this.actor('krsna', 'lotus', { face: 1, glow: true, scale: 1.3 });
    for (let i = 0; i < 4; i++) {
      this.actor('demigod', gd.fmt('lotus+%d,%f', [(i - 2) * 2 + (i >= 2 ? 1 : -1), 1.6 + i % 2 * 0.6]), { face: kk, state: 'pray', name: 'The Vedas' });
    }
    this.fx('light', 'lotus', { amount: 60 });
    this.fx('sparkle', 'center', { amount: 80, radius: 6.0 });
    await this.cam('lotus', 8.0, 0.01);
    await this.narrate('They come up - and they are not in the lake. They are standing in a world beyond all darkness: unlimited, conscious, eternal light, a place sages glimpse only in their deepest meditation.');
    await this.narrate('And in the middle of it - Kṛṣṇa. Their own Kṛṣṇa. The Vedas themselves, in person, stand around Him singing His praises.');
    await this.caption('The abode of the Absolute.', 3.0);

    await this.scene('yamuna', { time: 'morning', music: 'vraja_day', mood: 'gold', seed: 53 });
    const k5 = this.actor('krsna', 'bank+0.4,0.6', { face: -1 });
    const n5 = this.actor('nanda', 'bank+-1.6,1.2', { face: 1 });
    p = this.me('bank+1.4,1.8');
    this.face(p, k5);
    this.face(k5, p);
    await this.cam('bank+0.5,1', 6.5, 0.01);
    await this.narrate('And then they are standing in the lake again, dripping, blinking at each other, with Kṛṣṇa grinning at them from the bank.');
    await this.say(n5, 'Did… did we all see that?', 'surprised');
    const q = await this.ask(k5, '{name}! So? Which is better - that place, or Vṛndāvana?', [
      { text: 'Vṛndāvana. It has cows. And You get muddy.', aff: { cows: 1 }, prema: 2, reply: "That's the right answer! Even I prefer it here. Up there, nobody steals butter.", reply_expr: 'laugh' },
      { text: 'That place! It was so beautiful!', aff: { elders: 1 }, reply: "It was, wasn't it? But look around - the river, the hill, Mother waiting with breakfast. You'll see.", reply_expr: 'smile' },
      { text: "They're the same place, aren't they?", prema: 2, reply: "Shh. You weren't supposed to notice that.", reply_expr: 'mischief' },
    ]);
    this.set_flag('saw_spiritual_world');
    await this.quiz(k5, "Riddle! Why did Varuṇa's servant take Father?", ['He was hungry', 'Father bathed at a forbidden hour', 'He wanted to meet Me'], 1, "Right - too early, before the proper hour. But you know what? If he hadn't, Father wouldn't have seen a king bow to his naughty son.", 'It was because he bathed at the forbidden hour, before dawn. Though… maybe the servant secretly wanted to meet Me too.');
    this.remember("Nanda Baba went into the river in the dark and didn't come up. Kṛṣṇa went down to the bottom of the sea and brought him back. Then He showed us His own world - and asked me if I liked Vṛndāvana better.");
    await this.close_card();
  }
}
