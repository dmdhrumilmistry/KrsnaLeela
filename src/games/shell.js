// shell - butter hides under one of the clay pots; the pots shuffle; find it.
// params: title, hint, pots (3..4, default 3), swaps (default 6),
//   speed (shuffle speed multiplier, default 1.0), prize_icon (default "item_butter").
// Click / tap a pot, or left / right and Space. Two guesses.
// result: { won, score (1 first try, 0.5 second, 0 not found), tries }
import { withStage, el, icon, isAction, num, clamp, randi, ease } from './kit.js';

const ARROW = '<svg viewBox="0 0 30 30"><path d="M15 28L3 12h7V2h10v10h7z" fill="#ffcf6a" stroke="#3a2418" stroke-width="2" stroke-linejoin="round"/></svg>';

export default async function shell(ctx, p = {}) {
  const prizeIcon = p.prize_icon || 'item_butter';
  return withStage(ctx, { title: p.title || 'Where is the butter?', hint: p.hint || 'Watch the pots, then pick the one hiding the butter!', icon: prizeIcon }, async (S) => {
    const n = clamp(Math.round(num(p.pots, 3)), 3, 4);
    const swaps = Math.max(1, Math.round(num(p.swaps, 6)));
    const speed = Math.max(0.3, num(p.speed, 1));
    const row = el('div', 'kg-shellrow', '<div class="ground"></div>'); S.play.appendChild(row);
    const prize = randi(n);
    const order = Array.from({ length: n }, (_, i) => i);        // order[slot] = pot
    const cups = [];
    for (let i = 0; i < n; i++) {
      const c = el('div', 'kg-cup', `<div class="prize">${icon(prizeIcon)}</div><div class="lid">${icon('pot')}</div><div class="arrow">${ARROW}</div>`);
      row.appendChild(c);
      cups.push({ el: c, lid: c.querySelector('.lid'), prize: c.querySelector('.prize'), x: 0, y: 0, s: 1 });
    }
    let W = 0, spacing = 0, pw = 0;
    const slotX = (s) => W / 2 + (s - (n - 1) / 2) * spacing;
    const place = () => {
      for (const c of cups) c.el.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
    };
    const layout = () => {
      W = row.getBoundingClientRect().width;
      spacing = Math.min(210, W / n);
      pw = Math.min(150, spacing * 0.86);
      row.style.setProperty('--pw', pw + 'px');
      order.forEach((pot, s) => { cups[pot].x = slotX(s); cups[pot].y = 0; });
      place();
      cups.forEach((c) => { c.el.style.left = '0px'; c.el.style.top = (160 - pw) + 'px'; });
    };
    layout(); S.onResize = layout;
    cups[prize].prize.classList.add('show');

    await S.intro({ how: { desk: 'Click a pot, or <kbd>&larr;</kbd><kbd>&rarr;</kbd> and <kbd>Space</kbd>', touch: 'Watch closely, then tap a pot' } });

    const lift = async (i, up) => {
      const lid = cups[i].lid;
      S.sfx('ui_hover', 0.5, up ? 0.9 : 1.1);
      await S.tween(0.32, (k) => {
        const v = up ? k : 1 - k;
        lid.style.transform = `translateY(${-v * pw * 0.62}px) rotate(${-v * 10}deg)`;
      }, up ? ease.outBack : ease.outCubic);
    };
    const swap = async (a, b, dur) => {
      const sa = order.indexOf(a), sb = order.indexOf(b);
      order[sa] = b; order[sb] = a;
      const ax = cups[a].x, bx = cups[b].x;
      S.sfx('whoosh', 0.4, 0.9 + Math.random() * 0.3);
      await S.tween(dur, (k) => {
        const s = Math.sin(k * Math.PI);
        cups[a].x = ax + (bx - ax) * k; cups[a].y = -s * pw * 0.22; cups[a].s = 1 + s * 0.06;
        cups[b].x = bx + (ax - bx) * k; cups[b].y = s * pw * 0.12; cups[b].s = 1 - s * 0.08;
        cups[a].el.style.zIndex = 2; cups[b].el.style.zIndex = 1;
        place();
      }, ease.inOutSine);
    };

    S.say('Look closely...', 'soft', 0);
    await S.wait(0.3);
    await lift(prize, true);
    const c0 = S.center(cups[prize].prize);
    S.fx.burst(c0.x, c0.y, { kind: 'spark', count: 12, speed: 200 });
    S.sfx('sparkle', 0.5);
    await S.wait(0.9);
    await lift(prize, false);
    cups[prize].prize.classList.remove('show');
    S.say('Shuffling!', '', 0);
    for (let k = 0; k < swaps; k++) {
      const a = randi(n);
      const b = (a + 1 + randi(n - 1)) % n;
      await swap(a, b, Math.max(0.45, 0.48 / speed));   // never too quick for young eyes
      if (S.dead) return { won: false, score: 0, tries: 0 };
    }

    // guessing
    let focus = order[Math.floor(n / 2)], accept = false, waiter = null;
    const showFocus = () => cups.forEach((c, i) => c.el.classList.toggle('focus', accept && i === focus && !S.touch));
    const choose = (i) => { if (!accept) return; S.sfx('ui_click', 0.5); accept = false; showFocus(); waiter?.(i); };
    cups.forEach((c, i) => S.on(c.el, 'pointerdown', (e) => { e.preventDefault(); choose(i); }));
    S.keyDown((e) => {
      if (!accept) return false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowRight' || e.code === 'KeyD') {
        const dir = (e.code === 'ArrowRight' || e.code === 'KeyD') ? 1 : -1;
        focus = order[clamp(order.indexOf(focus) + dir, 0, n - 1)];
        showFocus(); S.sfx('ui_hover', 0.4); return true;
      }
      if (isAction(e)) { if (!e.repeat) choose(focus); return true; }
      const d = Number(e.key);
      if (d >= 1 && d <= n) { choose(order[d - 1]); return true; }
      return false;
    });
    S.expose({ game: 'shell', choose, get prize() { return prize; }, get accept() { return accept; } });

    let found = false, tries = 0;
    while (tries < 2 && !found) {
      S.say(tries === 0 ? 'Which pot?' : 'Try another one!', '', 0);
      accept = true; showFocus();
      const choice = await new Promise((r) => { waiter = (i) => { waiter = null; r(i); }; });
      if (S.dead) return { won: false, score: 0, tries };
      tries++;
      if (choice === prize) found = true;
      else {
        S.sfx('miss', 0.35);
        await lift(choice, true);
        S.say(tries < 2 ? 'Empty!' : 'Not this one!', 'soft', 0);
        await S.wait(0.6);
        await lift(choice, false);
      }
    }
    cups[prize].prize.classList.add('show');
    S.say(found ? 'You found it!' : 'Here it was!', '', 0);
    await lift(prize, true);
    const c = S.center(cups[prize].prize);
    if (found) {
      S.sfx('butter_squelch', 0.6);
      S.fx.burst(c.x, c.y, { kind: 'ring', speed: 320 });
      S.fx.burst(c.x, c.y, { kind: 'petal', count: 26, speed: 400, up: 120 });
    }
    cups[prize].prize.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
    await S.wait(0.9);
    S.say('', '', 0);
    const score = found ? (tries === 1 ? 1 : 0.5) : 0;
    await S.result({ won: found, score, title: found ? (tries === 1 ? 'Sharp eyes!' : 'You found it!') : 'Here it was!', sub: found ? (tries === 1 ? 'Found on the first try' : 'Found on the second try') : 'The pots were too quick this time', iconName: prizeIcon });
    return { won: found, score, tries };
  });
}
