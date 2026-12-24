// src/story/chapters/ch39.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.39 - Akrūra's vision; Kṛṣṇa leaves Vraja for Mathurā.
// The emotional turning point of the game: sets the flag "krsna_left".
// Read: https://vedabase.io/en/library/sb/10/39/
import { Leela, Game, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'We stood on the road until the flag on His chariot was gone, and then until the dust was gone too.',
};

export default class Ch39 extends Leela {
  async play() {
    await this.open_card('The last night. Tomorrow, a chariot leaves for Mathurā.');

    // The news
    await this.scene('vrindavan', { time: 'night', music: 'story', mood: 'moon' });
    const k = this.actor('krsna', 'courtyard+0.6,0', { face: -1, state: 'sit' });
    const b = this.actor('balarama', 'courtyard+1.6,0.2', { face: -1, state: 'sit' });
    const ak = this.actor('akrura', 'courtyard+-1,0.2', { face: 1, state: 'sit' });
    const n = this.actor('nanda', 'home+1,0.6', { face: 1 });
    let p = this.me('tulasi+-1.4,1.2');
    await this.cam('courtyard', 7.0, 0.01);
    await this.narrate('After supper Kṛṣṇa asks Akrūra about his journey, about their relatives, and why he has really come. "My poor parents," He says. "Because of Me they lost their sons and were thrown in prison."');
    await this.say(ak, 'Kaṁsa knows everything now - Nārada told him. He has called You both to Mathurā, to see his bow sacrifice and his wrestling matches. But it is a trap. He means to kill You there.', 'sad');
    await this.narrate('The two brothers look at each other - and laugh. Then they go and tell Nanda what the king has ordered.');
    const gc = this.actor('gopa_elder', 'gate+-2,0.4', { face: -1, name: 'Village crier' });
    this.sfx('drum_dha');
    await this.say(gc, "Hear, people of Vraja! By Nanda's order: gather your milk, your butter, your ghee and your best gifts! Yoke the carts! Tomorrow we go to Mathurā, to the king's festival!", 'calm');
    await this.narrate('And Kṛṣṇa and Balarāma will go with them. In the chariot. To Mathurā.');
    const c = await this.ask('', 'You heard it. Kṛṣṇa is leaving.', [
      { text: '"For a festival. He\'ll be back in a few days."', aff: { elders: 1 } },
      { text: "Your heart already knows it's not a few days.", prema: 1 },
      { text: 'Run to Him right now.', aff: { sakha: 1 } },
    ]);

    // The gopīs' grief
    await this.scene('vrindavan', { time: 'night', music: 'separation', mood: 'sorrow' });
    const ga = this.actor('gopi_a', 'neighbour+0,1.2', { face: 1, state: 'cry' });
    const gb = this.actor('gopi_b', 'neighbour+1.4,1.6', { face: -1, state: 'cry' });
    const gcc = this.actor('gopi_c', 'neighbour2+-1,1.6', { face: -1 });
    const ge = this.actor('gopi_elder', 'tulasi+1,0.6', { face: 1, state: 'sit' });
    p = this.me('neighbour+0.8,2.6');
    await this.cam('neighbour+0.8,1.4', 7.5, 0.01);
    await this.narrate('The news runs through the village like a fire through dry grass. The young gopīs turn pale. Some sit down where they stand. Bangles slip off thin wrists; hair comes loose; no one notices.');
    await this.say(ga, 'O Creator! You have no mercy at all. You bring people together in love, and then - before their hopes are even half fulfilled - You tear them apart, like a child breaking his toys.', 'cry');
    await this.say(gb, 'And they call him Akrūra - "not cruel"! Who could be crueler? He\'s taking away the one we love more than our own lives.', 'cry');
    await this.say(gcc, "The city women are clever and sweet-tongued. Once He's seen their smiles, why would He ever come back to us simple village girls?", 'cry');
    await this.say(ga, 'Remember how He used to come home at sunset, His curls grey with the dust of the herd, playing His flute - and look at us from the corner of His eyes?', 'cry');
    const l = await this.ask('', this.g('The girls turn to you - even the boys loved Him. What do you remember?', 'Your sakhīs turn to you. What do you remember?'), [
      { text: 'His laugh, when the flute squeaked.', aff: { sakha: 1 }, prema: 1 },
      { text: 'His hand lifting the hill over all of us.', prema: 1 },
      { text: 'The moonlit night by the river.', aff: { gopi: 1 }, prema: 1 },
      { text: "You can't speak. You only cry.", prema: 2 },
    ]);
    for (const f of [ga, gb, gcc]) {
      this.pose(f, 'cry');
    }
    await this.say(gcc, "Let's go to Him. Let's beg Him to stay. The elders won't stop Him - so we must.", 'cry');
    await this.narrate('They cry out His names into the night: Govinda! Dāmodara! Mādhava!');

    // The last evening
    await this.scene('pasture', { time: 'moonlit', music: 'flute_call', mood: 'moon' });
    const k2 = this.actor('krsna', 'kadamba+1,0.8', { face: 1, state: 'sit' });
    p = this.me('meadow+1,2');
    await this.cam('kadamba+1.5,1.2', 7.0, 0.01);
    await this.narrate('Late that night, someone taps on your shutter. Kṛṣṇa - barefoot, a finger to His lips. He leads you out to the meadow, to the great kadamba tree where you have eaten a hundred lunches.');
    await this.walk(p, k2.global_position.clone().add(V(1.0, 0, 0.6)));
    this.pose(p, 'sit');
    this.face(k2, p);
    await this.say(k2, "I couldn't go without saying goodbye to you properly. Not with all of Vraja crying at the door.", 'sad');
    const s1 = await this.ask(k2, 'Are you angry with Me, {name}?', [
      { text: 'Yes! Why do You have to go?', aff: { sakha: 1 }, reply: 'Because My mother and father are in chains in Mathurā, and Kaṁsa is hurting everyone. Someone has to stop him.', reply_expr: 'sad' },
      { text: 'No. I could never be angry with You.', prema: 1, reply: 'That makes it harder, you know.', reply_expr: 'sad' },
      { text: 'Take me with You!', aff: { sakha: 1 }, prema: 1, reply: 'Who would look after the cows? Who would make Mother laugh? I need you here.', reply_expr: 'calm' },
    ]);
    await this.narrate('The two of you sit for a long while in the moonlight. A calf wanders over and lies down against your leg.');
    const gift_ids = [];
    const gifts = [];
    if (Game.keepsakes.includes('flute')) {
      gift_ids.push('flute');
      gifts.push({ text: 'Give Him your little bamboo flute, to remember you.', aff: { sakha: 1 }, prema: 2 });
    }
    if (Game.keepsakes.includes('stone')) {
      gift_ids.push('stone');
      gifts.push({ text: 'Give Him the Govardhana stone.', prema: 2 });
    }
    gift_ids.push('sweet');
    gifts.push({ text: 'Give Him the last laḍḍu you were saving.', aff: { sakha: 1 }, prema: 1 });
    gift_ids.push('promise');
    gifts.push({ text: 'Give Him nothing - just a promise to wait.', prema: 2 });
    const gift = gift_ids[await this.ask(k2, '', gifts)];
    this.set_flag('last_gift', gift);
    switch (gift) {
      case 'flute': {
        await this.say(k2, "Your squeaky flute? …I'll play it in Mathurā, and every time it squeaks I'll think of you.", 'cry');
        break;
      }
      case 'stone': {
        await this.say(k2, "A piece of the hill… so I'll always have Vraja in My hand. Like that day.", 'cry');
        break;
      }
      case 'sweet': {
        await this.narrate("He eats it before you've finished saying it's for Him. Then He laughs - and then He is crying and laughing at once.");
        this.keepsake('sweet');
        break;
      }
      default: {
        await this.say(k2, "That's the heaviest gift of all. Heavier than Govardhana.", 'cry');
        break;
      }
    }
    await this.narrate('Then He reaches up to His crown.');
    if (gift === 'flute') {
      await this.narrate('He takes His own flute from His sash and puts it in your hands, in place of yours. A trade, the way friends do.');
      this.keepsake('flute');
      await this.say(k2, 'Now you have Mine and I have yours. Mine plays better. Yours squeaks more honestly.', 'smile');
    } else if (!Game.keepsakes.includes('feather')) {
      await this.narrate('He pulls out His own peacock feather and tucks it behind your ear.');
      this.keepsake('feather');
      await this.say(k2, 'There. Now Vraja still has one of My feathers. Look after it.', 'smile');
    } else {
      await this.narrate('He takes His own flute from His sash, looks at it for a long moment, and puts it in your hands.');
      this.keepsake('flute');
      await this.say(k2, "Keep it for Me. A flute doesn't belong in a city of kings.", 'smile');
    }
    const last = await this.ask(k2, "{name}. Will you do one thing for Me while I'm gone?", [
      { text: 'Look after Mother Yaśodā.', aff: { elders: 2 }, reply: "Make her eat. She'll forget. Sit with her at sunset - that's the hardest hour.", reply_expr: 'cry' },
      { text: 'Look after the cows.', aff: { cows: 2 }, reply: "Call them by their names, the way I do. They'll come to you.", reply_expr: 'cry' },
      { text: 'Remember You. Every day.', prema: 2, reply: "Then I'll be here. Every day. That's a promise.", reply_expr: 'calm' },
    ]);
    this.set_flag('promise_to_krsna', last);
    await this.say(k2, "I'll come back. Tell them that. Tell everyone. I will come back.", 'calm');
    await this.time('dawn', 3.0);

    // Dawn: the chariot
    await this.scene('vrindavan', { time: 'dawn', music: 'separation', mood: 'sorrow' });
    const k3 = this.actor('krsna', 'gate+-2,0', { face: -1 });
    const b3 = this.actor('balarama', 'gate+-1.2,0.6', { face: -1 });
    const ak3 = this.actor('akrura', 'gate+-0.4,-0.4', { face: 1 });
    const y3 = this.actor('yasoda', 'yard_right+-1,0.4', { face: 1, state: 'cry' });
    const g1 = this.actor('gopi_a', 'yard_right+0,1.4', { face: 1, state: 'cry' });
    const g2 = this.actor('gopi_b', 'yard_right+-2,1.6', { face: 1, state: 'cry' });
    const g3 = this.actor('gopi_c', 'yard_right+0.8,0.2', { face: 1 });
    const n3 = this.actor('nanda', 'pen_gate+-1,0', { face: 1 });
    p = this.me('yard_right+-0.4,2.2');
    await this.cam('yard_right+3,0.8', 9.0, 0.01);
    await this.narrate('At sunrise Akrūra finishes his morning prayers and brings the chariot to the gate. Nanda and the cowherd men load their wagons with pots of ghee and yogurt to follow behind.');
    await this.narrate('The whole village has come. No one speaks. Kṛṣṇa climbs into the chariot beside Balarāma.');
    this.pose(k3, 'wave');
    await this.narrate('He looks back at all of them. A glance, a smile, a lifted hand - and the gopīs\' sobbing quiets, as if He had touched each one. He sends word to them: "I will come back."');
    this.face(k3, p);
    this.emote(k3, 'love');
    await this.say(k3, '{name}! Remember!', 'cry');
    this.sfx('cow_bell');
    await this.walk(k3, 'path_east+-1,0');
    this.walk(b3, 'path_east+-1,0.6');
    this.walk(ak3, 'path_east+-0.6,-0.4');
    this.fx('dust', 'path_east', { amount: 40 });
    await this.narrate('The wheels turn. The chariot begins to move.');
    await this.play_game('tap', { title: 'Run after the chariot!', hint: 'Run! Run! Faster!', icon: 'aff_sakha', taps: 400, seconds: 7.0, decay: 0.25, sound: 'step_grass' });
    this.remove(k3);
    this.remove(b3);
    this.remove(ak3);
    await this.walk(p, 'path_east+-3,0.4', true);
    await this.narrate('You run until your chest burns. The dust from the wheels is in your mouth, your eyes. The chariot only grows smaller.');
    const d = this.fx('dust', 'path_east+2,0', { amount: 50, radius: 3.0 });
    await this.cam('path_east+2,0', 10.0, 2.0);
    await this.narrate('Behind you, the gopīs stand like figures in a painting, gazing down the road - while the flag on the chariot can still be seen, and then while the dust of its wheels can still be seen.');
    await this.wait(1.5);
    this.stop(d);
    this.music('');
    this.ambience('wind_loop', true);
    await this.caption('Then the dust settles too.', 3.2);
    await this.wait(1.0);
    await this.narrate('An empty road. A single peacock feather of dust, turning in the wind, and then not even that.');
    this.set_flag('krsna_left');
    const e = await this.ask('', '', [
      { text: 'Stand there until the sun is high.', prema: 1 },
      { text: "Walk back and take Mother Yaśodā's hand.", aff: { elders: 2 } },
      { text: "Go and untie the cows. They haven't eaten.", aff: { cows: 2 } },
    ]);
    this.ambience('wind_loop', false);

    // Akrūra's vision at the Yamunā
    await this.caption('At noon, on the bank of the Yamunā…', 2.6);
    await this.scene('yamuna', { time: 'noon', music: 'story', mood: 'teal', vision: true, seed: 41 });
    const k4 = this.actor('krsna', 'bank+3,0.6', { face: -1, state: 'sit' });
    const b4 = this.actor('balarama', 'bank+3.8,0.4', { face: -1, state: 'sit' });
    const ak4 = this.actor('akrura', 'shallows', { snap: false, face: -1 });
    await this.cam('bank+1.5,0', 8.0, 0.01);
    await this.narrate('The chariot stops by the Yamunā. Kṛṣṇa and Balarāma rinse their hands and drink, and sit back in the chariot. Akrūra asks leave to bathe, and steps into the river chanting the Vedic hymns.');
    this.pose(ak4, 'pray');
    await this.narrate('Under the water he sees - Kṛṣṇa and Balarāma. Standing in the river, right in front of him.');
    this.sfx('gasp');
    const kw = this.actor('krsna', 'water+0,0', { snap: false, glow: true, face: 1 });
    kw.set_alpha(0.6);
    await this.wait(1.0);
    this.remove(kw);
    await this.narrate('He rushes out. They are sitting in the chariot, exactly where he left them, talking quietly. He goes back into the water, trembling…');
    await this.scene('heaven', { time: 'noon', music: 'kirtan', mood: 'violet', vision: true });
    const vv = this.actor('krsna', 'lotus', { face: 1, glow: true, scale: 1.6 });
    for (let i = 0; i < 4; i++) {
      this.actor('demigod', gd.fmt('lotus+%d,%f', [(i - 2) * 2 + (i >= 2 ? 1 : -1), 1.6 + i % 2 * 0.6]), { face: vv, state: 'pray', name: ['Nanda the attendant', 'Sunanda', 'Prahlāda', 'Nārada'][i] });
    }
    this.fx('light', 'lotus', { amount: 60 });
    this.fx('sparkle', 'center', { amount: 80, radius: 6.0 });
    await this.cam('lotus', 9.0, 0.01);
    await this.narrate('…and this time the river opens into another world. Ananta Śeṣa, the thousand-hooded serpent, white as a mountain of snow. And resting upon Him, the Supreme Lord: dark as a rain cloud, in yellow silk, four-armed, holding a conch, a disc, a club and a lotus, the Kaustubha jewel on His chest.');
    await this.narrate('Around Him: His personal attendants, the Kumāras, Brahmā and Śiva, great sages, Prahlāda and Nārada - all singing His praise. And His energies, the goddess of fortune and others, serving Him.');
    await this.narrate('Akrūra trembles. Tears stream from his eyes. He bows down, joins his hands, and in a choked voice begins to pray.');

    // Vraja, evening
    await this.scene('vrindavan', { time: 'dusk', music: 'separation', mood: 'sorrow' });
    const y5 = this.actor('yasoda', 'churn', { face: 1, state: 'sit' });
    for (let i = 0; i < 3; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `pen_gate+${i * 2 - 2},${-1}`, { face: -1 });
    }
    p = this.me('courtyard+0.6,1.2');
    await this.cam('courtyard', 8.0, 0.01);
    await this.narrate("In Vraja, sunset comes, the way it always does. The cows come home by themselves, lowing, looking back down the road for someone who isn't behind them. No flute.");
    if (last === 0) {
      await this.walk(p, y5.global_position.clone().add(V(0.8, 0, 0.6)));
      this.pose(p, 'sit');
      await this.say(y5, 'Is it sunset already, {name}? Sit with me. Just sit.', 'cry');
    } else if (last === 1) {
      await this.narrate('You call the cows by their names, the way He did. Dhavalī comes first, and presses her head against you.');
    } else {
      await this.narrate('You take out what He left you and hold it, and say His name very quietly - and for a moment, the evening is not quite so empty.');
    }
    this.remember("At dawn Kṛṣṇa left for Mathurā in Akrūra's chariot. I ran after it until I couldn't breathe. We stood on the road until the flag was gone, and then until the dust was gone too. He said: I will come back.");
    await this.close_card();
  }
}
