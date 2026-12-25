// src/story/vignettes/g_cows_tend.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Morning chores in the cowshed: brushing, feeding, and the first milk.
import Kit from './_kit.js';

export const META = { title: 'Tend the cows', spot: 'cows', era: ['gokula'], from: 6, to: 10, repeat: true };

export default class GCowsTend extends Kit {
  async play() {
    const cw = this.cast.cow;
    await this.begin(cw, -1.4, 0.9);
    this.sfx('cow_moo', 0.6);
    await this.narrate("The cows of Nanda's house are lowing, swishing their tails, waiting to see who has come.");
    const c = await this.ask('', 'What will you do first?', [
      { text: 'Brush her coat until it shines.', aff: { cows: 1 } },
      { text: 'Fetch fresh grass from the yard.', aff: { forest: 1 } },
      { text: 'Scratch the soft spot under her chin.', prema: 1 },
    ]);
    switch (c) {
      case 0: {
        const r = await this.play_game('tap', { title: 'Brush the cow', hint: 'Long strokes from head to tail - tap, tap, tap!', icon: 'aff_cows', taps: 18, seconds: 9.0, sound: 'step_grass' });
        if (r.won) {
          await this.narrate('Her coat gleams like polished brass. She turns her head and gives you a long, grateful look.');
        }
        break;
      }
      case 1: {
        await this.play_game('gather', { label: 'grass', icon: 'aff_forest', count: 3, objective: 'Pull up bundles of sweet grass', spots: ['yard_right+2,-1.5', 'twin_trees+-1.5,-1', 'neighbour2+1,1.5'] });
        await this.walk(this.player, this.near(cw, -1.2, 0.8));
        this.face(this.player, cw);
        await this.narrate('She eats from your hand, crunching thoughtfully, and blows a warm grassy breath in your face.');
        break;
      }
      case 2: {
        await this.narrate('She stretches out her neck, closes her eyes, and leans so far into your hand you have to brace your feet.');
        break;
      }
    }
    this.emote(cw, 'love');
    const n = this.cast.nanda;
    await this.say(n, '{name}! The first milk of the morning - shall we save it?', 'smile');
    await this.ask(n, 'Who should get the first milk today?', [
      { text: 'Baby Kṛṣṇa, of course.', prema: 1, reply: 'Of course. As if anyone in this house would think otherwise.', reply_expr: 'bliss' },
      { text: 'Her own calf first.', aff: { cows: 1 }, reply: 'Spoken like a true cowherd. The calf first, always.', reply_expr: 'happy' },
      { text: 'The poor brāhmaṇa families by the river.', aff: { elders: 1 }, reply: "My heart is glad you thought of them. We'll send a pot.", reply_expr: 'smile' },
    ]);
    await this.leave();
  }
}
