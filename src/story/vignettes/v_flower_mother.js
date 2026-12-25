// src/story/vignettes/v_flower_mother.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa wants to give His mother a flower. Help Him choose - and pick it.
import Kit from './_kit.js';

export const META = {
  title: 'A flower for Mother',
  spot: 'krsna',
  era: ['vrindavan'],
  from: 12,
  to: 39,
  repeat: false,
};

export default class VFlowerMother extends Kit {
  async play() {
    const k = this.krsna;
    const y = this.cast.yasoda;
    await this.begin(k);
    await this.say(k, '{name}, come here - quietly. Mother has been churning since before the birds woke up. I want to give her a flower.', 'smile');
    await this.say(k, "But which one? You're good at this. Go and find the best one in the village, and I'll keep her busy.", 'mischief');
    const spots = {
      kadamba: { at: 'twin_trees+-1.6,-0.8', label: 'A golden kadamba ball', icon: 'keep_kadamba' },
      jasmine: { at: 'neighbour2+-1,1.6', label: 'White jasmine on the fence', icon: 'item_flower' },
      marigold: { at: 'yard_left+0.8,-0.8', label: 'Orange marigolds', icon: 'item_flower' },
      tulasi: { at: 'tulasi+0.6,0.6', label: 'A sprig of tulasī', icon: 'aff_forest' },
    };
    const pick = await this.explore('Find the perfect flower for Mother Yaśodā', spots);
    this.sfx('sparkle', 0.4);
    await this.walk(this.player, this.near(k, 1.1, 0.7));
    this.face(this.player, k);
    this.face(k, this.player);
    switch (pick) {
      case 'kadamba': {
        await this.say(k, "A kadamba! It smells like the first rain. She'll think of the forest - and of Me in the forest. Perfect.", 'happy');
        this.affinity('forest', 1);
        break;
      }
      case 'jasmine': {
        await this.say(k, 'Jasmine - white and sweet, like her. You chose with your heart, {name}.', 'bliss');
        this.affinity('gopi', 1);
        break;
      }
      case 'marigold': {
        await this.say(k, "Marigolds! Bright as her laugh when she catches Me. She'll love it.", 'happy');
        this.affinity('elders', 1);
        break;
      }
      case 'tulasi': {
        await this.say(k, "Tulasī? Oh - Mother would scold us both! Tulasī is for Lord Nārāyaṇa's feet, not for anyone's hair.", 'surprised');
        await this.say(k, "But you thought of the holiest thing first. That's a good heart. Here - I picked a jasmine on the way. Just in case.", 'smile');
        this.prema(1);
        break;
      }
    }
    const c = await this.ask(k, 'Now - who gives it to her?', [
      { text: "You give it, Kṛṣṇa. It's from You.", aff: { elders: 1 } },
      { text: "Let's give it together.", prema: 1 },
      { text: "Put it in her hair while she's churning - secretly!", aff: { sakha: 1 } },
    ]);
    await this.walk_all([[k, this.near(y, 0.9, 0.6)], [this.player, this.near(y, 1.9, 1.0)]]);
    this.face(k, y);
    this.face(this.player, y);
    this.pose(y, 'idle');
    this.face(y, k);
    if (c === 2) {
      await this.narrate('You both creep up behind her. Kṛṣṇa slips the flower into her braid… and she catches His wrist without even turning around.');
      await this.say(y, "Did You think a mother doesn't know her own son's footsteps?", 'mischief');
    }
    await this.say(y, 'For me? Oh, my Lālā. My darling.', 'bliss');
    this.pose(y, 'hug');
    this.fx('hearts', y.head_position(), { amount: 10, once: true });
    await this.wait(0.8);
    await this.say(y, "And {name} helped You choose, I can tell. Come here, both of you - there's fresh butter.", 'happy');
    this.item('butter', 1);
    this.pose(y, 'churn');
    await this.leave();
  }
}
