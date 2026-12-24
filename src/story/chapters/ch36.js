// src/story/chapters/ch36.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.36 - The slaying of Ariṣṭa, the bull demon; Nārada tells Kaṁsa the
// truth, and Kaṁsa sends Akrūra.
// Read: https://vedabase.io/en/library/sb/10/36/
import { Leela, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: "A bull as big as a hill charged into the village, and Kṛṣṇa waited for him with His arm on a friend's shoulder.",
};

export default class Ch36 extends Leela {
  async play() {
    await this.open_card('Evening in Vraja. The ground starts to shake - something enormous is coming.');
    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    const y = this.actor('yasoda', 'churn', { face: 1 });
    const ga = this.actor('gopi_a', 'neighbour+0,1', { face: 1 });
    const gb = this.actor('gopi_b', 'tulasi+1,0.4', { face: -1 });
    const cows = [];
    for (let i = 0; i < 4; i++) {
      cows.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', gd.fmt('cowshed+%f,%f', [-i * 1.6, i % 2 * 1.4]), { face: -1 }));
    }
    const k = this.actor('krsna', 'yard_right+1,0', { face: -1 });
    const sd = this.actor('sridama', 'yard_right+2,0.6', { face: -1 });
    let p = this.me('courtyard+1.6,1.2');
    await this.cam('courtyard+2,0', 9.0, 0.01);
    await this.narrate('The cows are home, the lamps are being lit. Then - a bellow so deep it rattles the pots on the shelves.');
    this.sfx('rumble');
    this.shake(0.5);
    this.music('danger');
    this.mood('crimson');
    const ar = this.actor('arista', 'gate', { face: -1, scale: 1.6 });
    this.fx('dust', 'gate', { amount: 60, radius: 3.0 });
    await this.narrate('Through the gate comes a bull - but no bull was ever this big. His hump is like a mountain, and clouds seem to cling around it. His horns are sharp as spears, and his hooves rip up the earth. It is Ariṣṭa, a demon sent by Kaṁsa.');
    this.pose(ar, 'charge');
    for (const cw of cows) {
      this.pose(cw, 'run');
      this.go(cw, 'path_west', true);
    }
    this.pose(ga, 'scared');
    this.pose(gb, 'scared');
    await this.say(ga, 'Govinda! Govinda, save us!', 'cry');
    await this.play_game('dodge', { hazard: 'debris', seconds: 8.0, density: 0.5 });
    const c = await this.ask('', 'Everyone is running. What do you do?', [
      { text: 'Pull Mother Yaśodā behind the cowshed wall.', aff: { elders: 2 } },
      { text: 'Run to stand beside Kṛṣṇa.', aff: { sakha: 1 }, prema: 1 },
      { text: 'Herd the frightened calves out of the way.', aff: { cows: 2 } },
    ]);
    if (c === 0) {
      await this.walk(p, y.global_position.clone().add(V(0.6, 0, 0.6)), true);
      await this.say(y, "Where's my son? WHERE is my son?", 'worried');
    } else if (c === 1) {
      await this.walk(p, k.global_position.clone().add(V(-0.8, 0, 0.6)), true);
    } else {
      await this.play_game('herd', { animal: 'calf', count: 2, pen: 'cowshed', objective: 'Get the calves into the shed' });
    }
    await this.say(k, "Don't be afraid! Stay back, everyone.", 'calm');
    this.face(k, ar);
    await this.say(k, "You! Fool! Scaring My cows and My people? I'm right here - I'm the one who deals with troublemakers like you.", 'angry');
    this.sfx('drum_dha');
    await this.narrate("Kṛṣṇa slaps His arms with His palms - CRACK - and the sound makes the demon wild with rage. And then, calmly, Kṛṣṇa rests one arm on Śrīdāmā's shoulder and waits.");
    this.walk(sd, k.global_position.clone().add(V(0.6, 0, 0.2)));
    await this.say(sd, "(very quietly) Kṛṣṇa… he's REALLY big.", 'worried');
    this.pose(ar, 'charge');
    this.sfx('rumble');
    await this.walk(ar, k.global_position.clone().add(V(2.0, 0, 0)), true);
    this.pose(k, 'fight');
    this.shake(0.6);
    this.sfx('whoosh');
    await this.narrate('Ariṣṭa paws the ground, lowers his horns and charges. Kṛṣṇa seizes him by both horns and hurls him a long way back - like one elephant shoving another.');
    ar.teleport(k.global_position.clone().add(V(6.0, 0, 0)));
    await this.narrate('The bull staggers up, sweating, snorting, and charges again.');
    const h = await this.play_game('hold', { title: 'Hold the gate!', hint: 'Help Śrīdāmā keep the gate shut behind Kṛṣṇa so the cows stay safe!', seconds: 8.0, difficulty: 0.6, icon: 'aff_cows' });
    await this.walk(ar, k.global_position.clone().add(V(1.6, 0, 0)), true);
    this.shake(0.8);
    this.sfx('thunder');
    await this.narrate('This time Kṛṣṇa catches the horns, knocks him down with His foot, and wrings him out like a wet cloth. He pulls off one horn and strikes him with it - until the demon lies still.');
    await this.liberate(ar, k);
    this.mood('gold');
    this.music('victory');
    this.flower_rain(5.0);
    this.pose(k, 'idle');
    await this.narrate("The demigods rain flowers. Kṛṣṇa walks back into the village with Balarāma, the gopīs' eyes following Him like bees.");
    await this.walk(p, k.global_position.clone().add(V(1.0, 0, 0.8)));
    this.face(k, p);
    const q = await this.ask(k, '{name}, be honest - was he really a bull?', [
      { text: "No. Bulls don't have eyes like that.", aff: { cows: 1 }, reply: 'Right. Our bulls are gentle. That one only wore the shape.', reply_expr: 'calm' },
      { text: "Whatever he was, You weren't afraid at all.", prema: 1, reply: "Why be afraid? I had My arm on Śrīdāmā. Nothing's scary with a friend there.", reply_expr: 'smile' },
      { text: 'Can I keep the other horn?', aff: { sakha: 1 }, reply: 'Ha! The horn went back where he came from. Use your buffalo horn instead.', reply_expr: 'laugh' },
    ]);

    // Nārada and Kaṁsa - a vision of Mathurā
    await this.caption('Far away, in Mathurā…', 2.4);
    await this.scene('hall', { time: 'night', music: 'mathura', mood: 'crimson', vision: true });
    const ks = this.actor('kamsa', 'throne', { face: 1, state: 'sit' });
    const na = this.actor('narada', 'before_throne+2,0.6', { face: -1 });
    await this.cam('before_throne', 7.0, 0.01);
    await this.narrate('In Mathurā, in the palace of Kaṁsa, the cruel king, the sage Nārada - who wanders everywhere playing his vīṇā and singing of the Lord - has come to visit.');
    await this.say(na, "King, you have been deceived. The baby girl you tried to kill was Yaśodā's daughter. Kṛṣṇa is the son of Devakī. And Balarāma is Rohiṇī's son. Vasudeva hid them both with Nanda in Vraja, out of fear of you. They are the ones who killed your demons.", 'calm');
    this.pose(ks, 'fight');
    await this.say(ks, 'VASUDEVA! I will cut him down myself!', 'angry');
    await this.say(na, 'Why kill the father? It is his sons who will be your death.', 'calm');
    await this.narrate('Kaṁsa throws Vasudeva and Devakī back into iron chains. He sends the horse-demon Keśī to Vraja. He calls his wrestlers Cāṇūra and Muṣṭika and orders an arena built. He tells his elephant keeper to station the mad elephant Kuvalayāpīḍa at the arena gate. And he announces a bow sacrifice, to begin on the fourteenth day of the moon.');
    const ak = this.actor('akrura', 'before_throne+-2,0.6', { face: 1 });
    await this.say(ks, "Akrūra, my friend - you are a generous man. Take your chariot to Vraja. Bring me Nanda's two boys, for the festival. Bring the cowherds with their gifts. And then… we'll see.", 'mischief');
    await this.say(ak, 'A clever plan, my king. But results are in the hands of fate. …I will go.', 'sad');
    await this.narrate('Akrūra bows and leaves. Inside, his heart is pounding - not with fear, but with a joy he dares not show. He is going to see Kṛṣṇa.');

    await this.scene('vrindavan', { time: 'night', music: 'vraja_evening', mood: 'moon' });
    const k2 = this.actor('krsna', 'courtyard+0.6,0.4', { face: -1, state: 'sit' });
    p = this.me('courtyard+-0.6,0.8');
    this.pose(p, 'sit');
    await this.cam('courtyard', 6.0, 0.01);
    await this.narrate('Back in Vraja, Kṛṣṇa sits with you on the cool courtyard step, looking at the moon. For a long time He says nothing.');
    const w = await this.ask(k2, '{name}… if one day I had to go somewhere far away, would you remember Me?', [
      { text: "You're not going anywhere. Don't joke like that.", aff: { sakha: 1 }, reply: '(He laughs, but it is a small laugh.) No. Of course not. Silly question.', reply_expr: 'sad' },
      { text: 'Every day. Every hour.', prema: 2, reply: "Then I'll never really be far.", reply_expr: 'calm' },
      { text: "I'd follow You.", prema: 1, aff: { sakha: 1 }, reply: "I know you would. …Let's not talk about it. Look at the moon.", reply_expr: 'smile' },
    ]);
    this.set_flag('krsna_asked_remember', w);
    this.remember("A bull as big as a hill charged into Vraja and Kṛṣṇa waited for him with His arm on Śrīdāmā's shoulder. That night He asked me if I would remember Him, if He ever went away.");
    await this.close_card();
  }
}
