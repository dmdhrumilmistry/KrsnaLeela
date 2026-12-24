// src/story/chapters/ch75.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.75 - The sacrifice completed; Duryodhana humiliated.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A floor that looked like water, a pool that looked like floor - and a proud prince who forgot to laugh at himself.',
};

export default class Ch75 extends Leela {
  async play() {
    await this.open_card('Nārada visits again, and tells the funniest - and saddest - story from the Rājasūya sacrifice.');
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    let n = this.actor('narada', 'courtyard+1.2,0.2', { state: 'talk' });
    let nanda = this.actor('nanda', 'courtyard', { state: 'sit' });
    let p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.say(n, 'The sacrifice ended in great joy. Everyone had a task: Bhīma was the cook, Duryodhana the treasurer, Sahadeva welcomed guests, Arjuna served the elders, Kṛṣṇa washed feet of the sages - yes, He did!', 'happy');
    await this.say(n, "But one person was tormented all through it: Duryodhana, the eldest Kuru prince. He couldn't bear to see his cousins so honoured. And then, in the palace that the demon-architect Maya had built, something happened.", 'worried');
    await this.scene('hall', { time: 'noon', music: 'dvaraka', mood: 'gold', vision: true });
    const d = this.actor('sisupala', 'door', { name: 'Duryodhana', state: 'walk' });
    const ys = this.actor('draupadi', 'right', { state: 'idle' });
    const b = this.actor('arjuna', 'left', { name: 'Bhīma', state: 'idle' });
    await this.cam('center', 9.0, 0.01);
    await this.narrate("Maya's hall is full of illusions. In one place, a smooth marble floor is actually a shallow pool. In another, a pool is polished crystal, and looks like floor. A door that looks open is a wall. A wall that looks solid is a door.");
    const pick = await this.explore('Where should Duryodhana step? Walk to a spot and see.', {
      floor: { at: 'center+-3,1', label: 'The shining marble', icon: 'hand' },
      pool: { at: 'center+3,1', label: 'The glassy crystal', icon: 'hand' },
      door: { at: 'door', label: 'The open archway', icon: 'hand' },
    });
    await this.narrate('Whichever he picks, Duryodhana is wrong. He lifts his robe to cross what he thinks is a lake - and it is floor. Then, striding across what he is sure is floor, he plunges into the water.');
    this.sfx('splash');
    await this.say(b, 'Ha-ha-ha!', 'laugh');
    await this.narrate("Bhīma laughs, and the servants laugh, and the queens covering their smiles laugh. Yudhiṣṭhira tries to stop them, but Kṛṣṇa, who has come to ease the earth's burden, signals His consent. Fresh clothes are brought.");
    await this.say(d, '…They laughed at me. I shall not forget this.', 'angry');
    const c = await this.ask('', 'Duryodhana storms out. What would you do if you were there?', [
      { text: 'Offer him dry clothes kindly.', aff: { elders: 1 }, prema: 1 },
      { text: 'Laugh too - it IS funny.', aff: { sakha: 1 } },
      { text: "Ask if he's all right, and say nothing else.", aff: { gopi: 1 } },
    ]);
    await this.narrate("Duryodhana left Indraprastha full of burning thoughts. He would have revenge on the Pāṇḍavas, and the seeds of the great war at Kurukṣetra were planted that day. Kṛṣṇa saw it all, and let the world turn: it would lighten the earth's burden.");
    await this.scene('gokula', { time: 'evening', music: 'story', mood: 'warm' });
    n = this.actor('narada', 'courtyard+1.2,0.2', { state: 'talk' });
    nanda = this.actor('nanda', 'courtyard', { state: 'sit' });
    p = this.me('courtyard+-1.2,1.2');
    this.pose(p, 'sit');
    await this.cam('courtyard', 7.0, 0.01);
    await this.quiz(n, 'What tricked Duryodhana?', ['A hall of illusions built by Maya', 'A real lake', 'A mirror', 'A fog'], 0, "Maya's hall! Floors like water and water like floors.", "Maya's hall, {name}. A palace that plays tricks.");
    await this.say(nanda, 'A proud heart sees insult in every ripple. A humble one laughs at itself.', 'calm');
    await this.ask(n, 'Tell me, {name}: when someone laughs at you, what do you do?', [
      { text: 'Laugh with them.', aff: { sakha: 1 }, prema: 1, reply: 'Wise. Pride is heavier than water.', reply_expr: 'happy' },
      { text: 'Go and tell Kṛṣṇa.', aff: { gopi: 1 }, reply: 'He will listen - He always listens.', reply_expr: 'bliss' },
    ]);
    this.remember('Nārada told how Duryodhana fell into a crystal pool, and how his burning pride began a war. I resolved to laugh at myself, not at others.');
    await this.close_card();
  }
}
