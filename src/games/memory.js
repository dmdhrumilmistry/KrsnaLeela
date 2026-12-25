// memory - turn over two cards at a time and match the pairs.
// params: title, hint, icons [icon names - each becomes a pair, 3..8; repeats are
//   ignored], seconds (time limit, default 60; 0 = none)
// Click / tap, or arrows and Space.
// result: { moves, won (all pairs), score (1 efficient .. 0.4 many moves; 0.8 * found/pairs if time ran out), pairs }
import { withStage, el, icon, isAction, num, clamp, shuffle } from './kit.js';

const BACK = `<svg viewBox="0 0 100 100"><g fill="none" stroke="#ffcf6a" stroke-width="2.2" opacity=".9">
${Array.from({ length: 8 }, (_, i) => `<path d="M50 50C44 38 44 24 50 12 56 24 56 38 50 50z" transform="rotate(${i * 45} 50 50)"/>`).join('')}
<circle cx="50" cy="50" r="7" fill="#ffcf6a"/><circle cx="50" cy="50" r="44" stroke-dasharray="2 5"/></g></svg>`;

export default async function memory(ctx, p = {}) {
  let icons = Array.isArray(p.icons) && p.icons.length ? p.icons : ['keep_lotus', 'flute', 'keep_conch', 'item_butter', 'keep_feather', 'keep_bell'];
  icons = [...new Set(icons.map(String))].slice(0, 8);
  while (icons.length < 3) icons.push(['keep_lotus', 'flute', 'keep_bell', 'item_butter'].find((x) => !icons.includes(x)));
  return withStage(ctx, { title: p.title || 'Match the pairs', hint: p.hint || 'Turn over two cards at a time and find the matching pairs.', icon: icons[0] }, async (S) => {
    const pairs = icons.length;
    const limit = num(p.seconds, 60);
    const faces = shuffle([...icons, ...icons]);
    const n = faces.length;
    const grid = el('div', 'kg-grid'); S.play.appendChild(grid);
    const cards = faces.map((f, i) => {
      const c = el('div', 'kg-mcard', `<div class="face back">${BACK}</div><div class="face front">${icon(f)}</div>`);
      c.style.animationDelay = (i * 0.03) + 's';
      grid.appendChild(c);
      return { el: c, face: f, up: false, done: false };
    });
    let cols = 4;
    const layout = () => {
      const { w, h } = S.size();
      const portrait = h > w * 1.2;
      cols = portrait ? (n <= 12 ? 3 : 4) : (n <= 8 ? 4 : n <= 10 ? 5 : n === 12 ? 6 : n === 14 ? 7 : 8);
      if (!portrait && n === 16) cols = 8;
      const rows = Math.ceil(n / cols);
      const gap = Math.max(8, Math.min(14, w * 0.015));
      const cw = Math.min(140, (w * 0.92 - gap * (cols - 1)) / cols, (h - (portrait ? 250 : 200) - gap * (rows - 1)) / rows);
      grid.style.setProperty('--cw', Math.floor(cw) + 'px');
      grid.style.setProperty('--gap', gap + 'px');
      grid.style.gridTemplateColumns = `repeat(${cols}, var(--cw))`;
    };
    layout(); S.onResize = layout;
    const movesChip = S.chip('l', 'star', 'Moves 0');
    const timeChip = limit > 0 ? S.chip('r', 'sun', `${limit}`) : null;

    await S.intro({ how: { desk: 'Click two cards, or arrows and <kbd>Space</kbd>', touch: 'Tap two cards to turn them over' } });

    let open = [], busy = false, matched = 0, moves = 0, focus = -1, t = 0;
    const flip = async (i) => {
      const c = cards[i];
      if (busy || c.up || c.done) return;
      busy = true;
      c.up = true; c.el.classList.add('up');
      S.sfx('ui_click', 0.5, 1 + open.length * 0.15);
      open.push(i);
      await S.wait(0.3);
      if (open.length < 2) { busy = false; return; }
      moves++; movesChip.set(`Moves ${moves}`);
      const [a, b] = open; open = [];
      if (cards[a].face === cards[b].face) {
        matched++;
        S.sfx('chime', 0.7, 1 + matched * 0.08); S.sfx('sparkle', 0.4);
        for (const k of [a, b]) {
          cards[k].done = true; cards[k].el.classList.add('done');
          const cc = S.center(cards[k].el);
          S.fx.burst(cc.x, cc.y, { kind: 'spark', count: 12, speed: 220 });
        }
        const cc = S.center(cards[b].el);
        S.fx.burst(cc.x, cc.y, { kind: 'petal', count: 10, speed: 280, up: 80 });
        if (matched < pairs) S.pop(['A pair!', 'Lovely!', 'Well spotted!'][matched % 3], cc.x, cc.y - 60, 'good');
      } else {
        S.sfx('miss', 0.2);
        await S.wait(0.55);
        for (const k of [a, b]) { cards[k].up = false; cards[k].el.classList.remove('up'); }
        await S.wait(0.25);
      }
      busy = false;
    };
    cards.forEach((c, i) => S.on(c.el, 'pointerdown', (e) => { e.preventDefault(); flip(i); }));
    const showFocus = () => cards.forEach((c, i) => c.el.classList.toggle('focus', i === focus));
    S.keyDown((e) => {
      const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols }[e.code];
      if (d) { focus = focus < 0 ? 0 : clamp(focus + d, 0, n - 1); showFocus(); S.sfx('ui_hover', 0.25); return true; }
      if (isAction(e)) { if (!e.repeat) { if (focus < 0) { focus = 0; showFocus(); } else flip(focus); } return true; }
      return false;
    });
    S.expose({ game: 'memory', faces, flip, get busy() { return busy; }, get done() { return cards.map((c) => c.done); } });

    await S.loop((dt) => {
      t += dt;
      if (timeChip) timeChip.set(`${Math.max(0, Math.ceil(limit - t))}`);
      return matched < pairs && (limit <= 0 || t < limit);
    });
    await S.wait(0.5);
    const won = matched >= pairs;
    const score = won ? clamp(1 - (moves - pairs) / (pairs * 3), 0.4, 1) : 0.8 * matched / pairs;
    await S.result({ won, score, title: won ? 'All matched!' : 'Time\'s up - well tried!', sub: won ? `${pairs} pairs in ${moves} moves` : `${matched} of ${pairs} pairs found` });
    return { moves, won, score, pairs: matched };
  });
}
