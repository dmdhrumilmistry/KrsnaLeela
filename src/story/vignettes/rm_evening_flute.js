// src/story/vignettes/rm_evening_flute.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Everyone in Vraja swears they still hear a flute at dusk. Do you?
import { V } from '../leela.js';
import Kit from './_kit.js';

export const META = {
  title: 'The evening flute',
  spot: 'forest',
  era: ['remembrance'],
  from: 85,
  to: 90,
  repeat: true,
};

export default class RmEveningFlute extends Kit {
  async play() {
    const pk = this.cast.peacock;
    await this.begin(pk, -1.6, 0.8);
    await this.narrate('The old people of Vraja all say the same thing, and the young people roll their eyes: at dusk, if you stand by the twin trees and keep very still, you can hear a flute.');
    const c = await this.ask('', 'Will you listen?', [
      { text: 'Stand very still, eyes closed.', prema: 1 },
      { text: 'Play the old tune yourself, and see if anyone answers.', aff: { forest: 1 } },
    ]);
    if (c === 1) {
      const r = await this.play_game('echo', { title: 'Play the old tune', rounds: 3, start_len: 3 });
      if (this.has_keep('flute')) {
        await this.narrate('You play it on the squeaky little flute He cut for you, all those years ago. It still squeaks. You still love it.');
      }
    } else {
      await this.play_game('hold', { title: 'Keep very still', hint: 'Hold your breath and keep the marker in the golden band. Listen…', seconds: 8, difficulty: 0.2, icon: 'flute' });
    }
    this.fx('notes', pk.global_position.clone().add(V(-1.0, 1.8, -0.6)), { once: true });
    this.sfx('peacock', 0.5);
    await this.wait(0.8);
    await this.narrate("And then - from very far off, or very close, it's hard to say - three notes. Then the peacock spreads its tail and begins to dance.");
    this.pose(pk, 'dance');
    const d = await this.ask('', 'Did you hear it?', [
      { text: "I heard it. I'll always hear it.", prema: 2 },
      { text: 'Maybe it was the wind. But the peacock heard it too.', aff: { forest: 1 } },
      { text: "(Smile, and don't tell anyone.)", prema: 1 },
    ]);
    await this.think('He said He would never really leave Vraja. In the books, the story ended. Here, it never did.');
    this.pose(pk, 'idle');
    await this.leave();
  }
}
