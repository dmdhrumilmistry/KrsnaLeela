// src/story/chapters/ch19.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.19 - Swallowing the forest fire (Muñjāṭavī).
// Read: https://vedabase.io/en/library/sb/10/19/
import { Leela, C, V } from '../leela.js';

export const INFO = {
  remembrance: 'Fire on every side, and He said only: close your eyes.',
};
const COW_NAMES = ['Dhavalī', 'Gaṅgā', 'Piśaṅgī', 'Haṁsī', 'Kālindī'];

export default class Ch19 extends Leela {
  async play() {
    await this.open_card('The cows have wandered off. Somewhere beyond the reeds, smoke is rising.');
    await this.scene('pasture', { time: 'noon', music: 'vraja_day', mood: 'warm' });
    const k = this.actor('krsna', 'meadow+-1,0', { face: 1 });
    const b = this.actor('balarama', 'meadow+0.6,-0.8', { face: 1 });
    const sd = this.actor('sridama', 'meadow+2,0.6', { face: -1, state: 'laugh' });
    const st = this.actor('stoka', 'meadow+1.4,1.6', { face: -1 });
    let p = this.me('meadow+-2.4,1.4');
    this.face(p, k);
    await this.cam('meadow', 8.5, 0.01);
    await this.narrate("The boys have been playing so hard - wrestling, racing, retelling how Balarāma's fist felled Pralamba - that nobody has looked at the herd for a long time.");
    await this.say(st, "Again! Do the part where the demon's knees go wobbly!", 'laugh');
    this.pose(sd, 'idle');
    await this.wait(0.3);
    this.expr(b, 'worried');
    await this.say(b, 'Kṛṣṇa. Listen. Where are the cow bells?', 'worried');
    await this.narrate('Silence. Only cicadas. The meadow where the cows were grazing is empty.');
    this.sfx('gasp');
    await this.say(k, 'We forgot them. Our cows - hungry and alone, and we forgot them.', 'sad');
    const c = await this.ask(k, '{name}, you know the cows best. Which way would they go?', [
      { text: 'Toward fresh grass, deeper into the forest.', aff: { cows: 1 }, prema: 1, reply: 'Yes - a hungry cow follows her nose. Come!', reply_expr: 'calm' },
      { text: 'Down to the river to drink.', aff: { forest: 1 }, reply: 'Maybe… but look, the hoofprints go the other way.', reply_expr: 'calm' },
      { text: 'Home to Vraja.', aff: { elders: 1 }, reply: "They'd never go home without us. They're more loyal than that.", reply_expr: 'smile' },
    ]);

    // Tracking
    await this.narrate('The boys follow the trail: hoofprints in the soft earth, grass bitten short, stems trampled flat.');
    const t = await this.play_game('trace', { title: 'Follow the hoofprints', shape: 'footprints' });
    await this.say(sd, 'Here - and here! The grass is torn fresh. They went into the reeds.', 'worried');
    await this.scene('forest', { time: 'afternoon', music: 'forest', mood: 'warm', seed: 103 });
    const k2 = this.actor('krsna', 'clearing+-1,0.4', { face: 1 });
    const b2 = this.actor('balarama', 'clearing+-2.2,-0.2', { face: 1 });
    const sd2 = this.actor('sridama', 'clearing+-3,0.9', { face: 1 });
    const st2 = this.actor('stoka', 'clearing+-3.6,-0.4', { face: 1 });
    p = this.me('clearing+-1.8,1.6');
    const cows = [];
    for (let i = 0; i < 5; i++) {
      cows.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `right+${-i * 2},${i % 3 - 1}`, { face: -1, state: 'idle' }));
    }
    const calf = this.actor('calf', 'back+5,0.5', { face: -1 });
    await this.cam('clearing+2,0', 9.0, 0.01);
    await this.narrate('In Muñjāṭavī, a forest of tall sharp reeds, they find the herd - goats and buffalo too - lost, thirsty, crying out in the heat.');
    this.sfx('cow_moo');
    await this.say(k2, "There you are, My dears! Don't cry. Come - let Me call you each by name.", 'smile');
    this.pose(k2, 'wave');
    await this.narrate("Kṛṣṇa's voice rolls out like a cloud rumbling. And every cow lifts her head at her own name, and answers.");
    for (let i = 0; i < 3; i++) {
      this.sfx('cow_moo', 0.7 + i * 0.1);
      this.emote(cows[i], 'love');
      await this.wait(0.4);
    }
    const ok = await this.quiz(k2, "{name}, that white one with the soft eyes - what's her name?", COW_NAMES, 0, "Dhavalī! You remembered. She's lowing for you now.", "Ha - that's Dhavalī! Call her once and she'll never forget your voice.");
    await this.narrate('But one calf is still missing - the small one with the bell who always wanders.');
    const r = await this.play_game('herd', { animal: 'calf', count: 1, pen: 'clearing+-1,0.5', objective: 'Lead the stray calf back to the herd' });
    this.walk(calf, 'clearing+0.5,1.0');
    this.sfx('cow_bell');
    await this.say(st2, '{name} found her! Listen to that bell!', 'happy');
    await this.narrate('The calf presses her wet nose into your hand. The little brass bell around her neck has come loose.');
    this.keepsake('bell');

    // The fire
    this.music('danger');
    this.sfx('whoosh');
    this.ambience('wind_loop', true);
    this.ambience('fire_loop', true);
    this.mood('fire');
    await this.narrate('Then the wind changes. A hot gust - then a roar. On every side of the reed forest, fire rises: the wind drives it on like a charioteer, scattering sparks over everything.');
    const fires = [];
    for (const at of ['left+3,0', 'right+-3,0', 'back+-3,0', 'back+4,0', 'front+-6,0', 'front+6,0']) {
      fires.push(this.fx('fire', at, { amount: 40, radius: 2.0 }));
    }
    fires.push(this.fx('smoke', 'back', { amount: 30 }));
    this.shake(0.2);
    for (const cw of cows) {
      this.pose(cw, 'run');
      this.walk(cw, cw.global_position.clone().lerp(k2.global_position, 0.6));
    }
    await this.play_game('dodge', { hazard: 'embers', seconds: 10.0, density: 0.5 });
    for (const cw of cows) {
      this.pose(cw, 'idle');
    }
    this.walk_all([[p, 'clearing+-1.6,1.2'], [sd2, 'clearing+-2.6,0.6'], [st2, 'clearing+-2.0,-0.3']], true);
    this.pose(st2, 'scared');
    await this.narrate('Cows, buffalo and boys crowd together around Kṛṣṇa and Balarāma, the way people afraid of death run to the Lord.');
    await this.say(sd2, "Kṛṣṇa! Balarāma, whose strength never fails! We are Your friends - don't let us burn!", 'cry');
    const pr = await this.ask('', 'The flames lean closer. What do you cry out?', [
      { text: '"Kṛṣṇa, we are Yours. Save us!"', prema: 1 },
      { text: '"Save the cows first!"', aff: { cows: 2 } },
      { text: 'Say nothing - just hold His hand.', aff: { sakha: 1 }, prema: 1 },
    ]);
    if (pr === 2) {
      await this.walk(p, k2.global_position.clone().add(V(-0.6, 0, 0.5)));
    }
    this.face(k2, p);
    await this.say(k2, "Don't be afraid. Close your eyes - all of you. Close them tight.", 'calm');
    const peek = await this.ask('', 'Everyone squeezes their eyes shut…', [
      { text: 'Close your eyes and trust Him.', prema: 1 },
      { text: 'Peek, just a little.', aff: { forest: 1 } },
    ]);
    this.set_flag('peeked_at_fire', peek === 1);
    for (const f of [p, sd2, st2]) {
      this.pose(f, 'pray');
    }
    if (peek === 1) {
      await this.narrate('Through your lashes you see Kṛṣṇa open His mouth - and the whole fire, every flame of it, flows into Him like a river into the sea. Then the light is too bright to look at.');
      this.flash(C(1, 0.8, 0.5));
      await this.wait(0.3);
    } else {
      await this.narrate('Behind your eyelids the world is orange, then red, then - suddenly - cool and green. The roar is gone. There is only a breeze, and a cow chewing.');
    }
    this.flash(C(1, 0.95, 0.85));
    for (const f of fires) {
      this.stop(f);
    }
    this.ambience('fire_loop', false);
    this.ambience('wind_loop', false);

    // Back at the Bhāṇḍīra tree
    await this.scene('pasture', { time: 'afternoon', music: 'vraja_day', mood: 'gold' });
    const k3 = this.actor('krsna', 'kadamba+1,1', { face: 1 });
    const b3 = this.actor('balarama', 'kadamba+2.4,0.4', { face: -1 });
    const sd3 = this.actor('sridama', 'kadamba+3,1.6', { face: -1 });
    const st3 = this.actor('stoka', 'kadamba+2,2.2', { face: -1 });
    for (let i = 0; i < 5; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `herd+${i * 2 - 4},${i % 2 * 2 - 1}`, { state: 'graze' });
    }
    this.actor('calf', 'herd+-1,2', { state: 'graze' });
    p = this.me('kadamba+0,2.2');
    this.face(p, k3);
    await this.cam('kadamba+1.5,1', 8.0, 0.01);
    await this.narrate('They open their eyes under the great Bhāṇḍīra banyan, back in the meadow, every cow grazing peacefully. Not a hair is singed.');
    await this.say(st3, 'How… how did we get here?', 'surprised');
    await this.say(sd3, 'He must be a demigod. No ordinary boy could do that!', 'surprised');
    this.expr(k3, 'mischief');
    const a = await this.ask(k3, '{name}, what do you think? Am I a demigod?', [
      { text: "You're my friend. That's bigger.", aff: { sakha: 1 }, prema: 1, reply: "Good answer. Demigods don't get to wrestle with you.", reply_expr: 'happy' },
      { text: 'Maybe even greater than one.', prema: 1, reply: 'Shh. If you say that too loudly, Mother will make Me wear a protective amulet again.', reply_expr: 'mischief' },
      { text: "You're the boy who forgot the cows!", aff: { cows: 1 }, reply: "…Fair. I won't forget them again. Will you remind Me?", reply_expr: 'sad' },
    ]);
    if (peek === 1) {
      await this.think("I saw something I can't explain. Maybe I'll never tell anyone.");
    }
    await this.say(k3, "Come. Evening's coming - let's take them home.", 'smile');

    // Homecoming
    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    const k4 = this.actor('krsna', 'gate+-1,0', { face: -1, state: 'flute' });
    this.actor('balarama', 'gate+0.4,0.8', { face: -1 });
    const ga = this.actor('gopi_a', 'yard_right', { face: 1 });
    const gb = this.actor('gopi_b', 'yard_right+-1.2,-0.6', { face: 1 });
    const y = this.actor('yasoda', 'courtyard', { face: 1 });
    p = this.me('gate+0.6,-0.8');
    await this.cam('yard_right+3,0', 9.0, 0.01);
    this.fx('dust', 'gate', { amount: 30 });
    this.sfx('cow_bell');
    await this.narrate('In the late afternoon Kṛṣṇa turns the herd toward home, playing His flute, the boys singing behind Him through the golden dust.');
    await this.narrate('The young gopīs have been waiting at their doors. For them, every moment He is away feels like a hundred ages.');
    this.emote(ga, 'love');
    this.emote(gb, 'love');
    await this.say(ga, "He's back! Look - the dust on His hair, the feather crooked…", 'bliss');
    this.walk(y, 'yard_right+1.5,0.5');
    const tell = await this.ask(y, '{name}! Your face is all smudged. Was it a quiet day?', [
      { text: 'Tell her everything about the fire.', aff: { elders: 1 }, reply: 'Fire?! …And He swallowed it? Oh, my Gopāla, what stories you children tell.', reply_expr: 'surprised' },
      { text: '"Very quiet, Mother Yaśodā." (Kṛṣṇa winks at you.)', aff: { sakha: 1 }, reply: "Hmm. Quiet days don't make smudges like that.", reply_expr: 'mischief' },
    ]);
    this.pose(k4, 'idle');
    this.emote(k4, 'love');
    this.remember('The reeds were burning on every side. Kṛṣṇa said, "Close your eyes." When I opened them, we were home under the banyan, and the little calf\'s bell was in my hand.');
    await this.close_card();
  }
}
