// "A day in Vraja", played between chapters. You wake in the village and
// choose whom to spend the morning and the afternoon with; each visit is a
// small vignette full of decisions, Kṛṣṇa's questions, games and chores.
// Your choices shape your bonds, and sometimes how later chapters greet you.

import { Leela, Game } from './leela.js';
import { eligibleVignettes, vignetteMeta, title } from './catalog.js';

// Who can be visited in each era: spot -> [rig, mark, label, state]
export const RESIDENTS = {
  gokula: { yasoda: ['yasoda', 'churn', 'Help Mother Yaśodā', 'churn'], krsna: ['krsna_baby', 'courtyard', 'Play with baby Kṛṣṇa', 'crawl'],
    sakhas: ['sridama', 'yard_right', 'Play with Śrīdāmā', 'idle'], gopis: ['gopi_a', 'neighbour', 'Visit the gopīs', 'carry'],
    elders: ['nanda', 'door', 'Sit with Nanda Bābā', 'idle'], cows: ['cow', 'cowshed', 'Tend the cows', 'graze'] },
  vrindavan: { krsna: ['krsna', 'courtyard+1,1', 'Go to Kṛṣṇa', 'idle'], yasoda: ['yasoda', 'churn', 'Help Mother Yaśodā', 'churn'],
    sakhas: ['subala', 'yard_right', 'Join the cowherd boys', 'idle'], gopis: ['gopi_b', 'neighbour', 'Visit the gopīs', 'carry'],
    elders: ['nanda', 'door', 'Sit with Nanda Bābā', 'idle'], cows: ['cow', 'cowshed', 'Tend the cows', 'graze'],
    forest: ['peacock', 'twin_trees', 'Wander toward the forest', 'idle'] },
  mathura: { elders: ['nanda', 'street', 'Sit with Nanda Bābā', 'idle'], sakhas: ['sridama', 'left', 'Walk with Śrīdāmā', 'idle'],
    krsna: ['krsna', 'palace+0,2', 'Look for Kṛṣṇa', 'idle'] },
  uddhava: { yasoda: ['yasoda', 'door', 'Sit with Mother Yaśodā', 'sit'], gopis: ['gopi_a', 'neighbour', 'Go to the gopīs', 'idle'],
    sakhas: ['sridama', 'yard_right', 'Find your friends', 'idle'], cows: ['cow', 'cowshed', 'Tend the cows', 'graze'] },
  viraha: { yasoda: ['yasoda', 'door', 'Sit with Mother Yaśodā', 'sit'], gopis: ['gopi_a', 'neighbour', 'Go to the gopīs', 'idle'],
    sakhas: ['sridama', 'yard_right', 'Find your friends', 'idle'], cows: ['cow', 'cowshed', 'Tend the cows', 'graze'],
    forest: ['peacock', 'twin_trees', 'Walk to the Yamunā', 'idle'], elders: ['nanda', 'courtyard', 'Sit with Nanda Bābā', 'sit'] },
  kurukshetra: { krsna: ['krsna_prince', 'yadu_camp', 'Go to Kṛṣṇa', 'idle'], yasoda: ['yasoda', 'camp', 'Stay by Mother Yaśodā', 'idle'],
    gopis: ['gopi_a', 'pond', 'Walk with the gopīs', 'idle'], elders: ['nanda', 'camp+2,0', 'Sit with Nanda Bābā', 'sit'] },
  remembrance: { yasoda: ['yasoda', 'door', 'Sit with Mother Yaśodā', 'sit'], gopis: ['gopi_a', 'neighbour', 'Go to the gopīs', 'idle'],
    sakhas: ['sridama', 'yard_right', 'Find your friends', 'idle'], cows: ['cow', 'cowshed', 'Tend the cows', 'graze'],
    forest: ['peacock', 'twin_trees', 'Walk to the Yamunā', 'idle'] },
};

export class Interlude extends Leela {
  constructor(force = '') {
    super();
    this.force = force;
  }

  async play() {
    let era = Game.era(this.chapter);
    if (!RESIDENTS[era]) era = 'vrindavan';
    const loc = { gokula: 'gokula', mathura: 'mathura', kurukshetra: 'kurukshetra' }[era] ?? 'vrindavan';
    const sad = era === 'uddhava' || era === 'viraha';
    await this.scene(loc, { time: 'morning', music: sad ? 'separation' : Game.day % 2 === 0 ? 'vraja_morning' : 'vraja_day', mood: sad ? 'sorrow' : 'warm' });
    this.ui.setTag(`Day ${Game.day}`);
    const who = {};
    for (const [spot, r] of Object.entries(RESIDENTS[era])) {
      const f = this.actor(r[0], r[1], { state: r[3] });
      this.face(f, 'center');
      who[spot] = f;
    }
    // Balarāma is always near his brother in Vṛndāvana, and the calves near the cows.
    if (era === 'vrindavan') {
      this.face(this.actor('balarama', 'courtyard+2.4,1.4'), 'center');
      this.actor('sridama', 'yard_right+1.4,0.6');
      this.actor('calf', 'cowshed+-1.5,1.2', { state: 'graze' });
    }
    if (!this.krsna && who.krsna) this.krsna = who.krsna;
    this.ambient(era);
    this.face(this.me('front+0,-1.5'), 'center');
    await this.cam('center', 11, 0.01);
    await this.caption(this.morningLine(era));

    const pool = this.force ? [this.force] : await eligibleVignettes(this.chapter, era, Game.seen_vignettes);
    const done = [];
    for (let visit = 0; visit < 2; visit++) {
      const bySpot = {};
      for (const name of pool) {
        if (done.includes(name)) continue;
        const m = await vignetteMeta(name);
        if (who[m.spot] && !bySpot[m.spot]) bySpot[m.spot] = name;
      }
      if (!Object.keys(bySpot).length) {
        if (this.force) console.error(`Interlude: vignette ${this.force} has no resident for its spot in era ${era}`);
        break;
      }
      const options = {};
      for (const [spot, name] of Object.entries(bySpot)) {
        const m = await vignetteMeta(name);
        options[spot] = { at: who[spot], label: m.title ?? RESIDENTS[era][spot][2], icon: 'talk', radius: 2.2 };
      }
      const spot = await this.explore(visit === 0 ? 'How will you spend the morning?' : 'The sun is high. Where now?', options);
      const vname = bySpot[spot];
      done.push(vname);
      await this.d.runVignette(vname, this);
      if (this.force) break;
      if (visit === 0) await this.time('noon', 1.5);
    }
    await this.time('dusk', 2);
    await this.caption(this.eveningLine(era));
    Game.save_game();
    // The next chapter begins with whoever brings it: Kṛṣṇa, or the elders when He is away.
    const herald = who.krsna ?? who.elders ?? who.yasoda ?? Object.values(who)[0];
    if (herald && !herald.freed && !this.force) {
      const n = this.chapter;
      const label = who.krsna ? `Go to Kṛṣṇa - ${title(n)}` : `Hear the news - ${title(n)}`;
      await this.explore('The day is ending. Begin the next chapter when you are ready.', { begin: { at: herald, label, icon: 'talk', radius: 2.4 } });
    }
  }

  /** The village going about its day: people who walk their rounds while you choose. */
  ambient(era) {
    if (!['gokula', 'vrindavan', 'uddhava', 'viraha', 'remembrance'].includes(era)) return;
    const rounds = [
      ['gopi_c', 'carry', ['path_west+3,1', 'front+-5,1.5', 'neighbour+0,2.2', 'front+-5,1.5']],
      ['gopa_elder', 'idle', ['gate+-2,0', 'pen_gate+-1.5,1', 'yard_right+3,2.5']],
      ['gopi_elder', 'idle', ['tulasi+0.8,0.9', 'butter_pots+1.2,1.2']],
    ];
    if (era === 'vrindavan' || era === 'gokula') rounds.push(['stoka', 'idle', ['twin_trees+1.5,1.5', 'cowshed+-3,2', 'front+3,0']]);
    for (const [rig, state, route] of rounds) {
      const f = this.actor(rig + '_v', route[0], { state, name: this.d.displayName(rig) });
      (async () => {
        for (let i = 1; ; i = (i + 1) % route.length) {
          await this.wait(4 + Math.random() * 7);
          if (f.freed || this.ended) return;
          // Only while you walk about: during a scene they hold still and stay out of the shot.
          if (this.d.controlOn) await f.walk_to(route[i]);
          if (f.freed) return;
          f.state = state;
        }
      })();
    }
  }

  async run() { try { await super.run(); } finally { this.ended = true; } }

  morningLine(era) {
    const d = Game.day % 3;
    switch (era) {
      case 'gokula': return 'Morning in Gokula. Somewhere a churning rope creaks, and a baby laughs.';
      case 'vrindavan': return ['Dawn in Vṛndāvana. The cows are lowing for their calves.', 'Another morning. The peacocks are already dancing.', 'Morning. Smoke from the hearths, and the smell of fresh butter.'][d];
      case 'mathura': return "Morning at the cowherds' camp outside Mathurā.";
      case 'uddhava': case 'viraha': return ['Morning in Vraja. The road to Mathurā is empty again.', 'Another morning without Him. The cows still look toward the road.', 'Morning. Everyone works quietly, and everyone is listening for a flute.'][d];
      case 'kurukshetra': return 'Morning at Kurukṣetra. Somewhere in this crowd of kings is our Kṛṣṇa.';
    }
    return 'Morning in Vraja.';
  }

  eveningLine(era) {
    if (['uddhava', 'viraha', 'remembrance'].includes(era)) return 'Evening. Lamps are lit, and someone has news.';
    return 'Evening comes - and with it, a day Vraja will remember forever.';
  }
}
