// src/story/vignettes/v_feather.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Why does Kṛṣṇa wear a peacock feather? He asks you. And maybe, one day, gives you one.
import Kit from './_kit.js';

export const META = { title: 'The peacock feather', spot: 'krsna', era: ['vrindavan'], from: 18, to: 39, repeat: true };

export default class VFeather extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    this.sfx('peacock', 0.7);
    await this.narrate('Somewhere near the twin trees a peacock calls - that high, wild cry that means rain is coming.');
    await this.say(k, "Hear that? He's calling Me. Every peacock in Vṛndāvana thinks I'm a rain cloud. I don't correct them.", 'mischief');
    const c = await this.ask(k, 'Do you know why I wear a peacock feather in My crown, {name}?', [
      { text: 'Because the peacocks gave it to You after You danced with them.', aff: { forest: 1 } },
      { text: "To hide Your hair when it's messy.", aff: { sakha: 1 } },
      { text: 'Because it has as many eyes as there are people looking at You.', prema: 1 },
    ]);
    switch (c) {
      case 0: {
        await this.say(k, 'Yes! When I played the flute, they danced - and the king of the peacocks dropped his best feather at My feet. How could I refuse?', 'happy');
        break;
      }
      case 1: {
        await this.say(k, '{name}! My hair is never messy. It is artistically arranged. By the wind.', 'mischief');
        break;
      }
      case 2: {
        await this.say(k, "…Hm. That's a very good answer. Better than Mine.", 'bliss');
        break;
      }
    }
    await this.quiz(k, 'What do peacocks love best of all?', ['The first rain clouds', 'Hot sunshine', 'Snow on the mountains'], 0, "Rain clouds! They see a dark cloud and they can't help dancing. Neither can the gopīs, when they see Me. Ha!", 'No - rain clouds! The darker, the better.');
    if (this.has_keep('feather')) {
      await this.say(k, "You still have the one I gave you? Then you're part of My crown, you know. Wherever you go.", 'smile');
    } else if (this.earned(['sakha', 'forest', 'gopi'], 14)) {
      await this.narrate('He reaches up, pulls the feather from His own crown, and tucks it behind your ear.');
      await this.say(k, 'There. Now the peacocks will dance for you too.', 'bliss');
      this.emote(this.player, 'keep_feather');
      this.keepsake('feather');
      this.remember('Kṛṣṇa pulled the peacock feather from His own crown and tucked it behind my ear. "Now the peacocks will dance for you too."');
      this.prema(2);
      await this.ask(k, '', [
        { text: 'But Kṛṣṇa - Your crown is empty now!', aff: { sakha: 1 }, reply: 'Is it? Look again.', reply_expr: 'mischief' },
        { text: "(You can't say anything at all.)", prema: 1, reply: "That's all right. I heard you.", reply_expr: 'smile' },
      ]);
      await this.narrate('When you look again, a feather is in His crown, exactly as before. You never do work out how.');
    } else {
      await this.say(k, "Stay close to the forest and its creatures, {name}. The peacocks are watching who's kind to them. So am I.", 'smile');
    }
    await this.leave();
  }
}
