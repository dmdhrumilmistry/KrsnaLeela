// src/story/vignettes/g_funny_face.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Who can make the baby laugh? Try your funniest faces.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = { title: 'Make the baby laugh', spot: 'krsna', era: ['gokula'], from: 6, to: 10, repeat: true };
const FACES = [
  ['Puff out your cheeks like a bullfrog.', 'You puff up, bigger and bigger, and let it all out - pbbbt!'],
  ['Moo like a cow who has lost her calf.', '"Mooooo?" you ask, looking around very worriedly.'],
  ['Hide your face, then pop out: "Here I am!"', 'You vanish behind your hands… and pop out: "Here I am!"'],
  ['Waddle like a duck, quacking.', 'You waddle round in a circle, flapping your elbows. Quack. Quack.'],
];

export default class GFunnyFace extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k, 1.1, 0.6);
    const toddler = this.chapter >= 9;
    this.pose(k, 'sit');
    this.expr(k, 'calm');
    await this.narrate('Kṛṣṇa is sitting in the dust of the courtyard, looking at you with enormous, very serious eyes.');
    await this.think('I wonder if I can make Him laugh.');
    const favourite = gd.randi() % FACES.length;
    let laughed = false;
    const tried = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      const opts = [];
      for (let i = 0; i < FACES.length; i++) {
        opts.push({ text: FACES[i][0], locked: tried.includes(i) });
      }
      const pick = await this.ask('', attempt === 0 ? 'Which funny face?' : 'Try another one!', opts);
      tried.push(pick);
      await this.narrate(FACES[pick][1]);
      if (pick === favourite || attempt === 2) {
        laughed = true;
        break;
      }
      switch (attempt) {
        case 0: {
          this.expr(k, 'surprised');
          await this.narrate('He stares at you. Then He tries to copy you - and gets it completely wrong - and looks very proud of Himself.');
          break;
        }
        case 1: {
          this.expr(k, 'calm');
          await this.narrate('He blinks, slowly, like a little king who is not impressed.');
          break;
        }
      }
    }
    this.expr(k, 'happy');
    this.pose(k, 'laugh');
    this.sfx('laugh_child');
    this.fx('hearts', k.head_position(), { amount: 14, once: true });
    await this.narrate('And then it happens: He laughs. Not a little laugh - His whole body laughs, His toes curl, and He falls over sideways in the dust.');
    if (toddler) {
      await this.say(k, 'Again! Again!', 'happy');
    } else {
      await this.say(k, 'Aah-gaa! Aaa!', 'happy');
    }
    this.prema(1);
    const c = await this.ask('', 'His laugh is the best sound in Gokula.', [
      { text: 'Do it again - ten times more.', aff: { sakha: 1 } },
      { text: 'Run and tell everyone you made Him laugh.', aff: { gopi: 1 } },
      { text: 'Just sit and watch Him laughing.', prema: 1 },
    ]);
    if (c === 1) {
      const gp = this.cast.gopi_a;
      this.rename(gp, 'Mālatī');
      this.face(gp, k);
      await this.say(gp, "I heard it from my kitchen! Whatever you did, {name}, do it again tomorrow - I'll leave my door open.", 'bliss');
    }
    this.pose(k, 'crawl');
    await this.leave();
  }
}
