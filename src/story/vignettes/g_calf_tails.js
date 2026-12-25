// src/story/vignettes/g_calf_tails.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa and Balarāma grabbed the calves' tails and went for a ride. Now round up the calves.
import Kit from './_kit.js';

export const META = { title: 'Runaway calves', spot: 'sakhas', era: ['gokula'], from: 9, to: 10, repeat: false };

export default class GCalfTails extends Kit {
  async play() {
    const s = this.cast.sridama;
    await this.begin(s);
    await this.say(s, '{name}! Did you see?! Kṛṣṇa and Balarāma crawled up behind the calves and grabbed their tails!', 'happy');
    await this.say(s, 'The calves got such a fright they ran all round the yard - and the two of them got dragged through the mud, laughing their heads off!', 'happy');
    this.pose(s, 'laugh');
    this.sfx('laugh_child', 0.6);
    await this.narrate('Their mothers came running, scooped them up, and scrubbed them. But the calves are still scattered everywhere.');
    this.pose(s, 'idle');
    await this.say(s, "Let's get them back in the pen before Nanda Bābā notices.", 'smile');
    const r = await this.play_game('herd', { animal: 'calf', count: 4, pen: 'cowshed+-1,1.5', objective: 'Lead the calves back to the cowshed' });
    if ((r.score ?? 1.0) >= 0.75) {
      await this.say(s, "Every one of them! You're a real cowherd.", 'happy');
      this.affinity('cows', 1);
    } else {
      await this.say(s, "Most of them. The rest will come home when they're hungry. Calves always do.", 'smile');
    }
    await this.walk(s, this.near(this.player, 1.0, 0.0));
    this.face(s, this.player);
    const c = await this.ask(s, "Tomorrow they'll do it again, you know. Should we stop them?", [
      { text: "No! Let's hide behind the cowshed and watch.", aff: { sakha: 1 }, reply: "Yes! And when the calves run, we'll run alongside and cheer!", reply_expr: 'happy' },
      { text: 'We should tie the calves up - they might get hurt.', aff: { elders: 1 }, reply: "You sound like my father. …You're probably right.", reply_expr: 'smile' },
      { text: "Next time, I'm grabbing a tail too.", aff: { cows: 1 }, prema: 1, reply: 'Ha! Then I will too! The whole of Gokula, dragged through the mud by calves!', reply_expr: 'happy' },
    ]);
    await this.leave();
  }
}
