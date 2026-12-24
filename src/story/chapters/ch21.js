// src/story/chapters/ch21.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.21 - The gopīs glorify the song of Kṛṣṇa's flute (Veṇu-gīta).
// Read: https://vedabase.io/en/library/sb/10/21/
import { Leela, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'The cows forgot to chew. The river forgot to flow. I forgot what I was doing - and that was the best part.',
};

export default class Ch21 extends Leela {
  async play() {
    await this.open_card('An autumn morning. Somewhere in the forest, a bamboo flute begins to play.');
    if (this.gopi()) {
      await this._at_home();
    } else {
      await this._in_pasture();
    }
    await this._evening();
  }

  // A gopī hears the flute from the village and the girls sing of it together.
  async _at_home() {
    await this.scene('vrindavan', { time: 'morning', music: 'flute_call', mood: 'warm' });
    const ga = this.actor('gopi_a', 'churn+0.6,0.4', { face: 1, state: 'churn' });
    const gb = this.actor('gopi_b', 'tulasi+1,0.2', { face: -1 });
    const gc = this.actor('gopi_c', 'neighbour+0,1', { face: -1, state: 'carry' });
    const p = this.me('courtyard+1.4,0.8');
    await this.cam('courtyard', 7.5, 0.01);
    await this.narrate('Kṛṣṇa has gone to the forest with Balarāma, the cowherd boys and the cows. The village is quiet, the work is waiting… and then, very faint, from far away - the flute.');
    this.sfx('chime', 0.5);
    this.fx('notes', 'path_east', { amount: 12 });
    await this.narrate('The churning stops. The water pot is set down. Nobody says why.');
    this.pose(ga, 'idle');
    await this.say(gb, 'Sakhī… do you hear it?', 'bliss');
    await this.say(ga, "I was going to say something about Him - and now I've forgotten what. Every time I start, He comes into my mind and my words run away.", 'bliss');
    const c = await this.ask(gb, '{name}, you tell us. What does He look like, out there right now?', [
      { text: 'A peacock feather on His head, blue flowers at His ears…', aff: { gopi: 1 }, reply: '…and a garland swinging, and His yellow cloth like gold. Yes. Yes.', reply_expr: 'bliss' },
      { text: 'Walking ahead of the cows, leaving little footprints.', aff: { cows: 1 }, reply: "Footprints the earth will treasure. I'd like to be the dust He walks on.", reply_expr: 'bliss' },
      { text: 'Like a dancer on a stage, with the boys all around Him.', aff: { sakha: 1 }, reply: 'And they sing His glories while He plays. Lucky, lucky boys.', reply_expr: 'smile' },
    ]);
    await this.walk(gc, 'courtyard+-1,0.6');
    this.pose(gc, 'idle');
    await this.say(gc, "And that flute - just a piece of bamboo! What did it do to deserve His lips? We'd give anything for that.", 'mischief');
    await this.say(ga, 'Its mother the river must be so proud - her lotuses standing up like hair on end. And the bamboo trees are weeping honey for joy.', 'happy');
    await this.narrate('The girls hold one another and take turns, each telling what the flute does to the world.');
    const spots = {
      cow: { at: 'cowshed+-1,1', label: 'Watch the cows', icon: 'aff_cows' },
      river: { at: 'riverside+0,2', label: 'Look toward the river', icon: 'lotus' },
      sky: { at: 'yard_right+2,0', label: 'Look at the sky', icon: 'sun' },
      hill: { at: 'path_west+2,0', label: 'Look toward Govardhana', icon: 'star' },
    };
    const lines = { cow: [gb, 'Look at the cows left behind in the shed - ears straight up, drinking the sound. The calves stand with milk still in their mouths, forgetting to swallow. Their eyes are full of tears.'], river: [ga, "Even the Yamunā has stopped. She's curled into whirlpools, holding out lotuses in her waves, trying to touch His feet."], sky: [gc, 'See that one small cloud? It followed Him all the way to the forest just to hold its shade over His head, sprinkling tiny drops like flowers.'], hill: [gb, 'And Govardhana gives Him everything - water, grass, caves, fruit. The hill is shivering with happiness, you can see the grass standing up.'] };
    await this.explore_all('Look where the flute is reaching', spots, async (id) => {
      const l = lines[id];
      await this.say(l[0], l[1], 'bliss');
    });
    const sing = await this.ask('', "Your sakhīs look at you. It's your turn to say something.", [
      { text: '"The birds sit with their eyes shut, like sages, listening."', aff: { forest: 1 }, prema: 1 },
      { text: '"Even the deer go to Him and just stare."', aff: { forest: 1 } },
      { text: "Say nothing. Just listen - you can't speak either.", aff: { gopi: 1 }, prema: 1 },
    ]);
    if (sing === 2) {
      await this.say(gc, "You see? She's gone. The flute has taken another one.", 'laugh');
    }
    await this.narrate('You try to hum the tune you heard. It is hard - it keeps changing, like water.');
    const r = await this.play_game('echo', { title: "Hum the flute's song", rounds: 3, start_len: 3 });
    await this.say(ga, "That's it - that's the call He plays for the cows! You've stolen it from the wind.", 'happy');
    await this.narrate('All morning they talk of nothing else, and the work somehow does itself.');
  }

  // A gopa is in the pasture and sees the world answer the flute.
  async _in_pasture() {
    await this.scene('pasture', { time: 'morning', music: 'flute_call', mood: 'warm' });
    const k = this.actor('krsna', 'kadamba+1.2,0.6', { face: 1, state: 'flute' });
    const b = this.actor('balarama', 'kadamba+2.6,1.2', { face: -1 });
    const sd = this.actor('sridama', 'meadow+1,1.2', { face: -1 });
    const cows = [];
    for (let i = 0; i < 4; i++) {
      cows.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `herd+${i * 2 - 3},${i % 2 * 2 - 1}`, { state: 'graze' }));
    }
    const calf = this.actor('calf', 'herd+-1,2.2', { state: 'graze' });
    const pk = this.actor('peacock', 'rock+0,0.8', { face: -1 });
    const p = this.me('meadow+2.6,2');
    await this.cam('meadow+-1,0', 9.0, 0.01);
    await this.narrate('Autumn in the forest: the lakes are clear and smell of lotuses, bees and birds hum in every bush. Kṛṣṇa leans against the kadamba, and lifts His flute to His lips.');
    this.fx('notes', k.head_position(), { amount: 20 });
    this.sfx('chime', 0.5);
    await this.narrate('And everything - everything - stops to listen.');
    for (const cw of cows) {
      this.pose(cw, 'idle');
      this.face(cw, k);
    }
    this.pose(calf, 'idle');
    this.face(calf, k);
    this.pose(pk, 'dance');
    this.sfx('peacock');
    await this.say(sd, '{name}, look at the herd!', 'surprised');
    const spots = {
      cows: { at: cows[1], label: 'Look at the cows', icon: 'aff_cows' },
      calf: { at: calf, label: 'Look at the calf', icon: 'aff_cows' },
      river: { at: 'riverbank+2,1', label: 'Look at the river', icon: 'lotus' },
      sky: { at: 'far_right+-1,2', label: 'Look up at the cloud', icon: 'sun' },
    };
    const lines = { cows: 'The cows have stopped chewing. Grass hangs from their mouths. Their ears point straight up, as if they were drinking the music through them.', calf: "The calf stands frozen at her mother's udder, milk still in her mouth. Her big eyes are wet, and she does not swallow.", river: "The river has stopped running. It turns in slow circles, pushing lotuses toward Kṛṣṇa's feet with its little waves.", sky: 'A single cloud has moved over Kṛṣṇa like an umbrella and drops a mist of tiny cool drops on Him - the way a friend fans a friend.' };
    await this.explore_all('See what the flute does', spots, async (id) => {
      await this.narrate(lines[id]);
    });
    await this.narrate('A family of deer steps out of the trees - the does and the bucks - and stands looking at Kṛṣṇa, not afraid at all. The birds sit in the branches with their eyes closed.');
    this.pose(k, 'idle');
    this.face(k, p);
    const c = await this.ask(k, '{name}! Why are you standing like a painted picture? Has the flute got you too?', [
      { text: "It's got everyone - even the river!", aff: { forest: 1 }, reply: 'The river is My friend. She always stops to say hello.', reply_expr: 'smile' },
      { text: 'Teach me to play like that!', aff: { sakha: 1 }, reply: "All right. But the secret isn't the fingers - it's who you're calling. Watch the lotus pads.", reply_expr: 'mischief' },
      { text: 'I wish I were that flute.', prema: 1, reply: "Ha! The flute is empty inside - that's why I can play it. Be empty of yourself, and see what happens.", reply_expr: 'calm' },
    ]);
    await this.say(k, 'Repeat after Me. If you get it right, the cows will come.', 'mischief');
    const r = await this.play_game('echo', { title: "Kṛṣṇa's flute lesson", rounds: 4, start_len: 3 });
    if ((r.score ?? 1.0) >= 0.5) {
      this.sfx('cow_moo');
      for (const cw of cows) {
        this.go(cw, p.global_position.clone().add(V(gd.randf_range(-2, 2), 0, gd.randf_range(-1, 1))));
      }
      await this.say(k, 'Look - they came to you! Even Dhavalī, who ignores everyone.', 'happy');
    } else {
      await this.say(k, 'The cows are… confused. But the crows liked it!', 'laugh');
    }
    await this.narrate('Then Govardhana Hill sends its gifts: cool water in the rocks, soft grass for the cows, a cave for shade, wild fruit for the boys. The trees are dripping sap, as if weeping for joy.');
    await this.say(b, 'Even the hill loves Him. Look how it gives - like a devotee.', 'smile');
  }

  // Both paths meet at dusk, when the herd comes home.
  async _evening() {
    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    const k = this.actor('krsna', 'gate+-1,0', { face: -1, state: 'flute' });
    const b = this.actor('balarama', 'gate+0.2,0.9', { face: -1 });
    const sd = this.actor('sridama', 'gate+1.2,-0.4', { face: -1 });
    const ga = this.actor('gopi_a', 'yard_right+-0.6,-0.4', { face: 1 });
    const gb = this.actor('gopi_b', 'yard_right+-1.6,0.4', { face: 1 });
    for (let i = 0; i < 3; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `pen_gate+${i * 2 - 2},${-1}`, { face: -1 });
    }
    const p = this.me(this.gopi() ? 'yard_right+1.4,0.8' : 'gate+-0.4,-0.9');
    await this.cam('yard_right+3,0', 9.0, 0.01);
    this.fx('dust', 'gate', { amount: 30 });
    this.sfx('cow_bell');
    await this.narrate('At dusk the herd comes home in a cloud of golden dust. The flute is still playing.');
    this.emote(ga, 'love');
    await this.say(ga, 'Lucky are the eyes that see this. What else are eyes for?', 'bliss');
    this.pose(k, 'idle');
    await this.walk(k, p.global_position.clone().add(V(1.0, 0, 0.3)));
    this.face(k, p);
    this.face(p, k);
    if (this.gopi()) {
      await this.say(k, '{name}! I heard someone in the village was humming My cow-call all morning. The wind told Me.', 'mischief');
    } else {
      await this.say(k, "{name}, you followed every note today. Your ears were as tall as Dhavalī's.", 'mischief');
    }
    await this.narrate('From His waistband He pulls out a little bamboo flute - rough, uneven, still smelling of the forest.');
    const c = await this.ask(k, 'I cut it this afternoon from the bamboo by the river. It mostly squeaks. Will you take it?', [
      { text: "I'll keep it forever.", prema: 1, reply: "Then whenever you blow it, I'll hear. Even if I'm very far away.", reply_expr: 'calm' },
      { text: 'Only if You teach me to play it properly!', aff: { sakha: 1 }, reply: "Deal. Lesson one: don't blow so hard you scare the calves.", reply_expr: 'laugh' },
      { text: 'Will it ever sound like Yours?', aff: { forest: 1 }, reply: "No flute sounds like Mine. But yours will sound like you - and I'll know it anywhere.", reply_expr: 'smile' },
    ]);
    this.keepsake('flute');
    this.set_flag('has_flute_from_krsna');
    this.sfx('chime');
    this.fx('sparkle', p.head_position(), { amount: 20 });
    await this.narrate('You put it to your lips. It squeaks. Kṛṣṇa laughs so hard He has to lean on Balarāma, and somewhere in the pen a calf moos back.');
    this.remember('The flute made the cows forget to chew and the river forget to flow. That evening Kṛṣṇa gave me a little bamboo flute of my own. It mostly squeaks.');
    await this.close_card();
  }
}
