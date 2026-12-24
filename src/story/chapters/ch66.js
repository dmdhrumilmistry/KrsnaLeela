// src/story/chapters/ch66.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.66 - Pauṇḍraka, the false Vāsudeva.
import { Leela, C } from '../leela.js';

export const INFO = {
  remembrance: 'Someone wore a costume and called himself Kṛṣṇa. Vraja only laughed: the real one has butter on His fingers.',
};

export default class Ch66 extends Leela {
  async play() {
    await this.open_card('A traveller at the evening fire: a king in the east has put on a costume and says, "I am Kṛṣṇa."');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let t = this.actor('brahmana', 'teller', { name: 'Pilgrim Vāmana', state: 'talk' });
    let nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    const s1 = this.actor('sridama', 'seat_l', { state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.narrate('The cows are in, the lamps are low, and a pilgrim from the holy city Kāśī has been given a blanket and a bowl of warm milk. Everyone wants news of Dvārakā.');
    await this.say(t, 'I have walked a long way, children, and I bring you a funny story and a serious one. First the funny: near Kāśī there is a king called Pauṇḍraka, ruler of Karūṣa.', 'smile');
    await this.say(t, 'His friends flatter him all day long: "You are the true Vāsudeva! The other one is a fraud!" He sent a messenger to Dvārakā with a very bold demand.', 'mischief');
    const c = await this.ask(t, 'What do you think he demanded of Kṛṣṇa?', [
      { text: 'That Kṛṣṇa give up His conch and disc.', aff: { sakha: 1 }, reply: 'Close! Also: that Kṛṣṇa drop the name Vāsudeva and come and surrender to him, or else fight.', reply_expr: 'smile' },
      { text: 'That Kṛṣṇa share His butter.', aff: { forest: 1 }, reply: 'Ha! No butter, I am afraid. Something sillier.', reply_expr: 'laugh' },
      { text: 'That Kṛṣṇa fight him in a wrestling match.', aff: { elders: 1 }, reply: 'Not quite; but a fight was coming.', reply_expr: 'smile' },
    ]);
    await this.say(t, 'The messenger delivered it in the assembly in Dvārakā. Ugrasena and the whole assembly burst out laughing.', 'happy');
    await this.time('night', 0.1);
    await this.scene('hall', { time: 'noon', music: 'dvaraka', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'throne', { state: 'sit', face: 'front' });
    const m = this.actor('soldier', 'before_throne+-1,0.5', { name: "Pauṇḍraka's messenger", state: 'bow' });
    this.actor('king', 'left', { state: 'idle' });
    this.actor('balarama_prince', 'right', { state: 'idle' });
    await this.cam(k, 7.0, 0.01);
    await this.narrate('Kṛṣṇa listens to the whole message, smiling. Then He answers in a calm voice.');
    await this.say(k, 'Tell your king: I will give up my disc and my symbols - by throwing them at him. He will lie on the field for the dogs.', 'mischief');
    await this.narrate('He mounts His chariot with its banner of Garuḍa and rides to Kāśī. King Pauṇḍraka marches out with two divisions, and his friend the king of Kāśī follows with three - and what a sight.');
    await this.scene('battlefield', { time: 'afternoon', music: 'battle', mood: 'gold', vision: true });
    const f = this.actor('king', 'center+2,0', { name: 'Pauṇḍraka', scale: 1.3 });
    const kk = this.actor('krsna_prince', 'center+-3,0', { face: f });
    await this.say(f, 'Behold! Two extra arms made of gold, a painted conch, a painted disc, a garland of forest flowers - I am Vāsudeva!', 'angry');
    await this.say(kk, 'Pauṇḍraka, you ask for My name, My disc, My conch. Here are My weapons.', 'calm');
    await this.narrate("Kṛṣṇa's disc Sudarśana spins out like a ring of sunrise. After Kṛṣṇa shatters his chariot with arrows, it cuts off the king's head, and Pauṇḍraka falls - thinking only of Kṛṣṇa as he does, for the first time truly.");
    this.flash(C(1, 0.95, 0.8));
    await this.liberate(f);
    await this.narrate("Kṛṣṇa's arrows also cut off the Kāśī king's head, which landed inside his own city. The king's son Sudakṣiṇa vowed revenge, worshipped Śiva, and was told to perform a fire rite against Kṛṣṇa. A fiery being with a trident rose from the flames and ran towards Dvārakā.");
    await this.scene('dvaraka', { time: 'dusk', music: 'danger', mood: 'fire', vision: true });
    const fr = this.actor('arista', 'center+3,0', { scale: 1.6 });
    const kd = this.actor('krsna_prince', 'palace', { face: fr });
    await this.narrate('In Dvārakā people ran to Kṛṣṇa: "Fire is coming!" He was playing dice, and only smiled, like someone who has seen a very small candle. He sent the Sudarśana disc, which drove the fire-being back to Vārāṇasī, where it burned Sudakṣiṇa and his priests and then the whole city.');
    await this.liberate(fr);
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    t = this.actor('brahmana', 'teller', { name: 'Pilgrim Vāmana', state: 'talk' });
    nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(nanda, 'A man put on extra arms and called himself Kṛṣṇa? Our Kṛṣṇa has two arms - and one of them is usually in the butter pot.', 'happy');
    const q = await this.ask(t, 'Little one, how would YOU know the real Kṛṣṇa from a fake?', [
      { text: 'He has a flute and a peacock feather.', aff: { forest: 1 }, prema: 1, reply: 'A fine sign.', reply_expr: 'smile' },
      { text: 'He looks at you and you feel loved.', aff: { gopi: 1 }, prema: 1, reply: 'No costume can do that, child. You said it well.', reply_expr: 'bliss' },
      { text: 'He would never ask anyone to give up His name.', aff: { elders: 1 }, reply: 'Humble, yes. Costume-wearers are always loud.', reply_expr: 'smile' },
    ]);
    const ok = await this.quiz(t, 'One more: how many people had to be afraid of the fire being in Dvārakā?', ['Everyone ran', 'Only the cows', 'Nobody could be afraid, they were sure of Kṛṣṇa', 'Just Balarāma'], 0, "Yes, at first all ran, until Kṛṣṇa's disc turned the fire back.", "Everyone ran, truly. Even brave people run from fire. Then Kṛṣṇa's disc turned it back.");
    await this.say(nanda, 'Tell us, pilgrim… does He still wear His peacock feather?', 'worried');
    await this.say(t, 'He wears a crown, dear Nanda. But on a quiet night, they say, He turns His face toward the north and says one word: Vraja.', 'smile');
    this.remember('A king near Kāśī put on a costume and called himself Kṛṣṇa. Nanda laughed and said our Kṛṣṇa has only two arms and a butter pot.');
    await this.close_card();
  }
}
