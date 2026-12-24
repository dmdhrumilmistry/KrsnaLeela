// src/story/chapters/ch79.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.79 - Balarāma's pilgrimage; Balvala; the club-duel.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'Balarāma walked all the holy rivers of the land, and came back to stop two cousins from fighting.',
};

export default class Ch79 extends Leela {
  async play() {
    await this.open_card("Rohiṇī, Balarāma's mother, sits with the village children and traces His long walk across the land.");
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let roh = this.actor('rohini', 'courtyard', { state: 'sit' });
    let sri = this.actor('sridama', 'courtyard+1.6,0.2', { state: 'sit' });
    let p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(roh, 'My Rāma has been walking. Not to war - to holy places, to bathe, to give gifts, to bow. A messenger has told me His route, and I tell it on my fingers.', 'smile');
    await this.say(roh, "First came a demon named Balvala, the son of Ilvala. Every new-moon day he spoiled the sages' sacrifice with dust, with blood, with filthy rain.", 'worried');
    await this.scene('forest', { time: 'afternoon', music: 'danger', mood: 'storm', vision: true, seed: 7 });
    const bv = this.actor('pralamba', 'clearing+2,-1', { name: 'Balvala', scale: 1.7, state: 'attack' });
    const bal = this.actor('balarama_prince', 'left', { face: bv });
    await this.narrate("Balarāma sees the storm and thinks of His plough and club. They fly to His hands. With the plough He hooks the demon from the sky; with the club He cracks the demon's head.");
    const r = await this.play_game('tap', { title: 'Plough and club', hint: 'Tap together with Balarāma!', icon: 'hand', taps: 14, seconds: 7.0, sound: 'drum_dha' });
    await this.liberate(bv);
    await this.narrate('The sages bless Him. Balarāma then sets out on a pilgrimage of the whole land: Prabhāsa and Sarasvatī, Prayāga, Gaṅgā, Gayā, Kāverī, Rāmeśvara by the southern sea… He bathes in the rivers and gives away cows and gold.');
    await this.scene('hall', { time: 'noon', music: 'mathura', mood: 'gold', vision: true });
    const m = await this.play_game('memory', { title: "Match Balarāma's holy places", icons: ['item_flower', 'keep_lotus', 'keep_conch', 'keep_lamp'], seconds: 40 });
    await this.narrate('When He is on His way home, Balarāma hears that the great war at Kurukṣetra has ended with almost every king dead, and that His disciples Bhīma and Duryodhana are about to fight a duel with maces. He arrives and finds both great warriors ready.');
    const bb = this.actor('arjuna', 'center+-2.5,0', { name: 'Bhīma', state: 'fight' });
    const dd = this.actor('sisupala', 'center+2.5,0', { name: 'Duryodhana', state: 'fight' });
    this.actor('balarama_prince', 'front', { state: 'idle' });
    const c = await this.ask('', 'Balarāma could stop them, or let them fight. What would you do?', [
      { text: 'Stop them - war is never worth it.', aff: { elders: 1 }, prema: 1 },
      { text: 'Let them fight - this is their karma.', aff: { forest: 1 } },
      { text: 'Watch to see who is truly better.', aff: { sakha: 1 } },
    ]);
    await this.narrate("He tries speaking. They don't listen, each full of grudge. Balarāma shrugs, and says, 'Fate will have its way,' and goes to Dvārakā - and then to Naimiṣa, where the sages ask Him to finish His amends.");
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    roh = this.actor('rohini', 'courtyard', { state: 'sit' });
    sri = this.actor('sridama', 'courtyard+1.6,0.2', { state: 'sit' });
    p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(roh, 'So many rivers, so many cows given. And my boy walked all that way - just to see the world He made. He sounds just like the little boy who went to the bank to look at water.', 'bliss');
    await this.ask(roh, '{name}, if you could walk to any holy river, where would you go?', [
      { text: "The Yamunā - it's already holy to me.", aff: { gopi: 1 }, prema: 1, reply: "A sweet answer, my dear. The Yamunā is Kṛṣṇa's own.", reply_expr: 'bliss' },
      { text: 'Wherever Balarāma has been.', aff: { sakha: 1 }, reply: "Then you'd walk forever. Come, rest.", reply_expr: 'laugh' },
      { text: "I'd stay and look after the cows.", aff: { cows: 1 }, reply: 'The cows say thank you.', reply_expr: 'smile' },
    ]);
    this.keepsake('bell');
    this.remember('Rohiṇī told on her fingers how Balarāma walked the holy rivers, and we gave her a small bell for His return.');
    await this.close_card();
  }
}
