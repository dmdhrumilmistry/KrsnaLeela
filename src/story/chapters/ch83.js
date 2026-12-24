// src/story/chapters/ch83.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.83 - Draupadī meets Kṛṣṇa's queens; Kṛṣṇa's words to the gopīs.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: "Queens told how they married Him, and then He sat among the gopīs and said what no king's court had ever heard: that He could not be farther from them than space is from a pot.",
};

export default class Ch83 extends Leela {
  async play() {
    await this.open_card("The eclipse is past. Draupadī, queen of the Pāṇḍavas, sits with Kṛṣṇa's queens and asks a lovely question.");
    await this.scene('kurukshetra', { time: 'afternoon', music: 'story', mood: 'gold' });
    const dr = this.actor('draupadi', 'camp+-1,0', { state: 'sit' });
    const rk = this.actor('rukmini', 'camp+1,0', { state: 'sit' });
    const sb = this.actor('satyabhama', 'camp+0,1.2', { state: 'sit' });
    const ga = this.actor('gopi_a', 'camp+-2.6,1.4', { state: 'sit' });
    let p = this.me('camp+-1.6,2.4');
    this.pose(p, 'sit');
    await this.cam('camp', 7.0, 0.01);
    await this.narrate("In the shade of a great tent, the Pāṇḍavas' wife sits with the wives of Kṛṣṇa. The gopīs of Vraja sit a little apart, listening. You, being just the right age to be forgotten by the grown-ups, find a corner among the cushions.");
    await this.say(dr, 'Ladies, I have a question that has made me curious for years. Kṛṣṇa is God Himself - and yet He has married all of you. How did it come about? Tell me each of you.', 'smile');
    await this.say(rk, 'Dear Draupadī, I shall begin. My brother Rukmī wanted to give me to Śiśupāla, whom I could not bear. I sent a brāhmaṇa to Kṛṣṇa with a letter, just before the wedding.', 'smile');
    const c = await this.ask(rk, 'What do you think He did, {name}?', [
      { text: 'Raced to her chariot and carried her away.', aff: { sakha: 1 }, prema: 1, reply: 'Exactly. Right out of the crowd.', reply_expr: 'happy' },
      { text: 'Sent a messenger back.', aff: { elders: 1 }, reply: 'He came Himself, on His fastest horses.', reply_expr: 'smile' },
      { text: 'Asked Balarāma to decide.', aff: { forest: 1 }, reply: 'He asked no one. He simply came.', reply_expr: 'laugh' },
    ]);
    await this.say(sb, 'Mine was a different tale. My father lost a jewel, the Syamantaka, and Kṛṣṇa was falsely blamed. He went into a cave, fought the bear king Jāmbavān for many days, and returned with the jewel - and also with a bride, Jāmbavatī.', 'happy');
    await this.say(sb, 'My father felt so guilty for the false blame, he gave me to Kṛṣṇa, and the jewel with me.', 'smile');
    const r = await this.play_game('memory', { title: "Remember the queens' stories", icons: ['keep_jewel', 'keep_lotus', 'keep_conch', 'keep_garland', 'keep_mirror'], seconds: 45 });
    await this.narrate("Others spoke in turn. Kālindī, who performed austerities by the Yamunā for Kṛṣṇa's sake. Mitravindā, who chose Him at her own bride-choosing. Satyā, who won Him by seeing Him tame seven fierce bulls. Bhadrā, His cousin. Lakṣmaṇā, who shot an arrow at a fish by looking in its reflection.");
    await this.say(ga, '(softly) Each story is a bright river. But to me they all run to the same sea.', 'bliss');
    const d = await this.ask(dr, "{name}, you've been very quiet. Which story do you like best?", [
      { text: "Rukmiṇī's - the letter and the horses.", aff: { gopi: 1 } },
      { text: "Satyabhāmā's - the jewel and the bear.", aff: { forest: 1 } },
      { text: "Kālindī's - she waited by the Yamunā.", aff: { gopi: 1 }, prema: 1 },
    ]);
    await this.narrate("The last queens - sixteen thousand, who had been rescued from the demon Naraka's palace - said simply: we asked for nothing but the dust of His feet. He accepted each one, and each one, in her palace, knows Him as hers.");
    await this.say(dr, 'Every one of you is beloved, and yet each loves Him differently. Thank you for telling me.', 'bliss');
    // Part two: Kṛṣṇa's words to the gopīs
    await this.walk(p, 'pond+-1,1');
    await this.scene('kurukshetra', { time: 'dusk', music: 'separation', mood: 'gold' });
    const k = this.actor('krsna_prince', 'pond', { state: 'sit', name: 'Kṛṣṇa' });
    const gb = this.actor('gopi_b', 'pond+-1.6,0.8', { state: 'sit' });
    const gc = this.actor('gopi_c', 'pond+1.6,0.6', { state: 'sit' });
    const ga2 = this.actor('gopi_a', 'pond+0,1.6', { state: 'sit' });
    p = this.me('pond+2.6,2.2');
    this.pose(p, 'sit');
    await this.cam('pond', 6.0, 0.01);
    await this.narrate('In the evening, at the edge of the lake, Kṛṣṇa sits with the gopīs. He is quiet for a time, as He used to be when the cows were slow. You stay far enough away not to listen, close enough to see their faces.');
    await this.say(k, 'Dear ones, did you think I forgot you? Not for a day.', 'sad');
    await this.say(gb, 'We thought of You through all the nights. We heard the flute in the wind.', 'cry');
    await this.say(k, 'I did not stay away by My own wish. But hear this: all things are made of five elements, and they are in all things and outside them. In the same way, I am in you, within you, and also beyond.', 'smile');
    await this.say(k, 'Space is inside every pot, and also around it. No pot can ever be without space. Just so, none of you can ever be without Me, nor I without you.', 'calm');
    const e = await this.ask(k, "Does that seem like a good answer, {name}? You can tell Me if it doesn't.", [
      { text: "It's a good answer. I'll remember it.", aff: { elders: 1 }, prema: 1, reply: 'Then your heart is a very fine pot.', reply_expr: 'smile' },
      { text: "I'd still rather You were here.", aff: { sakha: 1 }, reply: 'So would I, friend. So would I.', reply_expr: 'sad' },
      { text: '(Say nothing, and just look at the water.)', aff: { gopi: 1 }, prema: 1, reply: 'That is the best answer of all.', reply_expr: 'bliss' },
    ]);
    await this.narrate('The gopīs dry their tears. Something has loosened in them - the ache has not gone, but it has become a warmth, like a lamp lit inside a house that was once dark.');
    await this.say(gc, 'Kṛṣṇa, wherever You are, may our minds be with You. Even if our eyes cannot see You.', 'bliss');
    await this.say(k, 'They will be. And you will be with Me.', 'smile');
    const ok = await this.quiz(k, 'A small riddle for the road, {name}: how is Kṛṣṇa like space in a pot?', ['He is inside and outside everything', 'He is empty', 'He is a pot', 'He is far away'], 0, 'Inside and outside - you were listening.', 'Inside and outside everything, {name}. Both near and far at once.');
    this.remember('I sat among the queens and listened to the stories of how Kṛṣṇa married each one. Then at the lake He told the gopīs He is always within them, like space in a pot.');
    await this.close_card();
  }
}
