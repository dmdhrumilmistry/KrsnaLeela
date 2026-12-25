// src/story/vignettes/k_gossip.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// A private moment with Kṛṣṇa at Kurukṣetra. He wants all the village news.
import Kit from './_kit.js';

export const META = {
  title: 'Village news for Kṛṣṇa',
  spot: 'krsna',
  era: ['kurukshetra'],
  from: 83,
  to: 84,
  repeat: false,
};

export default class KGossip extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    await this.narrate("He is taller now, crowned, with a king's jewels at His throat. But when He sees you, His face does exactly what it did when you were small.");
    await this.say(k, '{name}! Come here. Quickly - before another king wants to talk to Me about taxes.', 'happy');
    const cn = this.flag('calf_name', '');
    if (cn !== '') {
      await this.say(k, `Tell Me first - ${cn}. The calf with the bell. Is she still alive? Does she still wander off?`, 'calm');
    } else {
      await this.say(k, 'Tell Me first - the calf with the bell, the one who always wandered off. Is she still alive?', 'calm');
    }
    await this.ask(k, '', [
      { text: "She's old now, and slow - but she still wanders, and she still comes back.", aff: { cows: 1 }, reply: "Good. Good. Tell her I'm glad. Tell her I said she was always My favourite. Don't tell the others.", reply_expr: 'bliss' },
      { text: 'She has calves of her own now. They all wander off too.', aff: { cows: 1 }, prema: 1, reply: 'Ha! A whole family of wanderers. She taught them well.', reply_expr: 'happy' },
    ]);
    await this.say(k, "Now. Gossip. Everything. Who's quarrelling, who's married, whose cow ate whose sari?", 'mischief');
    const c = await this.ask(k, '', [
      { text: "Subala's cow had twins, and he named them after You and Balarāma.", aff: { sakha: 1 } },
      { text: 'The gopīs still hang their butter pots high - out of habit.', aff: { gopi: 1 } },
      { text: 'The peacocks stopped dancing after You left. They started again last rains.', aff: { forest: 1 } },
      { text: "Nothing's changed, Kṛṣṇa. We just miss You.", prema: 1 },
    ]);
    switch (c) {
      case 0: {
        await this.say(k, "Twins! Named after us! Does the Balarāma one push the Kṛṣṇa one around? It does, doesn't it.", 'happy');
        break;
      }
      case 1: {
        await this.say(k, 'Out of habit! Ha ha! Tell them to keep doing it. I might come back for practice.', 'mischief');
        break;
      }
      case 2: {
        await this.say(k, 'They started again? Then the rains were good. And someone must have been kind to them.', 'smile');
        break;
      }
      case 3: {
        await this.say(k, "…Nothing's changed. That's the best news anyone has given Me in years.", 'bliss');
        break;
      }
    }
    await this.say(k, 'In Dvārakā, everyone wants something from Me. In Vraja, nobody ever wanted anything - except Me. Do you know how rare that is?', 'calm');
    await this.leave();
  }
}
