// src/story/vignettes/k_keepsake.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// "Do you still have it?" - Kṛṣṇa asks about the things He gave you.
import { Game } from '../leela.js';
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = {
  title: 'Do you still have it?',
  spot: 'krsna',
  era: ['kurukshetra'],
  from: 83,
  to: 84,
  repeat: false,
};
const LINES = {
  feather: ['The peacock feather from My crown.', 'You kept it! Is it a bit bald now? Mine always went bald. Still beautiful.'],
  flute: ['The little flute You cut for me.', 'The squeaky one! Play it for Me. …Yes. Exactly as squeaky as I remember. Perfect.'],
  mirror: ['The little mirror, from the day of the tilak.', 'Look in it now - no, wait. Let Me paint one more tilak first. For old times.'],
  gunja_mala: ['The guñjā necklace we swapped.', "I still have yours, you know. It's in a box in Dvārakā, next to the most precious things I own."],
  bell: ["The calf's first bell.", "Ting! Ha - I'd know that sound anywhere. She's calling Me."],
  garland: ['The garland of five flowers - dried now.', "Dried, and still smelling of the forest. That's what love does to flowers."],
  rope: ['A piece of the rope from the mortar.', "That rope! Two fingers short. …Don't show Mother, she'll want to try again."],
  sweet: ['Nothing, really. You ate the laḍḍu.', "I did, didn't I. Before you finished saying so. I'm still not sorry."],
};

export default class KKeepsake extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    await this.say(k, '{name}. Come and sit with Me a moment. I want to ask you something, and I want an honest answer.', 'calm');
    const owned = [];
    for (const id of Object.keys(LINES)) {
      if (Game.keepsakes.includes(id) || gd.cmdline_args().includes('--keeps')) {
        owned.push(id);
      }
    }
    if (owned.length === 0) {
      await this.say(k, 'Did you keep anything from those days? A feather, a seed, a bit of rope?', 'smile');
      await this.ask(k, '', [
        { text: 'Nothing in my hands, Kṛṣṇa. Everything in my heart.', prema: 2, reply: "That's the best place to keep things. Nobody can steal from there. Not even a butter thief.", reply_expr: 'bliss' },
      ]);
    } else {
      await this.say(k, 'Do you still have it? Anything from Vraja - anything from Me?', 'smile');
      const opts = [];
      for (const id of owned.slice(0, 4)) {
        opts.push({ text: '(Show Him) ' + String(LINES[id][0]), prema: 1 });
      }
      const c = await this.ask(k, '', opts);
      const id = owned[c];
      this.emote(k, 'love');
      await this.say(k, LINES[id][1], 'bliss');
    }
    if (!this.has_keep('conch')) {
      await this.say(k, "Now it's My turn. I found this on the shore at Dvārakā and thought - this is for {name}. Hold it to your ear.", 'smile');
      this.keepsake('conch');
      this.remember('At Kurukṣetra, Kṛṣṇa gave me a small conch from the shore of Dvārakā. It hums like the sea - and, if I listen closely, like a flute.');
      await this.narrate('You hold it to your ear. It hums like the sea. And underneath that - very faint - something that sounds like a flute.');
    }
    await this.quiz(k, 'One last riddle, for old times: I have a hundred eyes and none can see - where am I now?', ['Still in Your crown', 'In Vraja, on the peacocks', 'In my heart'], 0, 'Still in My crown! I never took it off. Not once, in all these years.', "Ha - it's still in My crown! Look. I never took it off.");
    await this.leave();
  }
}
