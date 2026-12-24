// src/story/chapters/ch72.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.72 - Jarāsandha slain by Bhīma.
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: "Club and fist, neither yielding; the clever one was the one who simply watched Kṛṣṇa's twig.",
};

export default class Ch72 extends Leela {
  async play() {
    await this.open_card("The village boys play-act the great wrestling match: you will be Kṛṣṇa's signal.");
    await this.scene('pasture', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let sri = this.actor('sridama', 'meadow+-1.5,0', { state: 'idle', name: 'Śrīdāmā as Bhīma' });
    let sub = this.actor('subala', 'meadow+1.5,0', { state: 'idle', name: 'Subala as Jarāsandha' });
    let p = this.me('meadow+0,1.6');
    await this.cam('meadow', 7.0, 0.01);
    await this.say(sri, "{name}! Gather round! A story from the east: how Bhīma defeated Jarāsandha. We'll act it out. I'm Bhīma!", 'happy');
    await this.say(sub, "I'm Jarāsandha. I get to be grumpy and huge.", 'angry');
    await this.say(sri, "Here's the tale. Jarāsandha, king of Magadha, had a terrible habit: he had captured twenty thousand kings. Yudhiṣṭhira's sacrifice couldn't go on until he was stopped.", 'calm');
    const c = await this.ask(sri, '{name}, how do you think Kṛṣṇa got inside that fort?', [
      { text: 'By breaking down the gate.', aff: { sakha: 1 }, reply: "Too noisy. Kṛṣṇa's way is cleverer.", reply_expr: 'smile' },
      { text: 'By dressing as a brāhmaṇa, a holy man, and walking right in.', aff: { elders: 1 }, prema: 1, reply: "That is exactly what they did! You're sharp.", reply_expr: 'happy' },
      { text: 'By flying over the wall.', aff: { forest: 1 }, reply: 'It would be a nice trick, but they just walked in the front door.', reply_expr: 'laugh' },
    ]);
    await this.scene('hall', { time: 'noon', music: 'mathura', mood: 'gold', vision: true });
    let jar = this.actor('jarasandha', 'center+2.5,0', { state: 'idle', scale: 1.3 });
    let k = this.actor('krsna_prince', 'center+-2,0.6', { name: 'Kṛṣṇa (as a brāhmaṇa)', state: 'idle' });
    let b = this.actor('arjuna', 'center+-3,-0.5', { name: 'Bhīma', state: 'idle' });
    this.actor('arjuna', 'center+-1,-1.4', { name: 'Arjuna', state: 'idle' });
    await this.cam('center', 8.0, 0.01);
    await this.narrate('Kṛṣṇa, Bhīma and Arjuna went in disguise, wearing the clothes of holy men. Jarāsandha, who loved brāhmaṇas, greeted them politely.');
    await this.say(jar, 'Ask me what you wish, honoured guests. I will give you anything.', 'smile');
    await this.say(k, 'We ask for a duel. Fight one of us - whichever you choose.', 'calm');
    await this.say(jar, '…Those bowstring scars: you are not brāhmaṇas. Fine! I choose Bhīma.', 'angry');
    await this.scene('battlefield', { time: 'afternoon', music: 'battle', mood: 'gold', vision: true });
    b = this.actor('arjuna', 'center+-2,0', { name: 'Bhīma', state: 'fight' });
    jar = this.actor('jarasandha', 'center+2,0', { state: 'fight', scale: 1.3 });
    k = this.actor('krsna_prince', 'front', { face: b });
    await this.narrate('Bhīma and Jarāsandha fought with great clubs until the clubs shattered, then with their fists, evenly matched, each blow answered, neither gaining ground.');
    const r = await this.play_game('rhythm', { title: 'Bhīma versus Jarāsandha', hint: 'Hit the beat - each strike lands with the drum!', music: 'battle', beats: 28, icon: 'hand', lanes: 2 });
    await this.narrate('Then Kṛṣṇa, who sees the end of every battle before it begins, tore a small twig in two, to show Bhīma, who understood at once.');
    const d = await this.ask(k, '{name}, if you had been watching, what would you have signalled to Bhīma?', [
      { text: 'To keep fighting and not give up.', aff: { sakha: 1 }, reply: "A good friend's advice. But this foe's secret was another.", reply_expr: 'smile' },
      { text: 'To tear him apart the way a twig is torn.', aff: { forest: 1 }, prema: 1, reply: "You see what Bhīma saw. Jarāsandha was born in two halves, joined by a demoness's magic.", reply_expr: 'happy' },
      { text: 'To ask him to stop.', aff: { elders: 1 }, reply: 'Jarāsandha would never have agreed, {name}.', reply_expr: 'smile' },
    ]);
    await this.narrate('Bhīma lifted Jarāsandha, set his foot on one leg, and with his arms tore him in two along the old seam, then threw the halves apart, so they could never join again. The mountain fort fell silent.');
    this.flash(C(1, 1, 0.9));
    await this.liberate(jar);
    await this.narrate('Kṛṣṇa opened the prison doors. Twenty thousand kings walked out into the sun.');
    await this.scene('pasture', { time: 'dusk', music: 'vraja_evening', mood: 'warm' });
    sri = this.actor('sridama', 'meadow+-1.5,0', { state: 'cheer' });
    sub = this.actor('subala', 'meadow+1.5,0', { state: 'laugh' });
    p = this.me('meadow+0,1.6');
    await this.cam('meadow', 7.0, 0.01);
    await this.say(sri, 'Bravo! We could do that at every wedding.', 'happy');
    await this.quiz(sub, 'What did Kṛṣṇa tear in two to signal Bhīma?', ['A twig', 'A scroll', 'A rope', 'A flower'], 0, 'A twig! One quiet signal, and Bhīma understood.', 'A twig, {name}. One quiet signal.');
    await this.say(sri, 'You know what I like best? Kṛṣṇa never even touched him. He just smiled - and the right thing happened.', 'smile');
    this.remember("The boys and I acted out Bhīma's wrestling with Jarāsandha, and I played the drum for it. Kṛṣṇa tore a twig, and Bhīma understood.");
    await this.close_card();
  }
}
