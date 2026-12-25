// src/story/chapters/ch18.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.18 - Lord Balarāma slays the demon Pralamba.
// Read: https://vedabase.io/en/library/sb/10/18/
import { Leela, C, V } from '../leela.js';

export const INFO = {
  remembrance: 'A boy nobody knew joined our game, and Balarāma became as heavy as a mountain.',
};

export default class Ch18 extends Leela {
  async play() {
    await this.open_card('Summer comes to Vṛndāvana - and forgets to be hot.');
    await this.scene('pasture', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    const k = this.actor('krsna', 'meadow', { face: -1 });
    const b = this.actor('balarama', 'meadow+1.4,-0.6', { face: -1 });
    const sd = this.actor('sridama', 'meadow+-2,0.8', { face: 1 });
    const sb = this.actor('subala', 'meadow+-3,-0.4', { face: 1 });
    const st = this.actor('stoka', 'meadow+-1.2,1.6', { face: 1 });
    for (let i = 0; i < 4; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `herd+${i * 2 - 2},${i % 2 * 2 - 1}`, { state: 'graze' });
    }
    const p = this.me('path_west');
    await this.cam('meadow', 9.0, 0.01);
    await this.narrate('It is summer - the hottest time of the year. But in Vṛndāvana, where Kṛṣṇa and His elder brother Balarāma herd the cows, summer behaves like spring.');
    await this.narrate('Waterfalls hum so loudly you cannot hear the crickets. Their spray keeps the trees green. Breezes come off the river cool and full of lotus scent, and the grass never dries.');
    await this.walk(p, 'meadow+-1,2.2');
    this.face(p, k);
    await this.say(k, "{name}! You came just in time. Look at us - we can't go into the forest dressed like ordinary cowherds!", 'mischief');
    await this.narrate("Śrīdāmā, Kṛṣṇa's dearest friend, is already sticking leaves in his hair.");
    await this.say(sd, 'Feathers! Flowers! Red clay from the hill! Quick, before the cows get bored!', 'happy');
    const lines = [
      [sb, "A peacock feather! That's for Kṛṣṇa - it's always for Kṛṣṇa."],
      [st, 'Buds! Put them behind my ears - I want to look like Him!'],
      [b, 'Red clay from the hill. Hold still - a stripe on your cheek. Now you are a forest warrior.'],
      [k, 'Fresh mango leaves! Now we can be kings of the forest.'],
    ];
    await this.play_game('gather', {
      label: 'decoration',
      icon: 'keep_feather',
      count: 4,
      objective: 'Gather forest decorations for everyone',
      spots: ['kadamba+1,0.6', 'rock+0.4,0.8', 'grove_left+2,0', 'far_right+-1,1.5'],
      on_pick: async (i) => {
        const l = lines[Math.min(i - 1, 3)];
        await this.say(l[0], l[1], 'happy');
      },
    });
    const c = await this.ask(k, 'Now dress Me. What shall I wear today?', [
      { text: 'A peacock feather in Your crown, of course.', aff: { forest: 1 }, reply: "Of course! The peacocks will think I'm their king.", reply_expr: 'happy' },
      { text: 'Blue lotuses over Your ears.', aff: { gopi: 1 }, reply: 'Then everyone who looks at Me will smell the river.', reply_expr: 'smile' },
      { text: 'Red clay tilak - like a wrestler!', aff: { sakha: 1 }, reply: "A wrestler! Good. Balarāma, watch out - today I'm unbeatable.", reply_expr: 'mischief' },
    ]);
    this.set_flag('pralamba_dressed', c);
    this.fx('sparkle', k.head_position(), { amount: 20 });
    this.emote(k, 'star');

    // Forest games
    await this.narrate('Then the games begin. The boys whirl and leap, wrestle and hop like frogs, swing from vines, and throw bilva fruits at each other. Some sing; some play flutes, hand cymbals and buffalo horns.');
    const bugle = await this.ask(sd, '{name}, you have the horn! Blow it - loud!', [
      { text: 'Blow the buffalo horn as hard as you can.', aff: { cows: 1 } },
      { text: 'Hand it to Kṛṣṇa - He plays everything better.', aff: { sakha: 1 }, prema: 1 },
    ]);
    if (bugle === 0) {
      const r = await this.play_game('tap', { title: 'Sound the horn!', hint: 'Puff, puff, puff - fill the horn with breath!', icon: 'keep_horn', taps: 20, seconds: 7.0, sound: 'cow_moo' });
      this.sfx('cow_moo');
      await this.say(k, r.won ? 'The cows think a new bull has arrived!' : 'That sounded like a sad goose. I love it.', 'laugh');
    } else {
      this.pose(k, 'flute');
      this.sfx('cow_moo');
      await this.say(k, 'Hear that? Every cow in Vṛndāvana just looked up. But you keep it - a cowherd should have a horn.', 'smile');
      this.pose(k, 'idle');
    }
    this.keepsake('horn');
    await this.say(k, 'Now: the blindfold game! Close your eyes, {name}. Someone will tap your shoulder. Guess who!', 'mischief');
    this.pose(p, 'think');
    await this.wait(0.4);
    this.sfx('laugh_child');
    const ok = await this.quiz(k, 'Tap, tap! …Who was it? (He is disguising His voice very badly.)', ['Śrīdāmā', 'Balarāma', 'Kṛṣṇa', 'A monkey'], 2, 'Caught! How did you know? …Was it the butter on My fingers?', 'Wrong! It was Me - your nose should have told you. I smell of butter.');
    this.pose(p, 'idle');

    // The stranger
    await this.narrate('While they play, one more boy wanders out of the trees. Dressed like a cowherd, smiling, a little too tall. Nobody knows him.');
    const pr = this.actor('sudama', 'grove_right', { name: 'New boy', face: -1 });
    pr.set_tint(C(0.88, 0.86, 0.95));
    await this.walk(pr, 'meadow+3,0.6');
    await this.say(pr, 'Can I play too?', 'smile');
    await this.narrate('This is Pralamba, a demon sent by Kaṁsa, the cruel king of Mathurā. He has come to carry off Kṛṣṇa and Balarāma. Kṛṣṇa, who sees everything, knows at once - and welcomes him like an old friend.');
    await this.say(k, 'Of course! The more the merrier. Come, stand by Me.', 'smile');
    this.face(p, pr);
    await this.think("His smile doesn't move when he blinks. And his shadow seems… bigger than him.");
    const w = await this.ask('', 'Something is not right about the new boy.', [
      { text: 'Whisper to Kṛṣṇa: "Who is he?"', prema: 1 },
      { text: 'Welcome him - Kṛṣṇa did.', aff: { sakha: 1 } },
      { text: 'Stay close to Balarāma and watch.', aff: { elders: 1 } },
    ]);
    if (w === 0) {
      await this.walk(p, 'meadow+-0.6,0.9');
      await this.say(k, "(I know exactly who he is. Don't be afraid. Just play, and watch My brother.)", 'calm');
    } else if (w === 1) {
      await this.me_say('Welcome! Do you like bilva fruit?');
      await this.say(pr, 'I like… everything here.', 'mischief');
    } else {
      await this.walk(p, b.global_position.clone().add(V(-1.0, 0, 0.8)));
      await this.say(b, 'You have good eyes, {name}. Stay near Me.', 'calm');
    }

    // The carrying game
    await this.say(k, 'New game! Two teams. I lead one, Balarāma leads the other. Losers carry winners on their backs - all the way to the Bhāṇḍīra banyan tree!', 'happy');
    const team = await this.ask(k, 'Whose side are you on, {name}?', [
      { text: 'Yours, Kṛṣṇa!', aff: { sakha: 1 }, reply: "Hmm. I have a feeling we're going to lose today. On purpose.", reply_expr: 'mischief' },
      { text: "Balarāma's.", aff: { elders: 1 }, reply: 'Traitor! …Good choice.', reply_expr: 'laugh' },
    ]);
    this.set_flag('pralamba_team', team === 0 ? 'krsna' : 'balarama');
    const race = await this.play_game('tap', { title: 'Leap-frog race!', hint: 'Hop, hop, hop to the far tree!', icon: 'aff_sakha', taps: 24, seconds: 8.0, sound: 'step_grass' });
    await this.narrate("Balarāma's team wins. Śrīdāmā and Vṛṣabha ride the losers like little kings. Kṛṣṇa Himself must carry Śrīdāmā - and He does it laughing.");
    this.pose(k, 'carry');
    if (team === 0) {
      await this.say(sb, "{name}, you lost too! Down you go - I'm riding!", 'laugh');
      this.pose(p, 'carry');
      await this.narrate('You stagger along with Subala on your back. ' + (race.won ? "You hopped bravely - it wasn't your fault." : 'He is heavier than he looks.'));
    } else {
      await this.say(st, "You won! Climb on, {name} - I'll carry you!", 'happy');
      await this.narrate('Little Stoka groans under you, and you both fall over in the grass, laughing.');
    }
    await this.narrate('And the new boy, who lost, must carry Balarāma.');
    await this.walk(pr, b.global_position.clone().add(V(0.6, 0, 0.2)));
    this.pose(pr, 'carry');
    await this.wait(0.4);
    this.music('danger');
    this.go(pr, 'grove_right+3,-1', true);
    this.go(b, 'grove_right+3,-1.2', true);
    await this.narrate('But Pralamba does not stop at the banyan. He runs on - past the tree, past the stream - far away from Kṛṣṇa, with Balarāma on his back.');
    this.pose(p, 'idle');
    this.pose(k, 'idle');
    await this.walk(p, 'far_right', true);
    await this.cam('grove_right', 9.0, 1.0);

    // The demon revealed
    await this.narrate("Then Balarāma makes Himself heavy. Heavier than a boulder. As heavy as Mount Sumeru. The demon's knees shake; he cannot take one more step.");
    this.shake(0.4);
    this.sfx('rumble');
    this.mood('crimson');
    const px = pr.global_position;
    this.remove(pr);
    const demon = this.actor('pralamba', px, { scale: 1.8, face: -1, state: 'roar' });
    this.flash(C(1, 0.85, 0.6));
    this.sfx('gasp');
    await this.narrate('The disguise falls away. Pralamba stands in his real form - huge, dark as a storm cloud, his gold ornaments flashing like lightning, his eyes blazing.');
    const h = await this.ask('', 'The demon towers over Balarāma!', [
      { text: 'Shout: "Balarāma! Behind You!"', aff: { sakha: 1 } },
      { text: 'Run back to fetch Kṛṣṇa.', aff: { elders: 1 } },
      { text: 'Stand still and trust Him.', prema: 1 },
    ]);
    if (h === 1) {
      await this.say(k, '(Calmly, from far away) No need, {name}. Watch.', 'calm');
    }
    await this.say(b, 'So, you wanted to steal Me away from My friends?', 'angry');
    this.pose(b, 'fight');
    this.sfx('thunder');
    this.shake(0.7);
    this.flash();
    await this.narrate("Balarāma strikes the demon's head with His fist - the way Indra's thunderbolt strikes a mountain. Pralamba crashes down like a fallen hill.");
    await this.liberate(demon, b);
    this.mood('warm');
    this.music('victory');
    this.pose(b, 'idle');

    // Celebration
    this.walk_all([
      [k, b.global_position.clone().add(V(-1.2, 0, 0.6))],
      [sd, b.global_position.clone().add(V(-2.2, 0, 1.2))],
      [sb, b.global_position.clone().add(V(1.4, 0, 0.8))],
      [st, b.global_position.clone().add(V(-1.6, 0, 1.8))],
    ], true);
    await this.narrate('The boys come running and throw their arms around Balarāma as if He had come back from death. In the sky, the demigods shower garlands.');
    this.flower_rain(5.0);
    this.pose(sd, 'hug');
    this.pose(st, 'cheer');
    await this.say(sb, 'Did you see? One fist! ONE!', 'happy');
    await this.walk(p, b.global_position.clone().add(V(1.0, 0, 1.6)));
    this.face(k, p);
    const f = await this.ask(k, '{name}… were you frightened for My brother?', [
      { text: "Terribly. I couldn't breathe.", aff: { elders: 1 }, reply: 'Then you love Him. That is why I let you see it.', reply_expr: 'smile' },
      { text: "No - I knew You'd never let anything happen.", prema: 1, reply: "Ha! But I didn't do anything - He did. We two are never really apart.", reply_expr: 'happy' },
      { text: 'A little. But mostly I want to play again!', aff: { sakha: 1 }, reply: "That's the spirit of Vraja. Who's carrying whom now?", reply_expr: 'mischief' },
    ]);
    await this.quiz(k, 'Tell Me - what made the big demon slow down?', ['He got tired of running', 'Balarāma became as heavy as a mountain', 'The cows blocked his way'], 1, 'Exactly. No one can carry Balarāma away from Me - He becomes too heavy to steal.', "No, silly - Balarāma became as heavy as Mount Sumeru! Even demons can't carry a mountain.");
    this.remember('A boy nobody knew joined our carrying game. Balarāma let him run - and then became as heavy as a mountain.');
    await this.narrate("The boys walk back slowly, singing about Balarāma's fist, while the cows trail behind them, tails swishing in the cool summer breeze.");
    await this.close_card();
  }
}
