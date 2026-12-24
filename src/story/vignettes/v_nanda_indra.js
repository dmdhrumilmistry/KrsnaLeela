// src/story/vignettes/v_nanda_indra.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Nanda prepares the yearly sacrifice to Indra. You ask the question nobody asks.
import Kit from './_kit.js';

export const META = {
  title: 'Preparing the sacrifice',
  spot: 'elders',
  era: ['vrindavan'],
  from: 24,
  to: 24,
  repeat: false,
};

export default class VNandaIndra extends Kit {
  async play() {
    const n = this.cast.nanda;
    await this.begin(n);
    const up = this.extra('gopa_elder', this.near(n, -1.4, 0.5), { name: 'Upananda', face: n });
    await this.say(n, '{name}, good - more hands! The great sacrifice is coming. Every year we offer to Indra, king of the heavens, so he sends the rain.', 'smile');
    await this.say(up, 'Sweet rice, cakes, ghee, yogurt - enough to feed an army of demigods. Help us carry it all.', 'calm');
    await this.play_game('gather', { label: 'offerings', icon: 'item_butter', count: 3, objective: "Carry the offerings to Nanda's door", spots: ['butter_pots+0.5,0.8', 'cart+0.8,0.4', 'cowshed+-2,1.2'] });
    await this.walk(this.player, this.near(n, 1.2, 0.6));
    this.face(this.player, n);
    const c = await this.ask('', 'Nanda Bābā is counting the pots. You have a question on the tip of your tongue.', [
      { text: '"Bābā - why do we worship Indra?"', prema: 1 },
      { text: '"Can I carry the biggest pot?"', aff: { elders: 1 } },
      { text: '(Say nothing; just help.)', aff: { elders: 1 } },
    ]);
    if (c === 0) {
      await this.say(n, "Why? Because… because our fathers did, and their fathers. Because he sends the clouds. That's how it has always been.", 'surprised');
      await this.say(up, "Children's questions. Ha! Next you'll ask why the cows give milk.", 'mischief');
      await this.narrate('But Nanda goes quiet, and looks across the yard at his son, who is watching all of this very carefully.');
      this.set_flag('asked_about_indra', true);
    } else if (c === 1) {
      await this.say(n, 'The biggest! Then mind your feet - that one is ghee, and ghee on the floor is a broken leg waiting to happen.', 'happy');
    }
    const k = this.krsna;
    this.face(k, n);
    await this.say(k, 'Bābā… what is all this for? Who decided it? Does it help the cows?', 'calm');
    await this.say(n, "Not now, Lālā. Later. Later I'll explain everything.", 'smile');
    await this.think('I have a feeling Kṛṣṇa is going to ask that question again. Very soon. In front of everyone.');
    await this.leave();
  }
}
