// src/story/vignettes/v_garland.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// The gopīs teach you to make a forest garland - five kinds of flowers, the way He likes it.
import Kit from './_kit.js';

export const META = {
  title: 'Make a forest garland',
  spot: 'gopis',
  era: ['vrindavan'],
  from: 12,
  to: 39,
  repeat: true,
};

export default class VGarland extends Kit {
  async play() {
    const gp = this.cast.gopi_b;
    const k = this.krsna;
    await this.begin(gp);
    this.rename(gp, 'Viśākhā');
    await this.say(gp, "{name}, sit with me. I'm making a garland - a real one, five kinds of flowers. That's how He likes it.", 'smile');
    await this.say(gp, "But I need more flowers. Bring me whatever's blooming around the yard.", 'smile');
    await this.play_game('gather', { label: 'flowers', icon: 'item_flower', count: 3, objective: 'Gather flowers for the garland', spots: ['twin_trees+-1.6,-0.8', 'yard_left+0.8,-0.8', 'neighbour2+-1,1.6'] });
    await this.walk(this.player, this.near(gp, 1.2, 0.6));
    this.face(this.player, gp);
    this.item('flower', 1);
    const r = await this.play_game('offer', { title: 'Choose flowers for His garland', need: 3, items: [
      { icon: 'keep_kadamba', name: 'Kadamba', good: true },
      { icon: 'lotus', name: 'Lotus', good: true },
      { icon: 'item_flower', name: 'Jasmine', good: true },
      { icon: 'keep_stone', name: 'A thorny twig', good: false },
      { icon: 'keep_pot', name: 'A broken pot', good: false },
    ] });
    if ((r.score ?? 1.0) >= 0.8) {
      await this.say(gp, "Perfect choices. You have a gopī's eye for flowers.", 'happy');
      this.affinity('gopi', 1);
    } else {
      await this.say(gp, 'A thorny twig? Ha! Well, He wears thorns from the forest every day anyway.', 'mischief');
    }
    const c = await this.ask(gp, "It's finished. Who should wear it?", [
      { text: 'Kṛṣṇa, of course.', prema: 1 },
      { text: 'Mother Yaśodā.', aff: { elders: 1 } },
      { text: 'You should, Viśākhā. You made most of it.', aff: { gopi: 1 } },
    ]);
    switch (c) {
      case 0: {
        await this.walk_all([[this.player, this.near(k, 1.0, 0.6)], [gp, this.near(k, 2.0, 0.2)]]);
        this.face(this.player, k);
        this.face(k, this.player);
        await this.narrate('Kṛṣṇa bows His head so you can reach. The garland settles over His shoulders and hangs down to His knees.');
        this.emote(k, 'love');
        if (!this.has_keep('garland') && this.earned(['gopi', 'forest'], 8)) {
          await this.say(k, "It's beautiful. And because you made it with love - it should be yours.", 'smile');
          await this.narrate('He lifts the garland off, still warm, and puts it around your neck instead. Viśākhā laughs and claps her hands.');
          this.keepsake('garland');
          this.remember('I made a garland of five kinds of flowers. Kṛṣṇa wore it, and then put it around my neck.');
        } else {
          await this.say(k, 'Now I smell like the whole forest. The bees will follow Me all day!', 'happy');
        }
        break;
      }
      case 1: {
        await this.say(gp, "Yes! She never thinks of herself. Go and put it on her - quietly, while she's churning.", 'bliss');
        break;
      }
      case 2: {
        await this.say(gp, "Me? …Then I'll wear it until He sees it. And then - well. We'll see who it belongs to.", 'bliss');
        break;
      }
    }
    await this.leave();
  }
}
