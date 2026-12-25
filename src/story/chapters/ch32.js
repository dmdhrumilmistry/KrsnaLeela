// src/story/chapters/ch32.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.32 - The reunion.
// Read: https://vedabase.io/en/library/sb/10/32/
import { Leela, V } from '../leela.js';

export const INFO = {
  remembrance: 'He came back smiling, and admitted He could never repay us - not in the whole lifetime of a god.',
};

export default class Ch32 extends Leela {
  async play() {
    await this.open_card('They are calling His name over the water. And then - He is standing there, smiling.');
    if (this.gopi()) {
      await this._gopi();
    } else {
      await this._gopa();
    }
    await this.close_card();
  }

  async _gopi() {
    await this.scene('rasa', { time: 'moonlit', music: 'flute_call', mood: 'moon' });
    const ga = this.actor('gopi_a', 'riverbank+-1.8,1.4', { face: 1, state: 'cry' });
    const gb = this.actor('gopi_b', 'riverbank+1.8,1.2', { face: -1, state: 'cry' });
    const gc = this.actor('gopi_c', 'riverbank+0.8,2.2', { face: -1, state: 'cry' });
    const gd_ = this.actor('gopi_a', 'riverbank+-0.8,2.4', { face: 1, state: 'cry', name: 'Gopī' });
    const p = this.me('riverbank+0,2.8');
    this.pose(p, 'cry');
    await this.cam('riverbank+0,1.6', 7.5, 0.01);
    const k = this.actor('krsna', 'riverbank+0,0.6', { face: 1, glow: true });
    k.set_alpha(0.0);
    await this.appear(k, 1.2);
    this.fx('sparkle', k.head_position(), { amount: 40 });
    this.sfx('chime');
    await this.narrate('He is standing among them, smiling - in yellow silk, with a garland, so beautiful He could bewilder Kāmadeva, the god of love himself.');
    for (const f of [ga, gb, gc, gd_, p]) {
      this.pose(f, 'idle');
    }
    await this.narrate('All the gopīs stand up at once, their eyes wide, like a body when its life comes back into it.');
    await this.narrate('Each one welcomes Him in her own way. One clasps His hand between her palms. One looks at His face without blinking, and cannot drink enough of it. One closes her eyes and holds Him inside her heart, like a yogī in meditation. And one bites her lip and frowns at Him, her eyes flashing - as if a look could punish Him.');
    const w = await this.ask('', 'And you?', [
      { text: 'Take His hand in both of yours.', aff: { gopi: 1 }, prema: 1 },
      { text: "Just look at Him. Don't blink. Don't ever blink.", prema: 2 },
      { text: 'Close your eyes and hold Him in your heart.', prema: 2 },
      { text: 'Frown and bite your lip. He deserves it.', aff: { gopi: 2 } },
    ]);
    this.set_flag('reunion_mood', w);
    if (w === 3) {
      this.expr(p, 'angry');
      await this.say(k, '(innocently) What? What did I do?', 'mischief');
      await this.say(gb, "As if you don't know!", 'angry');
    } else if (w === 0) {
      await this.walk(p, k.global_position.clone().add(V(0.6, 0, 0.6)));
      this.emote(k, 'love');
    } else {
      this.emote(p, 'love');
    }
    await this.narrate('Their sorrow is gone, the way the pain of the world falls away when one sits near a saint.');

    // The seat of shawls
    await this.say(ga, 'Here - make Him a seat. On the soft sand, by the water.', 'happy');
    await this.play_game('offer', { title: 'A seat for Him', need: 3, items: [
      { icon: 'heart', name: 'Your own shawl', good: true },
      { icon: 'item_flower', name: 'Kunda flowers', good: true },
      { icon: 'lotus', name: 'A cool lotus leaf', good: true },
      { icon: 'keep_stone', name: 'A sharp stone', good: false },
      { icon: 'keep_pot', name: 'A cracked pot', good: false },
    ] });
    this.pose(k, 'sit');
    for (const f of [ga, gb, gc, gd_]) {
      this.pose(f, 'sit');
    }
    this.pose(p, 'sit');
    await this.narrate('They spread their shawls on the sand and seat Him there, where the breeze carries the scent of kunda and mandāra blossoms. The autumn moon lights everything. They sit around Him, and for a while no one needs to say anything.');
    await this.narrate('But a little hurt is still left in their hearts. And so, smiling, with sidelong looks, they ask Him a riddle.');
    await this.say(gc, "Tell us, Kṛṣṇa. Some people love only those who love them. Some love even those who don't love them back. And some love nobody at all. Which are You?", 'mischief');
    await this.say(k, "Those who love only to get love back aren't friends - they're traders. Take away the profit, and they're gone.", 'calm');
    await this.say(k, 'Those who love even without being loved - like a mother, or a saint - they walk the true path of dharma.', 'calm');
    await this.say(k, 'And those who love no one - some are so full inside they need nothing; some are ungrateful; some are just jealous of those above them.', 'calm');
    await this.say(k, "But I am none of these. When someone loves Me, sometimes I don't answer right away - so their love grows and grows, the way a poor man who finds a treasure and then loses it can think of nothing else.", 'smile');
    await this.say(k, "You left everything for Me - your families, your good name, the rules of the world. I disappeared only so you would think of Me even more. Please don't be angry with your beloved.", 'calm');
    await this.say(k, "I can never repay you. Not in the whole lifetime of Brahmā. You broke chains no one else can break. Let your own goodness be your reward - because I can't give you anything equal to it.", 'bliss');
    this.fx('hearts', k.head_position(), { amount: 20 });
    const q = await this.ask(k, '{name}… are you still angry with Me?', [
      { text: 'I could never stay angry with You.', prema: 2, reply: "I know. That's what makes Me ashamed - and happy.", reply_expr: 'bliss' },
      { text: "A little. Don't ever do that again!", aff: { gopi: 1 }, prema: 1, reply: "I'll try. …I can't promise. Hide-and-seek is in My nature.", reply_expr: 'mischief' },
      { text: "You don't owe me anything. I just want to be near You.", prema: 2, reply: "And that is exactly why I'll always owe you.", reply_expr: 'calm' },
    ]);
    await this.quiz(k, 'Tell Me - why did I hide?', ['To punish you', 'So your love would grow even bigger', 'I got lost'], 1, "Yes. Never to punish. Only to make the longing so big there's room for nothing else.", 'No, no - never to punish! Only so your love would grow. …Though I did get a little lost once.');
    this.remember('He came back smiling and sat on our shawls. We asked who loves without being loved - and He said He could never repay us, not in the lifetime of Brahmā.');
  }

  async _gopa() {
    await this.scene('rasa', { time: 'moonlit', music: 'flute_call', mood: 'moon', vision: true });
    const k = this.actor('krsna', 'riverbank+3,1.2', { face: -1, glow: true });
    const p = this.me('right+-3,2.0');
    await this.cam('riverbank+4,1.6', 8.0, 0.01);
    await this.narrate('In your dream, you are walking along the riverbank. The singing has stopped. And there, a little way off, sitting on a rock with His feet in the water - Kṛṣṇa.');
    await this.walk(p, k.global_position.clone().add(V(1.4, 0, 0.6)));
    this.face(k, p);
    await this.say(k, '{name}! What are you doing in My dream? …Or am I in yours?', 'mischief');
    const c = await this.ask(k, '', [
      { text: 'Where did You go? Everyone was looking for You!', aff: { sakha: 1 }, reply: "I was never far. I was right there, listening. Hiding is how I find out how much I'm loved.", reply_expr: 'calm' },
      { text: 'I cleared Your path of thorns.', prema: 2, reply: 'I know. I felt it. Not one thorn tomorrow. Thank you, {sakha}.', reply_expr: 'bliss' },
      { text: "I'm just glad You're here.", prema: 1, reply: "So am I. Sit - the water's cool.", reply_expr: 'smile' },
    ]);
    this.pose(p, 'sit');
    this.pose(k, 'sit');
    await this.narrate('You sit beside Him with your feet in the river. Jasmine petals float down from the trees.');
    await this.play_game('catch', { title: 'Catch the jasmine', item: 'item_flower', count: 10, seconds: 10.0 });
    await this.say(k, "Here's a riddle for you. Some friends love you only if you love them back. Some love you even if you ignore them. And some love nobody. Which kind of friend am I?", 'mischief');
    const a = await this.ask(k, '', [
      { text: 'The kind who loves even when we forget You.', prema: 2, reply: "Hmm. Close. But actually I'm the kind who can never pay back what Vraja gives Me. I'm always in your debt.", reply_expr: 'calm' },
      { text: 'The kind who loves back - double!', aff: { sakha: 1 }, reply: "If only it were that easy! Vraja's love is so big I can never pay it back. Not in the whole lifetime of Brahmā.", reply_expr: 'smile' },
      { text: 'The kind who steals lunches.', aff: { sakha: 1 }, prema: 1, reply: "Ha! True. And you all let Me. That's why I'm in your debt forever.", reply_expr: 'laugh' },
    ]);
    await this.say(k, "Sometimes I don't come right away when I'm called. Not to hurt anyone - so the calling grows stronger. But I always come.", 'calm');
    await this.say(k, 'Now go back to sleep. The night is going to be very, very long - longer than you can imagine. And in the morning, the cows will want you.', 'smile');
    await this.narrate('He flicks river water at your face - and the dream dissolves into silver.');
    this.remember("I dreamed I found Kṛṣṇa on the riverbank with His feet in the water. He said He could never pay back Vraja's love, not in the whole lifetime of Brahmā.");
  }
}
