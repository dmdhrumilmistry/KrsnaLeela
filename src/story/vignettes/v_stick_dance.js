// src/story/vignettes/v_stick_dance.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The cowherd boys' stick dance: clack, clack, turn!
import Kit from './_kit.js';

export const META = { title: 'The stick dance', spot: 'sakhas', era: ['vrindavan'], from: 12, to: 39, repeat: true };

export default class VStickDance extends Kit {
  async play() {
    const su = this.cast.subala;
    const sd = this.cast.sridama;
    await this.begin(su);
    await this.say(su, "{name}, grab a stick! We're practising the stick dance for the festival. Śrīdāmā keeps hitting my knuckles.", 'happy');
    await this.say(sd, 'Because you keep putting your knuckles where my stick is going!', 'mischief');
    const c = await this.ask(su, 'Whose partner will you be?', [
      { text: "Subala's.", aff: { sakha: 1 } },
      { text: "Śrīdāmā's.", aff: { sakha: 1 } },
      { text: 'Both - make it a circle of three!', prema: 1 },
    ]);
    this.pose(su, 'dance');
    this.pose(sd, 'dance');
    this.pose(this.player, 'dance');
    const r = await this.play_game('rhythm', { title: 'Clack the sticks!', hint: 'Strike left and right in time with the drum.', music: 'vraja_day', beats: 24, lanes: 2, icon: 'aff_sakha' });
    this.pose(su, 'idle');
    this.pose(sd, 'idle');
    this.pose(this.player, 'idle');
    const score = r.score ?? 1.0;
    if (score >= 0.75) {
      await this.say(sd, "Not one knuckle hit! {name}, you're dancing in the front row.", 'happy');
      this.affinity('sakha', 1);
    } else if (score >= 0.4) {
      await this.say(su, 'Pretty good! Only a few clacks in the air.', 'smile');
    } else {
      await this.say(sd, "Ow. Ow. That's fine. I have nine more knuckles.", 'mischief');
    }
    const k = this.krsna;
    this.face(k, this.player);
    this.emote(k, 'music');
    await this.say(k, "Not bad! But you're forgetting the turn at the end. Watch Me - clack, clack, spin!", 'happy');
    this.pose(k, 'dance');
    await this.wait(1.0);
    this.pose(k, 'idle');
    await this.ask(su, 'Show Him your spin?', [
      { text: '(Spin - and land perfectly.)', aff: { sakha: 1 }, reply: "Wah! Kṛṣṇa's clapping!", reply_expr: 'happy' },
      { text: "(Spin - and land in Śrīdāmā's arms.)", aff: { gopi: 1 }, prema: 1, reply: "That's a new move. Keep it in. Everyone will love it.", reply_expr: 'mischief' },
    ]);
    if (c === 2) {
      await this.say(sd, 'A circle of three works better. We should always dance like that.', 'smile');
    }
    await this.leave();
  }
}
