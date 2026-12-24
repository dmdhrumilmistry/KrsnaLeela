// src/story/vignettes/r_yasoda_stories.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Yaśodā wants to hear about the things her son did in the forest, where she couldn't see.
import Kit from './_kit.js';

export const META = {
  title: 'Tell Mother a story',
  spot: 'yasoda',
  era: ['uddhava', 'viraha', 'remembrance'],
  from: 46,
  to: 90,
  repeat: false,
};

export default class RYasodaStories extends Kit {
  async play() {
    const y = this.cast.yasoda;
    await this.begin(y, 1.3, 0.7);
    this.pose(this.player, 'sit');
    await this.say(y, '{name}, sit. Tell me something about Him. Something from the forest - I was never there. I only ever saw Him leave in the morning and come home at dusk.', 'sad');
    const c = await this.ask(y, '', [
      { text: 'The day He swallowed the forest fire, and told us all to close our eyes.', aff: { sakha: 1 } },
      { text: 'How He called every cow by name, and they all came running.', aff: { cows: 1 } },
      { text: 'How He always ate the lunch from your bundle first - He said it was the best.', prema: 1 },
      { text: 'How He would stop under the kadamba and play, and the peacocks danced.', aff: { forest: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.say(y, "Swallowed a fire! And I gave Him a scolding that night for getting soot on His face. Oh, if I'd known…", 'cry');
        await this.say(y, "No. I'm glad I didn't know. A mother shouldn't know everything.", 'smile');
        break;
      }
      case 1: {
        await this.say(y, 'By name! Every one! He never remembered to bring His shawl home, but He remembered thousands of cows.', 'bliss');
        break;
      }
      case 2: {
        await this.say(y, "Mine first? …He said that? The rascal. He told me Rohiṇī's was the best.", 'cry');
        await this.say(y, 'He said whatever made each of us happy. That was always His way.', 'bliss');
        break;
      }
      case 3: {
        await this.say(y, "I used to hear it from here. I'd stop whatever I was doing and stand very still. The milk boiled over a hundred times.", 'bliss');
        break;
      }
    }
    await this.quiz(y, 'Now you tell me - what did He always ask for first, when He came home in the evening?', ['Me - His Mā', 'Butter', 'His bed'], 0, 'Me. Even before butter. Ha! Even before butter.', 'No… it was me. "Mā!" from all the way down the lane. Then butter.');
    await this.say(y, 'Come again tomorrow. Tell me another one. I want to hear all of them, one every day, until He comes back.', 'smile');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
