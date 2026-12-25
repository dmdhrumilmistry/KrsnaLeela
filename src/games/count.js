// count - animals walk past one after another; count them, then answer.
// params: animal (rig id: "calf" | "cow" | "cow_brown", default "calf"),
//   total (default 7), question, rows (paths across the meadow, default 3)
// result: { correct, won (= correct), score (1 right, 0.5 off by one, else 0.2), answer, total }
import { withStage, el, icon, num, clamp, rand, shuffle, isAction } from './kit.js';
import { animalSVG } from './icons.js';

export default async function count(ctx, p = {}) {
  const animal = String(p.animal || 'calf');
  const kind = animal.includes('calf') ? 'calf' : animal === 'cow_brown' ? 'cow_brown' : 'cow';
  const plural = kind === 'calf' ? 'calves' : 'cows';
  return withStage(ctx, { title: p.title || 'Count them!', hint: p.hint || `Count the ${plural} as they pass by.`, icon: kind === 'calf' ? 'calf' : 'aff_cows' }, async (S) => {
    const total = clamp(Math.round(num(p.total, 7)), 1, 30);
    const rows = clamp(Math.round(num(p.rows, 3)), 1, 4);
    const meadow = el('div', 'kg-meadow'); S.play.appendChild(meadow);
    const tally = el('div', 'kg-tally', 'Count carefully...'); S.root.appendChild(tally);
    let W = 0, H = 0;
    const layout = () => { const r = meadow.getBoundingClientRect(); W = r.width; H = r.height; };
    layout(); S.onResize = layout;

    await S.intro({ how: { desk: 'Watch and count - press <kbd>Space</kbd> for each one if you like - then pick the number', touch: 'Watch and count - tap for each one if you like - then tap the number' } });

    // your own tally: a tap or Space for each animal you see (just a help - only the answer counts)
    let mine = 0, phase = 'watch', pick = null;
    const tick = () => {
      if (phase !== 'watch') return false;
      mine++;
      tally.innerHTML = `Your count <b>${mine}</b>`;
      tally.animate([{ transform: 'translateX(-50%) scale(1.25)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 220, easing: 'ease-out' });
      S.sfx('ui_click', 0.45, 1 + Math.min(mine, 20) * 0.03);
      const c = S.center(tally); S.fx.burst(c.x, c.y - 10, { kind: 'spark', count: 5, speed: 140 });
      return true;
    };
    S.pointer({ down: (e) => { if (phase === 'watch') { e.preventDefault(); tick(); } } });
    S.keyDown((e) => (isAction(e) && !e.repeat ? tick() : false));

    const dir = Math.random() < 0.5 ? 1 : -1;
    const walkers = [];
    const base = Math.min(1, Math.max(0.55, W / 900));
    let spawned = 0, gap = 0.6, t = 0, done = 0;
    const spawn = () => {
      const row = spawned % rows;
      const depth = rows === 1 ? 1 : row / (rows - 1);            // 0 back .. 1 front
      const sc = (0.62 + 0.38 * depth) * base * (kind === 'calf' ? 0.78 : 1);
      const w = 200 * sc;
      const e = el('div', 'kg-walker' + (dir < 0 ? ' flip' : ''), animalSVG(kind));
      e.style.width = w + 'px'; e.style.zIndex = String(10 + row);
      const speed = rand(150, 230) * base * (0.8 + 0.2 * depth);
      e.style.setProperty('--gait', (0.5 * (1.2 - depth * 0.2) * (190 / speed)).toFixed(2) + 's');
      e.style.filter = `brightness(${0.78 + 0.22 * depth}) drop-shadow(0 6px 6px rgba(0,0,0,.4))`;
      meadow.appendChild(e);
      const y = Math.max(w * 0.7, H * (0.12 + 0.62 * depth) + rand(-6, 6));   // never clipped by the meadow's top edge
      const graze = Math.random() < 0.3 ? rand(0.35, 0.6) : -1;
      walkers.push({ el: e, x: dir > 0 ? -w - 20 : W + 20, y, w, v: speed * dir, graze, grazeT: rand(0.8, 1.5), state: 'walk', bob: rand(0, 6) });
      spawned++;
      if (spawned % 3 === 0) S.sfx('cow_bell', 0.3, rand(0.9, 1.2));
      if (Math.random() < 0.25) S.sfx(kind === 'calf' ? 'calf_moo' : 'cow_moo', 0.25, rand(0.9, 1.15));
    };
    S.expose({ game: 'count', total, get phase() { return phase; }, answer: (v) => pick?.(v) });
    await S.loop((dt) => {
      t += dt;
      gap -= dt;
      if (spawned < total && gap <= 0) { spawn(); gap = Math.random() > 0.2 ? rand(0.6, 1.3) : 0.18; }
      for (const a of walkers) {
        if (a.state === 'gone') continue;
        if (a.state === 'walk') {
          a.x += a.v * dt;
          const f = dir > 0 ? (a.x + a.w) / (W + a.w) : 1 - a.x / W;
          if (a.graze > 0 && f >= a.graze) { a.state = 'graze'; a.el.classList.add('graze'); a.graze = -1; }
        } else if (a.state === 'graze') {
          a.grazeT -= dt;
          if (a.grazeT <= 0) { a.state = 'walk'; a.el.classList.remove('graze'); }
        }
        const bob = a.state === 'walk' ? Math.abs(Math.sin(t * 6 + a.bob)) * 3 : 0;
        a.el.style.transform = `translate(${a.x}px, ${a.y - a.w * 0.65 - bob}px)`;
        if ((dir > 0 && a.x > W + 20) || (dir < 0 && a.x < -a.w - 20)) { a.state = 'gone'; a.el.remove(); done++; }
      }
      return done < total && t < 60;
    });
    walkers.forEach((a) => a.el.remove());
    if (!mine) tally.remove();

    // the question
    phase = 'ask';
    const opts = [total];
    for (const v of shuffle([total - 2, total - 1, total + 1, total + 2, total + 3])) if (v >= 1 && opts.length < 4) opts.push(v);
    shuffle(opts);
    const q = el('div', 'kg-question'); q.textContent = S.t(p.question || `How many ${plural} walked by?`); S.root.appendChild(q);
    const ans = el('div', 'kg-answers'); S.root.appendChild(ans);
    const btns = opts.map((v, i) => {
      const b = el('button', 'kg-btn', `${v}${S.touch ? '' : `<small>${i + 1}</small>`}`);
      b.style.animationDelay = i * 0.07 + 's';
      ans.appendChild(b);
      return b;
    });
    let focus = -1;
    const chosen = await new Promise((resolve) => {
      pick = (v) => { pick = null; resolve(v); };
      btns.forEach((b, i) => S.on(b, 'pointerdown', (e) => { e.preventDefault(); S.sfx('ui_click', 0.5); pick?.(opts[i]); }));
      S.keyDown((e) => {
        if (!pick) return false;
        const d = Number(e.key);
        if (d >= 1 && d <= opts.length) { S.sfx('ui_click', 0.5); pick(opts[d - 1]); return true; }
        if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
          focus = (focus + ((e.code === 'ArrowLeft' || e.code === 'ArrowUp') ? opts.length - 1 : 1)) % opts.length;
          btns.forEach((b, i) => b.classList.toggle('focus', i === focus)); S.sfx('ui_hover', 0.4); return true;
        }
        if ((e.code === 'Space' || e.code === 'Enter') && focus >= 0) { pick(opts[focus]); return true; }
        return false;
      });
    });
    if (S.dead) return { correct: false, won: false, score: 0, answer: chosen, total };
    const ok = chosen === total;
    btns.forEach((b, i) => { b.classList.add(opts[i] === total ? 'right' : 'wrong'); });
    const rb = btns[opts.indexOf(total)];
    const c = S.center(rb);
    S.fx.burst(c.x, c.y, { kind: 'ring', speed: 300 });
    if (ok) S.fx.burst(c.x, c.y, { kind: 'petal', count: 24, speed: 380, up: 100 });
    S.sfx(ok ? 'chime' : 'miss', 0.5);
    await S.wait(1.1);
    q.remove(); ans.remove(); tally.remove();
    const score = ok ? 1 : Math.abs(chosen - total) === 1 ? 0.5 : 0.2;
    await S.result({ won: ok, score, title: ok ? `Yes! ${total}!` : `It was ${total}!`, sub: ok ? 'Counted every one' : `You said ${chosen}`, iconName: kind === 'calf' ? 'calf' : 'aff_cows' });
    return { correct: ok, won: ok, score, answer: chosen, total };
  });
}
