// src/story/vignettes/r_cloud.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// A dark cloud over Govardhana, and Lalitā is sure it's Him.
import Kit from './_kit.js';

export const META = {
  title: 'A dark cloud',
  spot: 'gopis',
  era: ['uddhava', 'viraha', 'remembrance'],
  from: 46,
  to: 90,
  repeat: true,
};

export default class RCloud extends Kit {
  async play() {
    const gp = this.cast.gopi_a;
    await this.begin(gp);
    this.rename(gp, 'Lalitā');
    this.sfx('thunder', 0.3);
    await this.narrate('Over Govardhana Hill a single dark cloud is moving, heavy with rain, edged with a thin gold line of sun.');
    this.expr(gp, 'surprised');
    await this.say(gp, "{name}! Look - look there! That's Him, isn't it? That dark colour, and the yellow light at the edge like His cloth…", 'surprised');
    await this.say(gp, "And there's lightning in it, like the garland on His chest. And the peacocks are calling - they think so too!", 'bliss');
    this.sfx('peacock', 0.7);
    const c = await this.ask(gp, "It's Him. Isn't it?", [
      { text: "It's a cloud, Lalitā. But it does look like Him.", aff: { gopi: 1 }, reply: '…I know. I know. But let me look at it a little longer anyway.', reply_expr: 'sad' },
      { text: 'Everything dark and beautiful is Him, now.', prema: 1, reply: 'Yes. The cloud, the Yamunā, the tamāla trees… He made the whole world into reminders before He left.', reply_expr: 'bliss' },
      { text: "Let's run to the hill and see!", aff: { sakha: 1 }, reply: 'Ha… you sound like Him. "Let\'s run and see!" No, little one. Let\'s just watch.', reply_expr: 'smile' },
    ]);
    await this.narrate("The cloud drifts over the village and lets a few drops fall - warm, like tears that aren't sad.");
    const r = await this.play_game('catch', { title: 'Catch the raindrops', item: 'lotus', count: 6, seconds: 10 });
    await this.say(gp, "When He was here, He used to open His mouth to the rain like a little bird. Every year I'll stand in the first rain, and open my mouth like a fool, and think of Him.", 'bliss');
    const d = await this.ask(gp, 'Will you stand in it with me?', [
      { text: 'Every year.', aff: { gopi: 1 }, prema: 1 },
      { text: "Only if we laugh while we do it. He'd want us laughing.", aff: { gopi: 1 } },
    ]);
    if (d === 1) {
      this.pose(gp, 'laugh');
      await this.narrate('And she does laugh - really laugh - for the first time in days.');
      this.pose(gp, 'idle');
    }
    await this.leave();
  }
}
