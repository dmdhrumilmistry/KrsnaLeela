// src/story/chapters/ch31.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.31 - The gopīs' songs of separation (Gopī-gīta).
// The verses here are short original evocations of the song's themes, not a
// translation.
// Read: https://vedabase.io/en/library/sb/10/31/
import { Leela } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'We sang to Him on the sand: Your feet are so soft, and the forest paths are so rough.',
};

export default class Ch31 extends Leela {
  async play() {
    await this.open_card('On the white sand by the Yamunā, the gopīs sit together and sing to the One who is hiding.');
    if (this.gopi()) {
      await this._gopi();
    } else {
      await this._gopa();
    }
    await this.close_card();
  }

  async _gopi() {
    await this.scene('rasa', { time: 'moonlit', music: 'separation', mood: 'sorrow' });
    const ga = this.actor('gopi_a', 'riverbank+-1.6,1.2', { face: 1, state: 'sit' });
    const gb = this.actor('gopi_b', 'riverbank+1.6,1.0', { face: -1, state: 'sit' });
    const gc = this.actor('gopi_c', 'riverbank+0.6,0.4', { face: -1, state: 'sit' });
    const gd_ = this.actor('gopi_a', 'riverbank+-0.6,0.4', { face: 1, state: 'sit', name: 'Gopī' });
    const p = this.me('riverbank+0,2.0');
    this.pose(p, 'sit');
    await this.cam('riverbank+0,1.2', 7.0, 0.01);
    await this.narrate('They sit close together on the sandbank where He laughed with them only an hour ago. No one decides to begin. The song simply rises out of them, one voice after another.');
    await this.say(ga, '♪ Since You were born in Vraja, this land has shone like heaven - even the goddess of fortune lives here now. Only we, who breathe for You, are wandering in the dark, looking for You. ♪', 'cry', { name: 'The gopīs' });
    await this.say(gb, '♪ From the poisoned river, from the serpent, from the storm and the fire, from the thunder of the king of heaven - You saved us every time. Why not now? ♪', 'cry', { name: 'The gopīs' });
    await this.say(gc, '♪ You are not only the son of a cowherd woman. You are the witness sitting in every heart. Then You know what is in ours. ♪', 'cry', { name: 'The gopīs' });
    await this.narrate('They all turn to you. It is your verse.');
    const v1 = await this.ask('', 'What do you remember most?', [
      { text: 'His feet, walking behind the cows.', prema: 1 },
      { text: 'His face at evening, dusty with the herd.', prema: 1 },
      { text: 'His hand - the hand that makes everyone fearless.', prema: 1 },
    ]);
    await this.me_say(['♪ When You go out to the pasture with the cows, we cannot stop thinking: the husks, the sharp grass, the little stones - they will hurt Your feet, softer than a lotus. ♪', "♪ At the end of the day You come home with Your dark curls full of dust from the cows' hooves - and seeing You then, our hearts are not our own anymore. ♪", '♪ That hand which held up a mountain, which takes away all fear - place it on our heads, just once. ♪'][v1]);
    await this.say(gd_, '♪ Your words, Your voice, Your sweet speech that bewilders even the wise - say something, anything, and bring us back to life. ♪', 'cry', { name: 'The gopīs' });
    await this.say(ga, '♪ Those who tell Your stories in this world are the most generous people of all. Your stories bring the dying back to life. ♪', 'cry', { name: 'The gopīs' });
    await this.narrate('The song goes round again. Someone hums the tune; the others follow.');
    const e = await this.play_game('echo', { title: 'Sing together', rounds: 3, start_len: 3 });
    await this.say(gb, "♪ In the day, when You're in the forest, a moment lasts an age. And when we can see You, we curse the eyelids that make us blink! ♪", 'cry', { name: 'The gopīs' });
    await this.say(gc, '♪ We left husbands and sons and brothers and came at night when Your flute called. Who leaves a girl alone in the forest at night? Only a clever, clever cheat. ♪', 'cry', { name: 'The gopīs' });
    const v2 = await this.ask('', 'The last verse is yours again.', [
      { text: 'Sing of His smile.', aff: { gopi: 1 }, prema: 1 },
      { text: 'Sing of His soft feet on the rough night paths.', prema: 2 },
      { text: 'Sing that you just want to see Him - nothing else.', prema: 2 },
    ]);
    await this.me_say(['♪ Your smile takes away all our pride. We are Your servants - please, just let us see that smile. ♪', "♪ Your feet are so tender that we hold them carefully even inside our hearts. And now You are walking on stones in the dark forest? Doesn't it hurt You? It hurts us. ♪", "♪ We don't want anything. Not even to be forgiven. Just - let us see Your face. ♪"][v2]);
    this.set_flag('gopi_gita_verse', v2);
    await this.narrate('Then the singing breaks, and they simply cry out loud together, calling His names over the water.');
    for (const f of [ga, gb, gc, gd_, p]) {
      this.pose(f, 'cry');
    }
    await this.say(ga, 'Kṛṣṇa!', 'cry');
    await this.say(gb, 'Govinda!', 'cry');
    await this.say(p, 'Kṛṣṇa - please!', 'cry');
    await this.wait(0.6);
    this.music('flute_call');
    await this.narrate('And somewhere close - very close - someone, who has been listening the whole time, smiles.');
    this.remember('We sat on the sand and sang to Him. I sang about His soft feet on the rough paths. Then we just cried out His name - and I felt Him smile, somewhere very close.');
  }

  async _gopa() {
    await this.scene('rasa', { time: 'moonlit', music: 'separation', mood: 'sorrow', vision: true });
    const girls = [];
    for (let i = 0; i < 4; i++) {
      girls.push(this.actor(['gopi_a', 'gopi_b', 'gopi_c', 'gopi_a'][i], gd.fmt('riverbank+%f,%f', [-2.4 + i * 1.6, 0.6 + i % 2 * 0.6]), { face: 1, state: 'sit', name: 'Gopī' }));
    }
    const p = this.me('right+-1,2.2');
    await this.cam('riverbank+2,2', 12.0, 0.01);
    await this.narrate('In your dream you come to the river. Far along the white sand, the girls of the village sit in a circle, and they are singing.');
    await this.narrate('You can only catch pieces of it on the wind.');
    await this.caption('…since You were born, Vraja shines like heaven…', 2.6);
    await this.caption('…the serpent, the storm, the fire - You saved us every time…', 2.6);
    await this.caption('…the husks and sharp grass will hurt Your soft feet…', 2.6);
    await this.think('His feet? I walk next to Him every single day. I never once thought about the thorns.');
    const c = await this.ask('', 'The song keeps coming across the water.', [
      { text: 'Listen with your eyes closed.', prema: 1 },
      { text: 'Hum along softly, from far away.', aff: { gopi: 1 } },
    ]);
    if (c === 1) {
      await this.play_game('echo', { title: 'Hum the song from afar', rounds: 3, start_len: 3 });
    }
    await this.caption('…at evening You come home with dust in Your curls…', 2.6);
    await this.caption('…a moment without You lasts an age…', 2.6);
    await this.narrate('In the dream, you look down. You are standing on the pasture path where the cows go out every morning - and it is full of sharp husks and thorns.');
    const d = await this.ask('', '', [
      { text: 'Clear the path. Every single thorn.', prema: 2, aff: { forest: 1 } },
      { text: 'Run and find Him some sandals.', aff: { sakha: 1 }, prema: 1 },
    ]);
    await this.play_game('gather', { label: 'thorn', icon: 'aff_forest', count: 5, objective: 'Clear the thorns from His path' });
    this.set_flag('clears_thorns');
    await this.narrate('You work all the way to the end of the dream. When you look up, the girls have stopped singing. They are calling His names out loud over the water, crying.');
    await this.narrate('And then the flute - just one note, very close to them - and the whole riverbank seems to light up.');
    this.music('flute_call');
    this.remember('I dreamed the girls were singing to Kṛṣṇa about His soft feet on the forest paths. In the dream I picked every thorn off the pasture path. When I woke, I went and did it for real.');
  }
}
