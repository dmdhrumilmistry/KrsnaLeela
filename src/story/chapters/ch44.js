// src/story/chapters/ch44.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.44 - The killing of Kaṁsa.
// Read: https://vedabase.io/en/library/sb/10/44/
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'The arena cried out against the unfair match. Kṛṣṇa ended the fear of Mathurā, then ran to free His mother and father.',
};

export default class Ch44 extends Leela {
  /** Two wrestlers trading holds and blows until told to stop. */
  _spar(a, d, lag = 0) {
    let on = true;
    (async () => {
      await this.wait(lag);
      for (let i = 0; on && !a.freed && !d.freed; i++) {
        this.pose(a, i % 3 === 2 ? 'fight' : 'attack');
        this.pose(d, i % 3 === 1 ? 'attack' : 'fight');
        await this.wait(1.4);
      }
    })();
    return () => { on = false; };
  }

  async play() {
    await this.open_card('The wrestling ring is open. Kaṁsa smiles. The crowd does not.');
    await this.scene('arena', { time: 'morning', music: 'mathura', mood: 'gold' });
    let k = this.actor('krsna', 'pit+-1,1');
    let b = this.actor('balarama', 'pit+1.4,1');
    const cn = this.actor('chanura', 'pit+-1.2,-1.2', { scale: 1.4, name: 'Cāṇūra' });
    const mu = this.actor('mustika', 'pit+1.6,-1.2', { scale: 1.4, name: 'Muṣṭika' });
    const kam = this.actor('kamsa', 'dais+0,0', { name: 'Kaṁsa' });
    let p = this.me('stands+-3,1');
    await this.cam('pit', 11.0, 0.01);
    await this.narrate("The brothers have entered the arena, tusks still in hand. The Mathurā crowd, who saw a boy take down an elephant, whisper in fear that two children are about to fight two giants. Cāṇūra, the king's wrestler, steps up and calls out in a booming voice.");
    await this.say(cn, 'Cowherd boys! You are heroes, I hear. The king has heard of your fame and wishes to see you wrestle. Come and show him!', 'angry');
    await this.say(k, 'We are only forest boys. But if the king himself commands us, we cannot refuse. We will wrestle our best.', 'smile');
    const s1 = await this.ask('', 'The people in the stands are muttering. Elderly women, brāhmaṇas, children - they say it is unfair. {name}, what do you do?', [
      { text: 'Cheer loudly for Kṛṣṇa.', aff: { sakha: 1 }, prema: 1 },
      { text: 'Shout that it is unfair, with the crowd.', aff: { elders: 1 } },
      { text: 'Pray silently for the brothers.', aff: { forest: 1 } },
    ]);
    await this.say('Citizens', "How can children fight these giants? It is not dharma! Is this the king's justice?", 'worried');
    // Into the ring: each pair face to face, close.
    this.go(k, 'pit+-1.2,0.1');
    this.go(b, 'pit+1.6,0.1');
    await this.walk_all([[cn, 'pit+-1.2,-0.95'], [mu, 'pit+1.6,-0.95']]);
    this.face(k, cn); this.face(cn, k); this.face(b, mu); this.face(mu, b);
    const stop1 = this._spar(cn, k), stop2 = this._spar(mu, b, 0.6);
    await this.cam('pit+0.2,-0.4', 8.0, 0.01);
    await this.narrate('Cāṇūra takes Kṛṣṇa as his opponent, and Muṣṭika takes Balarāma. They lock arms. They grip hands. Their foreheads press, feet stamp, fists strike. The whole ground trembles.');
    this.sfx('drum_dha');
    this.music('battle');
    const r = await this.play_game('rhythm', { title: 'The wrestling match', hint: 'Match the beat! Strike, block, strike, with Kṛṣṇa.', music: 'battle', beats: 24, icon: 'aff_sakha', lanes: 2 });
    if ((r.score ?? 1.0) > 0.6) {
      await this.say(b, 'Your timing was perfect. I could hear it from here, {name}.', 'happy');
    } else {
      await this.say(b, 'Even with missed steps, we won the beat. The crowd is with us.', 'smile');
    }
    await this.narrate("Cāṇūra's blows land on Kṛṣṇa like flower garlands falling on an elephant. Kṛṣṇa, as if He were enjoying Himself, wrestles with every trick, throws Cāṇūra into the air, lets him fall - and the great wrestler's fight is over.");
    stop1();
    this.pose(k, 'attack');
    this.pose(cn, 'scared');
    this.shake(0.3);
    await this.wait(0.6);
    this.pose(cn, 'defeated');
    this.pose(k, 'idle');
    await this.wait(0.9);
    await this.liberate(cn);
    await this.narrate('Beside Him Balarāma strikes Muṣṭika with his open palm, and the great wrestler falls, spent. Then Kūṭa, then Śala, then Tośala come, and are finished like the rest. The remaining wrestlers run for their lives.');
    stop2();
    this.pose(b, 'attack');
    this.pose(mu, 'scared');
    this.shake(0.3);
    await this.wait(0.6);
    this.pose(mu, 'defeated');
    this.pose(b, 'idle');
    await this.wait(0.9);
    await this.liberate(mu);
    this.music('mathura');
    await this.narrate('The cowherd boys of Vraja, who have been waiting at the edge of the ring, run to the brothers and clasp them. Drums and trumpets beat. The Mathurā brāhmaṇas cry out blessings. But Kaṁsa is not happy.');
    await this.say(kam, 'Stop the music! Stop all of it! Throw the cowherd boys out of the city! Take their wealth! Arrest Nanda, that fool! And kill Vasudeva, that traitor! And my father, Ugrasena - kill him too!', 'angry');
    const c = await this.ask(k, 'He is shouting. What shall we do, {name}?', [
      { text: 'Ask Kṛṣṇa to go and stop him.', prema: 1, aff: { sakha: 1 }, reply: 'Yes. Wait here. I will be a moment.', reply_expr: 'smile' },
      { text: 'Stand in front of Nanda to protect him.', aff: { elders: 1 }, reply: "Bābā will be proud of you. Stay with him, I'll come back.", reply_expr: 'smile' },
      { text: 'Shout "Kṛṣṇa!" as loud as you can.', aff: { gopi: 1 }, reply: 'I heard it. I always hear.', reply_expr: 'happy' },
    ]);
    this.pose(kam, 'fight');
    await this.walk(k, 'dais+0,1.4', true);
    this.face(k, kam); this.face(kam, k);
    this.pose(k, 'fight');
    await this.cam('dais+0,1.6', 9.0, 0.01);
    await this.narrate('The Lord, in anger, leaps up onto the high royal dais. Kaṁsa draws his sword and shield, circling - but Kṛṣṇa catches him by the hair, knocks off his crown, and throws him down from the platform. Then He falls upon the king.');
    this.pose(k, 'attack');
    this.pose(kam, 'scared');
    this.shake(0.6);
    this.sfx('thunder');
    await this.wait(0.6);
    this.pose(kam, 'defeated');
    this.pose(k, 'idle');
    await this.wait(0.8);
    await this.liberate(kam);
    await this.narrate("Kaṁsa, who for years had thought of Kṛṣṇa with fear, as he ate, drank, and slept, gains a form like the Lord's. The Lord drags the body across the ground, and the crowd cries out so loud that the clouds seem to shake.");
    this.flower_rain(4.0);
    await this.scene('arena', { time: 'morning', music: 'victory', mood: 'gold' });
    k = this.actor('krsna', 'dais+0,1.5');
    b = this.actor('balarama', 'dais+1.5,1.5');
    p = this.me('dais+-1.5,2');
    const wd = this.actor('gopi_elder', 'dais+0,3', { name: "Kaṁsa's queen" });
    await this.narrate("Kaṁsa's eight younger brothers rush at the brothers in revenge, but Balarāma with His club ends their anger quickly. The queens of Kaṁsa come out weeping, to embrace the body of their husband.");
    await this.say(k, 'Please do not cry. This is the way of things. A man gets back what he gave. I will see that the rites are done.', 'calm');
    await this.narrate('Kṛṣṇa Himself consoles the queens and performs the funeral rites. And then He runs to the dark cell where His mother and father have been kept for years.');

    await this.scene('prison', { time: 'morning', music: 'mathura', mood: 'gold' });
    const vs = this.actor('vasudeva', 'cell+-1,0.5', { name: 'Vasudeva' });
    const dv = this.actor('devaki', 'cell+1,0.5', { name: 'Devakī' });
    k = this.actor('krsna', 'door+0,1.5');
    b = this.actor('balarama', 'door+1.4,1.6');
    p = this.me('door+0.2,2.6');
    await this.cam('cell', 7.0, 1.0);
    await this.narrate('Here Kaṁsa locked Vasudeva and Devakī in chains and took their first six babies. At the door of their cell, two boys stand: one dark, one fair.');
    await this.walk_all([[k, 'cell+-0.2,1.0'], [b, 'cell+0.8,1.2']]);
    await this.say(vs, 'Is it…? Can it be? The Lord Himself has come, at the door of our cell. And I, in chains.', 'cry');
    await this.narrate('Their eyes fill with tears. Then Kṛṣṇa and Balarāma bow down, and, as ordinary children, break the chains with Their hands, and touch the feet of Their mother and father.');
    this.sfx('chime');
    await this.say(k, 'Mother, Father - we are sorry. All our childhood we were away from you, and could not give you our love. Please forgive Us. A child who does not serve his parents lives for nothing.', 'cry');
    await this.say(dv, 'My son. My son. My Kṛṣṇa.', 'cry');
    const hug = await this.ask('', 'Devakī holds out her arms to Kṛṣṇa. What does {name} do?', [
      { text: 'Step back and let mother and son have this moment.', aff: { elders: 1 }, prema: 1 },
      { text: 'Think of Yaśodā, who is still waiting in Vraja.', aff: { gopi: 1 }, prema: 1 },
      { text: 'Wipe your own tears quietly.', aff: { sakha: 1 } },
    ]);
    await this.say(k, '{name}, Mother Yaśodā will be so happy to hear this. Tell her I will come, when I can.', 'smile');
    await this.narrate("The brothers lead their parents out. They free Ugrasena, Kaṁsa's old father, from prison, put the crown on his head, and make him king, though He does not want it for Himself.");
    this.remember("I watched Kaṁsa fall at last, and saw Kṛṣṇa run to the dark cell and break His parents' chains. For the first time since He left Vraja, I saw Him cry.");
    await this.close_card();
  }
}
