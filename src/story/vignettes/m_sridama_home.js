// src/story/vignettes/m_sridama_home.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Śrīdāmā is homesick and won't admit it. Cheer him up with an old game.
import Kit from './_kit.js';

export const META = { title: 'Cheer up Śrīdāmā', spot: 'sakhas', era: ['mathura'], from: 40, to: 45, repeat: true };

export default class MSridamaHome extends Kit {
  async play() {
    const s = this.cast.sridama;
    await this.begin(s);
    this.pose(s, 'sit');
    this.expr(s, 'sad');
    await this.say(s, "I'm not sad. I'm just sitting. Sitting is allowed.", 'sad');
    const c = await this.ask('', 'Śrīdāmā is drawing cows in the dust with a stick.', [
      { text: 'Sit beside him and draw a calf next to his cow.', aff: { sakha: 1 } },
      { text: '"Let\'s play catch, like at home."', aff: { sakha: 1 } },
      { text: '"I miss home too."', prema: 1 },
    ]);
    if (c === 2) {
      await this.say(s, '…The cows will be wondering where we are. My calf will think I forgot her.', 'cry');
      await this.say(s, "And He's in that city, being a prince or something. Will He still want to play with cowherds?", 'sad');
      await this.ask(s, '', [
        { text: "He'll always be our friend. He promised.", prema: 1 },
        { text: "If He forgets, we'll remind Him. Loudly.", aff: { sakha: 1 } },
      ]);
    }
    this.pose(s, 'idle');
    await this.say(s, 'All right. One game. Throw me the ball - and if you drop it, you have to moo.', 'smile');
    const r = await this.play_game('catch', { title: 'Play catch with Śrīdāmā', item: 'keep_ball', count: 8, seconds: 12 });
    if ((r.score ?? 1.0) >= 0.5) {
      await this.say(s, 'Not bad! You catch like Subala. Almost like Kṛṣṇa.', 'happy');
    } else {
      await this.say(s, 'Moo! You have to moo! Those are the rules!', 'mischief');
      await this.me_say('…Moo.');
    }
    this.expr(s, 'happy');
    this.sfx('laugh_child', 0.6);
    await this.say(s, "Thanks, {name}. You're the best part of this whole city.", 'smile');
    await this.leave();
  }
}
