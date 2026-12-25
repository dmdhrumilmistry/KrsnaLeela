// src/story/vignettes/g_gopi_excuses.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// A neighbour wants to see the baby - for the fourth time today. She needs an excuse.
import Kit from './_kit.js';

export const META = { title: 'An excuse to visit', spot: 'gopis', era: ['gokula'], from: 6, to: 10, repeat: true };

export default class GGopiExcuses extends Kit {
  async play() {
    const gp = this.cast.gopi_a;
    const y = this.cast.yasoda;
    await this.begin(gp);
    this.rename(gp, 'Mālatī');
    await this.say(gp, '{name}, psst! I\'ve already been to Yaśodā\'s house three times today. Once for salt, once for a lamp-wick, once to "ask about the weather".', 'worried');
    await this.say(gp, "If I go again she'll laugh at me. But I haven't seen Him since noon! Help me think of a reason.", 'sad');
    const c = await this.ask(gp, '', [
      { text: '"Borrow a little fire for your hearth."', aff: { gopi: 1 } },
      { text: '"Bring back the ladle you borrowed." (Borrow it first.)', aff: { sakha: 1 } },
      { text: '"Ask whether the baby needs fanning in this heat."', prema: 1 },
      { text: '"You don\'t need a reason. Just go."', aff: { elders: 1 } },
    ]);
    await this.walk_all([[gp, this.near(y, 1.3, 0.6)], [this.player, this.near(y, 2.3, 1.2)]]);
    this.face(gp, y);
    this.face(y, gp);
    this.pose(y, 'idle');
    switch (c) {
      case 0: {
        await this.say(gp, 'Yaśodā, dear - my fire went out. Could I take a little coal from yours?', 'smile');
        break;
      }
      case 1: {
        await this.say(gp, "Yaśodā, dear - I've brought back your ladle. Er. The one I borrowed. Just now.", 'smile');
        break;
      }
      case 2: {
        await this.say(gp, "Yaśodā, dear - it's so hot! Does the little one need fanning? I've brought a fan. I always carry a fan.", 'smile');
        break;
      }
      case 3: {
        await this.say(gp, "Yaśodā… I've come to see Him. That's all. That's the only reason.", 'bliss');
        break;
      }
    }
    if (c === 3) {
      await this.say(y, "At last, an honest visitor! Come in. He's awake and kicking.", 'happy');
    } else {
      await this.say(y, "Mālatī. You've come four times today. Your fire has gone out more often than the sun has set. Come in - He's awake.", 'mischief');
    }
    this.sfx('laugh_child', 0.6);
    await this.narrate('Mālatī sits by the baby and forgets entirely about fire, ladles, and fans.');
    const d = await this.ask(gp, 'Thank you, {name}. What shall I bring Him tomorrow?', [
      { text: 'A little bell for His ankle.', aff: { gopi: 1 } },
      { text: 'Fresh butter, of course.', aff: { elders: 1 } },
      { text: 'Just bring yourself.', prema: 1 },
    ]);
    if (d === 2) {
      await this.say(gp, "Myself. Yes. That's what He seems to want from everyone.", 'bliss');
    }
    this.pose(y, 'churn');
    await this.leave();
  }
}
