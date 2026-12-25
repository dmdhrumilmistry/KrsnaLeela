// src/story/chapters/ch22.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.22 - Kṛṣṇa steals the garments of the unmarried gopīs; the trees'
// generosity. Told with modesty: only heads above water, and the weight of the
// scene is on the gopīs' surrender and Kṛṣṇa's promise.
// Read: https://vedabase.io/en/library/sb/10/22/
import { Leela, Game } from '../leela.js';

export const INFO = {
  remembrance: 'A whole winter month of cold dawns and plain rice, for one promise from a boy in a kadamba tree.',
};

export default class Ch22 extends Leela {
  async play() {
    await this.open_card('Mārgaśīrṣa, the first month of winter. Before sunrise, a line of girls walks to the river, singing.');
    if (this.gopi()) {
      await this._vow_gopi();
    } else {
      await this._vow_gopa();
    }
    await this._trees();
  }

  // ---------------------------------------------------------------------------
  // The gopī keeps the vow with her friends.
  async _vow_gopi() {
    await this.scene('yamuna', { time: 'dawn', music: 'vraja_morning', mood: 'teal' });
    const ga = this.actor('gopi_a', 'bank+-1.2,1.0', { face: 1 });
    const gb = this.actor('gopi_b', 'bank+0.2,1.4', { face: -1 });
    const gc = this.actor('gopi_c', 'bank+1.4,0.8', { face: -1 });
    const p = this.me('bank+-0.4,2.4');
    await this.cam('bank+0,1', 7.5, 0.01);
    await this.narrate("For this whole month the unmarried girls of Vraja keep a vow. They eat only plain rice and dal cooked without spices. Every morning before sunrise they take each other's hands, call each other by name, and walk to the Yamunā singing about Kṛṣṇa.");
    await this.say(ga, "{name}, come - hold my hand, it's freezing! Sing loud and you won't feel it.", 'happy');
    const r = await this.play_game('rhythm', { title: 'Singing to the river', hint: 'Keep the dawn song steady as you walk.', music: 'kirtan', beats: 16, icon: 'music', lanes: 1 });
    await this.narrate("On the riverbank they shape a little goddess out of wet sand - Kātyāyanī, the Lord's own energy, whom the elders also call Durgā.");
    await this.say(gb, 'You make her face, {name}. You have the steadiest hands.', 'smile');
    await this.play_game('trace', { title: 'Shape the goddess from river sand', shape: 'lotus' });
    await this.say(gc, 'Now flowers - fresh ones, with the dew still on them.', 'smile');
    await this.play_game('gather', { label: 'flower', icon: 'item_flower', count: 4, objective: 'Gather flowers for Kātyāyanī', spots: ['kadamba+1,1.2', 'left+3,0', 'ghat+1,1.6', 'right+-3,0.4'] });
    this.item('flower', 1);
    await this.narrate('They offer sandalwood, lamps, fruit, fresh leaves, incense and garlands. Then each girl joins her palms and whispers the same prayer.');
    await this.say(ga, 'Mother Kātyāyanī, please - make the son of Nanda my husband.', 'bliss', { name: 'The gopīs' });
    const pr = await this.ask('', 'It is your turn to pray.', [
      { text: '"Mother, give me Nanda\'s son. Nothing else."', prema: 1, aff: { gopi: 1 } },
      { text: '"Let me serve Him every day of my life."', prema: 1 },
      { text: 'Pray silently, eyes closed, thinking only of Him.', aff: { gopi: 1 }, prema: 1 },
    ]);
    this.set_flag('katyayani_vow');
    await this.caption('Thirty cold dawns. Thirty plain meals. One prayer.', 3.0);

    // The last day
    await this.scene('yamuna', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    const heads = [];
    const xs = [-1.6, -0.2, 1.2, 2.6];
    const rigs = ['gopi_a', 'gopi_b', 'gopi_c', Game.player_rig()];
    for (let i = 0; i < 4; i++) {
      const f = this.actor(rigs[i], this.stage.local(xs[i], 0, -3.2 - i % 2 * 0.5), { snap: false, face: -1 });
      this._sink(f);
      heads.push(f);
    }
    this.player = heads[3];
    this.player.display_name = this.pname();
    await this.cam(this.stage.local(-1.0, 1.2, -2.0), 9.5, 0.01);
    this.fx('splash', this.stage.local(0.5, -0.2, -3.2), { amount: 20 });
    this.sfx('splash');
    await this.narrate('On the last morning of the vow the girls leave their clothes folded on the bank, as always, and play in the river, splashing and singing about Kṛṣṇa.');
    const k = this.actor('krsna', this.stage.local(-4.2, 2.8, -0.6), { snap: false, state: 'sit', face: 1 });  // on a low branch of the kadamba
    k.set_alpha(0.0);
    await this.appear(k, 0.6);
    this.sfx('laugh_child');
    await this.narrate('Then someone laughs from above. Up in the kadamba tree sits Kṛṣṇa - and over His shoulder, every one of their clothes.');
    const hg = heads[0];
    await this.say(hg, 'Kṛṣṇa!', 'surprised');
    await this.say(k, "Good morning! You all look so tired from your vow. I'm not joking - come and take your clothes. One at a time, or all together, as you like.", 'mischief');
    await this.narrate('The girls burst into giggles - and stay exactly where they are, up to their necks in the cold water, shivering.');
    const reply = await this.ask('', 'What do you call out to Him?', [
      { text: '"Dear son of Nanda, we\'re freezing! Please give them back!"', aff: { gopi: 1 } },
      { text: '"We are Your servants. We\'ll do whatever You say."', prema: 2 },
      { text: '"Give them back or we\'ll tell the king!"', aff: { elders: 1 } },
    ]);
    if (reply === 2) {
      await this.say(k, "The king? Go ahead! I'm not afraid of any king.", 'laugh');
    } else {
      await this.say(k, 'My servants? Then do as I say.', 'smile');
    }
    await this.say(k, "If you really are Mine, come with a smile and each take her own. Otherwise - I'll just keep them.", 'mischief');
    await this.narrate('This is His test. Not of their bodies - of their hearts: will they give up everything, even their shyness, for Him?');
    await this.cam(this.stage.local(-4.5, 6.5, -3.0), 9.0, 1.4);  // look up at the tree and sky, away from the water
    await this.caption('They did as He asked.', 2.5);
    await this.narrate('Kṛṣṇa told them gently that bathing unclothed during a sacred vow was a small fault toward the gods; to set it right, they should bow with joined palms raised above their heads. They bowed, and He gave each girl back her cloth, pleased with their simple love.');

    // The promise
    await this.scene('yamuna', { time: 'morning', music: 'flute_call', mood: 'gold' });
    const k2 = this.actor('krsna', 'kadamba+1,0.6', { face: 1 });
    const g1 = this.actor('gopi_a', 'bank+1,0.6', { face: -1 });
    const g2 = this.actor('gopi_b', 'bank+2,1.2', { face: -1 });
    const g3 = this.actor('gopi_c', 'bank+0.4,1.6', { face: -1 });
    const p2 = this.me('bank+1.6,2.2');
    this.face(p2, k2);
    await this.cam('bank+0,1', 7.0, 0.01);
    await this.narrate('Dressed again, the girls still do not leave. They stand on the bank, looking at Him shyly, unable to go.');
    await this.say(k2, 'I know why you worshiped Kātyāyanī all month. I know what you prayed for.', 'calm');
    await this.say(k2, "A heart given to Me can never be lost to anything smaller - the way roasted grain can never sprout again. Go home now. Your wish is granted. When autumn comes, you'll spend the nights with Me.", 'smile');
    this.fx('sparkle', k2.head_position(), { amount: 30 });
    this.sfx('chime');
    const c = await this.ask(k2, "{name}, you made the goddess's face. Was the month very hard?", [
      { text: 'Every dawn was cold. Every dawn was worth it.', prema: 1, reply: 'I felt each one. I was counting them too.', reply_expr: 'calm' },
      { text: 'Not hard at all - we sang the whole way.', aff: { gopi: 1 }, reply: 'I know. I heard you every morning from My bed. Mother had to tell Me to stop humming.', reply_expr: 'mischief' },
      { text: 'Will autumn really come?', prema: 1, reply: 'Autumn always comes. And I keep My promises.', reply_expr: 'smile' },
    ]);
    await this.narrate('The girls walk home slowly, glancing back at every step, thinking of nothing but His feet.');
  }

  _sink(f) {
    // Only heads above the water.
    const pos = f.global_position;
    pos.y = -0.35 - f.height_m() * 0.7;
    f.global_position = pos;
  }

  // ---------------------------------------------------------------------------
  // The gopa helps the girls and keeps the cows while the vow ends.
  async _vow_gopa() {
    await this.scene('vrindavan', { time: 'dawn', music: 'vraja_morning', mood: 'teal' });
    const ga = this.actor('gopi_a', 'yard_left+1,0', { face: 1 });
    const gb = this.actor('gopi_b', 'yard_left+2,0.6', { face: 1 });
    const gc = this.actor('gopi_c', 'yard_left+0,0.8', { face: 1 });
    let p = this.me('door+1.6,1.4');
    await this.cam('courtyard+-2,0.5', 8.0, 0.01);
    await this.narrate('All this month you have woken in the dark to the same sound: the unmarried girls of the village walking hand in hand to the Yamunā, calling each other by name, singing about Kṛṣṇa.');
    await this.narrate('They are keeping a vow to the goddess Kātyāyanī: plain unspiced rice and dal, a bath in the icy river before sunrise, and worship of a little goddess shaped from sand.');
    await this.walk(p, 'yard_left+2,1.8');
    await this.say(gb, "{name}! You're up. Will you help us? We need fresh flowers before the sun is up - the ones with dew still on them.", 'smile');
    const h = await this.ask('', '', [
      { text: 'Of course! I know where the best jasmine grows.', aff: { gopi: 1 } },
      { text: 'What are you praying for, anyway?', aff: { elders: 1 } },
    ]);
    if (h === 1) {
      await this.say(ga, "That's between us and the goddess. …All right - we're praying for the son of Nanda. Now go, before you make us blush!", 'mischief');
    }
    await this.play_game('gather', { label: 'flower', icon: 'item_flower', count: 4, objective: "Gather dewy flowers for the girls' worship", spots: ['tulasi+0.6,0.8', 'neighbour+1,1', 'twin_trees+-1,0', 'path_west+2,0'] });
    await this.say(gc, 'Thank you, little brother of Vraja. The goddess will smile on you too.', 'happy');
    await this.narrate('Every morning for thirty mornings you bring them flowers. Every morning you hear them singing all the way down to the river.');
    await this.caption('The last day of the month.', 2.5);

    await this.scene('pasture', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    const k = this.actor('krsna', 'meadow+-1,0.4', { face: 1 });
    const sd = this.actor('sridama', 'meadow+1.6,1', { face: -1 });
    for (let i = 0; i < 4; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `herd+${i * 2 - 2},${i % 2 * 2 - 1}`, { state: 'graze' });
    }
    this.actor('calf', 'herd+0,2', { state: 'graze' });
    p = this.me('meadow+0.4,1.8');
    this.face(p, k);
    await this.cam('meadow', 8.0, 0.01);
    await this.say(k, "{name}, today the girls' vow ends. I have a promise to keep down at the river.", 'mischief');
    await this.say(k, 'Will you stay here and mind the herd? Some things belong only to the ones who asked for them.', 'calm');
    const c = await this.ask(k, '', [
      { text: "Go - I'll keep every cow right here.", aff: { cows: 1 }, prema: 1, reply: 'I knew I could trust you. Not one tail out of place!', reply_expr: 'happy' },
      { text: "Can't I come?", aff: { sakha: 1 }, reply: "Not this time. This is the girls' day. You'll have plenty of your own, I promise.", reply_expr: 'smile' },
    ]);
    await this.walk(k, 'path_west', true);
    this.remove(k);
    await this.narrate("You sit with the herd. Far off, from the direction of the river, you hear splashing - then laughter - then the girls' voices calling out, half scolding, half delighted.");
    const w = await this.ask('', 'The calves are restless at the noise.', [
      { text: 'Play your flute to calm them.', aff: { cows: 1 } },
      { text: 'Count the cows, twice, to be sure.', aff: { cows: 1 } },
      { text: 'Lie in the grass and wonder what He promised.', prema: 1 },
    ]);
    if (w === 0 && this.flag('has_flute_from_krsna')) {
      await this.narrate('You blow the little bamboo flute He gave you. It squeaks. The calves, used to this by now, settle down.');
    }
    await this.play_game('count', { animal: 'cow', total: 6, question: 'How many cows came past the rock?' });
    await this.narrate('Later, the girls come up the path from the river, walking slowly, looking back at every step. Their faces are shining as if the sun had risen inside them.');
    const g1 = this.actor('gopi_b', 'path_west+1,0', { face: 1 });
    await this.walk(g1, 'meadow+-1.2,1.4');
    this.face(g1, p);
    await this.say(g1, '{name}… the vow is finished. He knew what we prayed for, all along. And He promised - when autumn comes.', 'bliss');
    await this.walk(g1, 'path_east');
    this.remove(g1);
    const k2 = this.actor('krsna', 'path_west', { face: 1 });
    await this.walk(k2, 'meadow+-0.6,1.2');
    this.face(k2, p);
    await this.say(k2, "Every cow still here? You're a better cowherd than Me. Today, that's true.", 'smile');
  }

  // ---------------------------------------------------------------------------
  // Later in the summer: the boys rest under a tree and Kṛṣṇa praises the trees.
  async _trees() {
    await this.caption('Some time later, on a hot day far from the village…', 2.6);
    await this.scene('forest', { time: 'noon', music: 'forest', mood: 'warm', seed: 111 });
    const k = this.actor('krsna', 'clearing+-0.6,-0.6', { face: 1, state: 'idle' });
    const b = this.actor('balarama', 'clearing+-1.8,-0.8', { face: 1, state: 'sit' });
    const sd = this.actor('sridama', 'clearing+1.2,0', { face: -1, state: 'sit' });
    const sb = this.actor('subala', 'clearing+1.8,-1', { face: -1, state: 'sit' });
    const st = this.actor('stoka', 'clearing+0.6,1', { face: -1, state: 'sit' });
    const p = this.me('clearing+-1.2,1.2');
    if (!this.gopi()) {
      this.pose(p, 'sit');
    }
    await this.cam('clearing', 7.0, 0.01);
    if (this.gopi()) {
      await this.narrate('You have come out to the far pasture with a water jar for the boys. The sun is fierce; they have all crowded into the shade of one big spreading tree.');
    } else {
      await this.narrate('The boys have taken the cows far from Vṛndāvana. The sun is fierce; they all crowd into the shade of one great spreading tree.');
    }
    await this.say(k, 'Stoka-kṛṣṇa, Aṁśu, Śrīdāmā, Subala, Arjuna, Viśāla, Vṛṣabha, Ojasvī, Devaprastha, Varūthapa - look up! Look at this tree.', 'smile');
    await this.say(k, 'Wind, rain, heat and frost - it bears them all, and still it shelters us. Its leaves, flowers, fruit, shade, roots, bark, wood, sap, even its ash - all of it is for others. No one who comes to a tree goes away empty-handed.', 'calm');
    await this.say(k, "That's a life worth living. Whatever we have - our breath, our wealth, our cleverness, our words - should be for the good of others.", 'calm');
    const c = await this.ask(k, '{name}, if you were a tree, what would you give?', [
      { text: 'Shade - for tired cowherds.', aff: { sakha: 1 }, reply: "Then I'll always nap under you.", reply_expr: 'happy' },
      { text: 'Fruit - sweet ones, for everybody.', aff: { forest: 1 }, reply: "And I'd steal the first one, of course.", reply_expr: 'mischief' },
      { text: 'Flowers - for Your garland.', aff: { gopi: 1 }, prema: 1, reply: "Then I'd wear you every day.", reply_expr: 'smile' },
      { text: 'Wood - even if it meant being cut.', prema: 1, reply: "That's the hardest gift. Only a real friend gives that one.", reply_expr: 'calm' },
    ]);
    await this.quiz(k, 'So - who does a tree turn away?', ['Thieves', 'No one', "People who don't say thank you"], 1, 'No one! Not even the woodcutter. Be like that.', 'No one at all! A tree even shades the woodcutter. Be like that.');
    await this.narrate('Then they drive the cows down to the Yamunā, let them drink the sweet clear water, and drink too. And then - all at once - every boy remembers how hungry he is.');
    await this.say(st, "Kṛṣṇa… Balarāma… we're STARVING.", 'sad');
    await this.say(k, 'Starving? Hm. I have an idea…', 'mischief');
    this.remember(this.g("Thirty mornings I picked flowers for the girls' vow, then kept the herd while Kṛṣṇa kept His promise at the river.", 'Thirty cold dawns at the river, praying to Kātyāyanī - and Kṛṣṇa in the kadamba tree, promising us the autumn.'));
    await this.close_card();
  }
}
