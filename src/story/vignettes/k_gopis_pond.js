// src/story/vignettes/k_gopis_pond.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// By the pond at Kurukṣetra, the gopīs of Vraja keep to themselves - and keep watching the Yadu tents.
import Kit from './_kit.js';

export const META = {
  title: 'The gopīs by the pond',
  spot: 'gopis',
  era: ['kurukshetra'],
  from: 82,
  to: 84,
  repeat: true,
};

export default class KGopisPond extends Kit {
  async play() {
    const gp = this.cast.gopi_a;
    await this.begin(gp);
    this.rename(gp, 'Lalitā');
    if (this.chapter === 82) {
      await this.say(gp, "{name}, look - those flags over there. Garuḍa on a banner. That's His chariot. He's here. He's right there.", 'surprised');
      await this.say(gp, "All those queens, and kings, and soldiers. And we're cowherd women with dust on our feet.", 'sad');
      await this.ask(gp, 'Should we go to Him?', [
        { text: "He'll come to you. He always came to you.", prema: 1, reply: "…He did, didn't He. Under the kadamba. Every time.", reply_expr: 'bliss' },
        { text: "Let's go right now - dust and all!", aff: { gopi: 1 }, reply: 'Dust and all! Ha! He always did like us dusty.', reply_expr: 'happy' },
        { text: "Let's wait with Mother Yaśodā. He'll go to her first.", aff: { elders: 1 }, reply: "Yes. That's right. Mothers first.", reply_expr: 'smile' },
      ]);
    } else {
      await this.say(gp, "He came to us, {name}. Alone, away from everyone. He asked if we'd forgotten Him. Forgotten Him!", 'bliss');
      await this.say(gp, "He said He'd been away because His work demanded it, but that He is in every living being - and in us most of all. That we're never apart from Him.", 'calm');
      await this.ask(gp, "Do you believe it? That He's with us even when He's in Dvārakā?", [
        { text: "I've felt it, every day since He left.", prema: 2, reply: 'So have I. I just wanted to hear someone else say it.', reply_expr: 'bliss' },
        { text: "I believe it. But I'd still rather see Him.", aff: { gopi: 1 }, reply: 'Ha! So would I. Both are true.', reply_expr: 'smile' },
      ]);
    }
    this.sfx('splash', 0.4);
    await this.narrate('A lotus bobs on the pond. Lalitā reaches out, picks it, and tucks it behind your ear.');
    await this.say(gp, "There. For the long road home. We'll take Vraja back with us - and He'll come along, inside.", 'smile');
    await this.leave();
  }
}
