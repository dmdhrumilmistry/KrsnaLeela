// What people carry: made here rather than in Blender, because they come and
// go with what a figure is doing. The cowherd's stick, the elders' staffs,
// Kṛṣṇa's bamboo flute at His lips, Nārada's vīṇā, Balarāma's plough,
// Arjuna's bow, a clay pot carried or churned.
//
// Each prop is placed in the world every frame from the bones of the one who
// carries it (after the clips and poses), so it never needs to know which way
// a bone's own axes run.

import * as THREE from 'three';
import { painted } from '../render/paint.js';

const MATS = {};
const mat = (k, p) => (MATS[k] ??= painted({ roughness: 0.8, ...p }, {}));
const BAMBOO = () => mat('bamboo', { color: 0xc8a050, roughness: 0.55 });
const WOOD = () => mat('wood', { color: 0x6a4424, roughness: 0.75 });
const DARK = () => mat('darkwood', { color: 0x3a2414, roughness: 0.6 });
const SILK = () => mat('silk', { color: 0xa01818, roughness: 0.6 });
const GOLD = () => mat('gold', { color: 0xd8a840, roughness: 0.3, metalness: 0.9 });
const CLAY = () => mat('clay', { color: 0xa0522d, roughness: 0.9 });
const IRON = () => mat('iron', { color: 0x8a8a90, roughness: 0.35, metalness: 0.8 });
const GOURD = () => mat('gourd', { color: 0xb07838, roughness: 0.6 });
const STRING = () => mat('string', { color: 0xe8e0c8, roughness: 0.9 });

/** A tube along +y from y0 to y1. */
function rod(r0, r1, y0, y1, m, seg = 8) {
  const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1);
  g.translate(0, (y0 + y1) / 2, 0);
  return new THREE.Mesh(g, m);
}
function ring(r, t, y, m) {
  const g = new THREE.TorusGeometry(r, t, 4, 12);
  g.rotateX(Math.PI / 2);
  g.translate(0, y, 0);
  return new THREE.Mesh(g, m);
}
function pot(r, m) {
  const pts = [[0, 0], [0.55, 0.04], [0.92, 0.3], [1, 0.55], [0.86, 0.85], [0.5, 1.02], [0.46, 1.08], [0.58, 1.16], [0.52, 1.2]].map(([x, y]) => new THREE.Vector2(x * r, y * r));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 16), m);
}

// Every prop is built for a figure 1 m tall, along +y, its grip at the origin.
const MAKE = {
  /** A cowherd's stick (lāṭhi): bamboo, bound with silk near the grip. */
  stick() {
    const g = new THREE.Group();
    g.add(rod(0.011, 0.009, -0.52, 0.36, BAMBOO(), 7));
    for (const y of [-0.3, 0.02, 0.2]) g.add(ring(0.011, 0.0025, y, DARK()));
    g.add(ring(0.0115, 0.004, -0.06, SILK()));
    return g;
  },
  /** An elder's staff: taller and darker, a knob at the top. */
  staff() {
    const g = new THREE.Group();
    g.add(rod(0.012, 0.014, -0.58, 0.5, DARK(), 7));
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), DARK());
    k.position.y = 0.51;
    g.add(k);
    return g;
  },
  /** A spear. */
  spear() {
    const g = new THREE.Group();
    g.add(rod(0.01, 0.01, -0.56, 0.62, WOOD(), 6));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 6), IRON());
    tip.position.y = 0.68;
    g.add(tip, ring(0.012, 0.004, 0.61, GOLD()));
    return g;
  },
  /** Kṛṣṇa's flute, along +y from the mouth end. */
  flute() {
    const g = new THREE.Group();
    g.add(rod(0.0085, 0.0085, -0.04, 0.29, BAMBOO(), 10));
    for (const y of [-0.035, 0.06, 0.16, 0.285]) g.add(ring(0.0088, 0.0018, y, y < 0 || y > 0.28 ? SILK() : DARK()));
    const tas = rod(0.002, 0.0015, -0.06, 0, SILK(), 4);
    tas.position.set(0, 0.29, 0.009);
    tas.rotation.x = Math.PI;
    g.add(tas);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 4), GOLD());
    bead.position.set(0, 0.29, 0.012);
    g.add(bead);
    return g;
  },
  /** Nārada's vīṇā: a long neck with a gourd at each end. */
  vina() {
    const g = new THREE.Group();
    g.add(rod(0.013, 0.011, -0.36, 0.34, DARK(), 8));
    for (const [y, r] of [[-0.33, 0.06], [0.27, 0.048]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), GOURD());
      s.position.set(0, y, -0.03);
      g.add(s);
    }
    const st = rod(0.0012, 0.0012, -0.3, 0.33, STRING(), 3);
    st.position.z = 0.014;
    g.add(st, ring(0.013, 0.004, 0.34, GOLD()));
    return g;
  },
  /** Balarāma's plough (hala): a long shaft, the share at its end. */
  plough() {
    const g = new THREE.Group();
    g.add(rod(0.014, 0.012, -0.3, 0.62, WOOD(), 7));
    const share = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.06), IRON());
    share.position.set(0, 0.68, 0.05);
    share.rotation.x = 0.7;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), IRON());
    tip.position.set(0, 0.76, 0.13);
    tip.rotation.x = 1.2;
    g.add(share, tip, ring(0.015, 0.005, 0.6, GOLD()), ring(0.014, 0.005, -0.28, GOLD()));
    return g;
  },
  /** A bow, slung on the back. */
  bow() {
    const g = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.009, 5, 24, 1.7), DARK());
    arc.rotation.z = Math.PI / 2 - 0.85;
    arc.position.x = -0.37;
    const str = rod(0.0012, 0.0012, -0.315, 0.315, STRING(), 3);
    str.position.x = -0.0;
    g.add(arc, str);
    return g;
  },
  /** A clay pot of butter or milk. */
  pot() {
    const g = new THREE.Group();
    const p = pot(0.085, CLAY());
    p.position.y = -0.09;
    g.add(p);
    return g;
  },
  /** The churning pot on the ground. */
  churnpot() {
    const g = new THREE.Group();
    g.add(pot(0.16, CLAY()));
    return g;
  },
  /** The churning rod, from its foot in the pot upward. */
  rod() {
    const g = new THREE.Group();
    g.add(rod(0.008, 0.008, 0, 1, WOOD(), 6));
    const paddle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 8), WOOD());
    paddle.position.y = 0.02;
    g.add(paddle);
    return g;
  },
};

// Who carries what, when they are not doing something with both hands.
const CARRY = {
  sridama: 'stick', subala: 'stick', stoka: 'stick', player_gopa: 'stick', balarama: 'stick',
  gopa_elder: 'staff', garga: 'staff', brahmana: 'staff', sudama: 'staff',
  narada: 'vina', balarama_prince: 'plough', arjuna: 'bow', soldier: 'spear',
};
const CARRIED = new Set(['idle', 'walk', 'run', 'talk', 'look', 'look_around', 'think', 'scared', 'worried']);
const BACK = new Set(['vina', 'bow']);

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(0, 1, 0);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0);

/** The things one figure carries. */
export class Props {
  constructor(char, rig, scene) {
    this.char = char;
    this.scene = scene;
    this.base = Object.keys(CARRY).find((k) => rig === k || rig.startsWith(k + '_')) ?? null;
    this.kind = CARRY[rig] ?? (this.base ? CARRY[this.base] : null);
    this.items = {};
    // His own flute, tucked at the sash, is hidden while He plays.
    char.model.traverse((o) => { if (o.isMesh && o.name === 'Flute') this.sash = o; });
    if (this.kind && !BACK.has(this.kind)) char.act.free = 'L'; // the right hand holds it: the left talks
  }

  item(kind) {
    if (!this.items[kind]) {
      const g = MAKE[kind]();
      g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.matrixAutoUpdate = false;
      this.scene.add(g);
      this.items[kind] = g;
    }
    return this.items[kind];
  }

  /** Put each prop where it belongs: state is what the figure does, seen whether it can be seen. */
  update(state, seen, size, yaw, ground) {
    const c = this.char, B = c.bones, h = c.height * size;
    _f.set(Math.sin(yaw), 0, Math.cos(yaw));
    _r.set(-Math.cos(yaw), 0, Math.sin(yaw));
    const show = {};
    const place = (kind, at, dir, k = h, roll = 0) => {
      const g = this.item(kind);
      _q.setFromUnitVectors(Y, _b.copy(dir).normalize());
      if (roll) _q.multiply(new THREE.Quaternion().setFromAxisAngle(Y, roll));
      g.matrix.compose(at, _q, _s.set(k, k, k));
      g.matrixWorldNeedsUpdate = true;
      show[kind] = true;
    };
    // The flute at His lips.
    const fl = c.fluteAt;
    if (fl && fl.w > 0.5 && seen) place('flute', _a.copy(fl.lips), fl.dir, fl.len / 0.3);
    if (this.sash) this.sash.visible = !(fl && fl.w > 0.5);
    // A pot held in both hands, or churned.
    if (seen && (state === 'carry' || state === 'carry_walk') && B.LeftHand && B.RightHand) {
      _a.setFromMatrixPosition(B.LeftHand.matrixWorld).add(_b.setFromMatrixPosition(B.RightHand.matrixWorld)).multiplyScalar(0.5);
      place('pot', _a.addScaledVector(_f, 0.05 * h).addScaledVector(_u, 0.04 * h), _u);
    }
    if (seen && state === 'churn' && B.LeftHand && B.RightHand) {
      // The pot on the ground under her hands; the rod rises out of it between them.
      const mid = _a.setFromMatrixPosition(B.LeftHand.matrixWorld).add(_b.setFromMatrixPosition(B.RightHand.matrixWorld)).multiplyScalar(0.5).addScaledVector(_f, 0.03 * h).clone();
      const foot = mid.clone();
      foot.y = ground(foot.x, foot.z, foot.y);
      place('churnpot', foot, _u, h);
      const top = mid.addScaledVector(_u, 0.12 * h), len = top.y - foot.y - 0.04 * h;
      foot.y += 0.04 * h;
      place('rod', foot, _u, Math.max(0.1, len));
    }
    // What is carried all day.
    const k = this.kind;
    if (k && seen && CARRIED.has(state) && c.lodLevel < 2) {
      if (k === 'vina' && B.Spine2 && B.LeftShoulder) {
        // Across the chest, the upper gourd resting behind the left shoulder.
        _a.setFromMatrixPosition(B.Spine2.matrixWorld).addScaledVector(_f, 0.1 * h).addScaledVector(_r, 0.02 * h).addScaledVector(_u, -0.06 * h);
        place('vina', _a, _b.copy(_u).addScaledVector(_r, -0.5).addScaledVector(_f, -0.32), h * 1.05);
      } else if (k === 'bow' && B.Spine2) {
        _a.setFromMatrixPosition(B.Spine2.matrixWorld).addScaledVector(_f, -0.09 * h);
        place('bow', _a, _b.copy(_u).addScaledVector(_r, -0.45), h, yaw);
      } else if (B.RightHand) {
        _a.setFromMatrixPosition(B.RightHand.matrixWorld);
        if (B.RightHandMiddle1) _a.lerp(_b.setFromMatrixPosition(B.RightHandMiddle1.matrixWorld), 0.6);
        const dir = k === 'plough' ? _b.copy(_u).addScaledVector(_f, -0.35).addScaledVector(_r, -0.12) : _b.copy(_u).addScaledVector(_f, 0.1).addScaledVector(_r, 0.06);
        place(k, _a, dir, h * (k === 'plough' ? 1.25 : k === 'staff' ? 1.0 : k === 'spear' ? 1.05 : 0.95));
      }
    }
    for (const [kind, g] of Object.entries(this.items)) g.visible = !!show[kind];
  }

  dispose() {
    for (const g of Object.values(this.items)) { g.parent?.remove(g); g.traverse((o) => o.geometry?.dispose()); }
    this.items = {};
  }
}
