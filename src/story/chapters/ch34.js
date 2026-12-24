// src/story/chapters/ch34.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.34 - Nanda Mahārāja saved (Sudarśana Vidyādhara) and Śaṅkhacūḍa slain.
// Read: https://vedabase.io/en/library/sb/10/34/
import { Leela, C, V } from '../leela.js';

export const INFO = {
  remembrance: "A snake swallowing Nanda Baba became a shining sky-dweller at the touch of Kṛṣṇa's foot.",
};

export default class Ch34 extends Leela {
  async play() {
    await this.open_card('A pilgrimage by ox-cart to the Ambikā forest - and something huge moving through the thicket at night.');
    await this.scene('yamuna', { time: 'afternoon', music: 'kirtan', mood: 'warm', seed: 34 });
    const n = this.actor('nanda', 'bank+0,0.6', { face: 1 });
    const sn = this.actor('gopa_elder', 'bank+1.4,1', { face: -1, name: 'Sunanda' });
    const y = this.actor('yasoda', 'bank+-1.4,1.2', { face: 1 });
    const k = this.actor('krsna', 'ghat+1,1.4', { face: -1 });
    const b = this.actor('balarama', 'ghat+2,1', { face: -1 });
    const br = this.actor('brahmana', 'kadamba+1,0.6', { face: 1, state: 'pray', name: 'Priest' });
    let p = this.me('bank+0.6,2.2');
    await this.cam('bank+0.5,1', 8.5, 0.01);
    await this.narrate('The cowherds have yoked their oxen and brought their families all the way to Ambikāvana, a forest sacred to Lord Śiva and his consort Ambikā, beside the river Sarasvatī.');
    await this.narrate('They bathe in the river, worship Lord Paśupati, and give the brāhmaṇas cows, gold, cloth and sweet grain mixed with honey.');
    await this.say(n, '{name}, carry this to the priest for me - the honey-grain. With both hands, carefully.', 'smile');
    const c = await this.ask('', '', [
      { text: 'Offer it with a bow.', aff: { elders: 1 } },
      { text: 'Offer it - and slip a flower on top.', cost: { flower: 1 }, aff: { elders: 1 }, prema: 1 },
    ]);
    await this.walk(p, br.global_position.clone().add(V(0.8, 0, 0.6)));
    this.pose(p, 'bow');
    await this.say(br, 'May Lord Śiva bless you, child - and may your heart always rest at the feet of the Lord whom Śiva himself worships.', 'smile');
    this.pose(p, 'idle');
    await this.narrate('Nanda, Sunanda and the other elders keep a strict vow that day: no food, only water. At night they lie down to sleep on the riverbank, under the stars.');

    // The python
    await this.scene('yamuna', { time: 'night', music: 'danger', mood: 'moon', seed: 34 });
    const n2 = this.actor('nanda', 'bank+0,0.4', { face: 1, state: 'sleep' });
    const sn2 = this.actor('gopa_elder', 'bank+2.6,0.8', { face: -1, state: 'sleep', name: 'Sunanda' });
    const g3 = this.actor('gopa_elder', 'bank+3.6,1.6', { face: -1, state: 'sleep', name: 'Cowherd' });
    p = this.me('bank+1.4,2.2');
    this.pose(p, 'sleep');
    await this.cam('bank+1,1', 7.5, 0.01);
    await this.narrate('In the middle of the night, something moves through the thicket. Long. Heavy. Hungry.');
    this.sfx('rumble', 0.6);
    const snake = this.actor('kaliya', 'left+2,0.4', { face: 1, scale: 0.8, name: 'Great serpent' });
    snake.set_tint(C(0.6, 0.65, 0.45));
    await this.walk(snake, n2.global_position.clone().add(V(-0.9, 0, 0)));
    this.pose(snake, 'attack');
    this.shake(0.3);
    this.pose(n2, 'scared');
    await this.say(n2, "Kṛṣṇa! Kṛṣṇa, my child! A snake - it's swallowing me! Save me, I'm Yours!", 'cry');
    this.pose(p, 'idle');
    this.pose(sn2, 'idle');
    this.pose(g3, 'idle');
    await this.narrate('Everyone leaps up. The cowherds snatch burning sticks from the fire and beat the great snake with them.');
    const t = await this.ask('', 'The serpent has Nanda Baba by the legs!', [
      { text: 'Grab a burning stick and help!', aff: { elders: 1 } },
      { text: 'Run and wake Kṛṣṇa!', prema: 1 },
      { text: "Grab Nanda's hands and pull!", aff: { elders: 2 } },
    ]);
    if (t === 1) {
      await this.narrate("You don't have to run far. He is already coming.");
    } else {
      const r = await this.play_game('tap', { title: 'Drive it off!', hint: 'Beat at the serpent with the firebrands!', icon: 'aff_elders', taps: 26, seconds: 8.0, sound: 'whoosh' });
      await this.narrate("The flames hiss on its scales. It doesn't even notice. It only swallows further.");
    }
    const k2 = this.actor('krsna', 'right', { face: -1 });
    await this.walk(k2, snake.global_position.clone().add(V(1.2, 0, 0.4)), true);
    await this.narrate('Then Kṛṣṇa, Lord of His devotees, steps up - and simply touches the snake with His foot.');
    this.flash(C(1, 0.95, 0.8));
    this.sfx('chime');
    this.fx('light', snake.head_position(), { amount: 40 });
    const sx = snake.global_position;
    await this.vanish(snake, 0.6);
    const sv = this.actor('demigod', sx, { face: 1, glow: true, name: 'Sudarśana the Vidyādhara' });
    sv.set_alpha(0.0);
    await this.appear(sv, 1.0);
    this.pose(n2, 'idle');
    await this.narrate("The serpent's body falls away like an old skin. In its place stands a radiant being with golden necklaces, his head bowed before Kṛṣṇa.");
    await this.say(k2, 'Who are you, shining one? And how did you come to have such a terrible body?', 'calm');
    this.pose(sv, 'bow');
    await this.say(sv, "I am Sudarśana, a Vidyādhara. I was rich and beautiful, and I flew wherever I liked in my sky-chariot. One day I saw some sages of Aṅgirā's line - plain-looking, thin from austerity - and I laughed at them, proud of my own good looks.", 'sad');
    await this.say(sv, 'They said: then be a snake. And I was. But look what the curse brought me - the touch of Your foot, the feet of the teacher of all the worlds. My curse has been my greatest blessing. Please, let me go home.', 'bliss');
    const q = await this.ask(k2, '{name}, you heard him. What should we learn from Sudarśana?', [
      { text: 'Never laugh at someone because of how they look.', aff: { elders: 1 }, prema: 1, reply: 'Yes. The plainest-looking people are often the greatest.', reply_expr: 'smile' },
      { text: 'Even a curse can lead to You.', prema: 2, reply: 'Everything can lead to Me, if you let it.', reply_expr: 'calm' },
      { text: "Don't sleep near the bushes!", aff: { sakha: 1 }, reply: 'Ha! Also good advice.', reply_expr: 'laugh' },
    ]);
    await this.narrate('Sudarśana walks around Kṛṣṇa, bows once more, and rises back into the sky. The cowherds finish their worship and go home to Vraja, telling the story the whole way.');
    this.pose(sv, 'fly');
    await this.vanish(sv, 1.2);
    this.pose(n2, 'hug');
    await this.say(n2, 'My boy. My boy saved me.', 'cry');

    // Śaṅkhacūḍa
    await this.caption('Some time later - a spring night in Vṛndāvana.', 2.8);
    await this.scene('rasa', { time: 'moonlit', music: 'flute_call', mood: 'moon', seed: 92 });
    const k3 = this.actor('krsna', 'circle+-0.8,-0.6', { face: 1, state: 'flute' });
    const b3 = this.actor('balarama', 'circle+0.8,-0.6', { face: -1 });
    const ga = this.actor('gopi_a', 'circle+-2,0.8', { face: 1, state: 'sit' });
    const gb = this.actor('gopi_b', 'circle+-1,1.6', { face: 1, state: 'sit' });
    const gc = this.actor('gopi_c', 'circle+1.6,1.2', { face: -1, state: 'sit' });
    p = this.me(this.gopi() ? 'circle+0.4,2.2' : 'right+-2,1.6');
    if (this.gopi()) {
      this.pose(p, 'sit');
    }
    await this.cam('circle', 9.0, 0.01);
    await this.narrate('Kṛṣṇa and Balarāma, garlanded and dressed in fresh cloth, have gone into the forest at evening with the young women of Vraja, who sing about Them with love.');
    if (!this.gopi()) {
      await this.narrate("You came looking for the brothers with a message from Mother Rohiṇī - and stopped at the edge of the trees, because They are singing, and you can't bear to interrupt.");
    }
    await this.say(b3, 'Look at the moon rising, and the stars. Smell the lotuses on the wind - and the bees, drunk on jasmine!', 'smile');
    await this.narrate("Then the two brothers sing together, the whole scale of notes woven into one song. The gopīs forget everything - their hair comes loose, their garlands slip, and they don't notice at all.");
    this.fx('notes', k3.head_position(), { amount: 24 });
    const e = await this.play_game('echo', { title: "The brothers' song", rounds: 3, start_len: 3 });
    this.music('danger');
    this.sfx('gasp');
    const sc = this.actor('sankhacuda', 'right', { face: -1, scale: 1.5 });
    await this.narrate('And right in front of Them, as bold as a thief, a yakṣa named Śaṅkhacūḍa, a servant of Kuvera the god of wealth, strides out of the dark - a shining jewel on his head - and begins driving the women away to the north like stolen cattle.');
    this.mood('crimson');
    this.walk_all([[ga, 'left+2,0'], [gb, 'left+3,1'], [gc, 'left+1,-0.4']], true);
    if (this.gopi()) {
      await this.say(sc, 'Move! All of you - that way!', 'angry');
      const d = await this.ask('', "He's driving you into the dark!", [
        { text: 'Cry out: "Kṛṣṇa! Balarāma! Help us!"', prema: 1 },
        { text: "Grab your friend's hand and run together.", aff: { gopi: 1 } },
      ]);
      await this.play_game('dodge', { hazard: 'debris', seconds: 8.0, density: 0.4 });
    } else {
      const d = await this.ask('', 'The yakṣa is driving the girls away!', [
        { text: 'Shout for Kṛṣṇa and Balarāma!', prema: 1 },
        { text: 'Throw a stone at the yakṣa!', aff: { sakha: 1 } },
      ]);
    }
    await this.say(ga, 'Kṛṣṇa! Rāma! Save us!', 'cry');
    await this.say(k3, "Don't be afraid! We're coming!", 'angry');
    await this.narrate('The brothers snatch up logs of śāla wood and run after him like Time and Death themselves. Śaṅkhacūḍa sees Them coming and panics - he drops the women and runs for his life.');
    this.walk(sc, 'left+-6,0', true);
    await this.walk(b3, 'left+2.6,0.6', true);
    await this.say(b3, "Stay with Me. You're safe now.", 'calm');
    await this.walk(k3, 'left+-4,0', true);
    this.sfx('thunder');
    this.flash();
    this.shake(0.5);
    await this.narrate("Kṛṣṇa catches him, far away, in an instant - and with one blow of His fist, strikes the crest jewel from the yakṣa's head.");
    await this.liberate(sc, k3);
    this.mood('moon');
    this.music('flute_call');
    await this.walk(k3, 'left+1.6,0.8');
    this.fx('sparkle', k3.head_position(), { amount: 30, color: C(1, 0.9, 0.5) });
    await this.walk(p, k3.global_position.clone().add(V(1.0, 0, 0.6)));
    this.face(k3, p);
    const j = await this.ask(k3, '{name}, look how it shines. Who should have it?', [
      { text: 'Balarāma - He protected everyone.', aff: { elders: 1 }, prema: 1, reply: 'Exactly what I was thinking.', reply_expr: 'happy' },
      { text: 'Mother Yaśodā!', aff: { elders: 1 }, reply: "She'd only hang it on the cow. …Actually, I like that idea. But not this time.", reply_expr: 'laugh' },
      { text: 'You, Kṛṣṇa.', prema: 1, reply: "I don't need jewels. I have all of you.", reply_expr: 'calm' },
    ]);
    await this.narrate('And while the gopīs watch, Kṛṣṇa gives the shining jewel, with great pleasure, to His elder brother.');
    await this.walk(k3, b3.global_position.clone().add(V(0.8, 0, 0.2)));
    this.emote(b3, 'star');
    await this.say(b3, 'For Me? Little brother, you did all the running!', 'happy');
    await this.say(k3, "And You stood guard. That's the harder job.", 'smile');
    this.remember("A huge snake tried to swallow Nanda Baba - at a touch of Kṛṣṇa's foot it became a shining being freed from a curse. Later a thief tried to drive away the gopīs, and Kṛṣṇa gave his crest jewel to Balarāma.");
    await this.close_card();
  }
}
