// src/story/vignettes/m_nanda_worry.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// In the cowherds' camp outside Mathurā, Nanda Bābā can't sit still.
import Kit from './_kit.js';

export const META = { title: "Nanda Bābā's worry", spot: 'elders', era: ['mathura'], from: 41, to: 45, repeat: true };

export default class MNandaWorry extends Kit {
  async play() {
    const n = this.cast.nanda;
    await this.begin(n);
    await this.say(n, '{name}. Stay close to the carts today. This city… the people walk too fast, and nobody looks at anybody.', 'worried');
    if (this.chapter <= 42) {
      await this.say(n, "My boys went off to see the city with their friends. They'll be back for supper. They said so.", 'worried');
    } else if (this.chapter <= 44) {
      await this.say(n, "They say He broke Kaṁsa's great bow - the one no warrior could even string. Snapped it like a stick of sugarcane! And then walked back here for supper, cool as the Yamunā.", 'surprised');
      await this.say(n, "And now the king's wrestling festival. Wrestlers as big as hills, they say. And my boy is still a boy.", 'worried');
    } else {
      await this.say(n, 'Kaṁsa is gone. The city is celebrating. And my son is in the palace with Vasudeva and Devakī… who are His parents too, they tell me.', 'sad');
      await this.say(n, "I'm glad. I'm glad for them. They suffered so long.", 'cry');
    }
    const c = await this.ask(n, 'What should an old cowherd do, {name}?', [
      { text: 'Trust Him, Bābā. He always comes back.', prema: 1, reply: "Always. Yes. He always has, hasn't He.", reply_expr: 'sad' },
      { text: "Let's go and look for Him together.", aff: { sakha: 1 }, reply: "In that crowd? We'd lose each other in a moment. No - we wait. That's what fathers do.", reply_expr: 'calm' },
      { text: "Eat something, Bābā. You haven't eaten since morning.", aff: { elders: 1 }, reply: '…You sound like Yaśodā. All right. A little.', reply_expr: 'smile' },
    ]);
    await this.quiz(n, 'Remember when He was tiny, and a whole cart fell over? What did the children say happened?', ['He kicked it with His little foot', 'A bull knocked it over', 'The wind blew it'], 0, 'A kick! None of us believed it. I believe it now.', "No - they said He kicked it! I didn't believe it then. I do now.");
    await this.say(n, 'Go on. Go and play with Śrīdāmā. But stay where I can see you.', 'smile');
    await this.leave();
  }
}
