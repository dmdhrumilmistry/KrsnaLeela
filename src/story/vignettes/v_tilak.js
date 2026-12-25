// src/story/vignettes/v_tilak.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa paints a tilak on your forehead with red earth from the hills - and you paint His.
import Kit from './_kit.js';

export const META = { title: 'Paint a tilak', spot: 'krsna', era: ['vrindavan'], from: 14, to: 39, repeat: true };

export default class VTilak extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k, 1.0, 0.6);
    await this.say(k, "{name}, hold still. I found the best red earth on the hillside - look at the colour! Today you're getting a proper tilak.", 'mischief');
    await this.say(k, "But Me first. You paint Mine. Steady hands - if it's crooked, Dādā will laugh at Me all day.", 'smile');
    const r = await this.play_game('trace', { title: "Paint Kṛṣṇa's tilak", shape: 'tilak' });
    if ((r.score ?? 1.0) >= 0.6) {
      await this.say(k, "Straight as a flute! I'll wear it all day.", 'happy');
      this.affinity('sakha', 1);
    } else {
      await this.say(k, "It's… a little bit like a river. A winding river. I like rivers.", 'mischief');
    }
    const c = await this.ask(k, 'Now yours. What shall I paint on you?', [
      { text: 'A tilak just like Yours.', prema: 1 },
      { text: 'A little lotus.', aff: { forest: 1 } },
      { text: "Dots, like a peacock's feather.", aff: { sakha: 1 } },
      { text: 'Surprise me.', aff: { gopi: 1 } },
    ]);
    await this.narrate("He dips one fingertip in the red paste and paints, tongue between His teeth, very serious, like an artist in a king's court.");
    await this.wait(0.6);
    this.emote(k, 'star');
    if (c === 3) {
      await this.say(k, "Done. It's a cow. …It's a very small cow. You'll see.", 'mischief');
    } else {
      await this.say(k, "Done! Oh, it's good. I'm very talented.", 'happy');
    }
    if (this.has_keep('mirror')) {
      await this.say(k, "Have you still got the little mirror? Look - isn't it the best tilak in Vraja?", 'smile');
      await this.me_say('The very best.');
    } else if (this.earned(['sakha', 'forest'], 6)) {
      await this.say(k, "Wait - you can't see it! Here. Mother gave Me this from her old box. She said I could give it to someone I like.", 'smile');
      await this.narrate('He presses a little round mirror into your hand - polished bronze, warm from His pocket. In it you see your own forehead, and the red mark of His finger.');
      this.keepsake('mirror');
      this.remember('Kṛṣṇa painted a tilak on my forehead, then gave me a little mirror so I could see His work.');
      this.prema(1);
    } else {
      await this.say(k, "You can't see it, can you? Go and look in the Yamunā. One day I'll find you a mirror. A real one.", 'smile');
    }
    await this.leave();
  }
}
