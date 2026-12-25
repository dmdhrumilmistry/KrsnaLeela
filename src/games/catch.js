// catch - move a pot to catch falling things.
// params: title, hint, item (icon of good things, default "item_flower"),
//   bad (icon of things to avoid, optional), count (good items, default 15),
//   seconds (default 25). Mouse / finger moves the pot; or left / right keys.
// result: { caught, bad (bad ones caught), score = (caught - 0.5 bad) / count, won (score >= 0.5) }
import { withStage, el, icon, num, clamp, rand } from './kit.js';

export default async function catchGame(ctx, p = {}) {
  const item = p.item || 'item_flower';
  const badIcon = p.bad ? String(p.bad) : '';
  return withStage(ctx, { title: p.title || 'Catch!', hint: p.hint || 'Slide the pot - catch the good ones!', icon: item }, async (S) => {
    const count = Math.max(1, Math.round(num(p.count, 15)));
    const seconds = Math.max(4, num(p.seconds, 25));
    const area = el('div'); area.style.cssText = 'position:absolute;left:50%;top:0;bottom:0;transform:translateX(-50%);width:min(860px,100vw)';
    S.play.appendChild(area);
    area.appendChild(el('div', 'kg-floor'));
    const basket = el('div', 'kg-basket', icon('pot')); area.appendChild(basket);
    const chip = S.chip('l', item, `0 / ${count}`);
    const timer = S.timer();
    let W = 0, H = 0, by = 0, bx = 0, target = -1, keyDir = 0;
    const layout = () => { const r = area.getBoundingClientRect(); W = r.width; H = r.height; by = H * 0.86; if (!bx) bx = W / 2; };
    const BW = 130;
    layout(); S.onResize = layout;
    basket.style.transform = `translate(${bx}px, ${by - BW}px)`;

    const avoid = badIcon ? ` - not the <span style="display:inline-block;width:28px;height:28px;vertical-align:middle">${icon(badIcon)}</span>` : '';
    await S.intro({ how: { desk: `Move the pot with the mouse or <kbd>&larr;</kbd><kbd>&rarr;</kbd>${avoid}`, touch: `Slide your finger to move the pot${avoid}` } });

    const toLocal = (e) => { const r = area.getBoundingClientRect(); return e.clientX - r.left; };
    let pointerDown = false;
    S.pointer({
      down: (e) => { e.preventDefault(); pointerDown = true; target = toLocal(e); },
      move: (e) => { if (pointerDown || e.pointerType === 'mouse') target = toLocal(e); },
      up: () => { pointerDown = false; },
    });
    const keys = new Set();
    S.keyDown((e) => { if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) { keys.add(e.code); return true; } return false; });
    S.keyUp((e) => { if (keys.delete(e.code)) return true; return false; });

    await S.countdown({ beat: 0.55 });
    // spawn schedule: good items evenly spread, bad ones mixed in
    const sched = [];
    for (let i = 0; i < count; i++) sched.push({ at: (i + Math.random() * 0.7) * (seconds * 0.85 / count), bad: false });
    if (badIcon) for (let i = 0; i < Math.ceil(count * 0.35); i++) sched.push({ at: Math.random() * seconds * 0.85, bad: true });
    sched.sort((a, b) => a.at - b.at);
    const items = [];
    let idx = 0, t = 0, caught = 0, badCaught = 0, squash = 0, tilt = 0;
    const spawn = (bad) => {
      const e = el('div', 'kg-item' + (bad ? ' bad' : ''), icon(bad ? badIcon : item));
      area.appendChild(e);
      // keep items reachable: not too far from the last one
      const x = rand(40, W - 40);
      items.push({ el: e, bad, x, y: -40, v: H * rand(0.3, 0.4), spin: rand(-120, 120), r: rand(0, 360), sway: rand(0, 6) });
    };
    S.expose({ game: 'catch', items, get basket() { return bx; }, set target(v) { target = v; } });
    await S.loop((dt) => {
      t += dt;
      while (idx < sched.length && sched[idx].at <= t) spawn(sched[idx++].bad);
      // move the pot
      keyDir = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      const ox = bx;
      if (keyDir) { target = -1; bx += keyDir * Math.max(520, W * 0.9) * dt; }
      else if (target >= 0) bx += (target - bx) * Math.min(1, dt * 14);
      bx = clamp(bx, BW / 2, W - BW / 2);
      tilt += (clamp((bx - ox) / Math.max(dt, 0.001) * 0.012, -12, 12) - tilt) * Math.min(1, dt * 10);
      squash = Math.max(0, squash - dt * 5);
      basket.style.transform = `translate(${bx}px, ${by - BW}px) rotate(${tilt}deg) scale(${1 + squash * 0.15}, ${1 - squash * 0.12})`;
      basket.style.left = '0px';
      // items
      const rim = by - BW + 26;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.v * dt; it.r += it.spin * dt;
        const x = it.x + Math.sin(t * 2 + it.sway) * 10;
        it.el.style.transform = `translate(${x}px, ${it.y}px) rotate(${it.r}deg)`;
        if (it.y >= rim && it.y <= rim + 46 && Math.abs(x - bx) < BW / 2 + 12) {
          items.splice(i, 1);
          const r = area.getBoundingClientRect();
          const cx = r.left + x, cy = r.top + it.y;
          if (it.bad) {
            badCaught++; S.sfx('miss', 0.5); S.pop('Oops!', cx, cy - 40, 'bad'); tilt = 14;
            S.fx.burst(cx, cy, { kind: 'drop', count: 10, speed: 200 });
          } else {
            caught++; chip.set(`${caught} / ${count}`); chip.bump();
            S.sfx(caught % 3 ? 'sparkle' : 'chime', 0.5, 1 + Math.min(caught * 0.02, 0.4));
            S.fx.burst(cx, cy, { kind: 'spark', count: 10, speed: 220 });
            S.fx.burst(cx, cy, { kind: 'petal', count: 4, speed: 200, up: 60 });
            if (caught % 5 === 0) S.pop(caught === count ? 'All of them!' : 'Lovely!', cx, cy - 70, 'perfect');
            basket.style.setProperty('--glow', 1); setTimeout(() => basket.style.setProperty('--glow', 0), 200);
          }
          squash = 1;
          it.el.animate([{ opacity: 1 }, { opacity: 0, transform: it.el.style.transform + ' scale(0.2)' }], { duration: 160, fill: 'forwards' });
          setTimeout(() => it.el.remove(), 180);
        } else if (it.y > H + 50) {
          items.splice(i, 1); it.el.remove();
        }
      }
      timer.set(1 - t / seconds);
      return idx < sched.length || items.length > 0;
    });
    const score = clamp((caught - 0.5 * badCaught) / count, 0, 1);
    const won = score >= 0.5;
    await S.result({ won, score, title: score >= 0.8 ? 'Wonderful!' : won ? 'Well caught!' : 'Good try!', sub: `${caught} of ${count} caught`, iconName: item });
    return { caught, bad: badCaught, score, won };
  });
}
