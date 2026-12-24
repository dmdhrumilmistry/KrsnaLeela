// src/story/chapters/ch73.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.73 - The freed kings.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'The kings walked out ragged and proud. By the end of the day they were neither.',
};

export default class Ch73 extends Leela {
  async play() {
    await this.open_card('At the river the gopīs gather news, and the oldest of them has heard what happened to the freed kings.');
    await this.scene('yamuna', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let ga = this.actor('gopi_a', 'ghat+-1,0', { state: 'sit' });
    let gb = this.actor('gopi_b', 'ghat+1,0.4', { state: 'sit' });
    let ge = this.actor('gopi_elder', 'ghat+0,-1.2', { state: 'talk' });
    let p = this.me('ghat+0,1.6');
    await this.cam('ghat', 7.0, 0.01);
    await this.narrate('While pots are being filled, women at the river exchange news the way others exchange sweets. A boatman has told this one, and now the eldest gopī tells it again.');
    await this.say(ge, "The kings in Girivraja - twenty thousand of them - were thin as sticks. They'd been locked up for years. When Kṛṣṇa opened the doors, what do you think they said?", 'smile');
    const c = await this.ask(ge, '{name}?', [
      { text: 'They said thank you and ran home.', aff: { elders: 1 }, reply: 'Wishing to. But first they did something better.', reply_expr: 'smile' },
      { text: 'They fell at His feet and prayed.', aff: { gopi: 1 }, prema: 1, reply: 'Exactly. Dirty and ragged, they bowed.', reply_expr: 'happy' },
      { text: 'They asked for their kingdoms back.', aff: { forest: 1 }, reply: 'That is what many would ask. These were wiser after prison.', reply_expr: 'smile' },
    ]);
    await this.scene('battlefield', { time: 'dusk', music: 'mathura', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'center', { state: 'idle' });
    const ks = [];
    for (let i = 0; i < 4; i++) {
      ks.push(this.actor('king', `center+${-3 + i * 2},2`, { state: 'kneel', name: 'Freed king' }));
    }
    await this.cam(k, 8.0, 0.01);
    await this.narrate("The kings look up through tears, and they pray: that power is nothing, that pride is nothing, that only Kṛṣṇa's feet remain when everything else is taken away. They ask for one thing only: not to forget Him.");
    await this.say(ks[0], 'We were so proud. Now we are free in a better sense. Let us never forget You, wherever we sit.', 'cry');
    await this.say(k, "I am pleased with you. Remember Me, and rule wisely. Protect the weak, don't boast. Live simply, and I shall be near.", 'smile');
    await this.narrate('Attendants bring warm water and fine robes, garlands and perfume. The kings bathe, are fed, and dressed as kings once more. Kṛṣṇa gives each a chariot with golden decoration and sends them home.');
    const r = await this.play_game('offer', { title: 'Dress the freed kings', items: [
      { icon: 'item_flower', name: 'A fresh garland', good: true },
      { icon: 'keep_rice', name: 'Warm food', good: true },
      { icon: 'keep_mirror', name: 'A mirror to admire themselves in', good: false },
      { icon: 'keep_lamp', name: 'A lamp for the road home', good: true },
    ], need: 3 });
    const d = await this.ask('', 'A freed king is still shy. What do you say to him?', [
      { text: '"Welcome back, brother. You are home."', aff: { sakha: 1 } },
      { text: '(Hand him water without speaking.)', aff: { gopi: 1 }, prema: 1 },
      { text: '"Remember what Kṛṣṇa told you!"', aff: { elders: 1 } },
    ]);
    await this.scene('yamuna', { time: 'dusk', music: 'vraja_evening', mood: 'warm' });
    ga = this.actor('gopi_a', 'ghat+-1,0', { state: 'sit' });
    ge = this.actor('gopi_elder', 'ghat+0,-1.2', { state: 'talk' });
    gb = this.actor('gopi_b', 'ghat+1,0.4', { state: 'sit' });
    p = this.me('ghat+0,1.6');
    await this.cam('ghat', 7.0, 0.01);
    await this.say(gb, 'He frees the ones everyone had forgotten. That is our Kṛṣṇa all over.', 'bliss');
    await this.quiz(ge, 'What did the kings ask for after being freed?', ['Not to forget Kṛṣṇa', 'More soldiers', 'A banquet', 'Revenge'], 0, 'Yes. The best gift: remembrance.', 'They asked not to forget Him, {name} - and that is exactly what our hearts do.');
    await this.say(ga, "Funny, isn't it: they were in a cell for years, and we have been 'in a cell' of waiting too. But waiting for Him is no prison.", 'smile');
    this.remember('At the river I heard how the freed kings prayed with tears, and I helped dress them in my imagination. Not forgetting Him is the best wish.');
    await this.close_card();
  }
}
