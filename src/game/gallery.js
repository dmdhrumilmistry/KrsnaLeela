// ?poses: a row of the cast in the poses the story asks for, for looking at
// (a development aid; it plays no part in the game).
import { Leela } from '../story/leela.js';

export class Gallery extends Leela {
  constructor(set = 'poses') { super(); this.set = set; }
  async play() {
    const sets = {
      poses: ['firelight', [['krsna', 'front+-1.5,0', 'flute'], ['krsna_baby', 'front+-0.5,0', 'crawl'], ['yasoda', 'front+0.7,0', 'churn'], ['gopi_a', 'front+2,0', 'pray'], ['sridama', 'front+3,0', 'kneel'], ['subala', 'front+4,0', 'sit'], ['gopi_b', 'front+-2.8,0', 'carry'], ['narada', 'front+-4,0', 'idle'], ['garga', 'front+5.2,0', 'idle'], ['nanda', 'seat_l', 'sit'], ['rohini', 'seat_r', 'sit'], ['player_gopa', 'front+-5.2,0', 'idle']]],
      cast: ['vrindavan', [['balarama_prince', 'center+-3,1', 'idle'], ['arjuna', 'center+-2,1', 'idle'], ['soldier', 'center+-1,1', 'idle'], ['krsna_prince', 'center+0,1', 'flute'], ['kamsa', 'center+1,1', 'idle'], ['chanura', 'center+2,1', 'hug'], ['stoka', 'center+3,1', 'idle'], ['durga', 'center+4,1', 'pray'], ['siva', 'center+-4,1', 'sit']]],
    };
    const [place, list] = sets[this.set] ?? sets.poses;
    await this.scene(place, { time: params().get('time') || 'afternoon', mood: 'warm' });
    const figs = list.map(([rig, at, st]) => { const f = this.actor(rig, at, { state: st }); f.face(this.stage.resolve(at).add(this.stage.local(0, 0, 6).sub(this.stage.local(0, 0, 0)))); return f; });
    await Promise.all(figs.map((f) => f.ready));
    this.figs = figs;
    window.__gallery = this;
    window.__leela.gallery = true;
    await this.wait(3600);
  }
  focus(i, dist = 2.4, h = 0.55, side = 0.35) {
    const f = this.figs[i];
    const look = f.global_position; look.y += f.height_m() * h;
    const fwd = this.stage.local(0, 0, 1).sub(this.stage.local(0, 0, 0)), right = this.stage.local(1, 0, 0).sub(this.stage.local(0, 0, 0));
    const pos = look.clone().addScaledVector(fwd, dist).addScaledVector(right, dist * side); pos.y += 0.25;
    this.d.useShot({ pos, look, fov: 40, rate: 100, cut: true });
  }
}
const params = () => new URLSearchParams(location.search);
