// src/story/vignettes/v_race.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Subala challenges you to a race to the village gate. Loser carries the winner!
import Kit from './_kit.js';

export const META = { title: 'Race to the gate', spot: 'sakhas', era: ['vrindavan'], from: 11, to: 39, repeat: true };

export default class VRace extends Kit {
  async play() {
    const su = this.cast.subala;
    const sd = this.cast.sridama;
    await this.begin(su);
    await this.say(su, "{name}! I'm the fastest boy in Vraja - after Kṛṣṇa, and maybe Dādā. Race me to the gate and back!", 'mischief');
    await this.say(sd, 'Loser carries the winner on their back to the cowshed. Bhāṇḍīra rules!', 'happy');
    await this.ask('', 'Ready?', [
      { text: 'Ready! (Crouch low like a deer.)', aff: { sakha: 1 } },
      { text: `Wait - let me tie my ${this.g('dhoti', 'skirt')} tighter first.`, aff: { elders: 1 } },
    ]);
    await this.say(sd, 'Three… two… one… GO!', 'happy');
    this.go(su, 'gate+-1,0.6', true);
    this.go(this.player, 'gate+-1,1.4', true);
    const r = await this.play_game('tap', { title: 'Run!', hint: 'Tap as fast as you can - the gate is getting closer!', icon: 'aff_sakha', taps: 26, seconds: 7.0, sound: 'step_grass' });
    await this.walk_all([[su, this.near(sd, 1.0, 0.2)], [this.player, this.near(sd, 1.0, 1.2)]], true);
    this.face(su, this.player);
    this.face(this.player, su);
    const won = r.won;
    if (won) {
      this.sfx('success', 0.6);
      await this.say(sd, '{name} wins! By a whole nose!', 'happy');
      await this.say(su, 'My foot slipped. On a… a cloud. Rematch tomorrow.', 'sad');
    } else {
      await this.say(sd, 'Subala wins! By a whisker!', 'happy');
      await this.say(su, 'Ha! Now - onto your back, {name}. To the cowshed, my noble horse!', 'mischief');
    }
    const c = await this.ask(su, '', [
      { text: won ? '"Climb on, I\'ll carry you anyway."' : '"Climb on, then. Hold tight!"', aff: { sakha: 1 }, prema: 1 },
      { text: won ? '"Your turn to be the horse!"' : '"Can I pay you in butter instead?"', aff: { gopi: 1 } },
    ]);
    if (c === 0) {
      this.pose(this.player, 'carry');
      await this.narrate('You stagger to the cowshed under Subala, both of you laughing so hard you have to stop twice.');
      this.pose(this.player, 'idle');
    }
    await this.say(su, "When Kṛṣṇa races, He always slows down at the end so it's close. Did you notice? He never lets anyone lose by much.", 'smile');
    await this.leave();
  }
}
