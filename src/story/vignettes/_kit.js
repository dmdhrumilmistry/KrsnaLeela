// src/story/vignettes/_kit.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// Shared helpers for the interlude vignettes in this folder. This file is not
// a vignette itself (no META, not listed in index.js); vignettes extend it:
//
//     import Kit from './_kit.js';
//     export const META = { ... };
//     export default class VName extends Kit {
//       async play() {
//         const k = this.krsna;
//         await this.begin(k);    // remember the village, walk over to Him
//         ...
//         await this.leave();     // everyone back in place, extras removed
//       }
//     }
//
// The village figures (`cast`) belong to the interlude and are shared by both
// of the day's visits, so a vignette must hand the stage back as it found it.
import { Leela, Game, V } from '../leela.js';
import * as gd from '../gd.js';

export default class Kit extends Leela {
  _home = new Map();  // Figure -> [position, state, facing, display name]
  _extras = [];  // figures this vignette spawned

  // Start: note where every villager stands, then walk the player over to `f`
  // (offset dx, dz) and turn the two toward each other.
  async begin(f = null, dx = 1.3, dz = 0.8) {
    for (const id of Object.keys(this.cast)) {
      const c = this.cast[id];
      if (gd.is_figure(c) && gd.is_instance_valid(c) && c !== this.player) {
        this._home.set(c, [c.global_position, c.state, c.facing, c.display_name]);
      }
    }
    if (f) {
      await this.meet(f, dx, dz);
    }
  }

  // Walk the player next to `f` and frame the two of them.
  async meet(f, dx = 1.3, dz = 0.8) {
    if (f == null || !gd.is_instance_valid(f) || this.player == null) {
      return;
    }
    await this.walk(this.player, f.global_position.clone().add(V(dx, 0, dz)));
    this.face(this.player, f);
    this.face(f, this.player);
    await this.cam(f.global_position.clone().lerp(this.player.global_position, 0.5), 6.5, 0.8);
  }

  // Call a villager by name for this visit (e.g. the gopī rigs).
  rename(f, n) {
    if (f && gd.is_instance_valid(f)) {
      f.display_name = n;
    }
  }

  // A point next to a figure.
  near(f, dx = 1.2, dz = 0.6) {
    return f.global_position.clone().add(V(dx, 0, dz));
  }

  // Spawn someone just for this vignette without disturbing the village cast
  // (the same rig may already stand in the village). Removed by leave().
  extra(id, at, opts = {}) {
    const had = id in this.cast;
    const prev = this.cast[id];
    const keep_krsna = this.krsna;
    const f = this.actor(id, at, opts);
    if (had) {
      this.cast[id] = prev;
    } else {
      delete this.cast[id];
    }
    if (keep_krsna != null) {
      this.krsna = keep_krsna;
    }
    this._extras.push(f);
    return f;
  }

  // Remove an extra early (fading out).
  async dismiss(f, dur = 0.6) {
    gd.erase(this._extras, f);
    await this.vanish(f, dur);
  }

  // End: extras fade away, villagers walk back to their places and resume what
  // they were doing.
  async leave() {
    for (const f of this._extras) {
      if (gd.is_instance_valid(f)) {
        f.fade(0.0, 0.5);
      }
    }
    const moved = [];
    for (const [f, h] of this._home) {
      if (!gd.is_instance_valid(f)) {
        continue;
      }
      f.set_alpha(1.0);
      const pos = h[0];
      if (gd.V2(f.global_position.x - pos.x, f.global_position.z - pos.z).length() > 0.3) {
        moved.push(f);
        this.go(f, pos);
      }
    }
    let t = 0.0;
    while (t < 6.0 && !Game.fast()) {
      let any = false;
      for (const f of moved) {
        if (gd.is_instance_valid(f) && f.is_moving()) {
          any = true;
        }
      }
      if (!any) {
        break;
      }
      await this.wait(0.1);
      t += 0.1;
    }
    for (const [f, h] of this._home) {
      if (!gd.is_instance_valid(f)) {
        continue;
      }
      if (f.is_moving()) {
        f.stop();
        f.teleport(h[0]);
      }
      f.state = h[1];
      f.facing = h[2];
      f.display_name = h[3];
      f.set_expr('smile');
    }
    for (const f of this._extras) {
      this.remove(f);
    }
    gd.clear(this._extras);
    await this.wait(0.1);
  }

  // Hide-and-seek with a villager: they vanish from where they stand, the seek
  // game hides a stand-in, and once found the real figure takes its place.
  async seek_game(f, params = {}) {
    const before = new Set();
    for (const c of [...this.stage.actors]) {
      before.add(c);
    }
    f.set_alpha(0.0);
    const p = { ...params };
    if (!('who' in p)) {
      p.who = f.rig_id;
    }
    const r = await this.play_game('seek', p);
    let spot = f.global_position;
    const spots = p.spots ?? [];
    if (spots.length > 0) {
      spot = this.stage.resolve(spots[gd.randi() % spots.length]);
    }
    for (const c of [...this.stage.actors]) {
      if (!before.has(c) && gd.is_figure(c) && c.rig_id === p.who) {
        spot = c.global_position;
        c.queue_free();
      }
    }
    f.teleport(spot);
    f.set_alpha(1.0);
    this.face(f, this.player);
    return r;
  }

  // Has the player grown close enough for a big keepsake? Sums the named
  // affinities and prema. (`--generous` on the command line says yes, to test.)
  earned(keys, need) {
    if (gd.cmdline_args().includes('--generous')) {
      return true;
    }
    let s = Game.prema;
    for (const k of keys) {
      s += gd.int(Game.aff[k] ?? 0);
    }
    return s >= need;
  }

  // Does the player have this keepsake? (`--keeps` says yes, to test.)
  has_keep(id) {
    if (gd.cmdline_args().includes('--keeps')) {
      return true;
    }
    return Game.keepsakes.includes(id);
  }

  aff(key) {
    return gd.int(Game.aff[key] ?? 0);
  }
}
