// src/story/chapters/ch08.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.8 - Lord Kṛṣṇa Shows the Universal Form Within His Mouth.
// Read: https://vedabase.io/en/library/sb/10/8/
// Garga Muni's secret naming in the cowshed; the brothers crawl, toddle and
// steal butter; the gopīs complain; Kṛṣṇa "eats dirt" and Yaśodā sees the
// cosmos in His mouth.
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: 'I kept watch while He stole the butter. When His mother looked into His mouth she saw the whole universe - and then she simply kissed Him.',
};

export default class Ch08 extends Leela {
  async play() {
    await this.open_card('A quiet sage comes to Gokula on a secret errand. And two little boys learn to crawl, walk… and steal.');
    await this.scene('gokula', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    const cf = this.actor('calf', 'cowshed+-1.4,1.2', { state: 'graze', face: 1 });
    this.actor('cow', 'cowshed+0.6,0.4', { state: 'graze', face: -1 });
    let p = this.me('cowshed+-2.6,1.8', { face: 1 });
    await this.cam('cowshed', 7.0, 0.01);
    await this.narrate("You're in the cowshed early, brushing your favourite calf, when you hear voices. Nanda Bābā is bringing someone in here - of all places.");
    const n = this.actor('nanda', 'cowshed+-6,1.2', { face: 1 });
    const gg = this.actor('garga', 'cowshed+-7,0.6', { face: 1 });
    await this.walk_all([[n, 'cowshed+-3.8,1.0'], [gg, 'cowshed+-4.8,0.4']]);
    this.pose(n, 'pray');
    await this.say(n, 'Garga Muni, priest of the Yadus! Sages like you only travel to help householders like us. Please - my two boys have not had their naming ceremony. Who better than you?', 'bliss');
    await this.say(gg, "Nanda, I am the Yadu family priest. Everyone knows it. If I name your sons, Kaṁsa will hear, and think: Vasudeva's friend… Devakī's eighth child… He may put it together.", 'worried');
    await this.say(n, 'Then do it secretly - here, in the cowshed. Not even my relatives will know.', 'calm');
    this.face(gg, p);
    await this.say(gg, "Agreed. Though there seems to be a little cowherd here with ears as big as a calf's.", 'mischief');
    const c = await this.ask(gg, '', [
      { text: "I'll never tell - not even my calf.", aff: { elders: 1 }, flag: 'garga_secret', reply: 'Good. A secret kept for the Lord is a kind of worship.', reply_expr: 'smile' },
      { text: 'What names will you give them?', aff: { elders: 1 }, reply: 'Stay and listen. Quietly.', reply_expr: 'smile' },
      { text: 'Could you name my calf too?', aff: { cows: 1 }, reply: "Ha! This one? She's fair as moonlight - call her Gaurī.", reply_expr: 'happy' },
    ]);
    if (c === 2) {
      this.set_flag('calf_name', 'Gaurī');
      this.emote(cf, 'love');
      this.sfx('calf_moo', 0.6);
    }
    let ro = this.actor('rohini', 'cowshed+-5,1.8', { face: 1 });
    let y = this.actor('yasoda', 'cowshed+-6,2.2', { face: 1 });
    let br = this.actor('balarama', 'cowshed+-3.4,2.2', { state: 'sit', scale: 0.55 });
    let kb = this.actor('krsna_baby', 'cowshed+-2.6,2.4', { state: 'sit' });
    await this.narrate('So in the straw and the sweet smell of the cows, with no music and no guests, Garga Muni softly chants and names the two boys.');
    await this.say(gg, "Rohiṇī's son: He will delight His family - so He is Rāma. He will be very strong - so He is Bala. And He draws two families together, so He is Saṅkarṣaṇa.", 'calm');
    this.face(gg, kb);
    await this.say(gg, "This one has come in other ages in other colours - white, red and yellow. Now He has come dark. So - Kṛṣṇa. He was once Vasudeva's son too, so some will call Him Vāsudeva.", 'bliss');
    this.expr(n, 'surprised');
    await this.say(gg, 'He has more names than I can count, for all the things He will do. He will fill Gokula with joy and carry you all through every danger. In His qualities He is equal to Nārāyaṇa. Raise Him with great care.', 'bliss');
    await this.narrate('Then the sage leaves as quietly as he came, and Nanda stands in the cowshed for a long time, feeling like the luckiest man alive.');

    // --- crawling after the bells
    await this.scene('gokula', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    y = this.actor('yasoda', 'churn', { state: 'churn', face: -1 });
    ro = this.actor('rohini', 'tulasi+-1.2,0.2', { face: 1 });
    kb = this.actor('krsna_baby', 'courtyard+0.6,1.4', { state: 'crawl', face: 1 });
    br = this.actor('balarama', 'courtyard+1.4,1.8', { state: 'crawl', scale: 0.55, face: 1 });
    p = this.me('yard_right+1.2,1.4', { face: -1 });
    await this.cam('courtyard+1,1', 7.0, 0.01);
    await this.narrate('Months pass. Now the two brothers crawl all over Gokula, knees muddy, little bells on their ankles going ruṇu-jhuṇu.');
    await this.narrate('You have bells on your ankles too. And every time you walk, the two of them come crawling after you as fast as they can - sure that the jingling must be their mothers.');
    this.sfx('cow_bell', 0.4);
    await this.walk(p, 'yard_right+3,1.8');
    this.go(kb, 'yard_right+1.6,1.6');
    await this.walk(br, 'yard_right+2.2,2.2');
    this.face(p, kb);
    this.expr(kb, 'surprised');
    this.expr(br, 'surprised');
    await this.narrate("They look up - and it isn't Mother at all. Their faces crumple.");
    await this.say(kb, 'Ma…? MA!', 'cry');
    await this.explore_all('Take each little one back to His mother', {
      yasoda: { at: y, label: 'Lead Kṛṣṇa to Yaśodā', icon: 'heart' },
      rohini: { at: ro, label: 'Lead Balarāma to Rohiṇī', icon: 'heart' },
    }, async (id) => {
      if (id === 'yasoda') {
        await this.walk(kb, 'churn+0.8,0.6');
        this.pose(y, 'hug');
        await this.say(y, 'Mud from head to toe! Come here, my muddy one.', 'bliss');
        this.pose(y, 'churn');
      } else {
        await this.walk(br, 'tulasi+-0.4,0.6');
        this.pose(ro, 'hug');
        await this.say(ro, 'Was the big {boy} too fast for you? There, there.', 'bliss');
        this.pose(ro, 'idle');
      }
    });
    this.affinity('elders', 1);

    // --- walking, calves' tails
    await this.caption('A little later, they can walk…', 2.0);
    const cf2 = this.actor('calf', 'yard_right+-1,1.2', { face: 1 });
    kb.teleport('yard_right+-1.8,1.2');
    this.pose(kb, 'idle');
    let g1 = this.actor('gopi_a', 'neighbour+0,1', { face: 1 });
    let g2 = this.actor('gopi_b', 'neighbour+1.2,1.4', { face: -1 });
    await this.narrate("…and walking means grabbing the calves' tails. The calves take off running, and the boys get dragged through the mud, shrieking with laughter.");
    this.go(cf2, 'yard_right+3,1.6', true);
    await this.walk(kb, 'yard_right+2.2,1.6', true);
    this.pose(g1, 'laugh');
    this.pose(g2, 'laugh');
    await this.say(g1, "Look at Him go! I've forgotten my pots on the fire - I don't care!", 'happy');
    await this.ask('', 'The calf is dragging Kṛṣṇa across the yard!', [
      { text: 'Run and catch the calf!', aff: { elders: 1 } },
      { text: "Grab another calf's tail and race Him!", aff: { sakha: 1 }, prema: 1 },
      { text: 'Laugh with the gopīs.', aff: { gopi: 1 } },
    ]);
    this.pose(g1, 'idle');
    this.pose(g2, 'idle');
    await this.narrate('Yaśodā and Rohiṇī can hardly do any housework anymore. Horns, fire, sharp thorns, dogs, monkeys - everything looks dangerous when your child is two.');
    this.remove(cf2);

    // --- the butter raid
    await this.scene('gokula', { time: 'noon', music: 'vraja_day', mood: 'warm' });
    kb = this.actor('krsna_baby', 'yard_left+1,1', { face: 1 });
    br = this.actor('balarama', 'yard_left+0.2,1.4', { scale: 0.7, face: 1 });
    let gc = this.actor('gopi_c', 'neighbour+0.8,1.2', { state: 'churn', face: -1, name: 'Gopī Prabhā' });
    p = this.me('yard_left+2,1.6', { face: -1 });
    await this.cam('yard_left+1,1', 6.0, 0.01);
    await this.say(kb, "{name}! Gopī Prabhā's house. She hung her butter from the ceiling so I can't reach. Ha!", 'mischief');
    const c2 = await this.ask(kb, 'You keep watch. Will you?', [
      { text: "Yes! I'll be the lookout.", aff: { sakha: 1 }, flag: 'butter_lookout', reply: 'Best lookout in Vraja!', reply_expr: 'happy' },
      { text: "But that's stealing!", aff: { elders: 1 }, reply: 'Is it stealing if she secretly wants me to take it? Watch her face when she catches me.', reply_expr: 'mischief' },
      { text: 'Only if I get some.', aff: { sakha: 1 }, reply: 'Partner! Half for you - well, a quarter. Well, a lick.', reply_expr: 'mischief' },
    ]);
    await this.play_game('sneak', { target: 'neighbour', watchers: [gc], objective: "Sneak to Prabhā's door without being seen", sight: 4.5 });
    await this.narrate("Inside it's dark - but the jewels on Kṛṣṇa's little body glow like lamps. He turns over a mortar, stacks a plank on it, climbs on Balarāma's shoulders, and pokes a hole in the hanging pot with a stick.");
    this.sfx('butter_squelch');
    this.fx('butter', 'neighbour', { amount: 20 });
    await this.narrate('Butter rains down. And from the windows, already waiting, come the monkeys.');
    kb.teleport('neighbour+0.6,1.4');
    br.teleport('neighbour+-0.2,1.6');
    this.face(kb, p);
    const c3 = await this.ask(kb, 'Who gets the first lump?', [
      { text: 'The monkeys - they look hungriest.', aff: { forest: 1 }, reply: "Right! When they're full, they won't tell on us.", reply_expr: 'happy' },
      { text: 'Me! I kept watch!', aff: { sakha: 1 }, reply: 'Fair! Open wide -', reply_expr: 'happy' },
      { text: 'Your big brother Balarāma.', aff: { elders: 1 }, prema: 1, reply: 'Dāu first. Always.', reply_expr: 'bliss' },
    ]);
    this.item('butter', 1);
    this.emote(kb, 'butter');
    this.sfx('pot_break');
    await this.narrate('When everyone\'s full, the pot "accidentally" breaks. The thieves run.');

    // --- the complaint
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    y = this.actor('yasoda', 'door+0.4,0.8', { face: 1 });
    kb = this.actor('krsna_baby', 'door+1.2,1.0', { face: 1 });
    gc = this.actor('gopi_c', 'door+3,1.2', { face: -1, name: 'Gopī Prabhā' });
    g1 = this.actor('gopi_a', 'door+3.8,0.6', { face: -1 });
    g2 = this.actor('gopi_b', 'door+4.4,1.6', { face: -1 });
    p = this.me('door+2.4,2.4', { face: -1 });
    await this.cam('door+2,1', 7.0, 0.01);
    await this.say(gc, 'Yaśodā! Your son lets our calves loose before milking time - and when we shout, He just smiles!', 'angry');
    await this.say(g1, "He steals our yogurt and feeds it to the monkeys. If there's nothing to steal, He pinches our babies and runs away!", 'angry');
    await this.say(g2, 'He knows which pot has what inside, just by looking. In the dark, His jewels light the way. And when we catch Him, He calls US the thieves!', 'angry');
    this.expr(kb, 'worried');
    await this.narrate('Kṛṣṇa stands beside His mother with such a frightened, innocent face - big wet eyes, lip trembling - that the gopīs forget every word they came to say. They just stand there, gazing at Him.');
    this.expr(gc, 'bliss');
    this.expr(g1, 'bliss');
    await this.say(y, 'And did any of you actually see Him do it?', 'mischief');
    const c4 = await this.ask(y, "{name}? Were you anywhere near Prabhā's house today?", [
      { text: "I kept watch for Him. I'm sorry, Ma.", aff: { elders: 1 }, prema: 1, reply: 'Honest child. …Was the butter good, at least?', reply_expr: 'mischief' },
      { text: 'Me? I was with the cows all day.', aff: { sakha: 1 }, reply: 'Then why is there butter on your nose?', reply_expr: 'mischief' },
      { text: 'It was the monkeys, Ma. Definitely the monkeys.', aff: { forest: 1 }, reply: 'The monkeys. Of course.', reply_expr: 'smile' },
    ]);
    this.pose(g1, 'laugh');
    await this.narrate("Yaśodā only smiles. She can't bring herself to scold Him. And the gopīs go home secretly hoping He'll come again tomorrow.");

    // --- the mouthful of earth
    await this.scene('gokula', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    kb = this.actor('krsna_baby', 'yard_right+0.4,1.2', { state: 'sit', face: -1 });
    br = this.actor('balarama', 'yard_right+1.6,1.6', { scale: 0.7, face: -1 });
    const sri = this.actor('sridama', 'yard_right+2.4,0.8', { scale: 0.8, face: -1 });
    p = this.me('yard_right+3,2', { face: -1 });
    await this.cam('yard_right+1,1', 7.0, 0.01);
    await this.narrate('Another day, the children are playing in the dirt. Kṛṣṇa picks up a little handful of earth - and pops it in His mouth.');
    await this.say(sri, "He ate dirt! I'm telling Mother Yaśodā!", 'surprised');
    await this.say(br, "Me too. He shouldn't eat dirt.", 'calm');
    const c5 = await this.ask('', 'Śrīdāmā and Balarāma run to tell. Kṛṣṇa looks at you.', [
      { text: 'Run with them - "He ate dirt, Ma!"', aff: { elders: 1 }, flag: 'dirt_tattle' },
      { text: 'Stay with Kṛṣṇa.', aff: { sakha: 1 } },
    ]);
    y = this.actor('yasoda', 'yard_right+-3,1', { face: 1 });
    await this.walk(y, 'yard_right+-0.6,1.2', true);
    this.pose(y, 'hold');
    await this.say(y, 'Naughty boy! Why are you eating dirt? Your friends say so - and your own brother!', 'angry');
    await this.say(kb, "Ma, I didn't! They're lying!", 'sad');
    this.face(kb, p);
    const c6 = await this.ask(kb, "{name} - tell her I didn't!", [
      { text: "He didn't, Ma! …Probably.", aff: { sakha: 1 }, reply: 'See? See?', reply_expr: 'happy' },
      { text: "I can't lie to your mother, Kṛṣṇa.", aff: { elders: 1 }, reply: "Hmph. Then I'll prove it myself.", reply_expr: 'mischief' },
      { text: 'Just show her your mouth.', prema: 1, reply: '…All right. You asked for it.', reply_expr: 'mischief' },
    ]);
    await this.say(kb, "If you don't believe me, look! Look in my mouth!", 'mischief');
    await this.say(y, 'Open. Wide.', 'angry');

    this.music('');
    this.flash(C(0.6, 0.7, 1.0));
    this.mood('violet');
    this.fx('stars', kb.head_position(), { amount: 100 });
    this.sfx('sparkle');
    this.expr(y, 'surprised');
    await this.caption('Sky. Every direction. Mountains, islands, oceans. The earth, wind and fire. The moon and stars.', 3.0);
    await this.caption('Time itself. Every mind, every body, every world - and in it, Vraja… and herself, holding her little boy, looking into His mouth.', 3.5);
    await this.think("I can't see what she sees. But I can see it shining in her eyes.");
    await this.say(y, 'Is this a dream? A trick? Some power of my child…? Whoever You are, I bow to You - You who are beyond all thinking.', 'surprised');
    await this.narrate("Then the Lord's sweet power, Yogamāyā, covers it all over like a soft cloth. Yaśodā forgets. She only sees her son, with a little dirt on His lip, and she pulls Him onto her lap.");
    this.mood('warm');
    this.music('vraja_evening');
    this.pose(y, 'hug');
    this.expr(y, 'bliss');
    await this.say(y, 'My boy. My little dark boy.', 'bliss');
    await this.walk(kb, 'yard_right+1.6,1.4');
    this.face(kb, p);
    const ok = await this.quiz(kb, 'Hey, {name}. That sage in the cowshed - he said I came in other colours before. Which ones?', ['White, red and yellow', 'Green, blue and gold', 'Only dark, always'], 0, 'White, red and yellow! You do have ears like a calf.', 'White, red and yellow - but dark is my favourite.');
    this.keepsake('pot');
    await this.narrate('Sages say that long ago Nanda and Yaśodā were Droṇa and Dharā, who begged Lord Brahmā for one thing only: to love the Lord as their own child. Now they had their wish - and no one in all the worlds was luckier.');
    this.remember('I kept watch while He stole the butter. When His mother looked into His mouth she saw the whole universe - and then she simply kissed Him.');
    await this.close_card();
  }
}
