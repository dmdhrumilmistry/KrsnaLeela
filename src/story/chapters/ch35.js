// src/story/chapters/ch35.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.35 - The gopīs sing of Kṛṣṇa as He wanders in the forest (Yugala-gīta).
// Verses are short original evocations of the song's themes.
// Read: https://vedabase.io/en/library/sb/10/35/
import { Leela, V } from '../leela.js';

export const INFO = {
  remembrance: 'All day the village sang about Him, two verses at a time, until the dust of the herd rose on the evening road.',
};

export default class Ch35 extends Leela {
  async play() {
    await this.open_card('Kṛṣṇa is away in the forest all day. In Vraja, the gopīs pass every hour singing of Him.');
    if (this.gopi()) {
      await this._gopi();
    } else {
      await this._gopa();
    }
    await this._evening();
    await this.close_card();
  }

  async _gopi() {
    await this.scene('vrindavan', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    const ga = this.actor('gopi_a', 'churn+0.8,0.6', { face: -1 });
    const gb = this.actor('gopi_b', 'courtyard+0.6,0.4', { face: -1 });
    const y = this.actor('yasoda', 'tulasi+-1,0.4', { face: 1 });
    let p = this.me('churn+-0.6,0.8');
    this.pose(p, 'churn');
    await this.cam('churn+1,0.2', 7.0, 0.01);
    await this.narrate("The herd has gone out at dawn and taken Kṛṣṇa with it. But the gopīs' minds have gone with Him too. So they do their work, and while they work, they sing - two of them at a time, verse answering verse.");
    await this.say(ga, '♪ Look - there He stands, His cheek leaning on His left arm, His eyebrows dancing, His fingers moving on the flute… ♪', 'bliss', { name: 'Gopī' });
    await this.say(gb, '♪ …and the wives of the Siddhas flying overhead forget where they were going, and lose their way in the sky. ♪', 'bliss', { name: 'Gopī' });
    const r = await this.play_game('tap', { title: 'Churn and sing', hint: 'Pull the churning rope with the rhythm of the song!', icon: 'item_butter', taps: 22, seconds: 9.0, sound: 'drum_dha' });
    this.pose(p, 'idle');
    this.item('butter', 1);
    const v = await this.ask(ga, '{name}, your verse! What is He doing now, in the forest?', [
      { text: 'Calling the cows by name with His flute.', aff: { cows: 1 } },
      { text: 'Wearing a crown of peacock feathers and red clay, like a wrestler.', aff: { sakha: 1 } },
      { text: "Resting His arm on a friend's shoulder, counting the cows on a string of beads.", prema: 1 },
    ]);
    await this.me_say(['♪ He calls the cows, and the bulls and deer stop chewing, ears raised, still as paintings. ♪', '♪ Feathers, leaves and red minerals - He dresses like a wrestler, and Balarāma laughs beside Him. ♪', '♪ Tulasī round His neck, one arm on a friend, counting His cows on a string of jewels… ♪'][v]);

    await this.scene('yamuna', { time: 'noon', music: 'vraja_day', mood: 'warm' });
    const g1 = this.actor('gopi_a', 'bank+1,0.8', { face: -1, state: 'carry' });
    const g2 = this.actor('gopi_c', 'bank+-1,1', { face: 1, state: 'carry' });
    p = this.me('bank+0,1.6');
    this.pose(p, 'carry');
    await this.cam('bank+0,0.6', 7.0, 0.01);
    await this.narrate('At noon they go down to the river with their water pots.');
    await this.say(g2, '♪ When His flute calls the herd, even the rivers stop. Their waves tremble, waiting for the wind to bring them the dust of His feet. ♪', 'bliss', { name: 'Gopī' });
    await this.say(g1, '♪ But they are like us - not lucky enough. Their waves just hold still and wait, arms full of lotuses. ♪', 'sad', { name: 'Gopī' });
    await this.narrate("And the river really is very still today. You try to remember the tune they're singing.");
    await this.play_game('echo', { title: "The river's song", rounds: 3, start_len: 3 });

    await this.scene('vrindavan', { time: 'afternoon', music: 'vraja_day', mood: 'gold' });
    const y2 = this.actor('yasoda', 'courtyard+-0.6,0', { face: 1, state: 'sit' });
    const g3 = this.actor('gopi_b', 'courtyard+1,0.4', { face: -1, state: 'sit' });
    const g4 = this.actor('gopi_a', 'courtyard+1.6,-0.4', { face: -1, state: 'sit' });
    p = this.me('courtyard+0.6,1.4');
    this.pose(p, 'sit');
    await this.cam('courtyard+0.5,0.4', 6.5, 0.01);
    await this.narrate("In the afternoon they sit in Yaśodā's courtyard stringing garlands, and sing to her about her own son.");
    await this.play_game('gather', { label: 'flower', icon: 'item_flower', count: 4, objective: 'Gather flowers for the evening garland', spots: ['tulasi+0.6,0.8', 'neighbour+1,1', 'twin_trees+-1,0.4', 'yard_left+0,1'] });
    await this.say(g3, "♪ Mother Yaśodā, your boy has learned new tunes nobody taught Him! When He plays them, even Brahmā and Śiva and Indra bow their heads and can't tell what they're feeling. ♪", 'bliss', { name: 'Gopī' });
    await this.say(g4, '♪ And a little cloud follows Him, rumbling softly, raining flowers on Him and holding its shade over Him like an umbrella for a friend. ♪', 'bliss', { name: 'Gopī' });
    this.emote(y2, 'love');
    const t = await this.ask(y2, "Is it true, {name}? Tell me something about Him I don't know.", [
      { text: 'The trees bloom when He passes, and weep honey.', aff: { forest: 1 }, reply: 'My Gopāla makes trees cry? …Of course He does. He makes me cry every day.', reply_expr: 'bliss' },
      { text: 'The black deer come and sit beside Him.', aff: { forest: 1 }, reply: "Deer! He'll bring one home one day, I know it.", reply_expr: 'laugh' },
      { text: "Wherever His feet touch, the ground stops hurting from the cows' hooves.", prema: 1, reply: 'His little feet… I worry about them on those paths all day.', reply_expr: 'sad' },
    ]);
    this.item('flower', 1);
  }

  async _gopa() {
    await this.scene('pasture', { time: 'morning', music: 'flute_call', mood: 'warm' });
    const k = this.actor('krsna', 'kadamba+1,0.6', { face: 1, state: 'flute' });
    const b = this.actor('balarama', 'kadamba+2.4,1.2', { face: -1 });
    const sb = this.actor('subala', 'kadamba+0,1.4', { face: 1 });
    const cows = [];
    for (let i = 0; i < 4; i++) {
      cows.push(this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `herd+${i * 2 - 3},${i % 2 * 2 - 1}`, { state: 'graze' }));
    }
    const p = this.me('meadow+1,1.8');
    await this.cam('meadow+-1,0.6', 9.0, 0.01);
    await this.narrate('All day in the forest, you see with your own eyes the things the gopīs back home are singing about.');
    await this.narrate('Kṛṣṇa leans His cheek on His left arm and plays. The bulls and cows and deer stop chewing, ears raised, still as figures in a painting.');
    for (const cw of cows) {
      this.pose(cw, 'idle');
      this.face(cw, k);
    }
    await this.say(sb, 'Look at them. Even Dhavalī has grass hanging out of her mouth.', 'laugh');
    const c = await this.ask(k, '{name}, I need a crown. Dress Me like a wrestler!', [
      { text: 'Peacock feathers and red clay.', aff: { sakha: 1 } },
      { text: 'Leaves and buds from the forest.', aff: { forest: 1 } },
    ]);
    this.fx('sparkle', k.head_position(), { amount: 16 });
    await this.narrate('At the river, the water stands still, trembling, as if waiting for the dust of His feet. A cloud slides over Him and rumbles softly, sprinkling tiny flowers of rain.');
    await this.narrate("In the afternoon He sits on a rock with one arm around Subala's shoulders, a tulasī garland on His chest, counting the cows on a string of jewel beads. The black deer come out of the forest and sit down beside Him.");
    await this.say(k, 'Help Me count, {name}. If one is missing, we go looking before sunset.', 'calm');
    await this.play_game('count', { animal: 'cow', total: 8, question: 'How many cows came past the rock?' });
    await this.say(k, 'All here. Good. Now - home.', 'happy');
  }

  async _evening() {
    await this.scene('vrindavan', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    const k = this.actor('krsna', 'gate+-1,0', { face: -1, state: 'flute' });
    this.actor('balarama', 'gate+0.2,0.9', { face: -1 });
    this.actor('sridama', 'gate+1.2,-0.4', { face: -1 });
    const ga = this.actor('gopi_a', 'yard_right+-0.6,-0.4', { face: 1 });
    const gb = this.actor('gopi_b', 'yard_right+-1.6,0.4', { face: 1 });
    const y = this.actor('yasoda', 'courtyard+1,0', { face: 1 });
    for (let i = 0; i < 3; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `pen_gate+${i * 2 - 2},${-1}`, { face: -1 });
    }
    const p = this.me(this.gopi() ? 'yard_right+1.4,0.8' : 'gate+-0.4,-0.9');
    await this.cam('yard_right+3,0', 9.0, 0.01);
    this.fx('dust', 'gate', { amount: 40 });
    this.sfx('cow_bell');
    await this.say(ga, "♪ Here He comes at day's end, the dust of the herd on His garland, tired and lovely, the cowherd boys singing His glories behind Him… ♪", 'bliss', { name: 'Gopī' });
    await this.say(gb, '♪ …His eyes a little sleepy, walking like a young elephant, golden earrings swinging - and the heat of the whole day just melts away. ♪', 'bliss', { name: 'Gopī' });
    if (!this.gopi()) {
      await this.think("They've been singing about us all day. About every single thing I saw.");
    }
    this.pose(k, 'idle');
    await this.walk(k, p.global_position.clone().add(V(1.0, 0, 0.3)));
    this.face(k, p);
    this.face(p, k);
    const c = await this.ask(k, this.g('{name}, you were with Me all day. Were the gopīs right about everything?', '{name}, I heard singing on the wind all day long. Was that you?'), [
      { text: this.g('Every word. Even the deer.', 'Every hour of it.'), prema: 1, reply: this.g("Then they saw it without even being there. That's love - it has better eyes than eyes.", "Then I wasn't really away at all, was I?"), reply_expr: 'calm' },
      { text: 'You should hear what they say about Your walk!', aff: { gopi: 1 }, reply: "My walk? What's wrong with My walk? …Wait, don't tell Me.", reply_expr: 'mischief' },
      { text: 'Here - a garland for the dust on Your neck.', cost: { flower: 1 }, prema: 1, aff: { gopi: 1 }, reply: 'Fresh flowers at sunset. Now I smell like Vṛndāvana again.', reply_expr: 'bliss' },
    ]);
    this.walk(y, k.global_position.clone().add(V(-1.0, 0, 0.4)));
    await this.say(y, 'Come, come - bath and supper! You smell like ten cows.', 'happy');
    await this.say(k, 'Eleven, Mother. I counted.', 'laugh');
    this.remember(this.g('All day in the forest I saw what the gopīs at home were singing about: the cows like paintings, the river holding still, the cloud like an umbrella.', 'All day we sang of Him, two verses at a time - churning, at the river, stringing garlands for His mother - until the dust of the herd rose on the evening road.'));
  }
}
