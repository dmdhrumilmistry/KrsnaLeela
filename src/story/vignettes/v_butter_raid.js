// src/story/vignettes/v_butter_raid.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// A butter raid on a neighbour's house - and a choice about the monkeys.
import { V } from '../leela.js';
import Kit from './_kit.js';

export const META = { title: 'A butter raid', spot: 'krsna', era: ['vrindavan'], from: 12, to: 39, repeat: false };

export default class VButterRaid extends Kit {
  async play() {
    const k = this.krsna;
    const gp = this.cast.gopi_b;
    await this.begin(k, 1.0, 0.5);
    this.rename(gp, 'Viśākhā');
    await this.say(k, '{name}. Shh. Come closer. I have a plan.', 'mischief');
    await this.say(k, 'The house at the end of the lane has a pot of butter cooling on the window ledge. Viśākhā is guarding it - but she keeps turning around to look for Me.', 'mischief');
    const c = await this.ask(k, 'Will you be My partner?', [
      { text: "Of course. I'll get the butter, You keep watch.", aff: { sakha: 1 } },
      { text: "Wouldn't it be easier to just ask her?", aff: { gopi: 1 } },
      { text: 'Only if we share it with everyone.', prema: 1 },
    ]);
    switch (c) {
      case 1: {
        await this.say(k, "Ask! Where's the fun in that? Butter that's given is sweet. Butter that's stolen is… also sweet. But it comes with a chase!", 'mischief');
        break;
      }
      case 2: {
        await this.say(k, "Everyone! That's how I always do it. You understand Me already.", 'happy');
        break;
      }
    }
    this.face(gp, 'neighbour2');
    const r = await this.play_game('sneak', { target: 'neighbour2+-0.6,1.2', watchers: [gp], objective: 'Creep to the butter pot without Viśākhā seeing you' });
    this.sfx('butter_squelch', 0.8);
    this.emote(this.player, 'butter');
    this.item('butter', 2);
    if ((r.caught ?? 0) === 0) {
      await this.narrate("Not one sound. You lift the pot and creep back. Kṛṣṇa's eyes are shining.");
    } else {
      await this.narrate('Twice she nearly saw you. But here you are, the pot in your hands, your heart pounding like a festival drum.');
    }
    await this.walk(k, this.near(this.player, -0.9, 0.2), true);
    this.face(k, this.player);
    await this.narrate('Before you can even dip a finger, a row of monkeys appears on the roof above, watching with enormous, hopeful eyes.');
    const d = await this.ask(k, 'Uh-oh. The monkeys saw us. What do we do?', [
      { text: "Give them some. They're hungry too.", cost: { butter: 1 }, aff: { forest: 1 }, prema: 1, reply: "Yes! That's what I always do. If they're happy, the butter's never wasted.", reply_expr: 'bliss' },
      { text: 'All for You, Kṛṣṇa. You planned it.', cost: { butter: 1 }, aff: { sakha: 1 }, reply: "Mm! Then I'll give half to the monkeys anyway. Look at their faces!", reply_expr: 'happy' },
      { text: 'Run! Before they steal it!', aff: { sakha: 1 }, reply: "Ha! Stealing from a thief - that's very bad manners, monkeys!", reply_expr: 'mischief' },
    ]);
    if (d === 0) {
      this.fx('butter', this.near(k, 0, 0).clone().add(V(0, 1.2, 0)), { once: true });
    }
    this.face(gp, k);
    await this.say(gp, 'KṚṢṆA! I knew it! And {name} too?!', 'angry');
    await this.say(k, 'Run!', 'happy');
    await this.walk_all([[k, 'front+-2,0'], [this.player, 'front+-0.8,0.4']], true);
    this.pose(k, 'laugh');
    await this.narrate("By the time Viśākhā reaches the lane, she's laughing too. She was never really trying to catch you.");
    await this.leave();
  }
}
