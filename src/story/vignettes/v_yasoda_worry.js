// src/story/vignettes/v_yasoda_worry.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Before the boys go out with the herd, Yaśodā has a few words - and a lunch - for you.
import Kit from './_kit.js';

export const META = { title: "Mother's worries", spot: 'yasoda', era: ['vrindavan'], from: 16, to: 39, repeat: false };

export default class VYasodaWorry extends Kit {
  async play() {
    const y = this.cast.yasoda;
    await this.begin(y);
    this.pose(y, 'idle');
    await this.say(y, "{name}, come here. You're going to the forest with the herd today?", 'worried');
    await this.say(y, 'Every day I hear another story. A crane as big as a hill, a snake as long as a road, a donkey with iron hooves… and every evening He comes home laughing as if it was nothing.', 'sad');
    const c = await this.ask(y, 'Tell me honestly. Is He safe out there?', [
      { text: "Nothing can hurt Him, Mother. I've seen it.", prema: 1, reply: 'Everybody tells me that. And still my heart runs out after Him the moment He goes.', reply_expr: 'bliss' },
      { text: 'We all watch over Him. Every one of us.', aff: { sakha: 1 }, reply: 'Then watch twice as hard today. For me.', reply_expr: 'smile' },
      { text: "I'll bring Him home before the sun sets. I promise.", aff: { elders: 1 }, reply: 'Before the cows come home - not after. Promise me.', reply_expr: 'worried' },
    ]);
    await this.quiz(y, 'And if He steps on a thorn - what do you do?', ['Sit Him down and pull it out gently', 'Tell Him to walk it off', 'Run home to fetch me'], 0, "Good. Gently, and blow on it after. He pretends it doesn't hurt, but it does.", "No, no - sit Him down and pull it out, gently. Then blow on it. He'll pretend it doesn't hurt.");
    await this.narrate('She dips her little finger in the kajal pot and puts a tiny black dot on your cheek.');
    await this.say(y, "There. That's so no evil eye falls on you either. You're one of my children too, you know.", 'bliss');
    this.emote(this.player, 'love');
    await this.say(y, 'And this is lunch - rice, yogurt, a little pickle, and a lump of butter. For you. Not for Him. …Well. Share it.', 'smile');
    this.item('butter', 1);
    await this.ask('', 'Mother Yaśodā is watching you, waiting.', [{ text: 'Touch her feet before you go.', aff: { elders: 1 } }, { text: 'Hug her.', prema: 1 }]);
    this.pose(y, 'churn');
    await this.leave();
  }
}
