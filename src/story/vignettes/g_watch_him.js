// src/story/vignettes/g_watch_him.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Yaśodā asks you to keep an eye on Kṛṣṇa for one minute. One minute is a long time.
import Kit from './_kit.js';

export const META = { title: 'Watch Him for Mother', spot: 'yasoda', era: ['gokula'], from: 9, to: 10, repeat: false };

export default class GWatchHim extends Kit {
  async play() {
    const y = this.cast.yasoda;
    const k = this.krsna;
    await this.begin(y);
    this.pose(y, 'idle');
    await this.say(y, "{name}, thank goodness. The milk is on the fire and the calves have got loose. Watch Gopāla for me - just for a minute. Don't take your eyes off Him!", 'worried');
    await this.me_say('Not for a moment, Mother.');
    await this.walk(y, 'cowshed+-2,1', true);
    await this.narrate('You turn to look at Kṛṣṇa. You blink once. The courtyard is empty.');
    const r = await this.seek_game(k, { spots: ['butter_pots+0.6,0.6', 'cart+0.8,0.5', 'mortar+0.5,-0.6', 'cowshed+-2.5,-1.2'], objective: 'Find little Kṛṣṇa before Mother comes back!', hint_lines: ['Only a buttery handprint here…', 'You hear a jingle of ankle-bells - then silence.', 'A monkey points somewhere, very helpfully, and then eats a banana.'] });
    this.expr(k, 'mischief');
    this.emote(k, 'butter');
    await this.narrate('There He is - cheeks shining with butter, holding a pot almost as big as Himself.');
    await this.say(k, 'Shh!', 'mischief');
    await this.walk(y, this.near(k, 1.4, 0.4));
    this.face(y, k);
    await this.say(y, "And what is my butter doing on my son's face?", 'angry');
    const c = await this.ask(y, '{name}? You were watching Him. What happened?', [
      { text: "I looked away for one blink, Mother. I'm sorry.", aff: { elders: 1 }, reply: "One blink! That's all He ever needs. I know, child, I know.", reply_expr: 'smile' },
      { text: 'The butter jumped into His hands. I saw it.', aff: { sakha: 1 }, reply: "Jumped! Did it now. You've been learning from Him.", reply_expr: 'mischief' },
      { text: 'He was hungry, Mother. Can He keep it?', prema: 1, reply: '…Of course He can. Who else is it all for?', reply_expr: 'bliss' },
    ]);
    if ((r.tries ?? 1) <= 1) {
      await this.say(y, 'At least you found Him quickly. Nobody else ever can.', 'smile');
    }
    this.set_flag('watched_baby_krsna', true);
    await this.leave();
  }
}
