// src/story/vignettes/v_shell_pots.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Three pots, one butter ball, and very quick blue hands. Bet your butter?
import Kit from './_kit.js';

export const META = {
  title: 'Which pot has the butter?',
  spot: 'krsna',
  era: ['vrindavan'],
  from: 11,
  to: 39,
  repeat: true,
};

export default class VShellPots extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k, 1.0, 0.7);
    this.pose(k, 'sit');
    this.pose(this.player, 'sit');
    await this.say(k, '{name}! Sit. Three pots. One butter ball. Watch My hands - if you can.', 'mischief');
    const bet = await this.ask(k, 'Shall we play for butter?', [
      { text: "I'll bet one butter. Winner takes two!", cost: { butter: 1 }, aff: { sakha: 1 } },
      { text: 'Just for fun.', aff: { elders: 1 } },
    ]);
    const hard = bet === 0;
    const r = await this.play_game('shell', { title: 'Where is the butter?', pots: hard ? 4 : 3, swaps: hard ? 7 : 5, speed: hard ? 1.2 : 1.0, prize_icon: 'item_butter' });
    if (r.won) {
      this.sfx('success', 0.6);
      await this.say(k, 'You found it! Everyone watches My face. You watched My hands. Very clever, {name}.', 'surprised');
      if (hard) {
        this.item('butter', 2);
        await this.say(k, 'Two butters, as promised. A cowherd keeps a bet.', 'smile');
      }
      this.prema(1);
    } else {
      await this.say(k, 'Wrong pot! Shall I tell you a secret?', 'mischief');
      await this.narrate("He lifts the last pot. It's empty too. He opens His mouth - and there's the butter.");
      await this.say(k, "It was never in any pot. You can't win against a butter thief!", 'happy');
      if (hard) {
        await this.say(k, "…Oh, all right, take your butter back. I can't keep it when you make that face.", 'smile');
        this.item('butter', 1);
      }
    }
    await this.ask(k, "One more? This time you move the pots and I'll guess.", [
      { text: "Yes! Turn around and don't peek.", aff: { sakha: 1 }, reply: 'I never peek. I just… know. Go on.', reply_expr: 'mischief' },
      { text: "No - You'd win anyway. You always know where everything is.", prema: 1, reply: 'Not everything. I never know where Mother has hidden the new butter. Not for a whole minute, anyway.', reply_expr: 'smile' },
    ]);
    this.pose(k, 'idle');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
