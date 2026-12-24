// src/story/chapters/ch10.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.10 - The Deliverance of the Yamala-arjuna Trees.
// Read: https://vedabase.io/en/library/sb/10/10/
// Continues straight on from ch 9: Dāmodara, tied to the mortar, crawls
// between the twin arjuna trees.
import { Leela, C, Game } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'Tied to a mortar, He pulled down two great trees, and two shining brothers stepped out, free at last.',
};

export default class Ch10 extends Leela {
  async _rise(f, h, dur) {
    const tw = this.create_tween().set_trans(gd.Tween.TRANS_SINE).set_ease(gd.Tween.EASE_IN_OUT);
    tw.tween_property(f, 'global_position:y', f.global_position.y + h, Game.fast() ? 0.01 : dur);
    await tw.finished;
  }

  async play() {
    await this.open_card('Kṛṣṇa is tied to a heavy wooden mortar - and He is looking very hard at the twin arjuna trees.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    let kb = this.actor('krsna_baby', 'mortar+0.3,0.5', { state: 'sit', face: 1 });
    let y = this.actor('yasoda', 'churn', { state: 'churn', face: -1 });
    let p = this.me('yard_right+0.6,1.8', { face: -1 });
    await this.cam('mortar+2,1.5', 8.0, 0.01);
    await this.narrate("Mother Yaśodā has gone back to her housework. Her little Dāmodara sits tied to the big mortar, and He doesn't look sorry at all. He's looking across the yard at two enormous arjuna trees.");
    await this.walk(p, 'mortar+1.4,1.2');
    this.face(p, kb);
    this.face(kb, p);
    if (this.flag('damodara_secret')) {
      await this.say(kb, '{name}! You kept My secret about the monkeys. Can you keep another one?', 'mischief');
    } else {
      await this.say(kb, "{name}! Come here. Closer. I'll tell you a secret.", 'mischief');
    }
    await this.say(kb, "Those two trees aren't really trees. They're two brothers. They've been standing there for a very, very long time.", 'smile');
    await this.ask(kb, '', [
      { text: 'Brothers? How do you know?', aff: { elders: 1 }, reply: 'My friend Nārada told Me. Well - I was there. Sort of. Listen…', reply_expr: 'smile' },
      { text: 'Can I help them?', prema: 1, reply: "You can help Me help them. That's even better.", reply_expr: 'happy' },
      { text: "Kṛṣṇa, you're tied to a mortar.", aff: { sakha: 1 }, reply: "Exactly. That's the best part.", reply_expr: 'mischief' },
    ]);

    // --- vision: the sons of Kuvera
    await this.scene('yamuna', { vision: true, time: 'afternoon', music: 'story', mood: 'violet' });
    const nk = this.actor('demigod', 'shallows+-1,0.6', { name: 'Nalakūvara', face: 1, state: 'dance' });
    const mg = this.actor('demigod', 'shallows+0.6,0.8', { name: 'Maṇigrīva', face: -1, state: 'laugh' });
    const h1 = this.actor('gopi_a', 'shallows+2,1.2', { name: 'Heavenly maiden', face: -1, state: 'dance' });
    const h2 = this.actor('gopi_b', 'shallows+-2.4,1.2', { name: 'Heavenly maiden', face: 1, state: 'dance' });
    h1.set_tint(C(0.9, 0.85, 1.0));
    h2.set_tint(C(0.9, 0.85, 1.0));
    await this.cam('shallows', 8.0, 0.01);
    await this.narrate('Long ago, on the slopes of Mount Kailāsa, the two sons of Kuvera, the god of wealth, were playing in the Mandākinī river. They were rich and handsome - and drunk on wine and pride. They had thrown off their clothes and their good manners along with them.');
    const nd = this.actor('narada', 'left+2,0', { face: 1 });
    await this.walk(nd, 'bank+-3,0.6');
    await this.narrate('Then the sage Nārada passed by, playing his vīṇā. The maidens, ashamed, quickly covered themselves. But the two brothers just stood there and stared, too proud to care.');
    this.pose(h1, 'scared');
    this.pose(h2, 'scared');
    this.pose(nk, 'idle');
    this.pose(mg, 'idle');
    await this.say(nd, 'Nothing blinds a person like money - not beauty, not birth, not learning. These two have forgotten their bodies will one day be ashes.', 'calm');
    await this.say(nd, 'A poor man knows how others feel when they are hungry. These two need to stand still for a while. Let them be trees - trees stand without clothes and feel no shame.', 'calm');
    await this.say(nd, 'But by my blessing, they will remember everything. And after a hundred years of the gods, they will see Lord Vāsudeva face to face - and be free.', 'bliss');
    this.flash(C(0.9, 1.0, 0.8));
    this.sfx('chime');
    await this.vanish(nk, 0.6);
    await this.vanish(mg, 0.6);
    await this.narrate("So the proud brothers became a pair of arjuna trees - standing side by side in a cowherd's courtyard in Gokula, waiting.");

    // --- the pull
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    kb = this.actor('krsna_baby', 'mortar+0.3,0.5', { state: 'crawl', face: 1 });
    const sri = this.actor('sridama', 'twin_trees+2.4,1.4', { scale: 0.85, face: -1 });
    p = this.me('mortar+1.4,1.2', { face: 1 });
    await this.cam('twin_trees+-2,1', 8.0, 0.01);
    await this.say(kb, "Nārada is My dear friend. If he said they'd see Me, then they'll see Me.", 'smile');
    await this.narrate('And off He crawls, dragging the heavy mortar bumping along behind Him, straight toward the two trees.');
    await this.walk(kb, 'twin_trees+0,0.3');
    await this.narrate("He wriggles through the narrow gap between the trunks. But the big mortar can't fit - it turns sideways and gets stuck fast across the two trees.");
    this.face(kb, p);
    await this.say(kb, '{name}, help Me pull! When I say - PULL!', 'mischief');
    this.pose(p, 'fight');
    const r = await this.play_game('tap', { title: 'Pull!', hint: 'Pull with Kṛṣṇa - tap tap tap as fast as you can!', icon: 'keep_rope', taps: 24, seconds: 8.0, sound: 'drum_dha' });
    this.pose(p, 'idle');
    if (!r.won) {
      await this.say(kb, 'Ha! Never mind - watch.', 'mischief');
    }
    this.sfx('thunder');
    this.shake(0.9);
    this.flash(C(1, 1, 0.9));
    this.fx('leaves', 'twin_trees', { amount: 60 });
    this.fx('dust', 'twin_trees', { amount: 40 });
    await this.narrate('With one tug of His little belly, the trees shake from root to crown - and come crashing down with a sound like thunder, roots and all.');
    this.pose(sri, 'scared');
    this.pose(p, 'scared');
    await this.wait(0.8);
    this.pose(sri, 'idle');
    this.pose(p, 'idle');

    // --- the two shining beings
    this.music('kirtan');
    const a1 = this.actor('demigod', 'twin_trees+-1.2,-0.2', { name: 'Nalakūvara', face: -1, glow: true });
    const a2 = this.actor('demigod', 'twin_trees+1.2,-0.2', { name: 'Maṇigrīva', face: -1, glow: true });
    a1.set_glow(true, C(1, 0.8, 0.4));
    a2.set_glow(true, C(1, 0.8, 0.4));
    await this.appear(a1);
    await this.appear(a2);
    kb.teleport('twin_trees+0,1.4');
    this.pose(kb, 'sit');
    await this.narrate('Out of the fallen trunks step two shining figures, bright as fire. They fold their hands and bow their heads before the little boy tied to the mortar.');
    this.pose(a1, 'bow');
    this.pose(a2, 'bow');
    await this.say(a1, 'Kṛṣṇa, You are the master of time and of everything that moves. You came as the fish, the tortoise, the boar - and now as a child of the cowherds.', 'bliss');
    await this.say(a2, "We are servants of Nārada's servants. Let our tongues speak only of You, our ears hear of You, our hands work for You, our minds rest at Your feet, and our eyes see Your devotees.", 'bliss');
    this.pose(a1, 'pray');
    this.pose(a2, 'pray');
    await this.say(kb, "Nārada's curse was a gift. You were blind with pride, and he gave you eyes. When a pure devotee looks at you, the darkness goes, like night when the sun comes up.", 'smile');
    await this.say(kb, "Go home now. You'll love Me always, and you'll never fall again.", 'bliss');
    await this.narrate('They walk around Him in a circle, bow once more - and rise up into the sky like two sparks.');
    this.go(a1, 'twin_trees+-1.2,-1');
    this._rise(a1, 6.0, 2.0);
    await this._rise(a2, 6.0, 2.0);
    this.remove(a1);
    this.remove(a2);
    this.music('vraja_day');
    await this.walk(p, 'twin_trees+1.6,1.8');
    this.face(kb, p);
    const ok = await this.quiz(kb, 'So tell Me - why did Nārada make them trees?', ['To punish them forever', 'Because he was angry', 'To cure their pride - it was a kindness'], 2, "Yes! Even his curses are blessings. That's how My devotees are.", "No - it was a kindness. A sage's scolding is sweeter than a king's gift.");
    this.set_flag('saw_yaksas');

    // --- the grown-ups come running
    const n = this.actor('nanda', 'courtyard', { face: 1 });
    const upa = this.actor('gopa_elder', 'courtyard+-1,1', { name: 'Upananda', face: 1 });
    y = this.actor('yasoda', 'churn+1,0.6', { face: 1 });
    await this.walk_all([[n, 'twin_trees+-2.6,1.2'], [upa, 'twin_trees+-3.4,0.4'], [y, 'twin_trees+-1.6,2.0']], true);
    await this.say(n, "The trees! Both of them! There's no wind, no storm - what knocked them down?", 'surprised');
    await this.say(sri, 'Kṛṣṇa did it! He pulled the mortar and - CRASH!', 'happy');
    const c = await this.ask(upa, '{name}? You saw it too?', [
      { text: 'Yes! He pulled them down with the mortar!', aff: { sakha: 1 }, reply: 'With the mortar. A child who can barely walk. Hm.', reply_expr: 'smile' },
      { text: 'Two shining men came out of the trees and prayed to Him!', prema: 1, reply: 'Shining men… You children and your stories.', reply_expr: 'surprised' },
      { text: 'Ask Kṛṣṇa. He knows everything.', aff: { elders: 1 }, reply: "Ask Him? He's busy chewing the rope.", reply_expr: 'happy' },
    ]);
    await this.say(upa, 'And yet… Pūtanā, the cart, the whirlwind, now this. Strange things keep happening around this boy.', 'worried');
    await this.narrate("Most of the elders couldn't believe it; they loved Him too much to imagine Him doing anything so huge. A few weren't so sure. Nanda only smiled - and untied his son.");
    this.pose(n, 'hold');
    await this.walk(y, 'twin_trees+-0.4,1.8', true);
    this.pose(y, 'hug');
    await this.say(y, 'I tied You up - and the trees nearly fell on You! Forgive Your foolish mother.', 'cry');
    this.pose(n, 'idle');

    await this.explore_all('Look around the fallen trees', {
      trunks: { at: 'twin_trees+0,-0.4', label: 'Touch the fallen trunks', icon: 'hand' },
      mortar: { at: 'twin_trees+0.6,0.6', label: 'Look at the mortar', icon: 'question' },
      krsna: { at: kb, label: 'Go to Kṛṣṇa', icon: 'heart' },
    }, async (id) => {
      if (id === 'trunks') {
        this.fx('sparkle', 'twin_trees', { amount: 12 });
        await this.think('The bark is still warm - and it smells of something sweet, like a temple after the lamps are lit.');
      } else if (id === 'mortar') {
        await this.think('Not a scratch on it. And the rope around His waist is exactly as long as it needs to be.');
      } else {
        this.face(kb, this.player);
        await this.say(kb, "Shh. Don't tell them about the shining men. They'd only worry.", 'mischief');
      }
    });
    this.remember('Tied to a mortar, He pulled down two great trees, and two shining brothers stepped out, free at last.');
    await this.close_card();
  }
}
