// src/story/chapters/ch26.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.26 - Wonderful Kṛṣṇa: the cowherds question Nanda; Garga's words.
// Read: https://vedabase.io/en/library/sb/10/26/
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: 'The grown-ups asked who He really was. Nanda only smiled and said: whoever He is, He is ours.',
};

export default class Ch26 extends Leela {
  async play() {
    await this.open_card('Around the evening fire, the cowherd men cannot stop talking about one seven-year-old boy.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    const n = this.actor('nanda', 'teller', { face: 1, state: 'sit' });
    const u = this.actor('gopa_elder', 'seat_l', { face: 1, state: 'sit', name: 'Upananda' });
    const m2 = this.actor('gopa_elder', 'seat_r', { face: -1, state: 'sit', name: 'Old cowherd' });
    m2.set_tint(C(0.92, 0.9, 0.86));
    const sd = this.actor('sridama', 'seat_l2', { face: 1, state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 6.5, 0.01);
    await this.narrate("A few days after the great storm, the cowherd men sit around the fire. Their voices are low. Upananda, Nanda's elder brother, speaks first.");
    await this.say(u, "Nanda, we have to talk about your boy. Think of everything He has done - and He's only seven!", 'surprised');
    await this.say(m2, "Let's count. The children remember better than we do - {name}, help us.", 'smile');
    await this.play_game('memory', { title: 'Remember His wonders', icons: ['item_butter', 'item_butter', 'keep_rope', 'keep_rope', 'keep_lotus', 'keep_lotus', 'keep_stone', 'keep_stone', 'keep_horn', 'keep_horn', 'keep_bell', 'keep_bell'], seconds: 60.0 });
    await this.say(u, 'As a newborn, His eyes hardly open, He drank the life out of the witch Pūtanā. At three months, one kick of His tiny foot overturned a loaded cart.', 'surprised');
    await this.say(m2, 'At one year, the whirlwind demon carried Him up into the sky - and He strangled it. He dragged a mortar between two arjuna trees and pulled them both down by the roots.', 'surprised');
    const c = await this.ask(u, '{name}, you were with Him in the pastures. What else?', [
      { text: 'He tore the crane demon Baka apart by the beak.', aff: { sakha: 1 } },
      { text: "He danced on Kāliya's heads and made the river clean.", aff: { forest: 1 } },
      { text: 'He swallowed a forest fire - I was there!', aff: { sakha: 1 }, prema: 1 },
    ]);
    await this.say(m2, 'And the calf demon, and the ass demon in the palm forest, and Pralamba…', 'surprised');
    await this.quiz(u, 'And how old was He when He lifted Govardhana for seven days?', ['Five', 'Seven', 'Twelve', 'Nobody knows'], 1, 'Seven! Seven years old, holding up a mountain like a lotus flower.', 'Seven, child! Only seven. Holding it like a lotus flower.');
    await this.say(u, 'Nanda - how can a boy like this be born among simple cowherds like us? And why can none of us stop loving Him - and why does He love us so?', 'worried');
    await this.say(m2, "We don't doubt Him. We doubt ourselves. Who is He?", 'worried');

    // Nanda remembers Garga
    await this.say(n, 'Listen, brothers. Put your doubts down. Let me tell you what Garga Muni said when he named Him.', 'calm');
    await this.scene('gokula', { time: 'morning', music: 'story', mood: 'warm', vision: true });
    const gm = this.actor('garga', 'cowshed+-1.4,0.2', { face: -1, state: 'sit' });
    const nn = this.actor('nanda', 'cowshed+-3,0.4', { face: 1, state: 'sit' });
    const yy = this.actor('yasoda', 'cowshed+-3.6,1.2', { face: 1, state: 'sit' });
    const kb = this.actor('krsna_baby', 'cowshed+-2.4,1.0', { face: 1, state: 'sit' });
    await this.cam('cowshed+-2,0.6', 6.0, 0.01);
    await this.narrate('Years ago, in a quiet cowshed so that no spy of Kaṁsa would know, the great sage Garga Muni, priest of the Yadus, had performed the naming ceremony.');
    await this.say(gm, 'This child comes in every age. In earlier ages He came white, then red, then golden. Now He has come dark, like a rain cloud - so call Him Kṛṣṇa.', 'calm');
    await this.say(gm, "Once He was born as the son of Vasudeva, so the wise also call Him Vāsudeva. He has many names and forms, for all His qualities and deeds. I know them; ordinary people don't.", 'calm');
    await this.say(gm, 'He will fill Gokula with joy. He will lift you out of every trouble. Long ago, when the world had no good rulers and thieves preyed on honest people, He came and protected the good. No enemy can defeat those who love Him.', 'smile');
    await this.say(gm, "In His qualities, His beauty, His power and His fame, He is equal to Nārāyaṇa Himself. So, Nanda - raise Him with great care, and don't be astonished at anything He does.", 'bliss');
    this.fx('sparkle', kb.head_position(), { amount: 24 });
    this.emote(kb, 'love');

    await this.scene('firelight', { time: 'night', music: 'vraja_evening', mood: 'fire' });
    const n2 = this.actor('nanda', 'teller', { face: 1, state: 'sit' });
    const u2 = this.actor('gopa_elder', 'seat_l', { face: 1, state: 'sit', name: 'Upananda' });
    const m3 = this.actor('gopa_elder', 'seat_r', { face: -1, state: 'sit', name: 'Old cowherd' });
    m3.set_tint(C(0.92, 0.9, 0.86));
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 6.5, 0.01);
    await this.say(n2, 'So I think: my son must be a portion of Nārāyaṇa. Who else would keep us all out of trouble so easily?', 'smile');
    await this.say(u2, 'Then our doubts are gone. Glory to Nanda - and to his wonderful son!', 'happy');
    await this.narrate('The men bow to Nanda, and in their hearts to Kṛṣṇa. But their faces do not grow more distant or more solemn. If anything, they love Him even more.');
    const w = await this.ask(n2, '{name}. Will you think of Him differently now?', [
      { text: "No. He's still Kṛṣṇa, who steals our lunch.", aff: { sakha: 1 }, prema: 1, reply: 'Good. Neither will I. To me He will always be my little Gopāla.', reply_expr: 'bliss' },
      { text: "Maybe I'll bow to Him a bit more.", aff: { elders: 1 }, reply: "Bow as much as you like - He'll just pull you up to wrestle.", reply_expr: 'laugh' },
    ]);

    // Kṛṣṇa comes
    this.sfx('step_grass');
    const k = this.actor('krsna', 'path_east', { face: -1 });
    await this.walk(k, 'seat_front+1.2,0.4');
    this.face(k, p);
    this.pose(k, 'sit');
    await this.narrate('Footsteps. Kṛṣṇa slips out of the dark, yawning, and sits down next to you by the fire, His shoulder against yours.');
    await this.say(k, "(whispering) Were they talking about Me? They were, weren't they. I could hear Father from the cowshed.", 'mischief');
    const tell = await this.ask(k, 'What did they say?', [
      { text: "That You're like Nārāyaṇa.", prema: 1, reply: 'Nārāyaṇa? Ha. Nārāyaṇa never gets scolded for stealing butter.', reply_expr: 'mischief' },
      { text: "That You've killed a lot of demons for a seven-year-old.", aff: { sakha: 1 }, reply: 'They keep turning up! What am I supposed to do, invite them for lunch?', reply_expr: 'laugh' },
      { text: 'Nothing. Grown-up talk.', aff: { elders: 1 }, reply: 'Ohh, so you can keep secrets too. Good.', reply_expr: 'smile' },
    ]);
    if (this.flag('damodara_secret')) {
      await this.say(k, "You kept My secret once, you know - the day of the broken yogurt pot. I haven't forgotten.", 'smile');
    }
    await this.narrate('He is quiet for a moment, poking the fire with a stick.');
    const who = await this.ask(k, '{name}… who do you think I am?', [
      { text: "My friend. That's all I need to know.", aff: { sakha: 2 }, prema: 1, reply: "That's all I want you to know. Everything else just makes people stand further away.", reply_expr: 'bliss' },
      { text: 'The Lord of everything - playing cowherd.', prema: 2, reply: 'Shh! If that gets out, nobody will let Me lose at wrestling anymore.', reply_expr: 'mischief' },
      { text: "Mother Yaśodā's naughty son.", aff: { elders: 1 }, prema: 1, reply: "That's the name I like best of all.", reply_expr: 'happy' },
      { text: "I don't know. But I know I love You.", prema: 2, reply: 'Then you know the most important thing. The rest can wait.', reply_expr: 'calm' },
    ]);
    this.set_flag('who_is_krsna', who);
    this.emote(k, 'love');
    await this.narrate('The fire burns low. Somewhere, a calf calls for its mother, and Kṛṣṇa answers it with a soft little moo, and laughs.');
    this.remember('The elders asked Nanda who Kṛṣṇa really is. Then Kṛṣṇa sat by the fire with me and asked me the same question.');
    await this.close_card();
  }
}
