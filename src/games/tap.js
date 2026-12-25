// tap - tap (or press) quickly to fill a meter: churning butter, pulling a rope,
// calling out together.
// params: title, hint, icon (default "item_butter"), taps (to fill, default 25),
//   seconds (time limit, default 8), decay (meter drain per second, default 0.03),
//   sound (sfx per tap, default "drum_na")
// result: { score: fill 0..1, won: filled, time, taps }
import { withStage, el, icon, isAction, num, clamp, rand } from './kit.js';

const CHEERS = [[0.3, 'Keep going!'], [0.55, 'Faster!'], [0.8, 'Nearly there!']];

export default async function tap(ctx, p = {}) {
  return withStage(ctx, { title: p.title || 'Together!', hint: p.hint || 'Tap or press as fast as you can!', icon: p.icon || 'item_butter' }, async (S) => {
    const need = Math.max(1, num(p.taps, 25));
    const limit = Math.max(1, num(p.seconds, 8));
    const decay = Math.max(0, num(p.decay, 0.03));   // gentle: a child tapping ~4 a second fills 24 in 8 s
    const sound = p.sound || 'drum_na';
    const R = 46, C = 2 * Math.PI * R;
    const box = el('div', 'kg-tap', `
      <svg class="ring" viewBox="0 0 100 100"><defs><linearGradient id="kg-tapgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ffb347"/><stop offset="1" stop-color="#e0482c"/></linearGradient></defs>
        <circle class="bg" cx="50" cy="50" r="${R}"/><circle class="fg" cx="50" cy="50" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg>
      <div class="disc"></div><div class="wave"></div><div class="icon">${icon(p.icon || 'item_butter')}</div><div class="pct">0%</div>`);
    S.play.appendChild(box);
    const hintEl = el('div', 'kg-taphint', S.touch ? 'Tap anywhere' : 'Space, click or tap');
    S.play.appendChild(hintEl);
    const fg = box.querySelector('.fg'), ic = box.querySelector('.icon'), pct = box.querySelector('.pct'), wave = box.querySelector('.wave');
    const timer = S.timer();

    await S.intro({ how: { desk: 'Press <kbd>Space</kbd> or click, again and again', touch: 'Tap anywhere, again and again' } });

    let fill = 0, taps = 0, t = 0, cheer = 0, running = true, squash = 0, full = false;
    const hit = () => {
      if (!running) return;
      taps++;
      fill = Math.min(1, fill + 1 / need);
      if (fill >= 0.9999) { fill = 1; full = true; }
      squash = 1;
      S.sfx(sound, 0.45, rand(0.9, 1.1));
      const c = S.center(ic);
      S.fx.burst(c.x, c.y, { kind: taps % 4 ? 'spark' : 'petal', count: 5, speed: 260 });
      wave.animate([{ opacity: 0.9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.35)' }], { duration: 420, easing: 'ease-out' });
      while (cheer < CHEERS.length && fill >= CHEERS[cheer][0]) { S.say(CHEERS[cheer][1], '', 0.9); cheer++; }
    };
    S.pointer({ down: (e) => { e.preventDefault(); hit(); } });
    S.keyDown((e) => { if (e.repeat) return isAction(e) || e.code.startsWith('Arrow'); if (isAction(e) || e.code.startsWith('Arrow') || e.code.startsWith('Key')) { hit(); return true; } return false; });
    S.expose({ game: 'tap', hit, get fill() { return fill; } });

    await S.loop((dt) => {
      t += dt;
      if (full) return false;
      fill = Math.max(0, fill - decay * dt);
      squash = Math.max(0, squash - dt * 7);
      const wob = Math.sin(t * 22) * 4 * fill;
      ic.style.transform = `rotate(${wob}deg) scale(${1 + squash * 0.12}, ${1 - squash * 0.08})`;
      fg.setAttribute('stroke-dashoffset', String(C * (1 - fill)));
      pct.textContent = Math.round(fill * 100) + '%';
      timer.set(1 - t / limit);
      return t < limit && fill < 1;
    });
    running = false;
    const won = full;
    if (full) fill = 1;
    if (won) { const c = S.center(ic); S.fx.burst(c.x, c.y, { kind: 'ring', speed: 420 }); S.fx.burst(c.x, c.y, { kind: 'petal', count: 30, speed: 480 }); }
    await S.result({ won, score: fill, title: won ? 'Wonderful!' : fill > 0.6 ? 'Almost!' : 'Good try!', sub: won ? `Done in ${t.toFixed(1)} seconds` : fill > 0.6 ? `${Math.round(fill * 100)}% - so close` : 'You gave it everything!' });
    return { score: clamp(fill, 0, 1), won, time: +t.toFixed(2), taps };
  });
}
