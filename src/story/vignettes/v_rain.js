// src/story/vignettes/v_rain.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The rains have come. Shelter under the kadamba with Kṛṣṇa and listen to the frogs.
import Kit from './_kit.js';

export const META = {
  title: 'Shelter from the rain',
  spot: 'forest',
  era: ['vrindavan'],
  from: 20,
  to: 21,
  repeat: false,
};

export default class VRain extends Kit {
  async play() {
    const pk = this.cast.peacock;
    const k = this.krsna;
    await this.begin(pk, -1.8, 0.8);
    this.sfx('thunder', 0.6);
    const rain = this.fx('rain', 'twin_trees', { amount: 200, radius: 10.0 });
    this.ambience('rain_loop', true);
    await this.narrate('The sky goes dark all at once. Thunder rolls over Govardhana, and the first fat raindrops smack into the dust.');
    await this.walk(k, this.near(this.player, 1.0, 0.0), true);
    this.face(k, this.player);
    await this.say(k, 'Under here! Quick - the twin trees keep us dry. Mostly.', 'happy');
    this.pose(k, 'sit');
    this.pose(this.player, 'sit');
    this.sfx('peacock', 0.8);
    this.pose(pk, 'dance');
    await this.narrate('The peacock goes wild with joy. Frogs start singing from every puddle - first one, then a hundred.');
    await this.say(k, 'Listen to the frogs. All summer they were silent, like students who forgot their lessons. Now the rain comes and they all start chanting at once!', 'mischief');
    const c = await this.ask(k, 'What does the rain sound like to you, {name}?', [
      { text: 'Like a thousand tiny drums.', aff: { sakha: 1 } },
      { text: 'Like the whole sky crying with happiness.', prema: 1 },
      { text: 'Like the cows will have sweet grass tomorrow.', aff: { cows: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.say(k, "Drums! Then let's dance. …After it stops. I don't want to be a wet peacock.", 'happy');
        break;
      }
      case 1: {
        await this.say(k, "Happy crying. Yes. That's what the clouds do. They give everything away and they're glad.", 'bliss');
        break;
      }
      case 2: {
        await this.say(k, "Spoken like a true cowherd! Look at them - they're standing in it with their eyes closed. They love it.", 'smile');
        break;
      }
    }
    await this.quiz(k, "Riddle! I'm made of water but I'm the colour of everything. I come out only when the sun and the rain are friends. What am I?", ['A rainbow', 'A puddle', 'A lotus'], 0, "A rainbow! Look - there, over the hill. Indra's bow, they call it.", 'A rainbow! Look - over the hill!');
    this.stop(rain);
    this.ambience('rain_loop', false);
    await this.narrate('As quickly as it came, the rain moves on. Everything smells of wet earth and kadamba blossoms.');
    this.item('flower', 1);
    this.pose(k, 'idle');
    this.pose(this.player, 'idle');
    this.pose(pk, 'idle');
    await this.leave();
  }
}
