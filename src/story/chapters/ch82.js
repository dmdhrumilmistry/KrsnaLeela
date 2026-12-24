// src/story/chapters/ch82.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.82 - Kurukṣetra: Kṛṣṇa and Balarāma meet the people of Vṛndāvana.
// Reads: Game.keepsakes, flag "message_to_krsna" ("come_home"/"we_are_well"/"silent_love"), flag "krsna_left".
import { Leela, Game } from '../leela.js';

export const INFO = {
  remembrance: 'The sun went dark at noon, and when it came back, so did He - standing in front of me, saying my name.',
};
const KEEP_LINES = {
  rope: 'the rope that was two fingers too short',
  feather: 'the peacock feather you picked up for Me',
  flute: 'the flute you once held for Me while I tied My dhotī',
  ball: 'the ball you threw that went into the Yamunā',
  stone: 'the little smooth stone you gave Me for luck',
};

export default class Ch82 extends Leela {
  async play() {
    await this.open_card('Kurukṣetra. The sun will go dark at noon. All of Vraja has walked for weeks to be here.');
    await this.scene('kurukshetra', { time: 'morning', music: 'story', mood: 'warm' });
    const nanda = this.actor('nanda', 'center+-1,0', { state: 'walk' });
    const yas = this.actor('yasoda', 'center+0.6,0.4', { state: 'walk' });
    const roh = this.actor('rohini', 'center+1.6,0', { state: 'walk' });
    const sri = this.actor('sridama', 'center+-2.4,0.8', { state: 'walk' });
    const ga = this.actor('gopi_a', 'left+1,0', { state: 'walk' });
    const gb = this.actor('gopi_b', 'left+2.2,0.4', { state: 'walk' });
    const p = this.me('front+0,-1');
    await this.cam('center', 9.0, 0.01);
    await this.narrate('Months of walking in bullock carts. Dust on every face. Yaśodā has not slept; her eyes keep searching every passing chariot, though she knows the Yadu camp is far on the other side of the great plain.');
    await this.say(sri, 'Look at the crowds! Kings from every land, sages in every colour of robe. All here for the eclipse. And somewhere among them… the Yadus.', 'surprised');
    if (this.flag('krsna_left')) {
      await this.say(nanda, "Our Kṛṣṇa left us when {name} was still small. It's been years, and still - I can see Him at every turn of the road.", 'sad');
    }
    await this.say(yas, "{name}, my child, hold my hand. The crowd is big and I don't want to lose even one more of mine.", 'worried');
    await this.walk(p, 'center+0.6,0.4');
    await this.time('noon', 1.0);
    this.mood('sorrow');
    await this.narrate('At the middle of the day, the sun goes black. A ring of fire hangs in a dark sky. Birds fall silent. The people of Kurukṣetra bow in the water of the sacred lake, and give gifts, and chant.');
    this.sfx('temple_bell');
    const c = await this.ask(nanda, 'In the dark, Nanda squeezes your shoulder. "What shall we ask for, {name}?"', [
      { text: 'To see Kṛṣṇa again.', aff: { sakha: 1 }, prema: 1, reply: 'That is what my heart is asking too.', reply_expr: 'sad' },
      { text: 'For everyone here to be well.', aff: { elders: 1 }, reply: 'A true child of Vraja.', reply_expr: 'smile' },
      { text: 'Nothing. Just to be here.', aff: { forest: 1 }, prema: 1, reply: 'Quiet and full. Yes.', reply_expr: 'bliss' },
    ]);
    this.mood('warm');
    await this.narrate('Light returns - and with it, a sound: horses, drums, conches. A column of chariots coming across the plain, with banners of gold. From one chariot a figure stands, dark as a monsoon cloud, with a yellow cloth, and a garland of forest flowers.');
    await this.cam('yadu_camp', 9.0, 1.5);
    let k = this.actor('krsna_prince', 'yadu_camp', { state: 'idle' });
    let b = this.actor('balarama_prince', 'yadu_camp+-1.8,0.2', { state: 'idle' });
    await this.say(ga, 'Kṛṣṇa…', 'cry');
    // The seek game: find Him in the crowd
    this.remove(k);
    this.remove(b);
    await this.narrate('The crowd closes in. A hundred chariots, thousands of people. In all that dust, where is He?');
    const r = await this.play_game('seek', { who: 'krsna_prince', spots: ['camp', 'pond', 'yadu_camp', 'left', 'right'], hint_lines: ['Maybe near the camps.', 'He loves water - try the pond.', 'Look where the Yadus gather.', 'Could He be at the edge of the crowd?', 'Try the other side.'] });
    k = this.actor('krsna_prince', 'yadu_camp+0,0', { state: 'idle' });
    b = this.actor('balarama_prince', 'yadu_camp+-1.8,0.2', { state: 'idle' });
    await this.cam('yadu_camp', 8.0, 0.8);
    // Nanda and Yaśodā
    await this.walk_all([[nanda, 'yadu_camp+-1,1'], [yas, 'yadu_camp+0.6,1.2'], [roh, 'yadu_camp+-2.8,1.1']], true);
    this.face(k, yas);
    this.face(b, roh);
    await this.say(yas, 'My Gopāla.', 'cry');
    this.pose(k, 'idle');
    await this.walk(k, 'yadu_camp+0.4,1.2', true);
    this.pose(k, 'hug');
    this.pose(yas, 'hug');
    await this.say(k, 'Ma. Mā! I came as soon as I could.', 'cry');
    await this.narrate("The King of Dvārakā falls at His mother's feet, and she lifts Him as she did when He was a baby, and holds Him to her chest so tightly that there is no room left for any royal robe between them. Tears wet her blouse; tears wet His crown.");
    this.pose(roh, 'hug');
    await this.say(b, 'Mother Rohiṇī! Bābā! It is Dāū. I have not forgotten.', 'happy');
    await this.walk(nanda, 'yadu_camp+-1.4,0.6');
    await this.say(nanda, 'My boys. My two boys. Look at you - big kings. And still our sons.', 'bliss');
    await this.say(k, 'Bābā, forgive Us for being so long away. We were busy with kings and wars - but We were never gone.', 'sad');
    // The gopīs
    await this.narrate('Behind them, at a short distance, stand the gopīs. They do not run. They do not speak. Years of waiting settle on their faces like a sunrise.');
    await this.walk(ga, 'yadu_camp+2.2,1');
    this.face(k, ga);
    await this.say(ga, '(She says nothing. Her eyes say it all.)', 'bliss');
    await this.narrate('Kṛṣṇa glances at them, and the gopīs glance back. They take Him in through their eyes, then through their hearts, and then embrace Him there, where no one can ever separate them again.');
    const d = await this.ask('', 'Everyone around you is silent. What do you do?', [
      { text: 'Hold back and let them have their moment.', aff: { gopi: 1 }, prema: 1 },
      { text: 'Run to Kṛṣṇa!', aff: { sakha: 1 } },
      { text: 'Stand by Yaśodā and keep her hand.', aff: { elders: 1 } },
    ]);
    // Krsna finds the player
    await this.narrate("And then, over His mother's shoulder, Kṛṣṇa's eyes fall on you. His face changes. He smiles the smile that is only ever for one person at a time.");
    await this.walk(p, 'yadu_camp+1.2,1.4');
    this.face(k, p);
    this.face(p, k);
    await this.cam(k, 5.0, 1.2);
    await this.say(k, '{name}.', 'smile');
    await this.say(k, 'You have grown. You were up to My elbow. Look at you now.', 'happy');
    let heard = false;
    for (const id of Object.keys(KEEP_LINES)) {
      if (Game.keepsakes.includes(id)) {
        await this.say(k, 'I remember so many things. You gave Me ' + KEEP_LINES[id] + ' - do you still have it?', 'mischief');
        heard = true;
        break;
      }
    }
    if (!heard) {
      await this.say(k, 'I remember how you used to follow Me through the tall grass, quiet as a calf, and never once give Me away to Mother.', 'mischief');
    }
    const e = await this.ask(k, 'I want to ask you something only an old friend could ask: are you happy, {name}?', [
      { text: 'Yes, because I live in Vraja, where You were.', aff: { elders: 1 }, prema: 1, reply: 'Then I am happy too. Vraja is where My heart stays.', reply_expr: 'bliss' },
      { text: 'I missed You every single day.', aff: { gopi: 1 }, prema: 1, reply: 'I know. I felt it in Dvārakā: a sweet, quiet pull, like a flute from far away.', reply_expr: 'bliss' },
      { text: 'I was angry that You left.', aff: { sakha: 1 }, reply: 'You may be. I will not argue. I left to do what must be done, but I never left My heart.', reply_expr: 'sad' },
    ]);
    if (this.flag('message_to_krsna', '') === 'come_home') {
      await this.say(k, "And you sent Me a message once: 'come home'. I heard you. I'm here, aren't I? For a while, at least.", 'smile');
    } else if (this.flag('message_to_krsna', '') === 'we_are_well') {
      await this.say(k, 'You sent word that you were all well. It was the best news I had that year, even though it made Me miss you more.', 'smile');
    } else if (this.flag('message_to_krsna', '') === 'silent_love') {
      await this.say(k, 'You sent Me no words at all, just your silence. I could hear every bit of it.', 'bliss');
    }
    const f = await this.ask(k, 'Now tell Me: when you remember Me, what do you see first?', [
      { text: 'The way You laughed with butter on Your face.', aff: { sakha: 1 }, prema: 1, reply: 'Ha! Mother still says I never washed it off.', reply_expr: 'laugh' },
      { text: 'The way You looked at the cows when You played.', aff: { cows: 1 }, prema: 1, reply: 'They are my best friends. Take care of them for Me.', reply_expr: 'smile' },
      { text: 'The flute in the dusk.', aff: { forest: 1 }, prema: 1, reply: 'I still play it, you know. Every evening. Very softly.', reply_expr: 'bliss' },
    ]);
    const ok = await this.quiz(k, 'A riddle, like old times: what grows bigger the more you give it away, and never runs out?', ['Love', 'Butter', 'A river', 'A story'], 0, 'Love. You have not changed.', 'Love, {name}! Butter is close, but it runs out, I have checked.');
    await this.say(k, 'Come. Sit between Mother and Me, and tell Me everything: how is the calf with the white forehead? Does Śrīdāmā still lose at wrestling? Is the Yamunā still blue?', 'happy');
    this.pose(p, 'sit');
    await this.say(p, '(You sit, and begin. It takes a very long time, and no one is in a hurry.)', 'smile');
    this.set_flag('met_krsna_kurukshetra');
    this.prema(1);
    this.remember('At Kurukṣetra, in the dust of a thousand chariots, Kṛṣṇa found me. He said my name, and asked if I was happy, and I told Him everything.');
    await this.close_card();
  }
}
