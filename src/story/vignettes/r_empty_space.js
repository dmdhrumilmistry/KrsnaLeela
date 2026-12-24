// src/story/vignettes/r_empty_space.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The boys still play their games. But there's always a space in the circle.
import Kit from './_kit.js';

export const META = {
  title: 'Play with your friends',
  spot: 'sakhas',
  era: ['uddhava', 'viraha'],
  from: 46,
  to: 81,
  repeat: true,
};

export default class REmptySpace extends Kit {
  async play() {
    const s = this.cast.sridama;
    await this.begin(s);
    const su = this.extra('subala', this.near(s, 1.4, -0.6), { face: s });
    await this.say(s, "{name}! We're playing ball. Come on - we need one more.", 'smile');
    await this.narrate("They stand in a circle to throw the ball. You notice that between Śrīdāmā and Subala there's a gap. Nobody stands there. Nobody says why.");
    const c = await this.ask('', 'Where will you stand?', [
      { text: 'Next to Subala - leave the space empty.', prema: 1 },
      { text: 'In the space. Someone has to fill it.', aff: { sakha: 1 } },
    ]);
    if (c === 1) {
      await this.say(su, "…No. Not there, {name}. Sorry. That's - that's His place. Stand here, by me.", 'sad');
      await this.walk(this.player, this.near(su, 0.9, 0.5));
    } else {
      await this.say(s, 'Thanks.', 'sad');
    }
    const r = await this.play_game('catch', { title: 'Play catch', item: 'keep_ball', count: 8, seconds: 12 });
    await this.narrate('The ball goes round and round. Every time it reaches the empty space, whoever has it pauses - just for a moment - and then throws it on.');
    if ((r.score ?? 1.0) >= 0.5) {
      await this.say(su, "Good catches! You'd have beaten Him today. …Probably not. But maybe.", 'smile');
    }
    const d = await this.ask(s, 'Do you think He still plays, in Mathurā? With the city boys?', [
      { text: 'No city boy could catch like us.', aff: { sakha: 1 }, reply: "Ha! True. They'd drop it and call a servant.", reply_expr: 'happy' },
      { text: "Whenever He plays, He's thinking of this circle.", prema: 1, reply: "…Then we'd better keep it ready for Him.", reply_expr: 'bliss' },
    ]);
    await this.leave();
  }
}
