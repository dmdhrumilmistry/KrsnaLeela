// src/story/chapters/ch33.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.33 - The rāsa dance.
// Read: https://vedabase.io/en/library/sb/10/33/
import { Leela, V } from '../leela.js';

export const INFO = {
  remembrance: 'Between every two of us, there He was - and each of us was sure He danced with her alone.',
};

export default class Ch33 extends Leela {
  async play() {
    await this.open_card('The great circle dance under the autumn moon - a night that lasted as long as a night of Brahmā.');
    if (this.gopi()) {
      await this._gopi();
    } else {
      await this._gopa();
    }
    await this._morning();
    await this.close_card();
  }

  _ring(figs, radius, phase) {
    const c = this.stage.resolve('circle');
    for (let i = 0; i < figs.length; i++) {
      const a = phase + Math.PI * 2 * i / figs.length;
      this.go(figs[i], c.clone().add(V(Math.cos(a) * radius, 0, Math.sin(a) * radius * 0.7)));
    }
  }

  async _gopi() {
    await this.scene('rasa', { time: 'moonlit', music: 'rasa', mood: 'moon' });
    const ring = [];
    const rigs = ['gopi_a', 'gopi_b', 'gopi_c', 'gopi_a', 'gopi_b'];
    for (let i = 0; i < 6; i++) {
      const kf = this.actor('krsna', 'circle', { face: 1, glow: true });
      kf.set_alpha(0.0);
      ring.push(kf);
      if (i < 5) {
        ring.push(this.actor(rigs[i], 'circle', { face: -1, name: 'Gopī' }));
      } else {
        ring.push(this.me('circle'));
      }
    }
    this._ring(ring, 3.4, 0.0);
    await this.cam('circle', 11.0, 0.01);
    await this.narrate('On the bank of the Yamunā, the gopīs join hands in a great ring. And then the wonder: Kṛṣṇa expands Himself, so that between every two gopīs stands Kṛṣṇa, His arms around their shoulders.');
    for (const f of ring) {
      if (f.rig_id === 'krsna') {
        this.appear(f, 1.0);
      }
    }
    await this.wait(1.0);
    this.fx('sparkle', 'circle', { amount: 80, radius: 4.0 });
    await this.narrate('And every gopī is certain He is beside her alone.');
    const c = await this.ask(ring[0], "{name}! Are you ready? Don't let go of My hand.", [{ text: 'Never.', prema: 2 }, { text: 'Only if You keep up with me!', aff: { gopi: 1 }, prema: 1 }]);
    for (const f of ring) {
      this.pose(f, 'dance');
    }
    for (let s = 0; s < 4; s++) {
      this._ring(ring, 3.4, s * 0.35);
      await this.wait(0.7);
    }
    this.sfx('drum_dha');
    await this.narrate('Bangles, anklets and waist-bells ring together. Kṛṣṇa among them shines like a dark sapphire set among gold - and the gopīs, with their singing and their glistening faces, are like lightning flashing among dark clouds.');
    const r = await this.play_game('rhythm', { title: 'The rāsa dance', hint: 'Step with Him - left, right, with the bells!', music: 'rasa', beats: 32, icon: 'music', lanes: 2 });
    await this.narrate('Above, the sky fills with the airplanes of the demigods and their wives, crowding to watch. Kettledrums sound in the clouds; flowers fall; the heavenly singers sing.');
    this.flower_rain(8.0);
    this.sfx('conch', 0.6);
    for (let s = 0; s < 4; s++) {
      this._ring(ring, 3.4, 1.4 + s * 0.35);
      await this.wait(0.7);
    }
    await this.narrate('One gopī lifts her voice in a clear melody that climbs above His own, in perfect harmony. He laughs with delight and praises her. Another sings the same tune in a different rhythm - and He praises her too.');
    const h = await this.play_game('echo', { title: 'Sing above His melody', rounds: 4, start_len: 3 });
    await this.say(ring[0], 'Wonderful, {name}! Even the cuckoos have gone quiet to listen.', 'bliss');
    await this.narrate('When the dancers grow tired, they lean on Him, resting an arm on His shoulder. He wipes the perspiration from their faces with His own hand, as gently as a mother.');
    for (const f of ring) {
      this.pose(f, 'sway');
    }
    await this.caption('The moon stopped in the sky.', 2.6);
    await this.narrate('And the night does not end. Without anyone noticing, it stretches into a night of Brahmā - longer than all the ages of the world - and still it feels like a single moment.');

    // Bathing and the forest
    for (const f of ring) {
      this.pose(f, 'idle');
    }
    await this.narrate('Then, to refresh them, He walks into the Yamunā, and the gopīs follow, splashing Him from every side and laughing while the demigods shower flowers. Afterward He wanders with them through the gardens on the bank, bees following His garland.');
    this.fx('splash', 'riverbank+0,-1', { amount: 50 });
    this.sfx('splash');
    await this.narrate("(Long after, when King Parīkṣit heard of this night, he asked how the protector of dharma could do such things. The sage Śukadeva answered: the Lord is like fire, which burns everything offered to it and is never stained. No one else should imitate Him - that would be like someone who is not Śiva trying to drink an ocean of poison. But whoever hears of the gopīs' pure love with faith is freed from lust, and finds devotion.)");
    await this.narrate('And the men of Vraja? Yogamāyā kept them asleep, each sure his family was beside him all night. No one felt anything but peace.');
    await this.time('dawn', 2.0);
    this.mood('warm');
    await this.say(ring[0], 'The night of Brahmā is over. Go home now, My dear ones. Go home.', 'calm');
    await this.narrate('They do not want to. But He asked - and so they go.');
  }

  async _gopa() {
    await this.scene('rasa', { time: 'moonlit', music: 'rasa', mood: 'moon', vision: true });
    const p = this.me('front+4,1');
    await this.cam('circle', 16.0, 0.01);
    await this.narrate('All night long you dream the same dream: far away by the river, a ring of lights turning under the moon, and music - drums in the clouds, bells, singing.');
    const lights = this.fx('glow', 'circle', { amount: 60, radius: 3.4 });
    this.fx('sparkle', 'circle', { amount: 60, radius: 4.0 });
    this.flower_rain(6.0);
    await this.narrate('You never get close. But your feet keep time with it in your sleep.');
    const r = await this.play_game('rhythm', { title: 'The music in the dream', hint: 'Keep time with the faraway drums.', music: 'rasa', beats: 20, icon: 'music', lanes: 1 });
    await this.narrate('The moon does not move. The night goes on and on - longer, the sages say, than all the ages of the world - and you sleep through all of it, deep and safe, the way every man and boy in Vraja slept that night.');
    await this.caption('Morning.', 2.4);
    this.stop(lights);
  }

  async _morning() {
    await this.scene('yamuna', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    const cows = [];
    for (let i = 0; i < 3; i++) {
      cows.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `right+${-i * 2},${i % 2}`, { face: -1 }));
    }
    const p = this.me('bank+2,1.6');
    await this.cam('bank+1,1', 7.5, 0.01);
    if (this.gopi()) {
      await this.narrate('The next morning you come down to the river with your water pot, as always, as if nothing had happened. Your feet are still dancing.');
    } else {
      await this.narrate('The next morning you take the cows down to the river to drink. The sand on the bank is full of footprints - round and round, a great circle of them, like the track of a dance.');
    }
    await this.walk(p, 'bank+0,0.8');
    await this.narrate('Something glints in the sand. A glass bangle - green and gold - half-buried in the footprints.');
    this.keepsake('bangle');
    this.sfx('sparkle');
    const k = this.actor('krsna', 'left+2,1.2', { face: 1 });
    await this.walk(k, p.global_position.clone().add(V(-1.0, 0, 0.3)));
    this.face(k, p);
    this.face(p, k);
    if (this.gopi()) {
      await this.say(k, '(yawning hugely) Good morning, {name}! Did you sleep well?', 'mischief');
      const c = await this.ask(k, '', [
        { text: '"Sleep? What\'s that?"', aff: { gopi: 1 }, prema: 1, reply: '(innocently) Strange. I slept like a baby.', reply_expr: 'mischief' },
        { text: 'Hold up the bangle. "I lost this last night."', prema: 2, reply: "I know. I saw it fall. I left it for you to find, so you'd know it wasn't a dream.", reply_expr: 'calm' },
      ]);
      await this.quiz(k, 'Tell Me a secret. Last night, who were you dancing with?', ['With all of them', 'With You - only me', 'With the moon'], 1, "…That's what every single one of them says. And every single one of them is right.", 'Hmm! Every other gopī I asked said, "With You - only me." And every one was right.');
    } else {
      await this.say(k, '(yawning hugely) Morning, {name}! What did you find?', 'mischief');
      const c = await this.ask(k, 'A bangle? Whose is it, do you think?', [
        { text: "One of the village girls'. I'll find her and give it back.", aff: { gopi: 1 }, prema: 1, reply: "Keep it safe for now. One day you'll know whose it is.", reply_expr: 'calm' },
        { text: "Yours! You're wearing bangles now?", aff: { sakha: 1 }, reply: 'Ha! Maybe I am. Maybe I danced all night. Who knows?', reply_expr: 'laugh' },
        { text: 'I dreamed of music by the river all night.', prema: 2, reply: "Did you? Then keep that bangle - it's proof that some dreams are true.", reply_expr: 'smile' },
      ]);
      await this.quiz(k, 'What do you think all these footprints in a circle are from?', ['A herd of deer', 'A dance', 'Balarāma chasing his tail'], 1, "A dance. A very, very long one. Don't tell the elders - they slept through it.", 'Ha! Look - they go round and round, two by two. A dance! The elders slept through the whole thing.');
    }
    this.remember(this.g('The morning after a night of strange music, I found a glass bangle in the sand, inside a great circle of footprints.', 'Between every two of us stood Kṛṣṇa, and each of us was sure He danced with her alone. In the morning I found my lost bangle in the sand.'));
  }
}
