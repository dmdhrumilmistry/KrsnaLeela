// src/story/chapters/ch90.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.90 - Summary of Lord Kṛṣṇa's glories.
import { Leela, Game } from '../leela.js';

export const INFO = {
  remembrance: 'Śukadeva closed the canto with the same words with which Vraja begins each morning: He is victorious.',
};

export default class Ch90 extends Leela {
  async play() {
    await this.open_card('The last evening of the telling. Every voice in Vraja rises together - and the story comes home.');
    await this.scene('dvaraka', { time: 'dusk', music: 'dvaraka', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'palace', { state: 'idle' });
    const rk = this.actor('rukmini', 'palace+-2,0.4', { state: 'idle' });
    const sb = this.actor('satyabhama', 'palace+2,0.4', { state: 'idle' });
    await this.cam('palace', 8.0, 0.01);
    await this.narrate('In Dvārakā the sun sets over the sea. Kṛṣṇa lives there with His more than sixteen thousand queens and a houseful of sons and daughters - about ten sons for each queen, it is said. Every one of them is as beautiful as their Father.');
    await this.narrate('The Yadus protected by His arms live without fear. Even the gods in heaven envy those who live in that city. He is the husband of many queens, and yet the Lord of all hearts.');
    await this.say(k, 'Remember, dear ones: all this is a play. It is My joy to share it with those who love Me.', 'smile');
    await this.scene('gokula', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    const nanda = this.actor('nanda', 'courtyard+-1.6,0', { state: 'sit' });
    const yas = this.actor('yasoda', 'courtyard+0.2,0.4', { state: 'sit' });
    const roh = this.actor('rohini', 'courtyard+1.8,0', { state: 'sit' });
    const sri = this.actor('sridama', 'yard_left', { state: 'sit' });
    const ga = this.actor('gopi_a', 'yard_right', { state: 'sit' });
    const gb = this.actor('gopi_b', 'yard_right+1.4,0.8', { state: 'sit' });
    this.actor('cow', 'cowshed+-1,1.6', { state: 'graze' });
    this.actor('calf', 'cowshed+1,1.8', { state: 'graze' });
    const p = this.me('courtyard+-0.4,1.8');
    this.pose(p, 'sit');
    await this.cam('courtyard', 9.0, 0.01);
    await this.narrate('The whole village has gathered under the evening sky: the elders, the mothers, the cowherd boys, the gopīs, the cows resting in the yard. A lamp has been lit by the tulasī plant. For some reason no one wants to go home, and no one is saying why.');
    await this.say(nanda, 'So. We have heard all of it now. Kṛṣṇa the king, Kṛṣṇa the husband, Kṛṣṇa the friend of the poor, Kṛṣṇa the slayer of the proud.', 'calm');
    await this.say(yas, 'And still my Gopāla, who ties His shoes crooked and eats butter with both hands.', 'bliss');
    const c = await this.ask(nanda, "Tell me, {name}: of all you've heard and seen, which Kṛṣṇa is truest to you?", [
      { text: 'The cowherd boy of Vraja.', aff: { sakha: 1 }, prema: 1, flag: 'fav_cowherd', reply: 'Of course. For us there is no other.', reply_expr: 'bliss' },
      { text: 'The protector of those who call Him.', aff: { elders: 1 }, prema: 1, flag: 'fav_protector', reply: 'That, too. He has never failed anyone who called.', reply_expr: 'smile' },
      { text: 'All of them, because they are one.', aff: { gopi: 1 }, prema: 1, flag: 'fav_all', reply: 'You have the heart of a sage, child.', reply_expr: 'bliss' },
    ]);
    const ok = await this.quiz(sri, "Śrīdāmā's game: who can say His name the most ways? How many names do we call Him by in Vraja?", ['Kṛṣṇa, Govinda, Gopāla, Dāmodara…', 'Only Kṛṣṇa', 'Only Gopāla', 'None; we just whistle'], 0, 'Yes! He has as many names as there are loving ones to call Him.', 'Ha - many! Kṛṣṇa, Govinda, Gopāla, Dāmodara, Mādhava. And we whistle too.');
    const r = await this.play_game('tap', { title: 'Together, call His name', hint: 'Tap along as all Vraja sings.', icon: 'flute', taps: 20, seconds: 10.0, sound: 'kartal' });
    this.music('kirtan');
    await this.narrate('Someone starts the song. It is a simple song, the one the grandmothers sing while they churn. One by one the others join: Nanda in his deep voice, Yaśodā, the gopīs, the boys clapping. Even the cows lift their heads.');
    this.flower_rain(4.0);
    await this.say(roh, 'Sukadeva told it to Parīkṣit, and it has come down to us. But we knew it all before the telling. It was in the place, in the dust, in the sky.', 'bliss');
    await this.say(ga, 'He is victorious. Everywhere, always. May this tale be victorious, and may it be heard by everyone who wants to remember.', 'bliss');
    const d = await this.ask(yas, "{name}, my dear, do you know why Kṛṣṇa's story never really ends?", [
      { text: 'Because He is always with us.', aff: { gopi: 1 }, prema: 1, reply: 'Yes. As space in a pot.', reply_expr: 'bliss' },
      { text: 'Because we keep telling it.', aff: { elders: 1 }, prema: 1, reply: 'Yes. Telling is a kind of loving.', reply_expr: 'smile' },
      { text: 'Because it is not done: tomorrow is another day.', aff: { sakha: 1 }, prema: 1, reply: 'A cowherd answer. Quite right.', reply_expr: 'laugh' },
    ]);
    if (Game.keepsakes.length > 0) {
      await this.narrate(`You think of the things you carry: you hold ${Game.keepsakes.length} small keepsakes from Vraja and from the road, each a thread of the same cloth.`);
    }
    this.set_flag('canto_complete');
    await this.narrate("Śukadeva Gosvāmī ends the tenth canto with a blessing. Whoever hears or speaks these glories of Kṛṣṇa, with faith, will find the Lord's shelter and the fearlessness that is His gift. And so the tale is closed: but in Vraja, evening has just begun.");
    this.remember('On the last evening all of Vraja sat together and told the whole story. We sang His name, and I learned that this tale does not end: it is simply told again.');
    await this.close_card();
  }
}
