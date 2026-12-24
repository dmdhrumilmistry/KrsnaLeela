// src/story/vignettes/v_imitate.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Animal charades with the cowherd boys: guess what Subala is - then be something yourself.
import Kit from './_kit.js';

export const META = { title: 'Guess the animal', spot: 'sakhas', era: ['vrindavan'], from: 11, to: 39, repeat: false };

export default class VImitate extends Kit {
  async play() {
    const su = this.cast.subala;
    const sd = this.cast.sridama;
    await this.begin(su);
    await this.say(su, "{name}, new game! I'll be an animal of the forest, and you guess. No words allowed - only noises.", 'mischief');
    this.pose(su, 'jump');
    await this.narrate('Subala squats down, puffs his cheeks out, and hops - splat - splat - making a deep, important croak.');
    this.pose(su, 'idle');
    await this.quiz(su, 'Well? What am I?', ['A frog', 'A monkey', 'Śrīdāmā after lunch'], 0, 'A frog! The kind that sings all night in the rains.', "A frog! Can't you hear the rain coming?");
    this.pose(sd, 'dance');
    await this.narrate('Now Śrīdāmā spreads his arms behind him like a fan, lifts one foot, turns slowly, and lets out a piercing cry.');
    await this.quiz(sd, 'And me?', ['A peacock', 'A swan', 'A crane looking for fish'], 0, "A peacock! The rain's coming - I can feel it in my tail.", "A peacock! Can't you see my enormous, beautiful tail?");
    this.pose(sd, 'idle');
    const c = await this.ask(su, 'Your turn! What will you be?', [
      { text: 'A monkey stealing butter. (Scratch, chatter, grab.)', aff: { sakha: 1 } },
      { text: 'A swan gliding on the Yamunā. (Glide, glide, dip.)', aff: { forest: 1 } },
      { text: 'A calf who has just found its mother. (Run, skid, butt, moo.)', aff: { cows: 1 } },
      { text: 'Kṛṣṇa playing the flute. (Lean, cross your feet, look charming.)', prema: 1 },
    ]);
    switch (c) {
      case 0: {
        await this.say(sd, "A monkey! No - it's Kṛṣṇa! No - a monkey! Is there a difference?", 'happy');
        break;
      }
      case 1: {
        await this.say(su, 'A swan! Or a duck with very good manners.', 'smile');
        break;
      }
      case 2: {
        await this.say(sd, 'A calf! That was so good the real calves are looking over here.', 'happy');
        break;
      }
      case 3: {
        await this.say(su, "That's Kṛṣṇa! Easy! Nobody else stands like that.", 'happy');
        const k = this.krsna;
        this.face(k, this.player);
        await this.say(k, 'Hey! I do not tilt My head that much. …Do I?', 'mischief');
        break;
      }
    }
    this.pose(su, 'laugh');
    this.pose(sd, 'laugh');
    this.sfx('laugh_child', 0.5);
    await this.narrate('Soon all of you are frogs and monkeys and peacocks, and the real peacocks on the roofs are watching with deep suspicion.');
    this.pose(su, 'idle');
    this.pose(sd, 'idle');
    await this.leave();
  }
}
