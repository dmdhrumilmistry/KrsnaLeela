// src/story/chapters/ch16.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.16 - Kṛṣṇa Chastises the Serpent Kāliya.
// Read: https://vedabase.io/en/library/sb/10/16/
import { Leela, C, Game, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: "All Vraja stood weeping on the bank. Then He rose out of the black water and danced on the serpent's hoods until the river ran clear.",
};

export default class Ch16 extends Leela {
  async _move(f, to, dur) {
    const tw = this.create_tween().set_trans(gd.Tween.TRANS_SINE).set_ease(gd.Tween.EASE_IN_OUT);
    tw.tween_property(f, 'global_position', to, Game.fast() ? 0.01 : dur);
    await tw.finished;
  }

  async play() {
    await this.open_card('Kṛṣṇa climbs the kadamba tree beside the poisoned lake, tightens His belt - and jumps.');
    await this.scene('kaliya', { time: 'noon', music: 'danger', mood: 'teal', poison: 1.0 });
    let k = this.actor('krsna', 'bank+0.6,0.6', { face: -1 });
    const sri = this.actor('sridama', 'bank+2.2,1.2', { face: -1 });
    const sub = this.actor('subala', 'bank+3,0.4', { face: -1 });
    const cw = this.actor('cow', 'right+-2,0.4', { face: -1 });
    this.actor('calf', 'right+-1,1.4', { face: -1 });
    let p = this.me('bank+1.6,2.2', { face: -1 });
    await this.cam('pool_near', 9.0, 0.01);
    await this.narrate('In one deep bend of the Yamunā the water boils and smokes. The serpent Kāliya lives down there, and his poison is so fierce that birds flying over the lake drop dead into it, and every plant the spray touches withers. Only one kadamba tree still stands on the bank.');
    await this.say(k, 'My Yamunā. My cows drink here. My friends drink here.', 'angry');
    this.face(k, p);
    await this.say(k, "{name} - hold My flute. Don't let Śrīdāmā play it; he slobbers.", 'mischief');
    this.set_flag('held_flute');
    const c = await this.ask(k, '', [
      { text: "I'll keep it safe. I promise.", aff: { sakha: 1 }, reply: 'I know you will.', reply_expr: 'smile' },
      { text: "Kṛṣṇa, don't go in there!", aff: { elders: 1 }, reply: "Somebody has to. And I'm the only one who won't get hurt.", reply_expr: 'calm' },
      { text: 'Let me come with You!', prema: 1, reply: 'Not this time. This time, you watch.', reply_expr: 'smile' },
    ]);
    await this.walk(k, 'kadamba+0.4,0.2');
    const top = this.stage.resolve('kadamba_top');
    await this._move(k, top, 1.0);
    this.pose(k, 'cheer');
    await this.narrate('He climbs to the very top of the kadamba, pulls His belt tight, slaps His arms like a wrestler -');
    this.pose(k, 'jump');
    await this._move(k, this.stage.resolve('pool').clone().add(V(0, 0.4, 0)), 0.7);
    this.sfx('splash');
    this.shake(0.7);
    this.fx('splash', 'pool', { amount: 60 });
    await this.narrate('- and leaps into the poisoned water. The lake heaves; the poison-water floods over the banks a hundred bow-lengths around.');
    this.pose(k, 'laugh');
    await this.narrate('He splashes and plays and roars in the water like a great elephant. Down in his house below, Kāliya hears the noise. Someone has dared to come into his lake.');

    // --- Kāliya
    let ka = this.actor('kaliya', 'pool', { face: 1, scale: 2.4, snap: false });
    ka.global_position = this.stage.resolve('pool').clone().add(V(0.6, -0.2, -0.6));
    this.pose(ka, 'roar');
    this.sfx('rumble');
    this.shake(0.5);
    await this.narrate('Up he rises, hood after hood. He sees the beautiful dark boy, so delicate, smiling in the water - and he bites Him in the chest, and wraps his coils around Him, again and again.');
    this.pose(ka, 'attack');
    k.set_alpha(0.6);
    this.pose(k, 'idle');
    this.expr(k, 'calm');
    this.pose(sri, 'lie');
    this.pose(sub, 'lie');
    this.sfx('cow_moo');
    this.pose(cw, 'lie');
    await this.narrate('His friends drop to the ground in a faint. The cows and calves bellow and stand frozen, staring at the water, tears running from their eyes.');
    const c2 = await this.ask('', "Kṛṣṇa isn't moving in the serpent's coils.", [
      { text: 'Run to Vṛndāvana for help!', aff: { elders: 1 }, flag: 'ran_for_help' },
      { text: 'Stay on the bank and call His name.', prema: 1 },
      { text: 'Throw a stone at the serpent!', aff: { sakha: 1 } },
    ]);
    if (c2 === 2) {
      this.pose(p, 'throw');
      this.sfx('splash', 0.5);
      await this.think("It bounced off one of his hoods. He didn't even notice. Oh, Kṛṣṇa…");
      this.pose(p, 'idle');
    }

    // --- omens in Vraja
    await this.scene('vrindavan', { time: 'noon', music: 'separation', mood: 'storm' });
    let n = this.actor('nanda', 'courtyard', { face: 1 });
    let y = this.actor('yasoda', 'door+0.6,0.8', { face: 1 });
    let b = this.actor('balarama', 'courtyard+1.6,0.6', { face: -1 });
    let nani = this.actor('gopi_elder', 'churn+1,0.6', { name: 'Nānī', face: 1 });
    this.actor('gopi_a', 'neighbour+0,1', { face: -1 });
    await this.cam('courtyard', 9.0, 0.01);
    this.sfx('rumble');
    this.shake(0.4);
    await this.narrate("In the village, terrible signs appear: the earth shudders, stars fall in daylight, and people's left eyes and arms twitch. Everyone knows what that means.");
    await this.say(n, 'Kṛṣṇa went to the forest without Balarāma today! Something has happened to Him!', 'cry');
    if (this.flag('ran_for_help')) {
      p = this.me('path_west+2,0.6', { face: 1 });
      await this.walk(p, 'courtyard+-2,1', true);
      await this.say('me', 'Nanda Bābā! The lake - the serpent - Kṛṣṇa!', 'cry');
    } else {
      p = this.me('path_west+2,0.6', { face: 1 });
      await this.narrate('You, too, come running in from the forest path, white-faced.');
    }
    await this.narrate('Everybody runs: old men and little children, women with flour still on their hands. Only Balarāma walks calmly. He knows His brother.');
    await this.say(nani, 'Which way? Which way did He go?', 'cry');
    await this.say('me', 'His footprints! I know them! Follow me!', 'cry');
    const t = await this.play_game('trace', { title: 'His footprints', hint: "Follow Kṛṣṇa's footprints to the lake - marked with a lotus, a flag, a thunderbolt and a barleycorn.", shape: 'footprints', seconds: 30 });
    if (t.score >= 0.6) {
      this.affinity('elders', 1);
    }

    // --- on the bank
    await this.scene('kaliya', { time: 'afternoon', music: 'separation', mood: 'sorrow', poison: 1.0 });
    ka = this.actor('kaliya', 'pool', { face: 1, scale: 2.4, snap: false, state: 'attack' });
    ka.global_position = this.stage.resolve('pool').clone().add(V(0.6, -0.2, -0.6));
    k = this.actor('krsna', 'pool', { snap: false });
    k.global_position = this.stage.resolve('pool').clone().add(V(0, 0.4, 0));
    k.set_alpha(0.6);
    y = this.actor('yasoda', 'bank+-1,0.6', { face: -1, state: 'cry' });
    n = this.actor('nanda', 'bank+1.4,0.4', { face: -1 });
    b = this.actor('balarama', 'bank+2.4,1', { face: -1 });
    const g1 = this.actor('gopi_a', 'bank+-2.4,1.4', { face: 1 });
    const g2 = this.actor('gopi_b', 'bank+-3,0.6', { face: 1 });
    nani = this.actor('gopi_elder', 'bank+-1.8,1.6', { name: 'Nānī', face: 1 });
    this.actor('sridama', 'bank+3.6,1.6', { state: 'lie' });
    p = this.me('bank+0.4,2.2', { face: -1 });
    await this.cam('bank+0,-1', 10.0, 0.01);
    await this.narrate('They reach the bank - and see Him: still, in the coils of the black serpent. The boys lying senseless. The cows crying.');
    await this.say(y, 'My son! Let me go to Him - let me go into the water!', 'cry');
    await this.narrate('The older gopīs hold Yaśodā back. Their own hearts feel dead. They stand there telling each other the things He did and said - His smile, His jokes, the way He looked at them - as if that alone could keep Him alive.');
    await this.say(g1, 'Remember how He stole our butter and looked at us so innocently…', 'cry');
    await this.say(g2, "Without Him there's nothing left. Vraja is empty. The whole world is empty.", 'cry');
    this.pose(n, 'run');
    await this.say(n, "I'm going in after Him!", 'cry');
    await this.walk(b, 'bank+1,0.6', true);
    this.pose(b, 'hold');
    await this.say(b, "No, Father. Wait. Watch. He's only playing.", 'calm');
    this.pose(n, 'cry');
    await this.ask('', 'Everyone is weeping. What do you do?', [
      { text: "Hold Mother Yaśodā's hand.", aff: { elders: 1 } },
      { text: 'Shout across the water: "Kṛṣṇa! Come back to us!"', prema: 1 },
      { text: "Look at Balarāma's calm face - and try to be brave.", aff: { sakha: 1 } },
    ]);

    // --- He rises
    await this.narrate('Kṛṣṇa sees His people suffering so much - all of them, for Him. He has played long enough.');
    k.set_alpha(1.0);
    k.set_glow(true, C(0.7, 0.8, 1.0));
    this.flash(C(1, 1, 0.9));
    this.sfx('conch');
    await k.grow(1.6, 0.6);
    this.shake(0.6);
    this.pose(ka, 'roar');
    await this.narrate('He swells up inside the coils until the serpent has to let go. Kāliya rears up in fury, hissing fire, eyes burning - and Kṛṣṇa circles around him, round and round, like Garuḍa toying with a snake, until Kāliya is dizzy and tired.');
    await k.grow(1.0, 0.4);
    await this._move(k, ka.head_position().clone().add(V(0, -0.3, 0.4)), 0.6);
    this.pose(ka, 'defeated');
    await this.narrate("Then He springs up onto the serpent's raised heads - the Lord who is the first of all artists - and dances.");
    this.pose(k, 'dance');
    this.expr(k, 'bliss');
    await this.cam(ka.head_position().clone().add(V(0, -1.5, 0)), 12.0, 1.0);
    this.music('rasa');
    this.mood('gold');
    this.actor('demigod', 'kadamba+-2,-1', { state: 'pray', name: 'Gandharva' });
    const r = await this.play_game('rhythm', { title: "The dance on Kāliya's hoods", hint: 'The gods play drums and Kṛṣṇa dances - keep the beat as He stamps down each hood that rises!', music: 'rasa', beats: 32, icon: 'lotus', lanes: 2 });
    this.flower_rain(6.0);
    if (r.score >= 0.7) {
      await this.narrate('Every hood that dares to rise, His little feet press down again in perfect time. You can hear your own heartbeat in the drums.');
      this.prema(1);
    } else {
      await this.narrate("The drums of heaven, the bells on His ankles, the serpent's thousand hoods going down one by one - it's all too fast to follow, and too beautiful to look away.");
    }
    await this.narrate('His feet turn red from the jewels on the hoods. Kāliya, spitting poison, broken and exhausted, finally remembers who this is - Nārāyaṇa, the Lord of everything - and in his heart he gives up.');

    // --- the Nāgapatnīs
    const w1 = this.actor('naga_wife', 'bank+-1.2,-0.4', { name: 'Nāga-patnī', face: 1, state: 'pray' });
    const w2 = this.actor('naga_wife', 'bank+1.6,-0.4', { name: 'Nāga-patnī', face: -1, state: 'pray' });

    await this.appear(w1);
    await this.appear(w2);
    await this.cam('bank+0,-1', 10.0, 1.0);
    await this.narrate("Then Kāliya's wives rise out of the water with their children, and bow, and pray.");
    await this.say(w1, 'Lord, this punishment is just. And even Your punishment is mercy - it burns the poison out of the heart.', 'cry');
    await this.say(w2, 'What good thing did he ever do, to be touched by the dust of Your feet? Even the goddess of fortune prays for that. Please, forgive our foolish husband. Tell us how to serve You.', 'cry');
    this.face(k, p);
    const c3 = await this.ask(k, '{name} - you were here first. What should I do with him?', [
      { text: "Forgive him. Look at his wives' tears.", prema: 1, reply: 'A soft heart. Good. I was going to anyway.', reply_expr: 'bliss' },
      { text: 'Send him far away so he can never poison the river again.', aff: { cows: 1 }, reply: 'Wise. The cows will thank you.', reply_expr: 'smile' },
      { text: 'Whatever You do will be right.', aff: { sakha: 1 }, reply: "Hmm! You're learning how My devotees talk.", reply_expr: 'mischief' },
    ]);
    this.set_flag('kaliya_choice', ['forgive', 'banish', 'trust'][c3]);
    await this._move(k, this.stage.resolve('pool_near').clone().add(V(0, 0.3, 0.6)), 0.6);
    this.pose(k, 'idle');
    this.pose(ka, 'idle');
    await this.say(ka, "Lord… I was born a serpent. Anger and poison are my nature. I can't change that by myself. Do with me whatever You like.", 'sad');
    await this.say(k, 'Leave this river. Go back to the ocean with your family and your people, so My cows and My friends can drink here again.', 'calm');
    await this.say(k, "You fled here from Garuḍa - but don't be afraid. He'll see My footprints on your hoods and won't touch you. And whoever remembers this story morning and evening will never be afraid of you.", 'smile');
    await this.narrate('Kāliya and his wives worship Him with fine cloth, jewels and a huge garland of lotuses. Then they bow, and swim away, never to return.');
    await this.vanish(w1);
    await this.vanish(w2);
    await this.vanish(ka, 1.0);
    this.stage.set_water_dark(0.0);
    this.mood('warm');
    await this.narrate('And the moment they are gone, the Yamunā runs clear and sweet again.');

    // --- He comes up the bank
    await this.walk(k, 'bank+0,0.6');
    this.keepsake('lotus');
    this.emote(k, 'love');
    await this.say(k, "{name}. One lotus from Kāliya's garland - for the keeper of My flute.", 'smile');
    await this.say(k, '…Can I have My flute back now?', 'mischief');
    this.set_flag('held_flute', false);
    this.remember("All Vraja stood weeping on the bank. Then He rose out of the black water and danced on the serpent's hoods until the river ran clear.");
    await this.close_card();
  }
}
