// src/story/chapters/ch77.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.77 - Kṛṣṇa slays Śālva.
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: "He saw through the illusion of His own father's fall - and the false city and the king fell before His disc.",
};

export default class Ch77 extends Leela {
  async play() {
    await this.open_card('The Yadu soldier returns to the fire. Tonight: what happened when Kṛṣṇa came home from Indraprastha.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let s = this.actor('soldier', 'teller', { name: 'Yadu soldier', state: 'talk' });
    let nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(s, 'Kṛṣṇa saw omens on the road and drove fast to Dvārakā. He found it scorched, its people hiding, and a metal city in the sky.', 'worried');
    const c = await this.ask(s, '{name}, what do you think He did first?', [
      { text: 'Went to protect the people.', aff: { gopi: 1 }, reply: 'Exactly. He called His chariot driver, Dāruka, and said: take Me there.', reply_expr: 'smile' },
      { text: 'Fought straight away.', aff: { sakha: 1 }, reply: 'He did - but first He arranged the defence of the city.', reply_expr: 'smile' },
      { text: 'Went to hug Rukmiṇī.', aff: { forest: 1 }, reply: 'He thought of everyone at once, you might say.', reply_expr: 'laugh' },
    ]);
    await this.scene('battlefield', { time: 'dusk', music: 'battle', mood: 'crimson', vision: true });
    const sal = this.actor('king', 'back+0,-2', { name: 'Śālva', scale: 1.4, state: 'fight' });
    const city = this.actor('arista', 'back+0,-5', { name: "Śālva's iron city", scale: 3.0, state: 'idle' });
    const k = this.actor('krsna_prince', 'front', { state: 'fight', face: sal });
    await this.cam(k, 10.0, 0.01);
    await this.narrate("Kṛṣṇa's arrows fall like rain around the iron city. It dodges: now it is one, now it is a hundred; now it vanishes and stands again. Śālva strikes Kṛṣṇa's left arm and the Śārṅga bow falls from His hand - everyone gasps.");
    const r = await this.play_game('dodge', { hazard: 'debris', seconds: 9.0, density: 0.55 });
    await this.narrate('Then a man runs up to Kṛṣṇa weeping. He says: "Your father Vasudeva has been taken by Śālva!" And in the sky, there is Vasudeva, bound, and Śālva with a sword raised over him.');
    await this.say(k, '…', 'worried');
    const q = await this.ask('', "A figure in the sky looks like Kṛṣṇa's father, in chains. Is it real?", [
      { text: "It's an illusion - Śālva is tricking Him.", aff: { elders: 1 }, prema: 1 },
      { text: "It's real - save him!", aff: { gopi: 1 } },
      { text: 'Ask Kṛṣṇa what to do.', aff: { sakha: 1 } },
    ]);
    await this.narrate("For a moment Kṛṣṇa seems struck with sorrow, like a human. But it lasts only a heartbeat. He looks again, and knows. It is Maya's trick. The figure fades like smoke.");
    await this.say(k, 'Śālva, you are brave to play so many tricks. But you forgot who is watching.', 'calm');
    await this.narrate("Kṛṣṇa's club smashes the flying city, and when Śālva charges on foot, the disc cuts off his head; the ruined iron city falls into the sea with a crash that rocks the waves.");
    this.tap_city(city);
    await this.liberate(sal);
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    s = this.actor('soldier', 'teller', { name: 'Yadu soldier', state: 'talk' });
    nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.quiz(s, "How did Kṛṣṇa know His father's capture wasn't real?", ["He saw through Śālva's illusion", 'He asked Balarāma', 'The stars told Him', "He didn't know"], 0, "He saw through it. Kṛṣṇa can't be fooled for long.", 'He saw through the illusion, {name}. He always does after a heartbeat.');
    await this.say(nanda, 'Vasudeva! He took our Kṛṣṇa to Mathurā in the rain once, across the Yamunā, in a basket. Does he remember me?', 'smile');
    await this.say(s, 'He does, dear Nanda. He says it often.', 'smile');
    this.remember("I heard how Kṛṣṇa saw through Śālva's trick of His father in chains. The iron city fell into the sea.");
    await this.close_card();
  }

  async tap_city(city) {
    this.shake(0.5);
    this.sfx('rumble');
    this.flash(C(1, 0.9, 0.7));
    await this.wait(0.6);
    this.remove(city);
  }
}
