// src/story/chapters/ch04.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.4 - The Atrocities of King Kaṁsa.
// Read: https://vedabase.io/en/library/sb/10/4/
// Before dawn after the birth night: a light flares over Mathurā. Nānī, who
// "sees" things, tells what happened in the prison; Upananda fears what the
// king's ministers will do. Then - a cry of joy from Nanda's house.
import { Leela, C, Game } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: "The baby girl slipped out of the cruel king's hands and became a goddess in the sky. That same dawn, Gokula heard a baby cry.",
};

export default class Ch04 extends Leela {
  async _rise(f, h, dur) {
    const tw = this.create_tween().set_trans(gd.Tween.TRANS_SINE).set_ease(gd.Tween.EASE_OUT);
    tw.tween_property(f, 'global_position:y', f.global_position.y + h, Game.fast() ? 0.01 : dur);
    await tw.finished;
  }

  async play() {
    await this.open_card("Before dawn, a light flares in the sky over Mathurā. Old Upananda doesn't like it at all.");
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let nani = this.actor('gopi_elder', 'teller', { state: 'sit', name: 'Nānī', face: 'fire' });
    let upa = this.actor('gopa_elder', 'teller+1.6,0.2', { state: 'sit', name: 'Upananda', face: 'fire' });
    let p = this.me('fire+-5,2', { face: 1 });
    await this.cam('fire', 7.0, 0.01);
    await this.narrate('The fire has burned down to embers. Two old people are still awake beside it, wrapped in blankets. You creep out of the house - after a dream like that, who could sleep?');
    await this.walk(p, 'seat_front');
    this.sfx('conch', 0.5);
    this.flash(C(1, 0.9, 0.7));
    this.shake(0.1);
    this.pose(upa, 'idle');
    this.face(upa, 'fire+0,-6');
    await this.say(upa, 'There! Did you see it? To the north - over Mathurā! Like lightning, but it stayed in the sky.', 'surprised');
    await this.say(nani, "Something has happened in Kaṁsa's prison tonight. Something big.", 'calm');
    const c = await this.ask('', "Nānī turns and looks at you, as if she knows you've been dreaming.", [
      { text: 'Tell them: "I dreamed of a prison… and chains falling open."', aff: { elders: 1 } },
      { text: 'Say nothing. You promised to keep a secret.', prema: 1 },
      { text: 'Ask: "What was that light, Nānī?"', aff: { sakha: 1 } },
    ]);
    if (c === 0) {
      await this.say(nani, 'Did you, now. Dreams on a night like this are not always only dreams.', 'mischief');
    } else if (c === 1) {
      await this.think("If it was a secret in the dream, maybe it's a secret awake too.");
      await this.say(nani, 'Hmm. You have a very full face for someone with nothing to say.', 'smile');
    }
    await this.say(nani, "Sit. Close your eyes, and I'll tell you what I think happened in that prison tonight.", 'calm');
    this.pose(p, 'sit');

    // --- Kaṁsa and the baby girl
    await this.scene('prison', { vision: true, time: 'night', music: 'danger', mood: 'crimson' });
    const v = this.actor('vasudeva', 'cell+-1.6,0', { face: 1 });
    const d = this.actor('devaki', 'cell+-0.6,0.3', { face: 1, state: 'sit' });
    const g1 = this.actor('soldier', 'door+-0.6,0.4', { face: -1, state: 'sleep' });
    await this.cam('cell', 7.5, 0.01);
    this.sfx('laugh_child', 0.4);
    await this.narrate('A newborn\'s cry. The guards jerk awake - the doors are shut, the chains are on, everything as it was. They run to the king: "Devakī\'s child is born!"');
    this.pose(g1, 'idle');
    let ks = this.actor('kamsa', 'door+1,0', { face: -1, expr: 'angry' });
    await this.walk(ks, 'cell+1.4,0.2', true);
    await this.narrate('Kaṁsa comes stumbling in with his hair wild and his eyes red, as if Death itself were waiting for him in that little room.');
    this.pose(d, 'kneel');
    await this.say(d, "Brother, please - she's only a girl! You've taken so many. Give me just this one, as a gift.", 'cry');
    await this.say(ks, 'Give her to me.', 'angry');
    this.pose(ks, 'hold');
    await this.narrate("He snatched the baby from his sister's arms, and swung her toward the stone floor -");
    this.sfx('whoosh');
    this.flash(C(1, 0.9, 0.8));
    this.pose(ks, 'scared');
    const dg = this.actor('durga', 'cell+1.0,-0.4', { name: 'Goddess Durgā', face: 1, snap: false });
    dg.set_glow(true, C(1, 0.7, 0.4));
    await this.appear(dg, 0.4);
    this.music('kirtan');
    await this._rise(dg, 2.4, 2.0);
    await dg.grow(1.6, 1.2);
    this.fx('light', dg.head_position(), { amount: 40 });
    await this.narrate('- but she slipped out of his hands like a fish, and rose up, up, into the air: the goddess Durgā, with eight arms, each holding a weapon, in garlands and jewels, while singers of heaven praised her.');
    await this.say(dg, 'You fool, Kaṁsa! What good would killing me do? The one who will end you is already born - somewhere else. Stop hurting innocent children.', 'angry');
    this.sfx('conch');
    await this.vanish(dg, 1.0);
    this.expr(ks, 'sad');
    this.pose(ks, 'kneel');
    await this.narrate("Kaṁsa stood shaking. Then he did something no one expected. He unlocked the chains, fell at his sister's feet, and wept.");
    await this.say(ks, 'I have been a monster. I killed your children for nothing. The gods lie too, it seems. Forgive me… if you can.', 'cry');
    this.pose(d, 'idle');
    await this.say(v, 'We forgive you. It\'s thinking "mine" and "his" that makes people cruel and afraid. Go home, brother.', 'calm');

    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    nani = this.actor('gopi_elder', 'teller', { state: 'sit', name: 'Nānī', face: 'fire' });
    upa = this.actor('gopa_elder', 'teller+1.6,0.2', { state: 'sit', name: 'Upananda', face: 'fire' });
    p = this.me('seat_front', { state: 'sit', face: 'fire' });
    await this.cam('fire', 6.0, 0.01);
    await this.ask(upa, 'So, little one. Do you think the king is really sorry?', [
      { text: "Yes - he cried. People don't cry for nothing.", aff: { gopi: 1 }, reply: 'You have a kind heart. I wish his were as kind as yours.', reply_expr: 'sad' },
      { text: "No. He'll change his mind again.", aff: { elders: 1 }, reply: "I'm afraid you're right. A man who weeps at night can change by the next night.", reply_expr: 'worried' },
      { text: "It doesn't matter. The goddess said the One is already born!", prema: 1, reply: '…Yes. Yes, she did. Somewhere.', reply_expr: 'surprised' },
    ]);
    await this.say(upa, 'And Kaṁsa has ministers, child. Not men - demons, with clever tongues.', 'worried');

    // --- the ministers' council
    await this.scene('hall', { vision: true, time: 'night', music: 'danger', mood: 'crimson' });
    ks = this.actor('kamsa', 'throne', { face: 1, state: 'sit' });
    const m1 = this.actor('soldier', 'before_throne+-1.8,0.6', { name: 'Demon minister', face: 1 });
    const m2 = this.actor('soldier', 'before_throne+1.8,0.6', { name: 'Demon minister', face: -1 });
    m1.set_tint(C(0.75, 0.6, 0.85));
    m2.set_tint(C(0.75, 0.6, 0.85));
    await this.cam('before_throne', 8.0, 0.01);
    await this.narrate('And the very next night, that is exactly what happened.');
    await this.say(m1, 'Why worry, King? The gods run away at the twang of your bowstring. Viṣṇu hides in the hearts of yogīs, Śiva sits in the forest, Brahmā is busy meditating.', 'mischief');
    await this.say(m2, 'But an enemy left alone is like a disease left alone - it grows. We say: every baby born in your lands these last ten days… finish them.', 'angry');
    await this.say(m1, 'And Viṣṇu lives wherever there are cows, priests, sacrifices and saintly people. Trouble them all, and you starve Him out.', 'mischief');
    await this.say(ks, 'So be it. Go. Do as you please.', 'angry');
    await this.narrate("So Kaṁsa's demons spread out across the land like a shadow. But whoever torments saintly people only steals from himself - his own long life, his beauty, his good name, and all his good fortune.");
    await this.vanish(m1, 0.6);
    await this.vanish(m2, 0.6);

    // --- dawn in Gokula
    await this.scene('gokula', { time: 'dawn', music: 'story', mood: 'sorrow' });
    upa = this.actor('gopa_elder', 'pen_gate+-1.6,0.4', { name: 'Upananda', face: -1 });
    const sri = this.actor('sridama', 'yard_right+1,1', { scale: 0.85 });
    p = this.me('courtyard+3,1.5');
    await this.cam('cowshed', 9.0, 0.01);
    await this.say(upa, "Everyone! Bring the calves in and close the gate. Nobody wanders today. Kaṁsa's people will be looking for babies.", 'worried');
    await this.say(sri, '{name}, quick - the little ones have run off toward the trees!', 'worried');
    const r = await this.play_game('herd', { animal: 'calf', count: 4, pen: 'pen_gate', objective: 'Lead the calves safely into the pen' });
    if (r.won) {
      await this.say(upa, "All in. Good. Good. We'll keep Gokula's little ones safe, every one.", 'calm');
      this.affinity('cows', 1);
    } else {
      await this.say(upa, "I'll fetch the last one. You did your best - now stay close to home.", 'calm');
    }

    // --- a cry of joy
    this.music('');
    await this.wait(0.6);
    this.sfx('laugh_child', 0.6);
    const g = this.actor('gopi_b', 'door+1,0.6', { face: 1 });
    await this.walk(g, 'courtyard+1,0.6', true);
    this.sfx('conch');
    this.music('vraja_morning');
    this.mood('gold');
    await this.say(g, 'Wake up! Everybody, wake up! Yaśodā has a son! Nanda Bābā has a SON!', 'bliss');
    this.expr(upa, 'surprised');
    await this.say(upa, "A son? At Nanda's age? Oh - oh, my brother! Hari be praised!", 'bliss');
    this.emote(upa, 'love');
    await this.ask('', 'All around you, doors fly open. People are laughing and crying at once.', [
      { text: "Run to Nanda Bābā's house!", aff: { sakha: 1 } },
      { text: 'Hug old Upananda.', aff: { elders: 1 } },
      { text: 'Run to tell the cows first.', aff: { cows: 1 } },
    ]);
    if (this.flag('birth_secret')) {
      await this.think("A baby, born last night, in Nanda Bābā's house… That's what I saw. That's the secret.");
    }
    await this.narrate('Only an hour ago the elders were afraid. Now the whole of Gokula is running toward one house - and the sun comes up as if it, too, had heard the news.');
    await this.time('morning', 2.0);
    this.remember("The baby girl slipped out of the cruel king's hands and became a goddess in the sky. That same dawn, Gokula heard a baby cry.");
    await this.close_card();
  }
}
