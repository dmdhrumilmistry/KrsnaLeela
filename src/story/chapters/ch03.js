// src/story/chapters/ch03.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.3 - The Birth of Lord Kṛṣṇa.
// Read: https://vedabase.io/en/library/sb/10/3/
// Told by the fire on the night of Aṣṭamī; the player falls asleep and
// dreams the birth in Kaṁsa's prison, then wakes in a hushed, rain-washed
// Gokula where something wonderful has quietly happened.
import { Leela, C, V } from '../leela.js';

export const INFO = {
  remembrance: 'On a night of storm the chains fell open by themselves, and a river stepped aside for a father carrying his son.',
};

export default class Ch03 extends Leela {
  async play() {
    await this.open_card('The eighth night of the waning moon. Nānī says the stars are behaving strangely.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'moon' });
    const nani = this.actor('gopi_elder', 'teller', { state: 'sit', name: 'Nānī', face: 'fire' });
    const sri = this.actor('sridama', 'seat_l', { state: 'sit', face: 'fire', scale: 0.85 });
    const lal = this.actor('gopi_a', 'seat_r', { state: 'sit', face: 'fire', name: 'Lalitā', scale: 0.85 });
    const p = this.me('seat_front', { state: 'sit', face: 'fire' });
    await this.cam('fire', 6.5, 0.01);
    await this.narrate('It is the middle of the rainy season, but tonight the sky over Gokula is clear and full of stars. The air smells of flowers that should be asleep.');
    await this.say(nani, 'Something is different tonight, children. Can you feel it? Go and look - come back and tell me what you see.', 'calm');
    this.pose(p, 'idle');
    const seen = [0];
    await this.explore_all('Look for the strange signs', {
      flame: { at: 'fire+0,-0.9', label: 'Look at the fire', icon: 'star' },
      bird: { at: 'fire+-5.5,-1.2', label: 'Listen to the tree', icon: 'music' },
      flowers: { at: 'tulasi', label: 'Smell the tulasī', icon: 'lotus' },
      sky: { at: 'fire+5.5,0.8', label: 'Look up at the sky', icon: 'moon' },
    }, async (id) => {
      seen[0] += 1;
      if (id === 'flame') {
        await this.think("The fire isn't flickering at all. Its flame stands straight up, still and golden, like a lamp in a temple.");
      } else if (id === 'bird') {
        this.sfx('peacock', 0.5);
        await this.think('A cuckoo is singing - in the middle of the night! And the bees are humming, as if it were morning.');
      } else if (id === 'flowers') {
        this.fx('petals', 'tulasi', { amount: 12, duration: 2.0 });
        await this.think('A cool, sweet breeze. Down at the pond, the lotuses have all opened - at night!');
      } else if (id === 'sky') {
        this.sfx('rumble', 0.3);
        await this.think('The stars are so bright. Far away, soft clouds rumble - not like thunder. More like the sea, singing.');
      }
    });
    await this.walk(p, 'seat_front');
    this.pose(p, 'sit');
    this.face(p, 'fire');
    await this.say(nani, 'Yes. The Rohiṇī star is rising tonight. The rivers run clear. Even the earth seems to be holding its breath.', 'bliss');
    await this.say(nani, "And tonight, in Kaṁsa's prison… Devakī is to have her eighth child.", 'calm');
    await this.say(sri, 'The eighth! The one the voice talked about!', 'surprised');
    const c = await this.ask(nani, 'What do you think will happen to that baby, {name}?', [
      { text: "Kaṁsa won't get Him. Not this one.", prema: 1, reply: "That's what my heart says too.", reply_expr: 'bliss' },
      { text: 'Someone will hide Him far away.', aff: { elders: 1 }, reply: 'Far away… or perhaps very near. Who knows where the Lord likes to hide?', reply_expr: 'mischief' },
      { text: "I'm scared for Him.", aff: { gopi: 1 }, reply: 'Then pray for Him. Even the Lord likes to be prayed for by children.', reply_expr: 'smile' },
    ]);
    const upa = this.actor('gopa_elder', 'fire+5,1', { name: 'Upananda', face: -1 });
    await this.walk(upa, 'seat_r+1.4,-0.6');
    await this.say(upa, 'Clouds are coming up from the south. Rain soon - a big one. Off to bed, little calves!', 'smile');
    await this.narrate("But you are so warm, and Nānī's shawl is so soft, that your eyes close right there by the fire…");
    await this.caption('…and you dream.', 2.0);

    // --- the dream: midnight in the prison
    await this.scene('prison', { vision: true, time: 'night', music: '', mood: 'violet' });
    let v = this.actor('vasudeva', 'cell+-1.4,0', { face: 1 });
    const d = this.actor('devaki', 'cell+-0.4,0.3', { face: 1, state: 'sit' });
    d.set_glow(true, C(1, 0.95, 0.8));
    const g1 = this.actor('soldier', 'door+-0.6,0.4', { face: -1 });
    const g2 = this.actor('soldier', 'left+-0.5,0.5', { face: 1 });
    let dp = this.me('front+2.5,0.3', { face: -1 });
    dp.set_alpha(0.75);
    await this.cam('cell', 7.5, 0.01);
    await this.narrate('In your dream you are standing in a dark stone room. Chains on the wall. A sleepy guard. A woman shining softly in the dark.');
    this.sfx('conch', 0.6);
    this.flash(C(1, 1, 0.9));
    const lord = this.actor('krsna_prince', 'cell+1.0,0', { name: 'The Lord', face: -1, glow: true });
    lord.set_glow(true, C(0.7, 0.8, 1.0));
    this.fx('light', lord.head_position(), { amount: 40 });
    this.music('kirtan');
    await this.narrate('At midnight, like the full moon rising in the east, He appeared: dark as a rain cloud, with lotus eyes, dressed in yellow silk. Four arms held a conch, a disc, a club and a lotus. A great jewel glowed at His throat.');
    this.pose(v, 'pray');
    this.pose(d, 'pray');
    await this.say(v, 'My Lord! I have nothing - so in my mind I give ten thousand cows to the priests in thanks!', 'bliss');
    await this.say(v, 'You are beyond everything, and yet You have come into our little prison room.', 'bliss');
    await this.say(d, 'Please - hide this form. If Kaṁsa sees You like this… and if people hear that I gave birth to the Lord of the universe, they will laugh at me.', 'worried');
    await this.say(lord, 'Long ago you were Pṛśni and Sutapā. For twelve thousand years of the gods you prayed, eating only leaves and air. When I came, you asked for a son like Me. There is no one like Me - so I came Myself.', 'smile');
    await this.say(lord, 'This is the third time I am your son. Now love Me as your child, and carry Me to Gokula.', 'smile');
    this.flash(C(1, 1, 0.95));
    this.sfx('sparkle');
    await this.vanish(lord, 0.5);
    const baby = this.actor('krsna_baby', 'cell+0.4,0.3', { state: 'lie', face: -1 });
    await this.appear(baby, 0.6);
    await this.narrate('And then, right before their eyes, He was just a newborn baby, kicking His little legs.');
    this.face(baby, dp);
    await this.say(baby, '{name}.', 'smile');
    await this.think("He's looking right at me. He knows I'm here!");
    const c2 = await this.ask(baby, 'Will you keep a secret for Me?', [
      { text: 'Forever. I promise.', prema: 1, flag: 'birth_secret', reply: 'Good. Then you can come and play with Me later.', reply_expr: 'happy' },
      { text: 'Who are You, really?', aff: { elders: 1 }, reply: "You'll know Me. I'll be the one stealing your butter.", reply_expr: 'mischief' },
      { text: 'Can I come with You?', aff: { sakha: 1 }, reply: "You're already there. Just wake up a little later.", reply_expr: 'smile' },
    ]);

    // --- the chains fall open
    this.sfx('chime');
    await this.narrate("A great sleep falls over the palace. The guards' heads droop. The iron chains slide off Vasudeva's wrists by themselves, and the huge doors swing open without a sound.");
    this.pose(g1, 'sleep');
    this.pose(g2, 'sleep');
    this.remove(baby);
    this.pose(v, 'carry');
    await this.walk(v, 'door+0.8,0.6');
    await this.say(v, 'Come, little one. Quietly.', 'calm');
    await this.play_game('sneak', { target: 'door', watchers: [g1, g2], objective: 'Follow Vasudeva out past the sleeping guards', sight: 3.5 });
    this.sfx('thunder');

    // --- the storm and the river
    await this.scene('yamuna', { vision: true, time: 'night', music: 'danger', mood: 'storm', ambience: ['rain_loop', 'water_loop'] });
    v = this.actor('vasudeva', 'bank+2,1', { face: -1, state: 'carry' });
    dp = this.me('bank+4,1.6', { face: -1 });
    dp.set_alpha(0.75);
    this.fx('rain', null, { duration: 30.0 });
    await this.cam('bank', 8.0, 0.01);
    await this.narrate("Outside, the rain pours down and thunder rolls. But over Vasudeva's head a great white serpent spreads its hoods like an umbrella - Ananta, who always serves the Lord.");
    this.fx('glow', v.head_position().clone().add(V(0, 1.0, 0)), { amount: 24, color: C(1, 1, 0.9) });
    await this.narrate('The Yamunā is in flood, roaring and foaming. Vasudeva steps into it, holding the basket high.');
    await this.walk(v, 'shallows');
    const r = await this.play_game('hold', { title: 'Through the flood', hint: "In your dream you hold the edge of Vasudeva's cloth. Hold to keep him steady against the current!", seconds: 12.0, difficulty: 0.45, icon: 'keep_lotus' });
    if (r.score < 0.5) {
      await this.think('The water tugs and tugs - but somehow his feet never slip.');
    }
    this.sfx('whoosh');
    this.flash(C(0.8, 0.9, 1.0));
    await this.narrate('And then the river does something rivers never do. It parts - making a path, just as the ocean once made a path for Lord Rāmacandra.');
    await this.walk(v, 'far_water');
    await this.vanish(v, 0.6);

    // --- Gokula, asleep
    await this.scene('gokula', { vision: true, time: 'night', music: 'story', mood: 'moon' });
    const y = this.actor('yasoda', 'door+0.4,0.6', { state: 'sleep' });
    const v2 = this.actor('vasudeva', 'path_east', { face: -1, state: 'carry' });
    await this.cam('door', 7.0, 0.01);
    await this.walk(v2, 'door+1.6,0.8');
    await this.narrate("Everyone in Nanda's house is fast asleep. Vasudeva gently lays his son down beside Yaśodā - and lifts up the baby girl who was born to her that same night.");
    const kb = this.actor('krsna_baby', 'door+0.9,0.9', { state: 'sleep' });
    kb.set_glow(true, C(0.7, 0.8, 1.0));
    this.pose(v2, 'carry');
    await this.say(v2, 'Be happy here, my son. Be loved.', 'cry');
    await this.walk(v2, 'path_east');
    this.remove(v2);
    await this.narrate('Then he crossed back through the river, returned to the prison, laid the little girl beside Devakī - and put the chains back on his own wrists.');
    await this.narrate('Yaśodā slept on, so tired that she never knew whether she had had a son or a daughter.');
    this.expr(y, 'bliss');

    // --- waking
    await this.scene('gokula', { time: 'night', music: '', mood: 'moon', ambience: ['night_loop'] });
    this.me('neighbour+0,1.2');
    await this.cam('courtyard', 9.0, 0.01);
    await this.narrate("You wake up with a jump. You're in your own bed, at home. Someone must have carried you from the fire. The rain has stopped. Everything drips and sparkles.");
    await this.explore_all('Creep outside and look around', {
      door: { at: 'door+1.2,0.8', label: "Listen at Nanda Bābā's door", icon: 'talk' },
      prints: { at: 'path_east+-2,0', label: 'Look at the mud', icon: 'hand' },
      sky: { at: 'front', label: 'Look up', icon: 'moon' },
    }, async (id) => {
      if (id === 'door') {
        this.sfx('laugh_child', 0.3);
        await this.think("A tiny sound from inside - a baby's small sleepy cry. Then a long, happy sigh, as if the whole house were smiling in its sleep.");
      } else if (id === 'prints') {
        await this.think('Big footprints in the wet earth, coming from the river… and going back to it. Who walks to the Yamunā in a flood, in the middle of the night?');
      } else if (id === 'sky') {
        this.fx('petals', 'front', { duration: 4.0, width: 8.0 });
        await this.think('The clouds have opened. The stars are enormous. And something soft is falling - flower petals? From the sky?');
      }
    });
    if (this.flag('birth_secret')) {
      await this.think("A secret. I promised. I don't even know what it is yet - but I promised.");
    }
    this.set_flag('birth_night_awake');
    const c3 = await this.ask('', 'The whole village is asleep. What now?', [
      { text: 'Tiptoe back to bed and hold the secret tight.', aff: { elders: 1 } },
      { text: "Sit by Nanda Bābā's door and keep watch till morning.", prema: 1 },
      { text: 'Go and whisper to the cows: "Something wonderful happened!"', aff: { cows: 1 } },
    ]);
    if (c3 === 1) {
      await this.think("I don't know who I'm guarding. Only that I want to stay near.");
    }
    this.fx('fireflies', 'courtyard', { amount: 30 });
    await this.narrate("All Gokula is asleep. Not one person knows yet. But the cows in the shed are standing, every one of them, facing Nanda's house.");
    await this.time('night', 0.5);
    this.remember("On a night of storm the chains fell open by themselves, and a river stepped aside for a father carrying his son. I think I dreamed it. I think I didn't.");
    await this.close_card();
  }
}
