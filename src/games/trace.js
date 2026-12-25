// trace - trace a dotted shape with finger / mouse, or hold Space and a lotus
// brush glides along the path for you.
// params: title, hint, shape ("lotus" | "tilak" | "flute" | "footprints" |
//   "conch" | "om", default "lotus"), seconds (default 40)
// Finishes when 92% is covered or time is up.
// result: { score: coverage 0..1, won (score >= 0.6) }
import { withStage, el, icon, isAction, num, clamp } from './kit.js';

const V = (x, y) => ({ x, y });
const lerpV = (a, b, t) => V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
function line(a, b) { const r = []; for (let i = 0; i <= 20; i++) r.push(lerpV(a, b, i / 20)); return r; }
function bez(p0, p1, p2, p3) {
  const r = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, u = 1 - t;
    r.push(V(u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y));
  }
  return r;
}
function ellipse(c, rx, ry) { const r = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; r.push(V(c.x + Math.cos(a) * rx, c.y + Math.sin(a) * ry)); } return r; }
const circle = (c, rad) => ellipse(c, rad, rad);

export function shapeStrokes(shape) {
  switch (shape) {
    case 'tilak': {
      const u = [...line(V(0.28, 0.1), V(0.28, 0.58)), ...bez(V(0.28, 0.58), V(0.28, 0.9), V(0.72, 0.9), V(0.72, 0.58)), ...line(V(0.72, 0.58), V(0.72, 0.1))];
      return [u, line(V(0.5, 0.25), V(0.5, 0.72))];
    }
    case 'flute': {
      const a = V(0.1, 0.72), b = V(0.9, 0.28);
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
      const nx = -dy / l * 0.05, ny = dx / l * 0.05;
      const A1 = V(a.x + nx, a.y + ny), B1 = V(b.x + nx, b.y + ny), B2 = V(b.x - nx, b.y - ny), A2 = V(a.x - nx, a.y - ny);
      const out = [[...line(A1, B1), ...line(B1, B2), ...line(B2, A2), ...line(A2, A1)]];
      for (let k = 0; k < 4; k++) out.push(circle(lerpV(a, b, 0.38 + k * 0.13), 0.022));
      return out;
    }
    case 'footprints': {
      const out = [];
      for (let k = 0; k < 2; k++) {
        const c = V(0.32 + k * 0.36, 0.62 - k * 0.22);
        out.push(ellipse(c, 0.09, 0.15));
        for (let j = 0; j < 4; j++) out.push(circle(V(c.x - 0.075 + j * 0.05, c.y - 0.2 + Math.abs(j - 1.5) * 0.03), 0.02));
      }
      return out;
    }
    case 'conch': {
      const sp = [];
      for (let i = 0; i < 90; i++) { const th = i * 0.075, r = 0.04 + 0.052 * th; sp.push(V(0.45 + Math.cos(th) * r * 1.1, 0.5 + Math.sin(th) * r * 0.95)); }
      return [sp, bez(V(0.82, 0.62), V(0.95, 0.5), V(0.92, 0.3), V(0.82, 0.2))];
    }
    case 'om': {
      const s1 = [...bez(V(0.25, 0.38), V(0.25, 0.18), V(0.52, 0.18), V(0.52, 0.4)), ...bez(V(0.52, 0.4), V(0.52, 0.54), V(0.3, 0.52), V(0.3, 0.62)), ...bez(V(0.3, 0.62), V(0.3, 0.9), V(0.7, 0.9), V(0.68, 0.66))];
      return [s1, bez(V(0.55, 0.3), V(0.62, 0.12), V(0.85, 0.2), V(0.8, 0.38)), bez(V(0.62, 0.1), V(0.68, 0.2), V(0.82, 0.2), V(0.9, 0.08)), circle(V(0.76, 0.06), 0.018)];
    }
    default: { // lotus: five pointed petals and a bowl (all inside the box: the tallest tip at y = 0.04)
      const pts = [];
      const hs = [0.30, 0.44, 0.62, 0.44, 0.30], base = 0.06;
      for (let k = 0; k < 5; k++) {
        for (let i = 0; i <= 24; i++) {
          const u = i / 24, x = Math.abs(2 * u - 1);
          const prof = Math.pow(1 - x * x, 0.15) * Math.pow(1 - x, 0.45);
          pts.push(V(0.1 + (k + u) * 0.16, 0.78 - (base + (hs[k] * 1.2 - base) * prof)));
        }
      }
      pts.push(...bez(V(0.9, 0.78), V(0.8, 0.9), V(0.2, 0.9), V(0.1, 0.78)));
      return [pts];
    }
  }
}

function resample(poly, spacing) {
  const out = [];
  if (!poly.length) return out;
  out.push(poly[0]);
  let carry = 0;
  for (let i = 1; i < poly.length; i++) {
    const a = poly[i - 1], b = poly[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    let pos = spacing - carry;
    while (pos <= seg) { out.push(lerpV(a, b, pos / seg)); pos += spacing; }
    carry = seg - (pos - spacing);
  }
  return out;
}

export default async function trace(ctx, p = {}) {
  const shape = p.shape || 'lotus';
  const ic = { lotus: 'lotus', tilak: 'hand', flute: 'flute', footprints: 'lotus', conch: 'conch', om: 'star' }[shape] || 'lotus';
  return withStage(ctx, { title: p.title || 'Trace the sign', hint: p.hint || 'Drag along the dots - or hold Space and let the lotus guide you.', icon: ic }, async (S) => {
    const limit = Math.max(5, num(p.seconds, 40));
    const box = el('div', 'kg-trace', '<canvas></canvas>'); S.play.appendChild(box);
    const brush = el('div', 'kg-brush', icon('lotus')); S.root.appendChild(brush);
    const cv = box.querySelector('canvas'); const g = cv.getContext('2d');
    const strokes = shapeStrokes(shape);
    const SP = 0.0175;
    const samples = []; const strokeOf = [];
    strokes.forEach((s, si) => { for (const v of resample(s, SP)) { samples.push(v); strokeOf.push(si); } });
    const covered = new Uint8Array(samples.length);
    const chip = S.chip('l', ic, '0%');
    const timer = S.timer();
    let side = 0, dpr = 1, ox = 0, oy = 0;
    const layout = () => {
      const { w, h } = S.size();
      side = Math.min(w * 0.9, h - (h < 520 ? 130 : 210), 600);
      side = Math.max(220, side);
      box.style.width = side + 'px'; box.style.height = side + 'px';
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(side * dpr); cv.height = Math.round(side * dpr);
    };
    layout(); S.onResize = layout;
    const P = (v) => [v.x * side, v.y * side];

    await S.intro({ how: { desk: 'Draw along the dots with the mouse, or hold <kbd>Space</kbd>', touch: 'Draw along the dots with your finger' } });

    let drawing = false, bp = null, autoI = 0, autoOn = false, t = 0;
    const reach = () => Math.max(0.05, 30 / side);
    const cover = (v) => {
      const r = reach(); let n = 0;
      for (let i = 0; i < samples.length; i++) {
        if (covered[i]) continue;
        const s = samples[i];
        if (Math.abs(s.x - v.x) < r && Math.abs(s.y - v.y) < r && Math.hypot(s.x - v.x, s.y - v.y) < r) { covered[i] = 1; n++; }
      }
      return n;
    };
    const toN = (e) => { const r = cv.getBoundingClientRect(); return V((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    S.pointer({
      down: (e) => { e.preventDefault(); drawing = true; bp = toN(e); cover(bp); },
      move: (e) => { if (drawing) { const nb = toN(e); if (bp) { const d = Math.hypot(nb.x - bp.x, nb.y - bp.y); const steps = Math.ceil(d / 0.01); for (let i = 1; i <= steps; i++) cover(lerpV(bp, nb, i / steps)); } bp = nb; } },
      up: () => { drawing = false; },
    });
    S.keyDown((e) => { if (isAction(e)) { autoOn = true; return true; } return false; });
    S.keyUp((e) => { if (isAction(e)) { autoOn = false; return true; } return false; });
    S.expose({ game: 'trace', samples, covered, cover, setAuto: (v) => { autoOn = v; } });

    let cov = 0, lastN = 0, sparkT = 0;
    await S.loop((dt) => {
      t += dt;
      if (autoOn && !drawing) {
        // glide along: jump ahead to the next uncovered point
        while (autoI < samples.length - 1 && covered[Math.floor(autoI)]) autoI += 1;
        autoI = Math.min(autoI + 18 * dt, samples.length - 1);
        bp = samples[Math.floor(autoI)];
        cover(bp);
      } else if (!drawing) bp = null;
      let n = 0; for (let i = 0; i < covered.length; i++) n += covered[i];
      cov = n / covered.length;
      if (n - lastN >= 10) { lastN = n; S.sfx('sparkle', 0.18, 0.8 + cov * 0.6); }
      // draw
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, side, side);
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = 'rgba(255, 207, 106, 0.16)'; g.lineWidth = 16;
      for (const s of strokes) { g.beginPath(); s.forEach((v, i) => { const [x, y] = P(v); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
      for (let i = 0; i < samples.length; i++) {
        const [x, y] = P(samples[i]);
        if (covered[i]) {
          g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(x, y, 7.5, 0, 6.283); g.fill();
        } else if (i % 2 === 0) {
          g.fillStyle = 'rgba(255, 243, 220, 0.75)'; g.beginPath(); g.arc(x, y, 2.6, 0, 6.283); g.fill();
        }
      }
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < samples.length; i++) if (covered[i]) { const [x, y] = P(samples[i]); g.fillStyle = 'rgba(255, 214, 120, 0.55)'; g.beginPath(); g.arc(x, y, 3.6, 0, 6.283); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      // where to start: the first uncovered point pulses
      const nx = covered.indexOf(0);
      if (nx >= 0 && !drawing && !autoOn) {
        const [x, y] = P(samples[nx]); const k = (t * 1.4) % 1;
        g.strokeStyle = `rgba(255, 230, 150, ${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8 + k * 22, 0, 6.283); g.stroke();
      }
      // brush
      if (bp) {
        const r = cv.getBoundingClientRect(), sr = S.size();
        brush.classList.add('on');
        brush.style.transform = `translate(${r.left - sr.left + bp.x * r.width}px, ${r.top - sr.top + bp.y * r.height}px) rotate(${Math.sin(t * 8) * 10}deg)`;
        sparkT -= dt;
        if (sparkT <= 0) { sparkT = 0.06; S.fx.burst(r.left + bp.x * r.width, r.top + bp.y * r.height, { kind: 'spark', count: 2, speed: 90 }); }
      } else brush.classList.remove('on');
      chip.set(Math.round(cov * 100) + '%');
      timer.set(1 - t / limit);
      return t < limit && cov < 0.92;
    });
    brush.classList.remove('on');
    const score = clamp(cov >= 0.92 ? 1 : cov, 0, 1);
    const won = score >= 0.6;
    if (won) { const c = S.center(box); S.fx.burst(c.x, c.y, { kind: 'ring', speed: 400 }); S.fx.burst(c.x, c.y, { kind: 'petal', count: 30, speed: 420 }); }
    await S.wait(0.5);
    await S.result({ won, score, title: score >= 0.85 ? 'Beautiful!' : won ? 'Nicely traced!' : 'A good start!', sub: `${Math.round(cov * 100)}% traced`, iconName: ic });
    return { score, won };
  });
}
