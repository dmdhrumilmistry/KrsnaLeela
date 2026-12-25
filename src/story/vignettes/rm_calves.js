// src/story/vignettes/rm_calves.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Years later, the herd is full of the great-grandchildren of the calves He knew.
import Kit from './_kit.js';

export const META = { title: 'The new calves', spot: 'cows', era: ['remembrance'], from: 85, to: 90, repeat: true };

export default class RmCalves extends Kit {
  async play() {
    const cw = this.cast.cow;
    await this.begin(cw, -1.4, 1.0);
    const calf = this.extra('calf', this.near(cw, -0.9, 0.6), { face: cw });
    const cn = this.flag('calf_name', 'Dhavalī');
    this.sfx('calf_moo', 0.8);
    await this.narrate(`A new calf has been born - a great-great-granddaughter of ${cn}, the calf with the bell. She has the same wobbly knees, and the same habit of wandering off.`);
    const c = await this.ask('', 'She needs a name.', [
      { text: 'Murali - "little flute".', aff: { forest: 1 } },
      { text: `${cn}, after her great-great-grandmother.`, aff: { cows: 1 } },
      { text: 'Gopālī - she belongs to Gopāla.', prema: 1 },
    ]);
    await this.narrate('You tie a little bell around her neck - the same way you did, long ago, for her great-great-grandmother.');
    this.sfx('cow_bell', 0.8);
    this.emote(calf, 'love');
    await this.quiz('me', '(How did He used to call the cows home?)', ['With His flute, and their names', 'By ringing a gong', 'By shouting very loudly'], 0, "(With His flute - and every cow's name. I'll teach her the tune.)", "(No - with His flute, and every cow's name. How could I forget?)");
    await this.narrate('She butts your hand, looking for milk, and you laugh - and somewhere down the lane, a child laughs exactly the same way.');
    await this.leave();
  }
}
