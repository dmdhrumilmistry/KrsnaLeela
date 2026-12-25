// src/story/chapters/ch38.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.38 - Akrūra's arrival in Vṛndāvana.
// Read: https://vedabase.io/en/library/sb/10/38/
import { Leela, C, V } from '../leela.js';

export const INFO = {
  remembrance: "A stranger from Mathurā rolled in the dust of Kṛṣṇa's footprints, weeping. I did not yet know why he had come.",
};

export default class Ch38 extends Leela {
  async play() {
    await this.open_card('A chariot from Mathurā is on the road to Vraja. The man driving it is dreaming with his eyes open.');
    await this.scene('pasture', { time: 'afternoon', music: 'story', mood: 'gold', seed: 38 });
    const ak = this.actor('akrura', 'path_east+-1,0', { face: -1 });
    await this.cam(ak, 7.0, 0.01);
    await this.narrate("Akrūra, a noble elder of the Yadu clan, set out from Mathurā at dawn on King Kaṁsa's errand. But all day long, as his horses trot toward Vraja, he has not thought of Kaṁsa once.");
    await this.say(ak, "What did I ever do, to be allowed this? I'm a worldly man, tangled in my own senses. And yet today I will see His feet - the feet that great yogīs only dream of.", 'bliss', { name: 'Akrūra (to himself)' });
    await this.say(ak, 'Even a log drifting in a river sometimes reaches the shore. Even Kaṁsa, His enemy, has done me this kindness without knowing it.', 'smile', { name: 'Akrūra (to himself)' });
    const dr = this.actor('calf', 'far_right+-1,1', { face: -1, name: 'Deer' });
    dr.set_tint(C(0.95, 0.82, 0.62));
    this.go(dr, 'far_left', true);
    await this.narrate('A herd of deer bounds across the road, passing on his right. A good omen.');
    await this.say(ak, 'Yes - I will see Him. His curling hair, His smile, His reddish lotus eyes… I\'ll leap down and fall at His feet. Maybe He\'ll put His hand on my head. Maybe He\'ll call me "uncle". …But what if He thinks I\'m Kaṁsa\'s man? No - He sees every heart. He\'ll know.', 'bliss', { name: 'Akrūra (to himself)' });

    // The footprints
    await this.scene('pasture', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    for (let i = 0; i < 3; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `herd+${i * 2 - 2},${i % 2}`, { face: -1 });
    }
    let p = this.me('meadow+-2,1.6');
    const ak2 = this.actor('akrura', 'path_east', { face: -1 });
    await this.cam('meadow+1,1', 9.0, 0.01);
    if (this.gopi()) {
      await this.narrate('You are walking home from the river at sunset with your water pot when a chariot rattles into the pasture and stops.');
    } else {
      await this.narrate('You are the last one bringing the stragglers home at sunset when a chariot rattles into the pasture and stops.');
    }
    await this.walk(ak2, 'meadow+2,0.6');
    await this.narrate('A man in city clothes climbs down. He stares at the ground - at the footprints in the dust, where Kṛṣṇa walked the herd home an hour ago.');
    await this.say(ak2, "The lotus… the barleycorn… the elephant goad… These are His. This is the dust of my Master's feet!", 'cry');
    this.pose(ak2, 'lie');
    await this.narrate('And the stranger throws himself down and rolls in the dust, tears running down his face, his whole body trembling.');
    const c = await this.ask('', 'A grown man from the city, rolling in cow-dust.', [
      { text: 'Run to help him - is he hurt?', aff: { elders: 1 } },
      { text: "Watch quietly. He knows exactly what he's doing.", prema: 1 },
      { text: 'Kneel and touch the footprints too.', prema: 2 },
    ]);
    await this.walk(p, ak2.global_position.clone().add(V(-1.2, 0, 0.6)));
    this.pose(ak2, 'kneel');
    await this.say(ak2, "Child - do you live in Vraja? Forgive me. Are these Kṛṣṇa's footprints? Where can I find Him?", 'bliss');
    await this.quiz(ak2, "You'd know them anywhere, I'm sure. Which mark is on His sole?", ['A lotus', "A cow's hoof", 'A peacock feather'], 0, "Yes - the lotus, the flag, the thunderbolt… You've seen them every day. How lucky you are.", "(gently) Look again - a lotus! And a flag, and a thunderbolt. You walk beside them every day, don't you?");
    await this.me_say("He's gone to the milking-place with Balarāma. Come - I'll show you.");
    this.set_flag('guided_akrura');

    // The meeting
    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    const k = this.actor('krsna', 'cowshed+-1,1', { face: -1 });
    const b = this.actor('balarama', 'cowshed+0,1.6', { face: -1 });
    for (let i = 0; i < 3; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `cowshed+${1 + i},${-1}`, { face: -1 });
    }
    const ak3 = this.actor('akrura', 'yard_right+-1,1', { face: 1 });
    p = this.me('yard_right+-2,1.8');
    await this.cam('cowshed+-3,1', 8.5, 0.01);
    await this.narrate('There they are, on their way to milk the cows, freshly bathed and garlanded: Kṛṣṇa in yellow, dark as a rain cloud; Balarāma in blue, fair as the moon. Like an emerald mountain and a silver one, lighting up the dusk.');
    await this.walk(ak3, k.global_position.clone().add(V(-1.4, 0, 0.2)));
    this.pose(ak3, 'bow');
    await this.narrate('Akrūra falls flat before Them like a stick. He tries to speak, and cannot - only tears.');
    await this.walk(k, ak3.global_position.clone().add(V(0.8, 0, 0)));
    this.pose(ak3, 'idle');
    this.pose(k, 'hug');
    await this.narrate('Kṛṣṇa lifts him up with His own hand and embraces him.');
    await this.say(k, 'Uncle Akrūra! Welcome to Vraja!', 'happy');
    this.pose(k, 'idle');
    await this.say(b, "Come, come home with Us. You've come such a long way.", 'smile');
    this.walk_all([[k, 'courtyard+1,0'], [b, 'courtyard+2,0.2'], [ak3, 'courtyard+1.6,0.8'], [p, 'courtyard+0,1.4']]);
    await this.narrate('Balarāma seats him on a fine seat, washes his feet, brings him milk with honey, gives him a cow, and massages his tired feet with His own hands. Then comes a feast.');
    const y = this.actor('yasoda', 'home+1,1', { face: 1 });
    await this.say(y, '{name}, quickly, help me serve our guest - the best of everything!', 'happy');
    await this.play_game('offer', { title: 'Serve the guest', need: 4, items: [
      { icon: 'item_butter', name: 'Fresh butter', good: true },
      { icon: 'keep_sweet', name: 'Laḍḍus', good: true },
      { icon: 'keep_rice', name: 'Sweet rice', good: true },
      { icon: 'keep_garland', name: 'Flower garland', good: true },
      { icon: 'keep_stone', name: 'A pebble', good: false },
      { icon: 'keep_horn', name: 'A buffalo horn', good: false },
    ] });
    this.affinity('elders', 1);
    await this.narrate('After the meal they bring him fragrant spices, perfume and garlands. Akrūra looks as if every wish of his life has come true at once.');
    const n = this.actor('nanda', 'courtyard+3,0', { face: -1, state: 'sit' });
    await this.say(n, 'Tell me, Akrūra, how do you all live in Mathurā, with Kaṁsa on the throne? You must be like sheep kept by a butcher.', 'sad');
    await this.say(n, "He killed his own sister's babies before her eyes, while she wept. If he could do that, what must his subjects suffer?", 'sad');
    await this.narrate('Akrūra opens his mouth to answer - and then glances at Kṛṣṇa, and closes it again.');
    const w = await this.ask('', 'Something in his face makes your stomach turn cold.', [{ text: 'Look at Kṛṣṇa.', prema: 1 }, { text: 'Look at Mother Yaśodā.', aff: { elders: 1 } }]);
    this.face(k, p);
    if (w === 0) {
      await this.narrate('Kṛṣṇa is already looking at you. He smiles - but it is the smile He wore by the courtyard step, under the moon, when He asked if you would remember Him.');
    } else {
      await this.narrate("Yaśodā is laughing, refilling the guest's cup, knowing nothing. Behind her, Kṛṣṇa catches your eye, and puts a finger to His lips.");
    }
    const q = await this.ask(k, "{name}… go home now. It's late. I'll see you tomorrow?", [
      { text: 'Tomorrow, at the pasture. Like always.', aff: { sakha: 1 }, reply: '…Like always.', reply_expr: 'sad' },
      { text: 'Why is he here, Kṛṣṇa?', prema: 1, reply: 'Tomorrow. Everything tomorrow. Tonight, just sleep.', reply_expr: 'calm' },
      { text: 'Can I stay a little longer?', prema: 1, aff: { elders: 1 }, reply: 'A little. Sit by Me.', reply_expr: 'smile' },
    ]);
    if (q === 2) {
      this.walk(p, k.global_position.clone().add(V(0.7, 0, 0.5)));
      await this.narrate('You sit by Him in the lamplight, your shoulder against His, while the grown-ups talk in low voices about a city you have never seen.');
    }
    this.remember("A man from Mathurā rolled in the dust of Kṛṣṇa's footprints, weeping. I led him to the milking-place. Kṛṣṇa embraced him like family - and that night He told me to go home and sleep, and wouldn't say why.");
    await this.close_card();
  }
}
