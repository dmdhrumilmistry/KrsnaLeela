// src/story/chapters/ch88.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.88 - Śiva and Vṛkāsura.
import { Leela } from '../leela.js';

export const INFO = {
  remembrance: 'A demon who tried to burn others found, in the end, only his own hand on his own head.',
};

export default class Ch88 extends Leela {
  async play() {
    await this.open_card('Garga Muni answers a riddle: why do worshippers of Śiva often become rich, and worshippers of Viṣṇu often poor?');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    let gm = this.actor('garga', 'teller', { name: 'Garga Muni', state: 'talk' });
    let nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    let sri = this.actor('sridama', 'seat_l', { state: 'sit' });
    let p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.say(gm, 'Nanda, I came to your house once, to name your sons. Tonight I bring a riddle. Why is it that those who worship Śiva have wealth, and those who worship Viṣṇu - Kṛṣṇa - often have little?', 'smile');
    const c = await this.ask(gm, 'What do you think, {name}?', [
      { text: 'Because Śiva gives easily to those who ask for things.', aff: { elders: 1 }, prema: 1, reply: 'Yes. Śiva is quickly pleased, and gives what is asked.', reply_expr: 'happy' },
      { text: 'Because Kṛṣṇa takes things away.', aff: { sakha: 1 }, reply: "Sometimes He does, to give something better. But that's not the reason.", reply_expr: 'smile' },
      { text: "It's just luck.", aff: { forest: 1 }, reply: "Not luck: it's what people ask for.", reply_expr: 'smile' },
    ]);
    await this.say(gm, "Now a story that proves it. Vṛkāsura, a demon, met the sage Nārada. 'Which god is easiest to please?' he asked. 'Śiva,' said Nārada, 'though he might regret it.'", 'mischief');
    await this.scene('forest', { time: 'dusk', music: 'danger', mood: 'violet', vision: true, seed: 11 });
    const sv = this.actor('siva', 'cave', { name: 'Śiva', state: 'sit', glow: true });
    const vr = this.actor('arista', 'clearing+3,0', { name: 'Vṛkāsura', scale: 1.6, state: 'idle' });
    await this.cam('clearing', 9.0, 0.01);
    await this.narrate('The demon sat before the sacred fire at Kedāra, offering pieces of his own flesh. For seven days no god appeared, and then he raised a hatchet to behead himself. Śiva, quickly pleased, rose from the fire, caught his arms, and offered any boon. Vṛkāsura grinned.');
    await this.say(vr, "Give me this boon: whoever's head I touch with my hand shall be burned to ashes.", 'angry');
    await this.say(sv, '…So be it.', 'worried');
    await this.narrate("Instantly the demon turns. 'Let me test it on you, Great Lord!' He chases Śiva over the hills, with his hand outstretched. Śiva runs. East, west, up to the heavens, down into the sea.");
    const r = await this.play_game('dodge', { hazard: 'embers', seconds: 9.0, density: 0.5 });
    await this.narrate("Śiva flees to the farthest corners of the universe and at last reaches Vaikuṇṭha, where Viṣṇu sees his danger and takes the form of a young brāhmaṇa boy, radiant, calm, with a tuft of hair and a sacred thread. He walks right into the demon's path.");
    const k = this.actor('krsna_prince', 'clearing+-2,0', { name: 'A young brahmacārī', state: 'walk' });
    await this.say(k, 'Welcome, friend. You look tired. Why do you run so?', 'smile');
    await this.say(vr, 'I have a boon from Śiva: anything I touch on the head burns!', 'angry');
    const d = await this.ask(k, 'Do you believe him, {name}?', [
      { text: 'No - a boon like that is nonsense.', aff: { elders: 1 }, prema: 1, reply: 'Wise! Śiva is known for sleeping on a mountain and wearing ashes, not for tricks.', reply_expr: 'mischief' },
      { text: "Yes, I think he's telling the truth.", aff: { gopi: 1 }, reply: "Then you're kinder than the demon deserves.", reply_expr: 'smile' },
      { text: 'Test it on yourself first!', aff: { sakha: 1 }, prema: 1, reply: "Exactly what I'm about to say!", reply_expr: 'laugh' },
    ]);
    await this.say(k, 'You are a fine fellow, but Śiva was once cursed by Dakṣa - his word is not to be trusted. Prove it. Touch your own head - if nothing happens, I will believe you.', 'mischief');
    await this.narrate('The demon, worn out from the chase and eager to win, is for once without thought. He lays his palm on his own head. A flash. Ashes, and a long, shocked silence. Śiva watches from afar, and the gods in the sky shower flowers.');
    await this.liberate(vr);
    this.flower_rain(3.0);
    await this.say(k, 'Śiva, you are safe. A boon given without thought is a spear that points back.', 'smile');
    await this.scene('firelight', { time: 'night', music: 'story', mood: 'fire' });
    gm = this.actor('garga', 'teller', { name: 'Garga Muni', state: 'talk' });
    nanda = this.actor('gopa_elder', 'seat_r', { state: 'sit' });
    sri = this.actor('sridama', 'seat_l', { state: 'sit' });
    p = this.me('seat_front');
    this.pose(p, 'sit');
    await this.cam('fire', 8.0, 0.01);
    await this.quiz(gm, "How was Vṛkāsura's own boon turned against him?", ['Kṛṣṇa tricked him into touching his own head', 'Śiva took it back', 'He forgot it', 'A river washed it away'], 0, 'A clever trick, and no weapons.', 'Kṛṣṇa tricked him into touching his own head, {name}.');
    await this.say(gm, 'So: Śiva gives what you ask. Kṛṣṇa gives Himself. Many ask for wealth, and receive it. Some ask only for Him, and may seem poor - but they are the richest.', 'smile');
    await this.say(nanda, 'Then our Vraja is poor only in coins, and rich in everything else.', 'bliss');
    this.remember("Garga Muni told how a demon tried the boon of burning heads and found his own. Kṛṣṇa's trick: ask him to prove it on himself.");
    await this.close_card();
  }
}
