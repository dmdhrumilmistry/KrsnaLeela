// src/story/vignettes/g_sridama_clay.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Śrīdāmā is making clay animals for the baby. Help him - and choose a gift.
import Kit from './_kit.js';

export const META = { title: 'Clay toys with Śrīdāmā', spot: 'sakhas', era: ['gokula'], from: 6, to: 10, repeat: true };

export default class GSridamaClay extends Kit {
  async play() {
    const s = this.cast.sridama;
    const k = this.krsna;
    await this.begin(s);
    this.pose(s, 'sit');
    this.pose(this.player, 'sit');
    await this.say(s, "{name}! Look - I made a cow. Well, it was a cow. Now it's more of a potato with ears.", 'happy');
    await this.say(s, "Let's make a whole herd for the baby! I lined them all up to dry… but the wind mixed them up. Help me find the pairs.", 'smile');
    const r = await this.play_game('memory', { title: 'Match the clay toys', icons: ['aff_cows', 'item_butter', 'keep_feather', 'keep_flute', 'lotus', 'keep_bell'], seconds: 60 });
    if (r.won) {
      await this.say(s, "All paired up! You've got a sharp eye.", 'happy');
      this.affinity('sakha', 1);
    } else {
      await this.say(s, 'Never mind. Half of them look the same anyway.', 'smile');
    }
    const c = await this.ask(s, 'Which one should we give to Him?', [
      { text: 'The little clay cow - every cowherd needs a cow.', aff: { cows: 1 } },
      { text: "The clay butter pot. He'll understand.", aff: { sakha: 1 } },
      { text: "The peacock. It's a bit lopsided, but it's beautiful.", aff: { forest: 1 } },
      { text: 'All of them. Why choose?', prema: 1 },
    ]);
    await this.walk_all([[s, this.near(k, 1.0, 0.6)], [this.player, this.near(k, 1.8, 1.1)]]);
    this.face(s, k);
    this.face(this.player, k);
    this.pose(s, 'kneel');
    await this.narrate('You set the toy down in front of Him. He looks at it very seriously.');
    if (c === 1) {
      this.emote(k, 'butter');
      await this.narrate('Then He tries to eat it. Śrīdāmā has to rescue it, laughing so hard he falls over.');
    } else {
      this.emote(k, 'love');
      await this.narrate('Then He picks it up in both hands, bangs it on the ground with great joy, and gives it back to you. A present.');
    }
    await this.say(s, "He likes us! {name}, when He's bigger, we'll take the real calves out together. You, me, and Him. Promise?", 'happy');
    await this.ask(s, '', [
      { text: 'Promise.', aff: { sakha: 1 } },
      { text: 'Promise - and Balarāma too.', aff: { sakha: 1 } },
    ]);
    this.pose(s, 'idle');
    await this.leave();
  }
}
