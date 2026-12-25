// src/story/vignettes/v_moon_butter.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Balarāma says the moon is a ball of butter. Kṛṣṇa wants your opinion.
import Kit from './_kit.js';

export const META = {
  title: 'Is the moon made of butter?',
  spot: 'krsna',
  era: ['vrindavan'],
  from: 12,
  to: 39,
  repeat: false,
};

export default class VMoonButter extends Kit {
  async play() {
    const k = this.krsna;
    const b = this.cast.balarama;
    await this.begin(k);
    this.face(b, k);
    await this.say(k, "{name}, settle something for us. Last night Dādā looked at the full moon and said it's a ball of butter somebody left out on the sky's windowsill.", 'mischief');
    await this.say(b, 'It is. Look how it gets smaller every night, a little bite at a time.', 'calm');
    const c = await this.ask(k, 'What do you think the moon is?', [
      { text: "Butter! And I know who's eating it.", aff: { sakha: 1 } },
      { text: 'A lamp the demigods light so we can find the calves at night.', aff: { elders: 1 } },
      { text: 'A mirror, so Your face can see itself.', prema: 1 },
      { text: 'A milk pail, turned upside down.', aff: { cows: 1 } },
    ]);
    switch (c) {
      case 0: {
        this.face(b, k);
        await this.say(b, "Exactly. Who eats butter in small bites, every night, until there's none left?", 'mischief');
        this.expr(k, 'surprised');
        await this.say(k, "Why is everybody looking at Me? I've been asleep every night. Ask Mother.", 'mischief');
        break;
      }
      case 1: {
        await this.say(k, 'A calf-finding lamp! Then on the dark nights, the demigods must be very busy looking for their own calves.', 'happy');
        break;
      }
      case 2: {
        await this.say(k, "A mirror? But the moon is white, and I'm… not.", 'surprised');
        await this.me_say("That's why it's always going pale. It's shy.");
        this.expr(k, 'bliss');
        await this.say(k, "…Hm. I like that one best. Don't tell Dādā.", 'smile');
        break;
      }
      case 3: {
        await this.say(k, "Upside down! So all the milk spilled out - that's the river of stars across the sky! {name}, you're a poet.", 'happy');
        break;
      }
    }
    await this.say(b, "There's one way to find out. If it's butter, crumbs will fall. Kṛṣṇa - shake the kadamba!", 'happy');
    await this.say(k, 'Catch the moon-crumbs, {name}! Quick!', 'happy');
    this.pose(k, 'jump');
    const r = await this.play_game('catch', { title: 'Catch the moon-crumbs', item: 'keep_kadamba', count: 8, seconds: 12 });
    this.pose(k, 'idle');
    await this.narrate('What falls, of course, are kadamba blossoms - little golden balls, smelling of rain.');
    if ((r.score ?? 1.0) >= 0.5) {
      this.item('flower', 1);
      await this.say(k, 'So the moon is made of kadamba flowers. Dādā was wrong! …Mostly.', 'mischief');
    } else {
      await this.say(k, "They all got away! The moon doesn't want to be caught. Like Me.", 'mischief');
    }
    const d = await this.ask(k, 'If you could take one thing down from the sky, {name}, what would it be?', [
      { text: 'A star, to wear in my hair.', aff: { gopi: 1 }, reply: 'It would look jealous next to your eyes.', reply_expr: 'smile' },
      { text: 'A rain cloud to follow the cows like an umbrella.', aff: { cows: 1 }, reply: 'Ha! The cows would love that. A cloud on a rope.', reply_expr: 'happy' },
      { text: 'The moon - for Mother Yaśodā to churn.', aff: { elders: 1 }, prema: 1, reply: "Then I'd never need to steal again. …Never mind, I'd still steal. It's more fun.", reply_expr: 'mischief' },
    ]);
    await this.leave();
  }
}
