// src/story/chapters/ch29.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.29 - Kṛṣṇa and the gopīs meet for the rāsa dance.
// A gopī player is among the gopīs; a gopa player, like all of Vraja's men
// that night, sleeps under Yogamāyā's spell and glimpses it as a dream.
// Read: https://vedabase.io/en/library/sb/10/29/
import { Leela, C, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'The full autumn moon, the jasmine, and the flute calling one name - mine.',
};

export default class Ch29 extends Leela {
  async play() {
    await this.open_card('Autumn. The jasmine is blooming. The moon rises full and red over the forest - and a flute begins to play.');
    if (this.gopi()) {
      await this._gopi();
    } else {
      await this._gopa();
    }
    this.remember(this.g('That night I slept a strange sweet sleep and dreamed of a flute, and of the girls of Vraja running into the moonlit forest like rivers to the sea.', 'The flute called and I left the milk boiling. He told us to go home. We could not. Then - for being proud of His love - we lost Him.'));
    await this.close_card();
  }

  async _gopi() {
    await this.scene('vrindavan', { time: 'evening', music: 'vraja_evening', mood: 'warm' });
    const gm = this.actor('gopi_elder', 'home+1.4,1', { face: 1, state: 'sit', name: 'Grandmother' });
    const cw = this.actor('cow', 'cowshed+-1.4,0.6', { face: -1 });
    let p = this.me('cowshed+-2.6,1.2');
    this.face(p, cw);
    await this.cam('courtyard+2,0', 9.0, 0.01);
    await this.narrate('It is the autumn Kṛṣṇa promised at the river, on the last day of the vow. Tonight the moon rises in the east, wide and red-gold, like a face smiling after a long journey. Its light washes the whole forest, and the night lotuses open.');
    await this.time('moonlit', 2.0);
    this.mood('moon');
    this.music('flute_call');
    this.fx('notes', 'path_east', { amount: 20 });
    this.sfx('chime', 0.6);
    await this.narrate('And then - from the forest - the flute. Not the cow-call. A song you have never heard, that seems to say only one name. Yours.');
    const c = await this.ask('', 'What were you doing when you heard it?', [
      { text: 'Milking the cow.', aff: { cows: 1 } },
      { text: 'Watching the milk on the stove.', aff: { elders: 1 } },
      { text: 'Putting kajal on my eyes.', aff: { gopi: 1 } },
      { text: 'Feeding my little brother.', aff: { elders: 1 } },
    ]);
    await this.narrate(['The pail is left half-full under the cow. She turns her head to look at you go, and does not mind at all.', 'The milk rises in the pot, and boils over, and you are already gone.', "One eye lined with kajal, the other bare - you don't notice. You are already running.", 'You set the spoon down in the middle of a bite. Your brother stares, mouth open.'][c]);
    await this.say(gm, 'Child? Where are you going at this hour? Come back!', 'worried');
    await this.narrate('All over Vraja, the same thing is happening. Girls leave the pots on the fire, the cakes in the oven, the ornaments half-fastened. Fathers and brothers call after them. They do not hear. Their hearts have already gone ahead.');
    const gb = this.actor('gopi_b', 'neighbour+0,0.8', { face: 1, state: 'pray' });
    await this.narrate("Some cannot get out - their doors are barred. Your friend sits by her window with her eyes closed, thinking of Him so completely that the longing burns away every bond, and her soul reaches Him before anyone's feet do.");
    this.fx('light', gb.head_position(), { from: gb.head_position(), to: gb.head_position().clone().add(V(8, 4, -6)) });
    await this.walk(p, 'path_east', true);

    // In the forest
    await this.scene('rasa', { time: 'moonlit', music: 'flute_call', mood: 'moon' });
    const k = this.actor('krsna', 'circle+0,-1.2', { face: 1, state: 'flute' });
    const ga = this.actor('gopi_a', 'left+3,0.4', { face: 1 });
    const gc = this.actor('gopi_c', 'left+2,1.6', { face: 1 });
    const gd_ = this.actor('gopi_b', 'right+-3,1.2', { face: -1 });
    const ge = this.actor('gopi_a', 'right+-2,0', { face: -1, name: 'Gopī' });
    p = this.me('front+0,0.4');
    await this.cam('circle', 9.0, 0.01);
    this.walk_all([
      [ga, 'circle+-2,0.4'],
      [gc, 'circle+-1.2,1.4'],
      [gd_, 'circle+2,0.6'],
      [ge, 'circle+1.4,-0.2'],
      [p, 'circle+0.2,1.6'],
    ], true);
    this.pose(k, 'idle');
    await this.narrate('They come from every side through the silver trees and find Him by the river, among the jasmine. He lowers His flute and greets them as if this were the most ordinary meeting in the world.');
    await this.say(k, 'Welcome, fortunate ones! What can I do for you? Is everything well in Vraja?', 'smile');
    await this.say(k, 'Why have you come here? The night is dark and the forest is full of wild animals. Your families will be searching for you. Go home - look after your husbands and children, your parents and your cows.', 'calm');
    await this.say(k, "If you love Me, hear about Me, remember Me, sing My names - that brings you close to Me. Being here doesn't. So go home.", 'calm');
    for (const f of [ga, gc, gd_, ge, p]) {
      this.pose(f, 'cry');
    }
    await this.narrate('The gopīs stand with their heads lowered, scratching the earth with their toes. The kajal runs down their faces with their tears. For a long moment no one can speak.');
    const r = await this.ask('', 'Then you find your voice. What do you say to Him?', [
      { text: '"Don\'t turn away people who left everything for You."', prema: 2 },
      { text: '"My feet won\'t move one step away from You."', prema: 2, aff: { gopi: 1 } },
      { text: '"You\'re the dearest Self of everyone. Where else would we go?"', prema: 2 },
    ]);
    await this.say(gc, "You say a woman's duty is to serve her family. But You are the Soul of every soul. Serving You is the purpose of every duty.", 'cry');
    await this.say(ga, 'Who in the three worlds would not forget herself when Your flute plays? Please - accept us as Your servants.', 'cry');
    for (const f of [ga, gc, gd_, ge, p]) {
      this.pose(f, 'idle');
    }
    await this.narrate('Kṛṣṇa, who needs nothing from anyone, smiles - and the smile is like the moon coming out from behind a cloud.');
    this.expr(k, 'bliss');
    this.fx('sparkle', k.head_position(), { amount: 30 });
    await this.narrate('He stands among them like the moon among the stars. They sing His glories, and He sings back to them.');
    const e = await this.play_game('echo', { title: 'Sing with Him', rounds: 3, start_len: 3 });
    await this.narrate('He leads them down to the cool white sand of the Yamunā, where the breeze smells of night lotuses. He laughs with them, teases them, plays with them, and every gopī feels she has been seen as she never was before.');
    await this.walk_all([
      [k, 'riverbank+0,1'],
      [p, 'riverbank+0.8,1.6'],
      [ga, 'riverbank+-1.2,1.4'],
      [gc, 'riverbank+1.6,0.8'],
    ]);
    this.face(k, p);
    await this.say(k, '{name}, you came with one eye lined and one eye bare. Did you know?', 'mischief');
    const pride = await this.ask('', "He's speaking just to you. A thought rises in your heart…", [
      { text: '"Surely no girl in the world is as lucky as me."', aff: { gopi: 1 } },
      { text: '"He belongs to me now."', aff: { gopi: 1 } },
      { text: '"How can He be so kind to someone like me?"', prema: 1 },
    ]);
    await this.narrate("And in every gopī's heart, at the same moment, the same small proud thought blossoms: out of all the women of the world, He loves ME best.");
    await this.narrate('Kṛṣṇa sees it. To take away that pride - and to give them even more - He suddenly…');
    this.music('');
    await this.vanish(k, 0.4);
    this.sfx('gasp');
    this.mood('sorrow');
    await this.caption('…is gone.', 2.6);
    await this.say(ga, 'Kṛṣṇa?', 'worried');
    this.set_flag('rasa_pride', pride);
  }

  async _gopa() {
    await this.scene('vrindavan', { time: 'night', music: 'vraja_evening', mood: 'moon' });
    const n = this.actor('gopa_elder', 'home+1.4,1.2', { face: 1, state: 'sleep' });
    let p = this.me('home+-0.4,1.6');
    this.pose(p, 'sleep');
    await this.cam('home+0.5,1', 7.0, 0.01);
    await this.narrate("It is the autumn of Kṛṣṇa's promise. The full moon rises red-gold and the whole village smells of jasmine. And tonight, over every house in Vraja, a strange, sweet sleep falls - deep as a well.");
    await this.narrate("It is Yogamāyā, Kṛṣṇa's own mysterious power. Tonight is not for the men and boys of Vraja to see. The fathers, the brothers, the husbands sleep - and each dreams that everyone he loves is safe beside him.");
    await this.time('moonlit', 2.0);
    this.music('flute_call');
    this.sfx('chime', 0.5);
    await this.narrate('But somewhere at the bottom of your sleep, you hear it: the flute. Not the cow-call. A song that is calling someone else.');
    const c = await this.ask('', 'In your dream…', [
      { text: '…you follow the sound.', prema: 1 },
      { text: "…you turn over and smile. It's only Kṛṣṇa.", aff: { sakha: 1 } },
    ]);

    await this.scene('rasa', { time: 'moonlit', music: 'flute_call', mood: 'moon', vision: true });
    const k = this.actor('krsna', 'riverbank+0,0', { face: 1, state: 'flute' });
    const girls = [];
    for (let i = 0; i < 4; i++) {
      girls.push(this.actor(['gopi_a', 'gopi_b', 'gopi_c', 'gopi_a'][i], `left+${1 + i},${i % 2 * 2}`, { face: 1, name: 'Gopī' }));
    }
    p = this.me('right+-1,2');
    await this.cam('circle', 12.0, 0.01);
    await this.narrate('In the dream you are standing at the edge of a moonlit forest. Far away, by the river, a dark figure is playing a flute - and from every path, the girls of Vraja are running toward Him, the way rivers run to the sea.');
    for (let i = 0; i < girls.length; i++) {
      this.go(girls[i], gd.fmt('circle+%d,%f', [i * 2 - 3, 0.4 + i % 2 * 0.8]), true);
    }
    await this.narrate('You try to call out, but your voice makes no sound. You try to walk closer, and the forest gently grows longer between you.');
    const deer = this.actor('calf', 'right+-3,1', { face: -1, name: 'A doe' });
    deer.set_tint(C(0.95, 0.85, 0.7));
    await this.say(deer, '(Her eyes say:) Not tonight, little cowherd. This night belongs to them. Listen from here.', 'calm');
    await this.narrate('So you listen. The flute plays a phrase, and the whole forest seems to hum it back.');
    await this.play_game('echo', { title: 'The flute in the dream', rounds: 3, start_len: 3 });
    await this.narrate('Then, faint across the water, His voice - in the dream it seems to speak right inside your ear:');
    await this.say(k, 'Sleep, {name}. You have Me every morning, in the pasture. Tonight I have a promise to keep.', 'calm');
    const w = await this.ask('', '', [
      { text: '"I\'m glad, Kṛṣṇa. Keep it."', prema: 2 },
      { text: '"Save me a sweet for the morning."', aff: { sakha: 1 }, prema: 1 },
    ]);
    await this.narrate('You watch from far off as the girls stand around Him. You cannot hear their words, only that some are crying, and then that they are all laughing, and then that they are singing.');
    await this.wait(0.6);
    await this.narrate('And then, all at once, the flute stops. The dark figure by the river is simply… not there. In the dream, the moonlight goes thin and cold.');
    this.music('');
    await this.vanish(k, 0.4);
    this.mood('sorrow');
    this.sfx('gasp', 0.5);
    await this.caption('Where did He go?', 2.6);
    this.set_flag('rasa_dream');
  }
}
