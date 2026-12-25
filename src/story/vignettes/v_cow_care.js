// src/story/vignettes/v_cow_care.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Decorating the cows: red paint on their horns, bells on their necks, flowers in their tails.
import Kit from './_kit.js';

export const META = { title: 'Decorate the cows', spot: 'cows', era: ['vrindavan'], from: 11, to: 39, repeat: true };

export default class VCowCare extends Kit {
  async play() {
    const cw = this.cast.cow;
    await this.begin(cw, -1.4, 1.0);
    this.sfx('cow_bell', 0.6);
    await this.narrate('The cows have been washed and are standing in the sun, drying, looking extremely pleased with themselves.');
    const c = await this.ask('', 'How will you decorate her today?', [
      { text: 'Red paint on her horns, and gold tips.', aff: { elders: 1 } },
      { text: 'A garland of marigolds round her neck.', cost: { flower: 1 }, aff: { cows: 1 }, prema: 1 },
      { text: 'Handprints in turmeric all over her sides.', aff: { sakha: 1 } },
    ]);
    const shape = c !== 2 ? 'lotus' : 'footprints';
    const r = await this.play_game('trace', { title: 'Paint the cow', shape: shape });
    if ((r.score ?? 1.0) >= 0.6) {
      await this.narrate("When you've finished she looks like a festival walking. The calves keep stopping to stare at her.");
      this.affinity('cows', 1);
    } else {
      await this.narrate("It's a little wobbly. She doesn't mind. Cows never mind.");
    }
    this.emote(cw, 'love');
    const k = this.krsna;
    this.face(k, cw);
    await this.say(k, "Ooh, she's beautiful! {name}, she's going to be impossible now. She'll walk at the front of the herd all day.", 'happy');
    await this.quiz(k, 'Do you know why we decorate the cows?', ["Because they're our mothers - they feed all of Vraja", 'So thieves can find them', 'To scare away the crows'], 0, "Yes! Mother Yaśodā feeds Me, and the cows feed Mother Yaśodā. So they're everyone's mothers.", "No, silly - because they're our mothers! They feed all of Vraja.");
    await this.leave();
  }
}
