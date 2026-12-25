// src/story/vignettes/v_count_herd.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Every cow has a name, and every name must be counted. Help count the herd.
import Kit from './_kit.js';
import * as gd from '../gd.js';

export const META = { title: 'Count the herd', spot: 'cows', era: ['vrindavan'], from: 12, to: 39, repeat: true };
const NAMES = ['Gaṅgā', 'Yamunā', 'Dhavalī', 'Śyāmalī', 'Padmagandhā', 'Piṅgalā', 'Haṁsī', 'Kālindī'];

export default class VCountHerd extends Kit {
  async play() {
    const cw = this.cast.cow;
    const k = this.krsna;
    const calves = this.chapter < 16;
    await this.begin(cw, -1.4, 1.0);
    this.go(k, this.near(this.player, 1.0, 0.2));
    await this.say(k, `{name}! Help Me count. The ${calves ? 'calves' : 'cows'} are going out, and every one has to come home tonight - Mother checks.`, 'smile');
    await this.say(k, `I call them by name, and they come. Watch: ${NAMES[gd.randi() % 3]}! ${NAMES[3 + gd.randi() % 3]}! ${NAMES[6 + gd.randi() % 2]}!`, 'happy');
    this.sfx('cow_moo', 0.7);
    const total = 5 + gd.randi() % 5;
    const r = await this.play_game('count', { animal: calves ? 'calf' : 'cow', total: total, question: `How many ${calves ? 'calves' : 'cows'} went out?` });
    if (r.correct ?? true) {
      await this.say(k, "Right! You count like a cowherd's accountant.", 'happy');
      this.affinity('cows', 1);
    } else {
      await this.say(k, `Hmm, I got ${total}. But one of them walked past twice to show off her new bell.`, 'mischief');
    }
    const c = await this.ask(k, 'Do you know how I count them so fast?', [
      { text: 'You know every one by name.', prema: 1, reply: 'By name, by face, by the way each one moos. Each one is My favourite.', reply_expr: 'bliss' },
      { text: 'You use Your fingers and toes.', aff: { sakha: 1 }, reply: "Ha! I'd run out. There are thousands at home!", reply_expr: 'happy' },
      { text: "You don't count. You just know.", aff: { cows: 1 }, reply: "Shh. Don't tell Bābā - he thinks I'm very good at sums.", reply_expr: 'mischief' },
    ]);
    const cn = this.flag('calf_name', '');
    if (cn !== '') {
      await this.say(k, `And there goes ${cn} - your calf! She still comes running whenever she hears your voice.`, 'smile');
      this.emote(cw, 'love');
    }
    await this.leave();
  }
}
