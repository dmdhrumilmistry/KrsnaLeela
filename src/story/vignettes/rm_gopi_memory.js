// src/story/vignettes/rm_gopi_memory.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The gopīs, older now, still meet at the well - and still talk of Him.
import Kit from './_kit.js';

export const META = {
  title: 'The gopīs remember',
  spot: 'gopis',
  era: ['remembrance'],
  from: 85,
  to: 90,
  repeat: true,
};

export default class RmGopiMemory extends Kit {
  async play() {
    const gp = this.cast.gopi_a;
    await this.begin(gp);
    this.rename(gp, 'Lalitā');
    await this.say(gp, "{name}. Sit with us a while. We're doing what we always do - remembering.", 'smile');
    await this.say(gp, "Each of us tells one moment. Just one. You can't repeat one somebody else has told. Your turn.", 'calm');
    const c = await this.ask(gp, '', [
      { text: 'The time He stole the butter and blamed the monkeys.', aff: { gopi: 1 } },
      { text: 'The way He looked back over His shoulder, every morning, leaving for the forest.', prema: 1 },
      { text: `The moonlit night He danced with every one of ${this.g('you', 'us')} at once.`, aff: { gopi: 1 }, prema: 1 },
      { text: 'The first time He called me by my name.', prema: 2 },
    ]);
    switch (c) {
      case 0: {
        await this.say(gp, 'And the monkeys looked so guilty! Even they believed Him.', 'happy');
        break;
      }
      case 1: {
        await this.say(gp, "Every morning. As if to say: I'm coming back. And He always did, at dusk.", 'bliss');
        break;
      }
      case 2: {
        await this.say(gp, "Every one of us at once, and every one of us sure He was dancing with her alone. I still don't know how.", 'bliss');
        break;
      }
      case 3: {
        await this.say(gp, 'Ah. That one belongs only to you. You can tell it again whenever you like.', 'smile');
        break;
      }
    }
    await this.quiz(gp, 'Remember what He told us at Kurukṣetra? Where is He, always?', ['In every heart - in ours most of all', 'In Dvārakā', 'In the forest'], 0, 'In every heart. In ours most of all. Some days I even believe it.', 'In every heart, {name} - in ours most of all.');
    await this.say(gp, "Now let's sing. Something He liked. Loudly, so they can hear us in Dvārakā.", 'happy');
    const r = await this.play_game('rhythm', { title: 'Sing for Him', hint: "Clap in time with the gopīs' song.", music: 'kirtan', beats: 20, lanes: 1, icon: 'lotus' });
    await this.narrate('The song goes up over the village like smoke from the evening fires. Somewhere, a peacock answers.');
    await this.leave();
  }
}
