// src/story/vignettes/m_krsna_camp.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa slips back to the cowherds' camp - and finds you first.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = {
  title: 'Kṛṣṇa comes to the camp',
  spot: 'krsna',
  era: ['mathura'],
  from: 42,
  to: 45,
  repeat: false,
};

export default class MKrsnaCamp extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    await this.narrate('Through the crowds by the palace, someone in a yellow cloth is making His way back toward the carts. Nobody else seems to notice - but you would know that walk anywhere.');
    await this.say(k, "{name}! There you are. I've been looking at palaces all day, and not one of them had a single cow in it.", 'happy');
    if (this.chapter >= 45) {
      await this.say(k, 'Everyone wants Me now. The kings, the ministers, My father Vasudeva, My mother Devakī… they waited so long for Me, {name}.', 'calm');
    } else {
      await this.say(k, "Tell Bābā I'll come and eat with him. City food has no butter in it. None! I checked everywhere.", 'mischief');
    }
    const c = await this.ask(k, 'What do you think of Mathurā?', [
      { text: "It's very big. And very far from the Yamunā's best bend.", aff: { forest: 1 }, reply: 'The best bend. With the kadamba. Yes.', reply_expr: 'smile' },
      { text: "I don't like it. It took You away.", prema: 1, reply: "Nothing can take Me away from you. Remember that, even if it doesn't look that way.", reply_expr: 'calm' },
      { text: 'The sweets are good!', aff: { sakha: 1 }, reply: 'Ha! Leave it to a cowherd to find the sweet shop first.', reply_expr: 'happy' },
    ]);
    if (this.flag('saved_laddu', false) || gd.cmdline_args().includes('--generous')) {
      await this.me_say("Kṛṣṇa - I saved You something. From the city. It's a lad-");
      this.emote(k, 'keep_sweet');
      await this.narrate("It is gone before you finish the word. He's chewing, eyes closed, delighted.");
      await this.say(k, 'Mm! A laḍḍu that waited for Me. Those are the sweetest kind.', 'bliss');
      this.keepsake('sweet');
      this.remember('In Mathurā I saved a laḍḍu for Kṛṣṇa. He ate it before I finished saying so.');
    }
    await this.quiz(k, "Here's a city riddle: what has a hundred doors and still no way back to Vraja?", ['Mathurā', 'A cowshed', 'A beehive'], 0, 'Mathurā. …But every road out of it leads home. Remember that too.', 'Mathurā, {name}. …But every road out of it leads home.');
    await this.say(k, "Go and tell Bābā I'm here. I want to see his face when he hears.", 'smile');
    await this.leave();
  }
}
