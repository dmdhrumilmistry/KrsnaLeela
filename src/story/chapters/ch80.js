// src/story/chapters/ch80.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.80 - Sudāmā visits Kṛṣṇa in Dvārakā.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A handful of flat rice tied in a ragged cloth, carried by someone too shy to ask for anything.',
};

export default class Ch80 extends Leela {
  async play() {
    await this.open_card("A poor brāhmaṇa stops at Nanda's door: he knew Kṛṣṇa at school, and he has a story that made even the cowherds weep.");
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let t = this.actor('brahmana', 'teller', { name: 'Pilgrim Śrutadatta', state: 'talk' });
    const nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    let yas = this.actor('yasoda', 'seat_l', { state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(t, 'Yaśodā-maiyā, you will want to hear this. A schoolmate of your Kṛṣṇa - Sudāmā - was the poorest brāhmaṇa in the land. He and his wife went hungry. Yet he was happy within, thinking of God.', 'smile');
    await this.say(yas, "Sudāmā? At Sāndīpani Muni's school in Avantī, where my boys studied? I remember Him telling the story of how He and a friend went to the forest for firewood, and the rain came.", 'bliss');
    await this.say(t, 'Yes! The very friend. One day his wife said: "Your friend is the King of Dvārakā. Go to him. Ask."', 'smile');
    const c = await this.ask(t, 'Would you go, {name}, if you were Sudāmā?', [
      { text: "Yes, but I'd bring a gift.", aff: { gopi: 1 }, prema: 1, reply: 'He thought the same: so four handfuls of flat rice were gathered from the neighbours.', reply_expr: 'smile' },
      { text: "I'd be too shy to ask.", aff: { elders: 1 }, reply: 'That was exactly his worry.', reply_expr: 'smile' },
      { text: "I'd go just to see my friend.", aff: { sakha: 1 }, prema: 1, reply: "That is the best reason of all, and that's why he went.", reply_expr: 'bliss' },
    ]);
    await this.say(t, 'His wife gathered four handfuls of flat rice - poha - from the neighbouring brāhmaṇas. She tied it in a torn piece of cloth, and he set out.', 'smile');
    const r = await this.play_game('gather', { label: 'handful of flat rice', icon: 'keep_rice', count: 4, objective: "Help Sudāmā's wife gather flat rice from the neighbours" });
    await this.scene('dvaraka', { time: 'morning', music: 'dvaraka', mood: 'gold', vision: true });
    const sud = this.actor('sudama', 'gate', { state: 'walk', name: 'Sudāmā' });
    await this.cam(sud, 8.0, 0.01);
    await this.narrate('Sudāmā walks through the gate of Dvārakā: golden palaces, lotus-filled pools, chariots, queens on balconies. His clothes are rags, and his bones show through his skin. People stare.');
    await this.walk(sud, 'palace+-2,1');
    await this.narrate('He is not sure which palace is whose. He walks the streets until he comes to the palace gate of Rukmiṇī, the principal queen. No one stops him: it is as if the guards were told.');
    await this.scene('hall', { time: 'noon', music: 'dvaraka', mood: 'gold', vision: true });
    const k = this.actor('krsna_prince', 'throne', { state: 'sit' });
    const rk = this.actor('rukmini', 'throne+1.4,0', { state: 'idle' });
    await this.cam(k, 7.0, 0.01);
    await this.narrate('On a couch, Kṛṣṇa sees His old friend at the door. At once He leaps up, runs to him, and embraces him - right in front of the queens.');
    const sud2 = this.actor('sudama', 'door', { name: 'Sudāmā', state: 'walk' });
    await this.walk(k, 'door+1,0.4', true);
    this.pose(k, 'hug');
    await this.say(k, 'Sudāmā! My friend! Come, come in!', 'happy');
    await this.narrate('He seats Sudāmā on His own couch. He washes his feet with His own hands. Rukmiṇī waves the fan. Kṛṣṇa sprinkles the water on His own head.');
    const d = await this.ask(k, '{name}, if your best friend arrived in rags, how would you welcome him?', [
      { text: 'Embrace him - rags and all.', aff: { sakha: 1 }, prema: 1, reply: "That is what a friend does. I thought you'd say so.", reply_expr: 'happy' },
      { text: 'Give him food first.', aff: { elders: 1 }, reply: 'Good thinking. Sudāmā had not eaten for days.', reply_expr: 'smile' },
      { text: 'Wash his tired feet.', aff: { gopi: 1 }, reply: 'Yes - and I did exactly that.', reply_expr: 'smile' },
    ]);
    await this.say(k, 'Do you remember, friend? We went to gather firewood in the forest. A storm came, and the night was black, and we held each other all night until the teacher came.', 'smile');
    await this.say(sud2, 'I remember. And you were so kind.', 'cry');
    await this.say(k, 'And did you bring me something from home? Anything, even a leaf or fruit, I shall accept with love.', 'mischief');
    await this.narrate('Sudāmā is ashamed. He hides the little bundle of flat rice behind his back.');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    t = this.actor('brahmana', 'teller', { name: 'Pilgrim Śrutadatta', state: 'talk' });
    yas = this.actor('yasoda', 'seat_l', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.quiz(t, 'What did Sudāmā carry for Kṛṣṇa?', ['A handful of flat rice', 'Gold coins', 'A flute', 'A painted pot'], 0, "Flat rice - poor man's fare, rich man's feast.", 'Flat rice, {name}. He had nothing else.');
    await this.say(yas, 'My son would take that rice from my hand like a feast. I know my boy.', 'bliss');
    await this.say(t, 'Hush - wait until you hear what happens next. Come tomorrow evening.', 'mischief');
    this.remember('A brāhmaṇa told how poor Sudāmā walked to Dvārakā and Kṛṣṇa ran to embrace him. I helped gather the flat rice.');
    await this.close_card();
  }
}
