// src/story/chapters/ch30.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.30 - The gopīs search for Kṛṣṇa.
// Read: https://vedabase.io/en/library/sb/10/30/
import { Leela, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'We asked the trees, the tulasī, the deer and the earth itself: have you seen Him?',
};

export default class Ch30 extends Leela {
  async play() {
    await this.open_card('He has vanished. The moonlit forest is suddenly enormous.');
    if (this.gopi()) {
      await this._gopi();
    } else {
      await this._gopa();
    }
    await this.close_card();
  }

  async _gopi() {
    await this.scene('rasa', { time: 'moonlit', music: 'separation', mood: 'moon' });
    const ga = this.actor('gopi_a', 'circle+-1.6,0.6', { face: 1 });
    const gb = this.actor('gopi_b', 'circle+1.4,0.2', { face: -1 });
    const gd_ = this.actor('gopi_a', 'circle+0.6,1.6', { face: -1, name: 'Gopī' });
    const p = this.me('circle+-0.4,1.4');
    await this.cam('circle', 9.0, 0.01);
    await this.narrate('A moment ago He was here. Now there is only the moon, the jasmine, and the empty sand where His feet were.');
    await this.say(ga, "Kṛṣṇa! Don't play with us - come out!", 'cry');
    await this.narrate('Like a herd of elephant cows who have lost their leader, the gopīs scatter through the forest, half-mad with longing, asking everything they meet.');
    const spots = {
      fig: { at: 'left+3,-1', label: 'Ask the great fig tree', icon: 'aff_forest' },
      jasmine: { at: 'bower+1,1', label: 'Ask the jasmine bush', icon: 'item_flower' },
      tulasi: { at: 'bower2+-1,1', label: 'Ask Tulasī', icon: 'lotus' },
      doe: { at: 'right+-2,0.4', label: 'Ask the doe', icon: 'aff_forest' },
      earth: { at: 'front+0,-0.4', label: 'Ask the Earth', icon: 'star' },
    };
    const lines = { fig: [ga, "Great fig tree, aśvattha, banyan - you're so tall! Did you see the son of Nanda go by, the one who steals hearts with a smile?"], jasmine: [gb, "Mālatī, mallikā, jasmine - did He touch you as He passed? You're trembling - I think He did."], tulasi: [gd_, 'Tulasī, dear to Govinda - He always wears you, with the bees buzzing around. Did He go this way?'], doe: [ga, "Friend doe, your eyes are shining. Did He pass with His arm on someone's shoulder? I can smell His garland on the breeze…"], earth: [gb, 'Earth, your grass is standing on end with joy. Is that from His feet tonight, or from long ago, when He lifted you as the boar?'] };
    await this.explore_all('Ask the forest where He went', spots, async (id) => {
      const l = lines[id];
      await this.say(l[0], l[1], 'cry');
    });
    await this.narrate('No one answers. The trees only bow lower under their fruit, as if bowing to Someone who walked past.');

    // Acting out His pastimes
    await this.narrate('Then something strange happens. Their minds are so full of Him that they begin to become Him - acting out His pastimes, one after another.');
    this.pose(ga, 'crawl');
    await this.say(gb, "(kicking a friend playing the cart) Waaah! I'm baby Kṛṣṇa and I want MILK!", 'cry');
    const role = await this.ask('', 'Your friends look at you. Which pastime will you play?', [
      { text: "Lift your shawl over everyone's head like Govardhana.", aff: { gopi: 1 }, prema: 1 },
      { text: 'Call the cows with an imaginary flute.', aff: { cows: 1 }, prema: 1 },
      { text: 'Say "Close your eyes, don\'t be afraid!" like the forest fire.', aff: { sakha: 1 }, prema: 1 },
      { text: 'Pretend to be Yaśodā, tying up a naughty friend with a garland.', aff: { elders: 1 }, prema: 1 },
    ]);
    this.pose(ga, 'idle');
    if (role === 0) {
      this.pose(p, 'lift');
      await this.say(gd_, "Under here, everyone! Don't be afraid of Indra's rain!", 'happy');
    } else if (role === 1) {
      this.pose(p, 'flute');
      await this.narrate('You call: "Dhavalī! Gaṅgā! Haṁsī!" - and your friends cry out "Well played!" just as the cowherd boys do.');
    } else if (role === 2) {
      await this.narrate('Your friends close their eyes, trusting you completely. For a moment you feel what He feels - and it makes you cry.');
    } else {
      await this.narrate('You tie your friend with a garland. She covers her face with her hands, peeking through her fingers just like Him.');
    }
    await this.wait(0.4);
    this.pose(p, 'idle');
    await this.narrate('And then they stop, because it only makes the emptiness bigger.');

    // The footprints
    await this.say(gb, 'Look! Here - footprints!', 'surprised');
    await this.narrate('In a corner of the forest, in the soft earth: His footprints. The flag, the lotus, the thunderbolt, the elephant goad, the barleycorn - the marks on His soles.');
    await this.play_game('trace', { title: 'Follow His footprints', shape: 'footprints' });
    await this.narrate('And beside them - a second set. Small, light steps. Someone went with Him.');
    await this.quiz(ga, 'Look, {name} - here her footprints stop, but His go on, pressed deeper. What does it mean?', ['She ran ahead', 'He carried her', 'She flew away'], 1, 'He carried her! Whoever she is, she must have worshiped Him perfectly.', 'No - look how deep His prints are. He carried her. Whoever she is, she worshiped Him perfectly.');
    await this.say(gd_, 'And here - only His toes. He stood on tiptoe to pick flowers for her. And here they sat - He must have woven the flowers into her hair.', 'cry');

    // The one dearer than all
    await this.narrate('Following the prints, they hear weeping somewhere among the trees.');
    await this.play_game('seek', { who: 'gopi_c', spots: ['bower', 'bower2', 'left+2,-1', 'right+-2,-1'], hint_lines: ['Someone is crying softly…', 'A torn jasmine garland on the path.', 'The sound is coming from a bower.'] });
    let rd = this._found('gopi_c');
    if (rd == null) {
      rd = this.actor('gopi_c', 'bower+1,0.6', { face: 1 });
    }
    rd.display_name = 'One gopī dearer than all';
    rd.set_alpha(1.0);
    this.pose(rd, 'cry');
    await this.walk(p, rd.global_position.clone().add(V(1.0, 0, 0.6)));
    await this.cam(rd, 6.0, 1.0);
    await this.narrate('They find her alone: the one gopī He loved dearer than all, whose footprints were beside His.');
    await this.say(rd, 'He left the others for me, and I thought I was the best of all. I said, "I can\'t walk anymore - carry me wherever You want to go." He said, "Climb onto My shoulder." And when I reached for Him - He was gone.', 'cry');
    await this.say(rd, "O my Lord, my love, where are You? I'm Your servant - please, let me see You!", 'cry');
    const comfort = await this.ask('', 'She is shaking with sobs.', [
      { text: 'Hold her hand and cry with her.', aff: { gopi: 2 }, prema: 1 },
      { text: '"We\'re all lost together. Let\'s look together."', aff: { gopi: 1 }, prema: 1 },
      { text: 'Wrap your shawl around her shoulders.', aff: { gopi: 1 }, prema: 1 },
    ]);
    this.pose(rd, 'idle');
    await this.narrate('Then they understand: it was the same with all of them. A little pride, and He hid. Not to punish - to make the longing so big that nothing else is left.');
    await this.narrate('Together they go deeper into the forest, as far as the moonlight reaches. When the trees grow too dark, they turn back toward the river, talking only of Him, forgetting their homes entirely.');
    await this.walk_all([[rd, 'riverbank+-1,1'], [p, 'riverbank+0,1.4'], [ga, 'riverbank+1,1.2']]);
    await this.say(ga, "Let's sit here, on His sand, and sing. If He hears us, He'll have to come.", 'cry');
    this.remember('We asked the trees, the tulasī and the deer where He went. We found His footprints and hers beside them - and then found her, alone and weeping, because she had been proud too.');
  }

  async _gopa() {
    await this.scene('rasa', { time: 'moonlit', music: 'separation', mood: 'moon', vision: true });
    const p = this.me('circle+0,1.2');
    await this.cam('circle', 9.0, 0.01);
    await this.narrate('The dream goes on. You are alone in the moonlit forest, and your friend is gone - the way, in dreams, the most important person is always just around the next tree.');
    await this.think("Kṛṣṇa? It's me. The game's over - come out!");
    const spots = {
      fig: { at: 'left+3,-1', label: 'Ask the great fig tree', icon: 'aff_forest' },
      tulasi: { at: 'bower2+-1,1', label: 'Ask Tulasī', icon: 'lotus' },
      doe: { at: 'right+-2,0.4', label: 'Ask the doe', icon: 'aff_forest' },
    };
    const lines = { fig: 'The fig tree only rustles. Its branches are bent low, as if it had just bowed to someone passing.', tulasi: 'Tulasī smells of Him. A single leaf is missing from her top, as if picked for a garland.', doe: "The doe's eyes are wet and shining. She turns her head toward the river and does not answer." };
    await this.explore_all('Ask the forest where your friend went', spots, async (id) => {
      await this.narrate(lines[id]);
    });
    await this.narrate('Through the trees you glimpse the girls of the village, wandering too, calling His names. And - strangest of all - they are playing your games.');
    await this.narrate('One holds her shawl over the others\' heads and cries, "Under here! Don\'t be afraid of Indra\'s rain!" Another tells her friends to close their eyes because of the fire. They are acting out every day you have spent with Him.');
    const c = await this.ask('', 'In the dream, you watch them play your memories.', [
      { text: 'They miss Him the way I do.', prema: 1, aff: { gopi: 1 } },
      { text: "That's not how it happened - the fire was much bigger!", aff: { sakha: 1 } },
      { text: 'Maybe everyone in Vraja is just looking for Him, all the time.', prema: 2 },
    ]);
    await this.narrate("Then you see them in the soft earth: His footprints. The lotus, the flag, the thunderbolt on the soles. You would know them anywhere - you've followed them to every pasture.");
    await this.play_game('trace', { title: 'Follow His footprints', shape: 'footprints' });
    await this.narrate('The prints lead on and on. The forest gets darker. Somewhere you hear a girl weeping, and the others running to her.');
    await this.play_game('seek', { who: 'calf', spots: ['bower', 'bower2', 'left+2,-1', 'right+-2,-1'], hint_lines: ['Something rustles.', 'A little bell, very faint.', 'There - behind the bower!'] });
    const cf = this._found('calf');
    if (cf) {
      cf.set_alpha(1.0);
    }
    await this.narrate("Behind the bower is only the little calf with the bell - the one who always wanders. She looks at you with Kṛṣṇa's own mischief in her eyes, as if to say: He's not here. And He's not lost, either.");
    this.sfx('cow_bell');
    const w = await this.ask('', 'What do you do?', [
      { text: 'Sit down with the calf and wait.', aff: { cows: 1 }, prema: 1 },
      { text: 'Keep calling His name into the dark.', prema: 1 },
    ]);
    await this.narrate('The moonlight thins at the edges of the forest. And from the direction of the river, you hear voices - many girls, singing together, a song so full of longing that even in the dream it makes your chest ache.');
    this.remember('I dreamed I was looking for Kṛṣṇa in a moonlit forest. The girls of the village were looking too - playing our days with Him, to bring Him back.');
  }

  // The figure a seek game left behind (the hider it spawned), if any.
  _found(rig) {
    let best = null;
    for (const c of [...this.stage.actors]) {
      if (gd.is_figure(c) && c.rig_id === rig && !c.is_queued_for_deletion()) {
        best = c;
      }
    }
    return best;
  }
}
