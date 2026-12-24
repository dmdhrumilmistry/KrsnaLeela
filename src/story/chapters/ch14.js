// src/story/chapters/ch14.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.14 - Brahmā's Prayers to Lord Kṛṣṇa.
// Read: https://vedabase.io/en/library/sb/10/14/
// The player, still half in the dream of ch 13, hears Brahmā pray - then
// wakes on the sandbank, where only a moment has passed.
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: "The creator of the universe asked to be born as a blade of grass in Vraja. I was born here already, and didn't even know how lucky I was.",
};

export default class Ch14 extends Leela {
  async play() {
    await this.open_card("The creator of the universe is lying in the sand at a cowherd boy's feet - and he has a lot to say.");
    await this.scene('yamuna', { vision: true, time: 'afternoon', music: 'kirtan', mood: 'gold' });
    let k = this.actor('krsna', 'bank+0.4,0.4', { face: -1 });
    const br = this.actor('brahma', 'bank+-1.4,0.9', { face: 1, state: 'pray' });
    await this.cam('bank', 6.5, 0.01);
    await this.narrate("You're still dreaming - or almost awake. Somewhere close by, a deep old voice is praying, and it's shaking with tears.");
    await this.say(br, 'I bow to You - dark as a fresh rain cloud, in cloth bright as lightning, guñjā berries at Your ears, a peacock feather in Your hair, a forest garland - with Your stick and horn and flute tucked under Your arm, and a lump of lunch in Your hand.', 'bliss');
    await this.say(br, 'Not even I can measure You. People who give up clever arguing, and simply listen to stories of You with love, win You easily. The clever ones only get tired.', 'bliss');
    await this.say(br, "I tried to fool You with my little magic. I'm a spark trying to dazzle a bonfire. Whole universes drift through the pores of Your body like specks of dust through a window lattice.", 'cry');
    await this.say(br, 'Does a mother get angry when her baby kicks her from inside the womb? Then forgive me. I am Your child too.', 'cry');
    await this.say(br, "You are the original Nārāyaṇa. I was born from the lotus that grew from Your navel - and I still didn't recognise You when You stood in front of me holding yogurt-rice.", 'bliss');
    await this.say(br, 'How lucky are the cowherds of Vraja! The Absolute Truth is their friend. Their cows and mothers fed You with their own milk. Even we gods, who rule the senses, are fortunate only because their eyes and ears get to drink You in.', 'bliss');
    await this.say(br, 'Let me be born anywhere in this forest - even as a blade of grass - so that one day the dust from the feet of these people might fall on me.', 'cry');
    await this.think('A blade of grass… in Vraja… The creator of the universe wants to be grass in my village.');
    const c = await this.ask('', 'If you could be anything in Vraja, what would you be?', [
      { text: 'The dust on the path where He walks.', prema: 1 },
      { text: "A cow, so He'd call my name every evening.", aff: { cows: 1 } },
      { text: "His flute - so I'd always be at His lips.", aff: { gopi: 1 } },
      { text: 'Exactly what I am. His friend.', aff: { sakha: 1 } },
    ]);
    this.set_flag('vraja_wish', ['dust', 'cow', 'flute', 'friend'][c]);
    await this.say(br, "For people who don't love You, home is a prison and family are chains. For Your people, everything is love. I offer You this whole universe - though it was always Yours. Please, let me go.", 'bliss');
    this.pose(br, 'bow');
    await this.narrate('Brahmā walked around Kṛṣṇa three times, bowed down at His feet, and went back to his own world.');
    await this.vanish(br, 1.2);
    this.face(k, 'front');
    await this.narrate('Kṛṣṇa watched him go. Then He looked down at the yogurt-rice still in His hand, and laughed.');

    // --- waking on the sandbank
    await this.scene('yamuna', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    let sri = this.actor('sridama', 'bank+-1.6,0.8', { state: 'sit', face: 1 });
    let sub = this.actor('subala', 'bank+1.6,0.8', { state: 'sit', face: -1 });
    const st = this.actor('stoka', 'bank+-1,1.8', { state: 'sit', face: 1, name: 'Stoka-kṛṣṇa' });
    let p = this.me('bank+1,1.9', { state: 'sit', face: -1 });
    k = this.actor('krsna', 'left', { face: 1 });
    const cs = [this.actor('calf', 'left+-1,0.6'), this.actor('calf', 'left+-2,1.2'), this.actor('calf', 'left+-1.6,-0.4')];
    await this.cam('bank', 7.0, 0.01);
    await this.narrate("You blink. You're sitting on the sandbank, a half-eaten sweet in your hand. Nothing has changed. The river, the birds, your friends with their mouths full.");
    await this.walk_all([[k, 'bank+0,0.2'], [cs[0], 'kadamba+0.6,0.8'], [cs[1], 'kadamba+-1,1.4'], [cs[2], 'ghat+0.4,0.6']]);
    this.pose(sri, 'cheer');
    await this.say(sri, "You're back already! That was quick! We haven't eaten a single bite without You. Come, sit, eat!", 'happy');
    await this.narrate('For the boys, a whole year had passed in the blink of an eye.');
    this.pose(sri, 'sit');
    this.pose(k, 'sit');
    this.face(k, p);
    const c2 = await this.ask(k, '{name}… how long do you think I was gone?', [
      { text: 'Hardly a moment.', aff: { sakha: 1 }, reply: 'Hardly a moment. Exactly.', reply_expr: 'smile' },
      { text: 'A whole year. I dreamed it.', prema: 1, reply: 'Shh. Some dreams are only for you and Me.', reply_expr: 'mischief' },
      { text: 'Long enough for me to nearly eat Your share.', aff: { sakha: 1 }, reply: 'Nearly! I knew it!', reply_expr: 'happy' },
    ]);
    if (c2 === 1 && this.flag('brahma_year')) {
      await this.think("He winked. So it wasn't just a dream.");
    }
    await this.say(k, "I told you I'd give you something better than your sweet. Here - open your hand.", 'smile');
    this.keepsake('sweet');
    this.emote(p, 'love');
    await this.narrate("In your palm: a little sweet, still warm, that smells exactly like your mother's kitchen - and like something else, something you have no word for.");
    await this.say(k, "Now - on the way home, there's something I want to show you all.", 'mischief');

    // --- the python skin and the walk home
    await this.scene('forest', { time: 'dusk', music: 'flute_call', mood: 'gold', seed: 2 });
    k = this.actor('krsna', 'clearing+-1,0.6', { face: 1 });
    sri = this.actor('sridama', 'clearing+1,1.2', { face: 1 });
    sub = this.actor('subala', 'clearing+2,0.4', { face: 1 });
    const skin = this.actor('aghasura_head', 'cave', { face: -1, scale: 3.4, state: 'defeated' });
    skin.set_tint(C(0.75, 0.7, 0.6));
    p = this.me('clearing+0,2.4', { face: 1 });
    await this.cam('clearing+3,-1', 10.0, 0.01);
    await this.say(sub, 'The python! Kṛṣṇa killed the giant python today and saved us all!', 'happy');
    await this.narrate('Today - they say. They have no idea a year has gone by. And so, a year late, Vraja hears the story of Aghāsura as if it had happened that very morning.');
    await this.say(k, '{name}, play the way home with Me. Listen - then answer Me on your flute.', 'happy');
    this.pose(k, 'flute');
    const e = await this.play_game('echo', { title: 'The way home', hint: 'Kṛṣṇa plays a little tune on the lotus pads. Play it back to Him!', rounds: 4, start_len: 3 });
    this.pose(k, 'idle');
    if (e.score >= 0.7) {
      await this.say(k, "You're getting good. The cows will start following you instead of Me.", 'happy');
      this.prema(1);
    } else {
      await this.say(k, "Ha! Your flute and My flute are having an argument. They'll make up.", 'mischief');
    }

    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    k = this.actor('krsna', 'path_west+3,0.6', { face: 1, state: 'flute' });
    const g1 = this.actor('gopi_a', 'neighbour+0,1', { face: -1 });
    const g2 = this.actor('gopi_b', 'neighbour2+0,1', { face: -1 });
    const mom = this.actor('gopi_elder', 'door+1,0.8', { face: 1, name: 'Your mother' });
    p = this.me('path_west+4.4,1.4', { face: 1 });
    await this.cam('courtyard+-2,1', 10.0, 0.01);
    await this.narrate('Kṛṣṇa walks into the cow-pasture of Vraja playing His flute, wearing peacock feathers and forest flowers, and the gopīs come out to drink Him in with their eyes. The boys sing as they walk: "Yaśodā\'s son killed the great serpent!" "No - Nanda\'s son did!"');
    this.emote(g1, 'love');
    this.emote(g2, 'love');
    await this.walk(p, 'door+2.4,1.2');
    this.pose(mom, 'hug');
    this.pose(p, 'hug');
    await this.narrate("Your mother hugs you at the door. Then she holds you at arm's length and looks at you, puzzled, as if you were someone she loved very much - and yet, somehow, not quite the same.");
    await this.say(mom, "Strange. All year you've been so… I don't know. Come inside. I made your favourite.", 'bliss');
    await this.ask(mom, '', [
      { text: 'Hug her back, extra tight.', aff: { elders: 1 }, reply: "There. That's my {boy}. …Mostly.", reply_expr: 'bliss' },
      { text: '"Ma, I had the strangest dream today…"', prema: 1, reply: 'Dreams in the middle of the day! Tell me while you eat.', reply_expr: 'smile' },
      { text: '"All year? Ma, I only left this morning!"', aff: { sakha: 1 }, reply: 'Silly child. Of course you did. Of course…', reply_expr: 'surprised' },
    ]);
    this.pose(mom, 'idle');
    this.pose(p, 'idle');
    await this.narrate("King Parīkṣit once asked how the people of Vraja could love Kṛṣṇa, someone else's son, even more than their own. The sage answered: everyone loves their own self most of all, and everything else for the self's sake. And Kṛṣṇa is the Self of every self - the soul of all souls.");
    this.remember("The creator of the universe asked to be born as a blade of grass in Vraja. I was born here already, and didn't even know how lucky I was.");
    await this.close_card();
  }
}
