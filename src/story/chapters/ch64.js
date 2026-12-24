// src/story/chapters/ch64.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.64 - The deliverance of King Nṛga.
// Read: https://vedabase.io/en/library/sb/10/64/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A cow given twice, a well, a lizard, and a lesson: never take what is not yours, least of all from the one who has the least.',
};

export default class Ch64 extends Leela {
  async play() {
    await this.open_card("Ghee-Uncle's last story of the season is about a well, a big lizard, and a king who gave too many cows.");
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let gp = this.actor('gopa_elder', 'courtyard', { name: 'Ghee-Uncle', state: 'sit' });
    const s = this.actor('sridama', 'courtyard+2,1');
    const st = this.actor('stoka', 'courtyard+3,1.4');
    let c1 = this.actor('cow', 'cowshed+2,1.6');
    let p = this.me('courtyard+0,2');
    await this.cam(gp, 8.0, 0.01);
    await this.narrate("Ghee-Uncle returns once more, with a smile that has every wrinkle in it. He sits down on the stone by the well. 'A story about a well,' he says. 'And I'm not so sure we should sit so close to ours.'");
    await this.say(s, 'Why? What lives in this one?', 'surprised');
    await this.say(gp, 'Nothing so far. But in Dvārakā…', 'mischief');
    const c = await this.ask(gp, 'If you looked into a dry well and saw something big and green at the bottom, what would you do?', [
      { text: 'Run and tell a grown-up.', aff: { elders: 1 }, reply: "The boys of Dvārakā tried to pull it out. They couldn't.", reply_expr: 'smile' },
      { text: 'Throw a stone.', aff: { sakha: 1 }, reply: "Please don't. It was somebody's grandfather.", reply_expr: 'mischief' },
      { text: 'Call it in a gentle voice.', aff: { cows: 1 }, prema: 1, reply: "That's the right thing - Kṛṣṇa did it.", reply_expr: 'happy' },
    ]);
    await this.scene('dvaraka', { vision: true, time: 'noon', music: 'dvaraka', mood: 'gold' });
    const boys = this.actor('sridama', 'left+0,1', { name: 'Yadu boy' });
    const boy2 = this.actor('stoka', 'left+1.4,1.2', { name: 'Yadu boy' });
    const lz = this.actor('dhenuka', 'center+0,0', { name: 'A huge lizard', scale: 1.3 });
    await this.cam('center', 9.0, 0.01);
    await this.narrate('Some Yadu princes, Sāmba and Pradyumna and others, go to play in a park. When they are thirsty they look into an old dry well, and see something huge and strange at the bottom: a giant lizard, the size of a hill, lying still. They cry out.');
    await this.say(boys, "It's alive! Pull it out!", 'surprised');
    const r = await this.play_game('tap', { title: 'Pull on the ropes!', hint: 'Everyone together - tap, tap, tap!', icon: 'aff_sakha', taps: 20, seconds: 8.0, sound: 'step_grass' });
    await this.narrate('They tie leather straps and ropes round it, and heave with all their strength. But the lizard does not budge. They run to Kṛṣṇa.');
    const kk = this.actor('krsna_prince', 'right+0,1.5');
    await this.say(kk, 'Show me.', 'smile');
    await this.narrate("Kṛṣṇa walks to the well, looks in, and with His left hand, lifts the creature out as easily as one lifts a doll. And as the Lord's hand touches the lizard, its form changes. In place of the lizard stands a shining person in heavenly clothes.");
    await this.liberate(lz);
    const ng = this.actor('king', 'center+0,1', { name: 'King Nṛga', glow: true });
    await this.say(kk, 'Who are you? You look like a god. What deed has put you in this shape?', 'smile');
    await this.say(ng, 'My Lord, I am King Nṛga, son of Ikṣvāku. I was famous for gifts: I gave away as many cows as there are grains of sand, raindrops in rain, stars in the sky. I gave them to the best of brāhmaṇas.', 'calm');
    const d = await this.ask('Ghee-Uncle', "What do you think was Nṛga's mistake?", [
      { text: "He gave a cow that wasn't his to give.", aff: { cows: 1 }, prema: 1, reply: 'Yes! A cow of a brāhmaṇa had wandered into his herd.', reply_expr: 'happy' },
      { text: 'He gave too many cows.', aff: { elders: 1 }, reply: 'That is not a sin. Try again.', reply_expr: 'smile' },
      { text: 'He forgot who he gave to.', aff: { forest: 1 }, reply: 'Close. A cow was given twice.', reply_expr: 'smile' },
    ]);
    await this.say(ng, 'One day a cow of a worthy brāhmaṇa strayed into my herd, and I gave her away, by mistake. The first brāhmaṇa found her with the second. They quarrelled over her in front of me. I begged them to forgive me and offered a hundred thousand of my best cows in her place, and then ten thousand more, but neither would take anything but his own.', 'sad');
    await this.say(ng, "Later I died, and was brought before Yama, the judge. He said: 'Which will you face first, your good or your bad?' I said, 'The bad.' And so I fell, as a lizard in a well, to live with my guilt for a very long time. But through it all, I remembered You.", 'cry');
    await this.narrate("Nṛga bows his head to Kṛṣṇa's feet. A celestial chariot comes down for him, and he rises to heaven, folding his hands.");
    await this.say(kk, "My friends. Look at what happened. A king who gave more cows than anyone, and yet suffered, just because he took one cow that wasn't his. If this is what happens to a king for a mistake, what happens to those who knowingly take a brāhmaṇa's wealth?", 'calm');
    await this.say(kk, "Never take what belongs to a brāhmaṇa, or to a teacher, or to anyone who has no one to protect them. Even by accident, the weight stays. I tell you this so you don't fall into it.", 'calm');
    const q = await this.quiz('Ghee-Uncle', '{name}, what was the lesson?', ['Never take what belongs to others, least of all the poor', 'Never look in wells', 'Give no cows at all'], 0, 'Yes! A good-hearted king still lost much for one careless gift.', 'Never take what belongs to others. And - secondly, perhaps - look in wells carefully.');
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    gp = this.actor('gopa_elder', 'courtyard', { name: 'Ghee-Uncle', state: 'sit' });
    c1 = this.actor('cow', 'cowshed+2,1.6');
    p = this.me('courtyard+0,2');
    this.sfx('cow_moo');
    await this.say(gp, "We're cowherds, children. We know what a cow is worth. Let's remember it.", 'smile');
    await this.ask(gp, 'A cow from another village wanders into our herd. What do you do, {name}?', [
      { text: 'Send word to her owner at once.', aff: { cows: 1 }, prema: 1, reply: "That is a cowherd's duty.", reply_expr: 'happy' },
      { text: 'Keep her safe and wait for her owner.', aff: { elders: 1 }, reply: 'A patient answer. Also fine.', reply_expr: 'smile' },
      { text: 'Ask Kṛṣṇa what to do.', aff: { sakha: 1 }, reply: 'He would say: return her, and bring a pot of butter for the trouble.', reply_expr: 'mischief' },
    ]);
    this.remember('Ghee-Uncle told how Kṛṣṇa lifted King Nṛga from a well with one hand. A cow given twice cost a king a very long time. I will be careful with what is not mine.');
    await this.close_card();
  }
}
