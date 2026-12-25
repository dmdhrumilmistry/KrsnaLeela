// src/story/vignettes/v_teams.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Kṛṣṇa's team against Balarāma's: the losers carry the winners. (Check the new players carefully!)
import Kit from './_kit.js';

export const META = { title: 'Pick a team', spot: 'sakhas', era: ['vrindavan'], from: 19, to: 39, repeat: false };

export default class VTeams extends Kit {
  async play() {
    const su = this.cast.subala;
    const b = this.cast.balarama;
    const k = this.krsna;
    await this.begin(su);
    await this.say(su, "Teams! Kṛṣṇa's side against Dādā's side, like at Bhāṇḍīra. Losers carry the winners to the big tree.", 'happy');
    await this.say(su, "And this time we check everybody's face before they join. No more strange cowherds who turn out to be demons.", 'worried');
    this.face(b, this.player);
    this.face(k, this.player);
    const c = await this.ask(su, 'Whose team are you on, {name}?', [
      { text: "Kṛṣṇa's team!", prema: 1 },
      { text: "Balarāma's team - somebody has to give Him a challenge.", aff: { sakha: 1 } },
    ]);
    const captain = c === 0 ? k : b;
    await this.say(captain, "Good! With {name} on our side we can't lose. Probably.", 'happy');
    await this.say(su, "First game: carry your partner across the yard without dropping them. Wobbling is allowed. Falling isn't!", 'mischief');
    this.pose(this.player, 'carry');
    const r = await this.play_game('hold', { title: 'Carry your partner', hint: 'Hold and release to keep your balance inside the golden band.', seconds: 12, difficulty: 0.4, icon: 'aff_sakha' });
    this.pose(this.player, 'idle');
    const won = r.score >= 0.5;
    if (won) {
      await this.say(captain, "We won! {name} didn't wobble once. Well - once.", 'happy');
      this.affinity('sakha', 1);
    } else {
      await this.say(captain, 'We lost! Never mind. Now we get to carry the winners, which is just as much fun if you think about it.', 'smile');
    }
    if (c === 1 && won) {
      await this.say(k, "Dādā's team won? Then I'll carry {name}. Climb up!", 'happy');
      await this.narrate('The Lord of Vṛndāvana carries you to the big tree on His back, puffing and laughing, and refuses to put you down until everyone has seen.');
      this.prema(1);
    }
    await this.ask(su, 'Same teams tomorrow?', [
      { text: 'Same teams!', aff: { sakha: 1 } },
      { text: 'Mix them up - everyone should get a turn with Kṛṣṇa.', prema: 1 },
    ]);
    await this.leave();
  }
}
