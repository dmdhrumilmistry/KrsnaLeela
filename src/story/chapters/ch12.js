// src/story/chapters/ch12.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.12 - The Killing of the Demon Aghāsura.
// Read: https://vedabase.io/en/library/sb/10/12/
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: 'We thought it was a cave and walked right in, laughing. He came in after us - and brought us all out again.',
};

export default class Ch12 extends Leela {
  async play() {
    await this.open_card('Kṛṣṇa blows His horn before sunrise: breakfast in the forest today! Somewhere ahead, a cave is waiting - with teeth.');
    await this.scene('vrindavan', { time: 'dawn', music: 'vraja_morning', mood: 'warm' });
    let k = this.actor('krsna', 'gate+-2,0.6', { face: -1 });
    let sri = this.actor('sridama', 'courtyard+2,1.6', { face: 1 });
    let sub = this.actor('subala', 'courtyard+1,0.6', { face: 1 });
    let st = this.actor('stoka', 'courtyard+3,2.2', { face: 1, name: 'Stoka-kṛṣṇa' });
    const mom = this.actor('gopi_elder', 'door+1,0.6', { face: 1, name: this.g('Your mother', 'Your mother') });
    let p = this.me('door+2.4,1.2', { face: 1 });
    await this.cam('courtyard+2,1', 9.0, 0.01);
    await this.narrate("Before the sun is up, a buffalo horn sounds across Vṛndāvana - Kṛṣṇa's horn. He's decided: today, breakfast will be a picnic in the forest!");
    this.sfx('conch', 0.7);
    await this.say(mom, "Here - your lunch bag. Rice, yogurt, a sweet. Don't let Śrīdāmā steal it again!", 'smile');
    this.item('butter', 1);
    await this.say(k, 'Come on, come on! The calves are already bored!', 'happy');
    // The calves of every house, out along the lane ahead of their boys.
    for (let i = 0; i < 6; i++) {
      const c = this.actor(i % 3 ? 'calf' : 'cow_brown', `front+${7 + i * 1.7},${(i % 3) * 0.9 - 0.6}`, { face: -1 });
      this.go(c, `path_west+${5 + i * 1.5},${(i % 3) * 0.9 - 0.6}`);
    }
    await this.cam('front+3,0', 11, 0.01);
    await this.narrate("Out from every house come cowherd children - hundreds of them - each with a herd of calves, a lunch bag, a flute, a horn and a stick, all their mothers' ornaments jingling.");
    await this.walk_all([
      [k, 'path_west+2,0.4'],
      [sri, 'path_west+3,1.2'],
      [sub, 'path_west+3.6,0.2'],
      [st, 'path_west+4.4,1.6'],
      [p, 'path_west+5,0.8'],
    ], true);

    // --- in the forest
    await this.scene('forest', { time: 'morning', music: 'forest', mood: 'warm' });
    k = this.actor('krsna', 'clearing+-1,0.4', { face: 1 });
    sri = this.actor('sridama', 'clearing+1.4,1.2', { face: -1 });
    sub = this.actor('subala', 'clearing+2.4,0.2', { face: -1 });
    st = this.actor('stoka', 'clearing+0.6,2', { face: -1, name: 'Stoka-kṛṣṇa' });
    this.actor('calf', 'left+3,0.8', { state: 'graze' });
    this.actor('calf', 'left+4.4,-0.6', { state: 'graze' });
    this.actor('peacock', 'back+-3,0', { state: 'idle' });
    p = this.me('clearing+0.4,3', { face: -1 });
    await this.cam('clearing', 8.0, 0.01);
    await this.narrate('In the forest the children decorate themselves all over again - with fruits and green leaves, bunches of flowers, red and yellow mineral paint, and peacock feathers.');
    await this.walk(k, 'clearing+-0.2,2.4');
    this.face(k, p);
    await this.say(k, 'A peacock left this for you. I asked him.', 'smile');
    this.keepsake('feather');
    await this.ask(k, 'Where will you wear it?', [
      { text: 'In my hair - like Yours!', aff: { sakha: 1 }, reply: "Now we're twins. Nobody will know which is Kṛṣṇa.", reply_expr: 'mischief' },
      { text: 'Behind my ear.', aff: { forest: 1 }, reply: 'Very elegant. The peacock approves.', reply_expr: 'happy' },
      { text: "I'll keep it safe in my lunch bag.", aff: { elders: 1 }, reply: 'In the lunch bag? Śrīdāmā will steal it with your sweet.', reply_expr: 'mischief' },
    ]);

    // --- the lunch-bag game
    await this.narrate("Then the oldest game in Vraja begins: steal somebody's lunch bag, toss it to a friend, and watch the owner run in circles.");
    await this.say(sri, "{name}'s lunch! Got it! Subala - catch!", 'mischief');
    this.pose(sri, 'throw');
    await this.say(sub, 'Under which pot? Guess, guess!', 'mischief');
    const r = await this.play_game('shell', { title: "Where's your lunch?", hint: 'Subala hid your lunch bag under a pot. Watch the shuffle - then find it!', pots: 3, swaps: 6, speed: 1.0, prize_icon: 'keep_sweet' });
    if (r.won) {
      await this.say(sub, 'Aw - you found it first try! No fun!', 'sad');
      this.affinity('sakha', 1);
    } else {
      await this.say(sub, "Ha ha! Here - we'd never really keep it. Probably.", 'mischief');
    }
    await this.narrate('When Kṛṣṇa wanders off to look at something pretty, the boys race each other to be the first to touch Him - "I touched Him first!" "No, I did!"');
    this.go(k, 'right+-3,0.6');
    await this.explore('Race to touch Kṛṣṇa first!', { krsna: { at: k, label: 'Touch Kṛṣṇa!', icon: 'heart' } });
    this.face(k, p);
    await this.say(k, '{name} wins! Everyone else is a slow calf!', 'happy');
    await this.narrate('Some play flutes. Some buzz like bees, coo like cuckoos, waddle like ducks, chase the shadows of birds, make faces at their reflections and shout at their echoes. These boys must have done something very good in many, many lives to play like this with Him.');

    // --- the 'cave'
    await this.scene('forest', { time: 'noon', music: 'forest', mood: 'warm', seed: 2 });
    k = this.actor('krsna', 'clearing+-3,1.4', { face: 1 });
    sri = this.actor('sridama', 'clearing+1,0.8', { face: 1 });
    sub = this.actor('subala', 'clearing+2,1.6', { face: 1 });
    st = this.actor('stoka', 'clearing+0,1.8', { face: 1, name: 'Stoka-kṛṣṇa' });
    const cs = [this.actor('calf', 'clearing+-1,0.4', { state: 'graze' }), this.actor('calf', 'clearing+0.8,-0.4', { state: 'graze' })];
    const ag = this.actor('aghasura_head', 'cave', { face: -1, scale: 3.0 });
    p = this.me('clearing+0.6,2.8', { face: 1 });
    await this.cam('clearing+4,-2', 11.0, 0.01);
    await this.narrate('A little farther on, the path leads straight into an enormous cave. Its lower lip lies on the ground; its upper lip touches the clouds. Inside, it is dark, and a hot wind blows out of it.');
    await this.narrate('It is Aghāsura - the younger brother of Pūtanā and Baka - stretched across the road as a python eight miles long, mouth wide open, waiting.');
    await this.say(sri, 'Look at it! Is it a statue? Somebody made us a giant snake to play in!', 'happy');
    await this.say(sub, "No - look, the top lip is like a cloud lit up by the sun, and the bottom one's like the cloud's shadow. And the tongue - it's like a big road!", 'surprised');
    await this.say(st, "It smells horrible in there. Like burnt meat. I think… I think it's alive. I think it wants to eat us.", 'worried');
    await this.say(sri, 'So what? If it eats us, Kṛṣṇa will kill it - just like He killed Baka!', 'mischief');
    this.pose(sri, 'laugh');
    this.pose(sub, 'laugh');
    await this.narrate("They all look at Kṛṣṇa's lovely face, burst out laughing, clap their hands - and start marching toward the mouth with their calves.");
    this.face(k, p);
    const c = await this.ask(k, '{name} - what do you think it is?', [
      { text: "A cave! Come on - let's go in with them!", aff: { sakha: 1 }, flag: 'entered_agha', reply: 'Wait- {name}!', reply_expr: 'worried' },
      { text: "It's alive. I'm staying with You.", prema: 1, flag: 'stayed_with_krsna', reply: 'Good. Stay right here. Hold My flute.', reply_expr: 'calm' },
      { text: 'A statue! Someone made it for us!', aff: { sakha: 1 }, flag: 'entered_agha', reply: '{name}, no-', reply_expr: 'worried' },
    ]);
    this.music('danger');
    this.go(sri, 'cave+-1,1');
    this.go(sub, 'cave+-0.6,1.4');
    this.go(st, 'cave+-1.4,1.6');
    for (const cf of cs) {
      this.go(cf, 'cave+-0.8,1.2');
    }
    if (c !== 1) {
      await this.walk(p, 'cave+-1.6,1.8', true);
    }
    await this.wait(1.2);
    await this.narrate("Kṛṣṇa knows everything in everyone's heart. He wants to stop them - but before He can, they've all walked right into the darkness.");
    this.remove(sri);
    this.remove(sub);
    this.remove(st);
    for (const cf of cs) {
      this.remove(cf);
    }
    if (c !== 1) {
      this.mood('crimson');
      this.player.set_alpha(0.0);
      await this.narrate("Inside, it's hot and dark and the walls are moving. You can't see your hand. Somebody's calf is crying. The laughing has stopped.");
      await this.think('Kṛṣṇa… where are You?');
    } else {
      await this.think("He put His flute in my hands. It's warm.");
    }
    await this.narrate("But the python doesn't swallow. It waits. It wants Kṛṣṇa too - then all of them together.");
    await this.narrate('Kṛṣṇa stands still for a moment. How can He save His friends and finish the demon, both at once? Then He smiles - and walks straight in.');
    await this.walk(k, 'cave+-0.8,1');
    this.remove(k);
    await this.narrate("Up in the clouds, the hidden gods cry out in horror. Kaṁsa's demon friends cheer.");
    await this.caption('Then Kṛṣṇa began to grow.', 2.0);
    ag.flash(C(1, 0.9, 0.6), 1.0);
    this.shake(0.6);
    this.sfx('rumble');
    await ag.grow(3.6, 1.0);
    this.shake(0.9);
    await this.narrate("He grows and grows inside the python's throat. The demon swells to match, then chokes; his eyes bulge; and with a great rush his life bursts out through the top of his head.");
    this.pose(ag, 'defeated');
    this.sfx('thunder');
    this.flash(C(1, 1, 0.9));
    this.mood('gold');

    // --- bringing everyone out
    this.music('vraja_day');
    k = this.actor('krsna', 'cave+-1.4,1.6', { face: -1 });
    k.set_glow(true, C(0.7, 0.8, 1.0));
    if (c !== 1) {
      this.player.set_alpha(1.0);
      this.player.teleport('cave+-2.4,2.0');
    }
    sri = this.actor('sridama', 'cave+-2,1.2', { face: -1 });
    sub = this.actor('subala', 'cave+-0.6,2.2', { face: -1 });
    st = this.actor('stoka', 'cave+-2.8,1.4', { face: -1, name: 'Stoka-kṛṣṇa' });
    await this.narrate('Kṛṣṇa glances at His friends and the calves - all lying still in the dark - and with His sweet glance brings them back to life. Out they all walk, blinking, into the sunlight.');
    await this.say(k, '{name}, the calves are scared silly. Help Me bring them out!', 'calm');
    const h = await this.play_game('herd', { animal: 'calf', count: 5, pen: 'clearing', objective: 'Lead the frightened calves out to the clearing' });
    if (h.won) {
      this.affinity('cows', 1);
    }
    this.sfx('chime');
    await this.narrate("Then a brilliant light rises out of the python's body. It hangs in the sky for a moment, lighting up every direction - and then flows into Kṛṣṇa, as all the gods watch.");
    await this.liberate(ag, k);
    this.flower_rain(6.0);
    await this.narrate('Flowers pour down. Heavenly dancers dance, singers sing, drums sound, and the priests chant. Even Lord Brahmā comes down to see what all the noise is about - and stares.');
    await this.walk(p, 'clearing+1.4,1.8');
    this.face(k, p);
    const ok = await this.quiz(k, 'So - whose brother was that python?', ["Pūtanā's and Baka's", "Kāliya's", "Nobody's - he was a cave"], 0, 'Right! A whole family of guests. They all came to visit Me.', "Pūtanā's and Baka's! He came to get even for them - and look where he ended up. Inside Me.");
    if (c === 1) {
      await this.say(k, 'Now - My flute, please. You can keep it warm another day.', 'smile');
    } else {
      await this.say(k, 'And next time you see a cave with teeth?', 'mischief');
      await this.me_say('…I wait for You.', 'smile');
    }
    await this.narrate("The python's body dried into a huge hollow skin, and for years the children of Vṛndāvana played in it. As for this story - the boys didn't tell it at home until a whole year later, and they told it as if it had happened that same morning. But that's another story.");
    this.remember('We thought it was a cave and walked right in, laughing. He came in after us - and brought us all out again.');
    await this.close_card();
  }
}
