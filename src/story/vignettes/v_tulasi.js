// src/story/vignettes/v_tulasi.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Watering Tulasī-devī in the courtyard, and a moment of quiet.
import Kit from './_kit.js';

export const META = { title: 'Tend the tulasī', spot: 'forest', era: ['vrindavan'], from: 11, to: 39, repeat: false };

export default class VTulasi extends Kit {
  async play() {
    await this.begin(null);
    await this.walk(this.player, 'tulasi+0.9,0.8');
    this.face(this.player, 'tulasi');
    await this.cam('tulasi', 5.5, 0.8);
    await this.narrate('In the middle of the courtyard, on her painted altar, grows the tulasī plant - Tulasī-devī, the forest goddess everyone in Vraja loves.');
    const y = this.cast.yasoda;
    await this.say(y, '{name}, will you water her for me today? Gently - from the side, not on her leaves.', 'smile');
    const r = await this.play_game('hold', { title: 'Water the tulasī', hint: 'Hold to pour, release to stop - a slow, steady trickle inside the golden band.', seconds: 10, difficulty: 0.25, icon: 'aff_forest' });
    if (r.score >= 0.5) {
      await this.narrate('The earth drinks it all, darkening slowly. Her leaves seem to lift a little.');
      this.affinity('forest', 1);
    } else {
      await this.narrate("A bit too much - it spills over the altar. You mop it up with your sleeve. Tulasī doesn't mind.");
    }
    const c = await this.ask('', 'Walking around the tulasī is a kind of prayer. What will you do?', [
      { text: 'Walk around her three times, clockwise.', aff: { elders: 1 } },
      { text: 'Ask her to keep Kṛṣṇa safe in the forest today.', prema: 1 },
      { text: "Pick off a dry leaf, and tell her she's beautiful.", aff: { forest: 1 } },
    ]);
    this.pose(this.player, 'pray');
    await this.wait(0.8);
    this.pose(this.player, 'idle');
    await this.quiz(y, 'Tulasī leaves are offered to whom?', ['Lord Nārāyaṇa - Viṣṇu', 'The cows', 'Indra, king of the heavens'], 0, 'Yes. Nārāyaṇa loves nothing more than a single tulasī leaf offered with love.', 'To Lord Nārāyaṇa, child - He loves one tulasī leaf more than a mountain of jewels.');
    if (c === 1) {
      await this.say(y, "That's exactly what I ask her every morning. Two voices are better than one.", 'bliss');
    }
    await this.leave();
  }
}
