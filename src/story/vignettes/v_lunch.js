// src/story/vignettes/v_lunch.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Lunch with the cowherd boys: open your bundles, trade, and watch out for blue hands.
import Kit from './_kit.js';

export const META = {
  title: 'Share lunch with the boys',
  spot: 'sakhas',
  era: ['vrindavan'],
  from: 12,
  to: 39,
  repeat: false,
};

export default class VLunch extends Kit {
  async play() {
    const su = this.cast.subala;
    const sd = this.cast.sridama;
    const k = this.krsna;
    await this.begin(su);
    this.pose(su, 'sit');
    this.pose(sd, 'sit');
    this.pose(this.player, 'sit');
    await this.say(su, "Lunch! Open your bundles - let's see who has the best mother.", 'happy');
    await this.say(sd, "Mine's sent yogurt-rice with ginger. And a mango pickle that could wake the dead.", 'happy');
    const c = await this.ask(su, 'What will you trade, {name}?', [
      { text: "My butter for Śrīdāmā's mango pickle.", cost: { butter: 1 }, aff: { sakha: 1 } },
      { text: "Nothing - I'll share mine with everyone.", prema: 1 },
      { text: "Keep it all for myself. I'm starving!", aff: { elders: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.say(sd, 'Deal! Careful - the pickle bites back.', 'mischief');
        break;
      }
      case 1: {
        await this.say(su, "Then I'll share mine too. Now it's a feast!", 'happy');
        break;
      }
      case 2: {
        await this.say(su, 'Fair. You did carry Śrīdāmā halfway across the meadow yesterday.', 'smile');
        break;
      }
    }
    await this.walk(k, this.near(this.player, -1.0, -0.2));
    this.face(k, this.player);
    this.pose(k, 'sit');
    await this.narrate('Kṛṣṇa arrives, sits down in the middle of everyone, and somehow has food from every bundle in His hands at once.');
    await this.quiz(su, 'Quick, {name} - where does Kṛṣṇa always sit at lunch?', ['Right in the middle, with all of us around Him like lotus petals', 'On the highest rock', 'Next to the food'], 0, "Yes! In the middle. Wherever He sits, that's the middle.", 'In the middle! With all of us around Him, like petals around a lotus. Wherever He sits becomes the middle.');
    await this.say(k, "Mm! Whose is this? Śrīdāmā, your mother's pickle is a weapon. {name}, taste this - it's from Subala's house.", 'happy');
    const d = await this.ask(k, 'Open your mouth!', [
      { text: '(Open your mouth.)', prema: 1 },
      { text: '"Only if You taste mine first!"', aff: { sakha: 1 } },
    ]);
    if (d === 1) {
      await this.narrate('He takes a bite from your hand, makes a face of pure delight, and then feeds you from His. Everyone cheers, for no reason at all.');
    } else {
      await this.narrate("He pops it into your mouth. It's the best thing you've ever tasted - though later, you can never remember what it was.");
    }
    this.item('butter', 1);
    this.pose(k, 'idle');
    this.pose(su, 'idle');
    this.pose(sd, 'idle');
    this.pose(this.player, 'idle');
    await this.leave();
  }
}
