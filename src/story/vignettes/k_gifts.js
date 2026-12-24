// src/story/vignettes/k_gifts.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Nanda has brought gifts from Vraja all the way to Kurukṣetra. Help him choose what to give.
import Kit from './_kit.js';

export const META = {
  title: 'Gifts from Vraja',
  spot: 'elders',
  era: ['kurukshetra'],
  from: 82,
  to: 84,
  repeat: false,
};

export default class KGifts extends Kit {
  async play() {
    const n = this.cast.nanda;
    await this.begin(n, 1.2, 0.7);
    await this.say(n, '{name}, look at all this. Pots of ghee, yogurt, sweets, new cloth woven by the gopīs. All the way from Vraja on the carts.', 'smile');
    await this.say(n, 'But what do you give a boy who owns a city of gold?', 'worried');
    const c = await this.ask(n, 'What should we give Him first?', [
      { text: 'The butter. Always the butter.', aff: { elders: 1 }, reply: "Ha! Yes. If He doesn't eat it before we've said hello.", reply_expr: 'happy' },
      { text: "A cowherd's stick and a buffalo horn - so He remembers who He is.", aff: { cows: 1 }, prema: 1, reply: "Oh, that's good. That's very good. Let the kings stare.", reply_expr: 'bliss' },
      { text: "Nothing. Just us. That's what He'll want.", prema: 1, reply: "Just us. …You may be right, child. But I'm bringing the butter anyway.", reply_expr: 'smile' },
    ]);
    await this.play_game('gather', { label: 'gifts', icon: 'item_butter', count: 3, objective: 'Unpack the gifts from the carts', spots: ['camp+-1.5,1.5', 'camp+1.5,-1.2', 'left+1.5,1.0'] });
    await this.walk(this.player, this.near(n, 1.2, 0.6));
    this.face(this.player, n);
    if (c === 1 && !this.has_keep('horn')) {
      await this.say(n, "Here - take the old horn first and blow it when He comes, the way I taught you when you were small. Then keep it. It's yours now.", 'bliss');
      this.keepsake('horn');
    }
    await this.say(n, 'There. Everything ready. Now all we need is Him.', 'smile');
    await this.leave();
  }
}
