// src/story/chapters/ch17.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.17 - The History of Kāliya.
// Read: https://vedabase.io/en/library/sb/10/17/
// The reunion on the bank; Kṛṣṇa tells why Garuḍa could never enter the lake;
// the whole village sleeps by the river and wakes inside a forest fire.
import { Leela, C } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'We slept on the riverbank with Him beside us. At midnight the forest burned all around us - and He drank the fire like a cup of water.',
};

export default class Ch17 extends Leela {
  async play() {
    await this.open_card('Kṛṣṇa walks out of the clear water, hung with garlands and jewels. That night all Vraja sleeps on the riverbank - and the forest catches fire.');
    await this.scene('kaliya', { time: 'afternoon', music: 'victory', mood: 'gold', poison: 0.0 });
    let k = this.actor('krsna', 'bank+0,0.4', { face: 1 });
    k.set_glow(true, C(0.7, 0.8, 1.0));
    let y = this.actor('yasoda', 'bank+-1.6,0.8', { face: 1 });
    const ro = this.actor('rohini', 'bank+-2.6,1.2', { face: 1 });
    let n = this.actor('nanda', 'bank+1.6,0.6', { face: -1 });
    let b = this.actor('balarama', 'bank+2.6,1.2', { face: -1 });
    let sri = this.actor('sridama', 'bank+3.4,0.4', { face: -1 });
    this.actor('cow', 'right+-2,0.4', { state: 'idle' });
    this.actor('gopi_a', 'bank+-3.4,0.4', { face: 1 });
    let p = this.me('bank+0.8,2.2', { face: -1 });
    await this.cam('bank', 8.0, 0.01);
    await this.narrate("Kṛṣṇa walks up out of the river wearing Kāliya's gifts - fine cloth, jewels, gold, the lotus garland. And the people of Vraja stand up all at once, like someone who has fainted coming back to life.");
    this.fx('leaves', 'kadamba', { amount: 40, color: C(0.5, 0.8, 0.4) });
    await this.narrate('Even the scorched trees on the bank seem to turn green again.');
    this.pose(y, 'hug');
    this.pose(k, 'hug');
    await this.say(y, 'My child… my child…', 'cry');
    await this.wait(0.6);
    this.pose(y, 'idle');
    this.pose(k, 'idle');
    this.pose(b, 'hug');
    await this.narrate('Yaśodā, Rohiṇī, Nanda - everyone wants to hold Him. Balarāma pulls Him onto His lap and just looks at Him, laughing. The cows lick His hands.');
    this.pose(b, 'idle');
    const pr = this.actor('brahmana', 'bank+4.4,1.4', { face: -1 });
    await this.say(pr, 'Nanda, your son was in the grip of Kāliya and providence has returned Him to you. Give in charity, so He stays safe always.', 'calm');
    await this.say(n, 'Cows! Gold! Whatever you wish!', 'bliss');
    await this.narrate('Everyone is too tired, too hungry and too happy to walk home. So the whole village - people and cows together - decides to spend the night right here, on the bank of the Kālindī.');

    // --- the history, told by Kṛṣṇa
    await this.scene('kaliya', { time: 'dusk', music: 'story', mood: 'warm', poison: 0.0 });
    k = this.actor('krsna', 'bank+0,0.6', { state: 'sit', face: 1 });
    sri = this.actor('sridama', 'bank+-1.4,1.2', { state: 'sit', face: 1 });
    let sub = this.actor('subala', 'bank+1.4,1.2', { state: 'sit', face: -1 });
    p = this.me('bank+0.6,2', { state: 'sit', face: -1 });
    await this.cam('bank', 6.5, 0.01);
    const c = await this.ask('', "The sky turns orange. You've been wondering about something all afternoon.", [
      { text: '"Kṛṣṇa - why did Kāliya hide in this lake?"', aff: { sakha: 1 } },
      { text: '"Why is Kāliya safe from Garuḍa now?"', prema: 1 },
    ]);
    await this.say(k, "Ah! That's a story. Come closer - Subala, stop poking Śrīdāmā.", 'mischief');

    await this.scene('yamuna', { vision: true, time: 'afternoon', music: 'story', mood: 'teal' });
    const ka = this.actor('kaliya', 'shallows', { face: 1, scale: 1.6 });
    const ga = this.actor('garuda', 'bank+-2,0.4', { name: 'Garuḍa', face: 1, scale: 1.3 });

    await this.cam('bank', 8.0, 0.01);
    await this.narrate('Far out in the sea is the island of Ramaṇaka, where the serpents live. Once a month, every serpent family left an offering under a certain tree for Garuḍa, the great eagle who carries Lord Viṣṇu - so that he would leave them alone.');
    await this.narrate("But Kāliya, proud son of Kadru, ate Garuḍa's offering himself. All of it.");
    await this.walk(ga, 'bank+0.6,0.2', true);
    this.pose(ka, 'attack');
    await this.narrate('Garuḍa came at him like a storm. Kāliya raised his hundred hoods and bit him with poisoned fangs - and Garuḍa struck him with one sweep of his golden left wing.');
    this.sfx('whoosh');
    this.flash(C(1, 0.9, 0.5));
    this.shake(0.5);
    this.pose(ka, 'defeated');
    await this.narrate('Kāliya fled across the world and hid in this very lake - the one place Garuḍa could never come.');
    this.remove(ka);
    const sm = this.actor('brahmana', 'shallows+0,0.4', { name: 'Saubhari Muni', face: 1, state: 'pray' });
    await this.narrate('Long before, the sage Saubhari used to sit meditating in this water. One day Garuḍa came hunting, and though the sage told him not to, Garuḍa snatched a fish - the king of the fish.');
    await this.say(sm, 'Look how the fish grieve for their king! Garuḍa, if you ever eat a fish in this lake again, you will die that very moment.', 'angry');
    await this.narrate('Only Kāliya knew about that curse. So he settled here, safe - until Kṛṣṇa drove him out.');

    await this.scene('kaliya', { time: 'dusk', music: 'vraja_evening', mood: 'warm', poison: 0.0 });
    k = this.actor('krsna', 'bank+0,0.6', { state: 'sit', face: 1 });
    sri = this.actor('sridama', 'bank+-1.4,1.2', { state: 'sit', face: 1 });
    sub = this.actor('subala', 'bank+1.4,1.2', { state: 'sit', face: -1 });
    p = this.me('bank+0.6,2', { state: 'sit', face: -1 });
    await this.cam('bank', 6.5, 0.01);
    const ok = await this.quiz(k, "So, {name} - why couldn't Garuḍa ever come to this lake?", ["Saubhari Muni's curse", 'He was afraid of Kāliya', "He didn't like the water"], 0, "Saubhari's curse! You listen better than Śrīdāmā.", "Saubhari Muni's curse! Garuḍa isn't afraid of anyone - except a sad sage.");
    await this.say(sri, 'Hey!', 'angry');
    await this.say(k, 'And now Kāliya carries My footprints on his heads. Garuḍa will see them and leave him in peace. Even a serpent can be protected - once My feet have touched him.', 'bliss');

    // --- night on the bank
    await this.scene('kaliya', { time: 'night', music: '', mood: 'moon', poison: 0.0, ambience: ['night_loop', 'water_loop'] });
    k = this.actor('krsna', 'bank+0,0.6', { state: 'sleep' });
    b = this.actor('balarama', 'bank+1.2,0.4', { state: 'sleep' });
    y = this.actor('yasoda', 'bank+-1.4,0.6', { state: 'sleep' });
    n = this.actor('nanda', 'bank+-2.6,1.0', { state: 'sleep' });
    const nani = this.actor('gopi_elder', 'bank+2.4,1.4', { name: 'Nānī', state: 'sleep' });
    sri = this.actor('sridama', 'bank+-0.8,1.8', { state: 'sleep' });
    this.actor('cow', 'right+-2,0.4', { state: 'lie' });
    this.actor('calf', 'right+-3,1.2', { state: 'lie' });
    p = this.me('bank+0.8,2.2', { state: 'sleep' });
    await this.cam('bank', 9.0, 0.01);
    await this.narrate('All Vraja sleeps on the riverbank under the stars, worn out by hunger and fear and joy, with Kṛṣṇa somewhere in the middle of them all.');
    await this.wait(1.0);
    this.sfx('whoosh');
    this.music('danger');
    this.mood('fire');
    this.ambience('fire_loop', true);
    const fires = [];
    for (const at of ['left+2,-1', 'left+1,2', 'right+-2,-1', 'right+-1,2', 'front+-4,1', 'front+4,1', 'kadamba+-3,-1']) {
      fires.push(this.fx('fire', at, { amount: 50 }));
    }
    this.fx('smoke', 'bank+0,-2', { duration: 16.0 });
    await this.narrate('At midnight a fire springs up in the dry summer forest. In moments it has circled the sleeping village on every side.');
    this.pose(p, 'idle');
    this.pose(sri, 'scared');
    this.pose(nani, 'scared');
    this.pose(y, 'idle');
    this.pose(n, 'idle');
    await this.say(nani, 'Fire! Fire everywhere! Wake up! Wake up!', 'cry');
    const r = await this.play_game('dodge', { hazard: 'embers', seconds: 14.0, density: 1.2, objective: 'Burning embers are falling - keep clear of the shadows!' });
    if (gd.int(r.hits ?? 0) > 2) {
      await this.think("My shawl's singed. My eyes sting. There's nowhere to run - fire on every side.");
    }
    const c2 = await this.ask('', 'Fire on every side, and nowhere left to run.', [
      { text: 'Run to Kṛṣṇa.', prema: 1 },
      { text: 'Help Nānī up and bring her to Kṛṣṇa.', aff: { elders: 1 } },
      { text: 'Gather the calves and lead them to Kṛṣṇa.', aff: { cows: 1 } },
    ]);
    this.pose(k, 'idle');
    this.pose(b, 'idle');
    await this.walk_all([
      [p, 'bank+0.6,1.4'],
      [y, 'bank+-0.8,0.8'],
      [n, 'bank+-1.6,1.2'],
      [nani, 'bank+1.8,1.2'],
      [sri, 'bank+-0.2,1.8'],
    ], true);
    await this.narrate("Everybody runs to the same place - to the boy who, a few hours ago, they thought they'd lost. He looks like any cowherd child. But they know where to run.");
    await this.say(n, 'Kṛṣṇa! Rāma! Save us! This fire will eat us all!', 'cry');
    await this.say(y, "We are Yours. We can't leave Your feet - not even for this.", 'cry');
    await this.say(nani, 'Our Lord, our son, our friend - we have no one else.', 'cry');
    this.face(k, p);
    await this.narrate('He looks at His people, all huddled around Him in the firelight. Then He opens His mouth -');
    this.flash(C(1, 0.8, 0.5));
    this.sfx('whoosh');
    k.set_glow(true, C(1, 0.8, 0.5));
    for (const f of fires) {
      this.stop(f);
    }
    this.ambience('fire_loop', false);
    this.music('rasa');
    this.mood('moon');
    await this.narrate('- and swallows the fire. The whole terrible forest fire. Like a cup of water.');
    await this.wait(0.8);
    k.set_glow(false);
    this.fx('fireflies', 'bank', { amount: 40 });
    await this.narrate('The night is cool again. Fireflies drift over the water. Nobody says anything for a long time.');
    await this.walk(k, 'bank+0.2,1.6');
    this.face(k, p);
    await this.ask(k, "{name}. You're shaking. Was it the fire - or Me?", [
      { text: 'The fire. You - never.', prema: 1, reply: 'Good. Never be afraid of Me.', reply_expr: 'bliss' },
      { text: 'Both! You just ate a forest fire!', aff: { sakha: 1 }, reply: 'It was a bit spicy.', reply_expr: 'mischief' },
      { text: "I'm just cold now. Sit with me?", aff: { gopi: 1 }, reply: 'Move over, then.', reply_expr: 'smile' },
    ]);
    await this.say(k, 'Here. This is from the kadamba - the only tree here that never died, not even from the poison.', 'smile');
    this.keepsake('kadamba');
    await this.narrate("He tucks a round golden kadamba flower behind your ear, lies down in the sand right where He is, and is asleep in a moment - as if He'd done nothing at all.");
    this.pose(k, 'sleep');
    this.pose(p, 'sleep');
    await this.time('dawn', 3.0);
    this.remember('We slept on the riverbank with Him beside us. At midnight the forest burned all around us - and He drank the fire like a cup of water.');
    await this.close_card();
  }
}
