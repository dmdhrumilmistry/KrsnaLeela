// src/story/vignettes/v_flute_gift.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa teaches you a tune on His flute - and, if your friendship is ripe, cuts you one of your own.
import Kit from './_kit.js';

export const META = { title: 'Learn the flute', spot: 'krsna', era: ['vrindavan'], from: 16, to: 39, repeat: true };

export default class VFluteGift extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    this.pose(k, 'flute');
    this.fx('notes', k.head_position(), { once: true });
    await this.narrate('Kṛṣṇa is leaning against the courtyard post with His flute at His lips, playing a little tune that makes the calves look up from the grass.');
    this.pose(k, 'idle');
    await this.say(k, "{name}! Want to learn? It's easy. I play, you play it back. Just four notes - the cows' names, really.", 'smile');
    const r = await this.play_game('echo', { title: "Echo Kṛṣṇa's tune", rounds: 4, start_len: 3 });
    if ((r.score ?? 1.0) >= 0.7) {
      await this.say(k, "Listen to you! The calves came running. That's how I know a tune is right.", 'happy');
      this.affinity('cows', 1);
    } else {
      await this.say(k, 'Hm, that last bit sounded like a frog being polite. Good frogs, though!', 'mischief');
    }
    await this.quiz(k, "Tell me - what's the secret of a flute?", ['It has to be empty inside', 'It has to be made of gold', 'It has to be very long'], 0, "Empty! Nothing inside it but My breath. That's why it sings so well.", "No - it has to be empty. Nothing inside but My breath. That's the whole secret.");
    if (this.has_keep('flute')) {
      await this.say(k, 'Have you been practising on yours? Play Me something tomorrow. Even if it squeaks.', 'smile');
    } else if (this.earned(['sakha', 'cows'], 9)) {
      await this.say(k, 'Wait here.', 'mischief');
      await this.walk(k, 'twin_trees+-1.6,-1.0', true);
      await this.narrate('He disappears among the bamboo at the edge of the yard. You hear a snap, and some careful whittling, and some tuneless tootling.');
      await this.wait(0.8);
      await this.walk(k, this.near(this.player, -1.0, 0.1));
      this.face(k, this.player);
      await this.say(k, 'For you. I cut it Myself. The holes are a little crooked, but so is My smile when I play.', 'happy');
      this.keepsake('flute');
      this.remember('Kṛṣṇa cut a flute for me from the bamboo at the edge of the yard. It mostly squeaks. I will keep it forever.');
      this.prema(1);
      await this.ask(k, 'Go on - blow!', [
        { text: '(Blow gently.) A small, sweet note.', prema: 1, reply: 'There it is! Your first note. The flute will remember it.', reply_expr: 'bliss' },
        { text: '(Blow hard.) A tremendous squeak.', aff: { sakha: 1 }, reply: 'Ha ha! The peacocks thought you were a peacock!', reply_expr: 'happy' },
      ]);
    } else {
      await this.say(k, "Keep coming to the pasture with Me. When the bamboo is ready - and you're ready - I'll cut you a flute of your own.", 'smile');
    }
    await this.leave();
  }
}
