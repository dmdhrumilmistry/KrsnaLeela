// src/story/vignettes/g_gopi_thief.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The gopīs gather to "complain" about the little butter thief. Can you guess His tricks?
import Kit from './_kit.js';

export const META = {
  title: "The butter thief's tricks",
  spot: 'gopis',
  era: ['gokula'],
  from: 9,
  to: 10,
  repeat: false,
};

export default class GGopiThief extends Kit {
  async play() {
    const gp = this.cast.gopi_a;
    await this.begin(gp);
    this.rename(gp, 'Mālatī');
    const g2 = this.extra('gopi_c', this.near(gp, 1.4, -0.4), { name: 'Candrā', face: gp, state: 'carry' });
    await this.say(g2, "Mālatī! He did it again! Into my house before sunrise, and out again before I'd lit the lamp.", 'angry');
    await this.say(gp, "Mine too! {name}, you're always with Him. You're a witness. Let's see if you know His tricks.", 'mischief');
    await this.quiz(gp, 'My butter pot hangs from the ceiling on a rope. He can barely reach my knee. How did He get it?', ['He stacked a mortar and a stool and climbed up', 'He asked a monkey to fetch it', 'He jumped very high', 'He waited until it fell down'], 0, 'Exactly! A mortar on the bottom, a stool on top, and Balarāma holding it steady. Little engineers!', 'Ha! No - He stacked a mortar and a stool and climbed! Balarāma held it steady.');
    await this.quiz(g2, 'My storeroom is pitch dark. Not a single lamp. How did He find the yogurt?', ['The jewels on His body lit up the room', 'He followed the smell', 'He brought a lamp', 'The cat showed Him'], 0, 'Yes! The jewels He wears glowed like little lamps. The thief brought His own light!', "No - He doesn't need a lamp! The jewels on His body lit up the whole room.");
    await this.say(g2, 'And when He found nothing to steal, He made the babies cry and ran away. And when we caught Him, He said, "You\'re the thief - this is My house!"', 'angry');
    this.pose(g2, 'laugh');
    this.pose(gp, 'laugh');
    this.sfx('laugh_child', 0.4);
    await this.narrate("They are trying very hard to look angry. It isn't working at all.");
    this.pose(g2, 'carry');
    this.pose(gp, 'carry');
    const c = await this.ask(gp, 'So, witness. Should we go and complain to Yaśodā?', [
      { text: "Yes! Let's all go and complain - right now.", aff: { gopi: 1 }, reply: "Good! And while we're complaining, we'll get to look at Him. That's the whole plan, really.", reply_expr: 'mischief' },
      { text: 'He only takes it because He loves your butter best.', prema: 1, reply: "…Does He really? Mine best? Oh, I'll churn twice as much tomorrow.", reply_expr: 'bliss' },
      { text: 'Maybe hang the pots higher?', aff: { elders: 1 }, reply: "Higher! Then He'll only climb higher. And then where will we be? Watching Him climb. Hm. That's not so bad.", reply_expr: 'smile' },
    ]);
    await this.say(g2, "Between you and me, {name} - if a day goes by without Him stealing from my house, I can't sleep that night.", 'bliss');
    await this.leave();
  }
}
