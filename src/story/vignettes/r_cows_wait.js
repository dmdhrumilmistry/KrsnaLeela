// src/story/vignettes/r_cows_wait.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The cows stand at the edge of the village, facing the Mathurā road. They won't graze.
import Kit from './_kit.js';

export const META = {
  title: 'The cows at the road',
  spot: 'cows',
  era: ['uddhava', 'viraha', 'remembrance'],
  from: 46,
  to: 90,
  repeat: true,
};

export default class RCowsWait extends Kit {
  async play() {
    const cw = this.cast.cow;
    await this.begin(cw, -1.4, 1.0);
    this.face(cw, 'path_east');
    await this.narrate("The cows haven't gone to the pasture. They're standing at the edge of the village, all facing the same way - down the road to Mathurā - ears forward, listening.");
    this.sfx('cow_moo', 0.5);
    const c = await this.ask('', 'How will you get them to eat?', [
      { text: 'Sing the names He used to call them by.', prema: 1 },
      { text: 'Bring them the sweetest grass by hand.', aff: { cows: 1 } },
      { text: 'Play the flute, the way He did.', aff: { forest: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.narrate('You start to sing: Gaṅgā, Yamunā, Dhavalī, Śyāmalī… One by one, their ears turn toward you.');
        break;
      }
      case 1: {
        await this.play_game('gather', { label: 'sweet grass', icon: 'aff_forest', count: 3, objective: 'Pull up the sweetest grass', spots: ['yard_right+2,-1.5', 'twin_trees+-1.5,-1', 'neighbour2+1,1.5'] });
        await this.walk(this.player, this.near(cw, -1.2, 0.8));
        this.face(this.player, cw);
        await this.narrate("She sniffs it, looks at the road once more, and eats - slowly, as if she's doing it to be polite.");
        break;
      }
      case 2: {
        const r = await this.play_game('echo', { title: 'Play His cow-call', rounds: 3, start_len: 3 });
        if (this.has_keep('flute')) {
          await this.narrate('You play it on the little flute He cut for you. Squeaky - but the cows all turn at once, as if someone else were playing it.');
          this.prema(1);
        } else if ((r.score ?? 1.0) >= 0.6) {
          await this.narrate("It isn't His flute. But the tune is His, and the cows know it. They turn, one by one.");
        } else {
          await this.narrate('The tune wobbles. Still, the old cow at the front lows softly, as if to say: thank you for trying.');
        }
        break;
      }
    }
    this.emote(cw, 'love');
    const cn = this.flag('calf_name', '');
    if (cn !== '') {
      await this.narrate(`${cn} - your calf, all grown now, with a calf of her own - comes and rests her heavy head on your shoulder.`);
    }
    await this.ask('', 'The cows begin to graze at last.', [
      { text: 'Tell them, "He\'ll come back. Eat, so you\'re strong when He does."', aff: { cows: 1 } },
      { text: 'Stand with them for a while and look down the road too.', prema: 1 },
    ]);
    await this.leave();
  }
}
