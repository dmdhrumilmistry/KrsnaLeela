// src/story/chapters/ch76.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.76 - Śālva attacks Dvārakā.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A city in the sky dropped fire on Dvārakā while Kṛṣṇa was away, and the children of Kṛṣṇa fought for it.',
};

export default class Ch76 extends Leela {
  async play() {
    await this.open_card('A Yadu soldier, bandaged but cheerful, tells of the day a city flew over Dvārakā.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let s = this.actor('soldier', 'teller', { name: 'Yadu soldier', state: 'talk' });
    let nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    let sri = this.actor('sridama', 'seat_l', { state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(s, "Sit close, little ones. You've heard Śiśupāla fell. But he had a friend, King Śālva, who swore to wipe the Yadus off the earth.", 'calm');
    await this.say(s, 'He prayed to Śiva for a year, eating only a handful of dust each day, until Śiva granted a wish. Śālva asked for a flying city that no god, demon or man could break.', 'worried');
    const c = await this.ask(s, 'What would you ask for if you could have a flying city?', [
      { text: 'A city full of cows.', aff: { cows: 1 }, reply: 'A fine city. Śālva wanted something more…frightening.', reply_expr: 'laugh' },
      { text: 'I would never ask for a city.', aff: { elders: 1 }, prema: 1, reply: 'A wise child.', reply_expr: 'smile' },
      { text: 'A city where Kṛṣṇa lives.', aff: { gopi: 1 }, reply: 'He lives wherever He is loved. No flying needed.', reply_expr: 'bliss' },
    ]);
    await this.scene('dvaraka', { time: 'dusk', music: 'danger', mood: 'crimson', vision: true });
    const pra = this.actor('krsna_prince', 'center+-2,0', { name: 'Pradyumna', scale: 0.95, state: 'fight' });
    const iron = this.actor('arista', 'center+4,-3', { name: "Śālva's flying city", scale: 2.4, state: 'idle' });
    await this.cam('center', 9.0, 0.01);
    await this.narrate("Kṛṣṇa is away at Indraprastha. Śālva's iron city, made by the demon Maya, floats over Dvārakā and drops stones, fire and trees. The city's people hide. Rukmiṇī's son Pradyumna, Kṛṣṇa's own son, mounts his chariot and says: do not fear, I stand here.");
    const r = await this.play_game('dodge', { hazard: 'fire', seconds: 10.0, density: 0.6 });
    await this.narrate("The Yadu heroes, Sāmba, Sātyaki, Akrūra and more, fire arrows at the sky. For twenty-seven days the fight lasts. Śālva's magic confuses their eyes: one moment it is a city, the next a mountain, the next nothing at all.");
    await this.say(pra, 'Aim with your hearts! Believe the thing you see through illusion - arrows, to me!', 'angry');
    await this.narrate("Pradyumna fights Śālva's general, Dyumān. The general's club strikes the young prince. His charioteer, to save his life, turns the horses and carries him from the field, unconscious.");
    await this.say(pra, '…Charioteer! You took me from the battle! A Yadu does not leave the field!', 'cry');
    const d = await this.ask('', "The charioteer saved his prince's life - but the prince is angry. Who is right?", [
      { text: 'The charioteer - a living prince fights again.', aff: { elders: 1 }, prema: 1 },
      { text: 'The prince - honour matters most.', aff: { sakha: 1 } },
      { text: 'Both did their duty as they understood it.', aff: { gopi: 1 } },
    ]);
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    s = this.actor('soldier', 'teller', { name: 'Yadu soldier', state: 'talk' });
    nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    sri = this.actor('sridama', 'seat_l', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.quiz(s, 'Who defended Dvārakā when Kṛṣṇa was away?', ['Pradyumna and the Yadu heroes', 'Nobody', 'The cows', 'Indra'], 0, "Pradyumna, Kṛṣṇa's son. He is Kṛṣṇa's pride.", 'Pradyumna and the Yadu warriors, {name}.');
    await this.say(sri, "A son who fights for his father's city. Does Kṛṣṇa really have a son that big?", 'surprised');
    await this.say(s, 'He does. A brave one. But next time I will tell you what happened when the father came home. Keep your ears open.', 'smile');
    this.remember("A Yadu soldier told of Śālva's flying iron city and brave Pradyumna's stand. I dodged flames in the story and counted the days.");
    await this.close_card();
  }
}
