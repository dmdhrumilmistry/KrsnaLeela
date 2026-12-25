// hold - hold to push the marker up, let go to let it sink; keep it inside the
// golden band as the band slowly wanders (steadying Govardhana, sheltering a lamp).
// params: title, hint, seconds (default 20), difficulty 0..1 (default 0.4),
//   icon (marker icon, default "keep_stone")
// result: { score: fraction of time inside the band, won (score >= 0.5) }
import { withStage, el, icon, isAction, num, clamp } from './kit.js';

const toward = (v, t, d) => (Math.abs(t - v) <= d ? t : v + Math.sign(t - v) * d);

export default async function hold(ctx, p = {}) {
  return withStage(ctx, { title: p.title || 'Steady now!', hint: p.hint || 'Hold to push up, let go to sink. Keep it in the golden band!', icon: p.icon || 'keep_stone' }, async (S) => {
    const diff = clamp(num(p.difficulty, 0.4), 0, 1);
    const seconds = Math.max(3, num(p.seconds, 20));
    const half = 0.17 - 0.08 * diff;
    const g = el('div', 'kg-gauge', `<div class="col">${[0.25, 0.5, 0.75].map((f) => `<div class="tick" style="top:${f * 100}%"></div>`).join('')}<div class="band"></div></div><div class="mk">${icon(p.icon || 'keep_stone')}</div>`);
    S.play.appendChild(g);
    const band = g.querySelector('.band'), mk = g.querySelector('.mk');
    const btn = el('div', 'kg-holdbtn', 'Hold'); S.play.appendChild(btn);
    if (!S.touch) btn.innerHTML = '<span>Hold<br><small style="font-family:var(--kg-serif);font-size:15px">Space</small></span>';
    const timer = S.timer();
    const meter = S.chip('r', 'star', '0%');
    const place0 = () => { const h = g.getBoundingClientRect().height; mk.style.transform = `translateY(${0.7 * h}px)`; band.style.top = (0.5 - half) * 100 + '%'; band.style.height = half * 200 + '%'; };
    place0();

    await S.intro({ how: { desk: 'Hold <kbd>Space</kbd> or the mouse button to rise, let go to sink', touch: 'Hold your finger down to rise, lift it to sink' } });

    let held = false;
    const setHeld = (v) => { held = v; btn.classList.toggle('down', v); };
    S.pointer({ down: (e) => { e.preventDefault(); setHeld(true); }, up: () => setHeld(false) });
    S.keyDown((e) => { if (isAction(e) || e.code === 'ArrowUp' || e.code === 'KeyW') { setHeld(true); return true; } return false; });
    S.keyUp((e) => { if (isAction(e) || e.code === 'ArrowUp' || e.code === 'KeyW') { setHeld(false); return true; } return false; });

    await S.countdown({ beat: 0.55 });
    let value = 0.3, vel = 0, t = 0, inside = false, inTime = 0, bandC = 0.5;
    const wob = Math.random() * 10;
    S.expose({ game: 'hold', get value() { return value; }, get band() { return bandC; }, setHeld });
    await S.loop((dt) => {
      t += dt;
      bandC = 0.5 + (0.22 + 0.14 * diff) * Math.sin(t * (0.55 + 0.5 * diff) + wob) + 0.08 * diff * Math.sin(t * 1.7);
      bandC = clamp(bandC, half + 0.03, 1 - half - 0.03);
      vel = toward(vel, held ? 0.9 : -0.9, 3.2 * dt);
      value = clamp(value + (vel + diff * 0.15 * Math.sin(t * 2.3)) * dt * 0.55, 0, 1);
      if (value <= 0 || value >= 1) vel = 0;
      const now = Math.abs(value - bandC) <= half;
      if (now) inTime += dt;
      if (now !== inside) {
        inside = now;
        band.classList.toggle('in', now);
        if (now) { S.sfx('sparkle', 0.3); const c = S.center(mk); S.fx.burst(c.x, c.y, { kind: 'spark', count: 6, speed: 150 }); }
      }
      if (now && Math.random() < dt * 6) { const c = S.center(mk); S.fx.burst(c.x + (Math.random() - 0.5) * 60, c.y + 20, { kind: 'spark', count: 1, speed: 60 }); }
      band.style.top = (1 - bandC - half) * 100 + '%';
      band.style.height = half * 200 + '%';
      const h = g.getBoundingClientRect().height;
      const shake = inside ? 0 : Math.sin(t * 18) * 6;
      mk.style.transform = `translateY(${(1 - value) * h}px) rotate(${shake}deg) scale(${inside ? 1.08 : 1})`;
      timer.set(1 - t / seconds);
      meter.set(Math.round(inTime / seconds * 100) + '%');
      return t < seconds;
    });
    setHeld(false);
    const score = clamp(inTime / seconds, 0, 1);
    const won = score >= 0.5;
    await S.result({ won, score, title: score >= 0.7 ? 'Wonderful!' : won ? 'Well held!' : 'Nearly there!', sub: `Steady ${Math.round(score * 100)}% of the time` });
    return { score, won };
  });
}
