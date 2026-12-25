// src/story/vignettes/m_krsna_city.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Just before He goes into the city, Kṛṣṇa gives you a job.
import Kit from './_kit.js';

export const META = {
  title: 'Before He enters the city',
  spot: 'krsna',
  era: ['mathura'],
  from: 41,
  to: 41,
  repeat: false,
};

export default class MKrsnaCity extends Kit {
  async play() {
    const k = this.krsna;
    await this.begin(k);
    await this.say(k, '{name}! Dādā and I are going to see the city. The gates, the gardens, the shops - everything!', 'happy');
    await this.say(k, "But somebody has to stay with Bābā. He gets nervous among so many strangers, and he won't say so.", 'calm');
    const c = await this.ask(k, 'Will you stay with him for Me?', [
      { text: "I'll stay. I won't leave his side.", aff: { elders: 1 }, prema: 1, reply: 'Thank you. Now I can look at the city with a light heart.', reply_expr: 'smile' },
      { text: "Can't I come with You?", aff: { sakha: 1 }, reply: 'Next time. Today the city has to meet Me first. It might not be ready for both of us.', reply_expr: 'mischief' },
    ]);
    await this.quiz(k, 'Before I go - what do you do if a city man is rude to the cows?', ['Smile, and keep walking with them', 'Throw a mango at him', 'Moo at him very loudly'], 0, "Smile and keep walking. A cowherd doesn't need to win arguments. Cows are already the winners.", 'Ha! Tempting. But no - smile and keep walking. The cows are already the winners.');
    await this.say(k, "If you hear a loud crack from the palace later today… don't worry. It'll only be a bow.", 'mischief');
    await this.think('A bow? What bow?');
    await this.leave();
  }
}
