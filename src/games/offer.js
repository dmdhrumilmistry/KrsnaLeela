// offer - choose the offerings that suit the occasion.
// params: title, hint, items [{ icon, name, good: bool }], need (how many fitting
//   ones to choose, default = number of good items)
// Click / tap a card, or arrows and Space. A wrong card just gives a gentle shake.
// result: { score = need / (need + 0.5 wrong), won (always true once done), wrong }
import { withStage, el, icon, isAction, num, clamp, shuffle } from './kit.js';

const NO = ['Hmm... perhaps something else would suit better.', 'Not quite - look again.', 'Something gentler, perhaps?'];
const YES = ['Yes, that\'s lovely!', 'Perfect!', 'How thoughtful!', 'Just right!'];

export default async function offer(ctx, p = {}) {
  const items = Array.isArray(p.items) && p.items.length ? p.items : [
    { icon: 'item_flower', name: 'Flowers', good: true }, { icon: 'keep_lamp', name: 'A lamp', good: true },
    { icon: 'item_butter', name: 'Butter', good: true }, { icon: 'keep_stone', name: 'A stone', good: false },
  ];
  const goodN = items.filter((it) => it.good).length;
  const need = clamp(Math.round(num(p.need, goodN)), 1, Math.max(1, goodN));
  return withStage(ctx, { title: p.title || 'What shall we offer?', hint: p.hint || `Choose ${need} fitting offerings.`, icon: 'keep_lamp' }, async (S) => {
    const wrap = el('div', 'kg-cards'); S.play.appendChild(wrap);
    const perRow = items.length <= 4 ? items.length : items.length <= 6 ? 3 : 4;
    wrap.style.maxWidth = `min(96vw, ${perRow * 168}px)`;
    const thali = el('div', 'kg-thali'); S.root.appendChild(thali);
    const chip = S.chip('l', 'heart', `0 / ${need}`);
    const order = shuffle(items.slice());
    const cards = order.map((it, i) => {
      const b = el('button', 'kg-btn kg-offer', `<div class="pic">${icon(it.icon || 'star')}</div><div class="name"></div>`);
      b.querySelector('.name').textContent = S.t(it.name || '');
      b.style.animationDelay = (0.05 * i) + 's';
      wrap.appendChild(b);
      return { el: b, it };
    });

    await S.intro({ how: { desk: 'Click a card, or <kbd>&larr;</kbd><kbd>&rarr;</kbd> and <kbd>Space</kbd>', touch: 'Tap the offerings that fit' } });

    let right = 0, wrong = 0, focus = -1, done = null;
    const finished = new Promise((r) => { done = r; });
    const choose = (c) => {
      if (right >= need || c.el.classList.contains('chosen')) return;
      const cc = S.center(c.el);
      if (c.it.good) {
        right++;
        c.el.classList.add('chosen');
        S.sfx('chime', 0.7, 0.9 + right * 0.12); S.sfx('sparkle', 0.4);
        S.fx.burst(cc.x, cc.y, { kind: 'ring', speed: 260 });
        S.fx.burst(cc.x, cc.y, { kind: 'petal', count: 14, speed: 320, up: 80 });
        const got = el('div', 'got', icon(c.it.icon || 'star')); thali.appendChild(got);
        chip.set(`${right} / ${need}`); chip.bump();
        S.say(YES[(right - 1) % YES.length], '', 1.3);
        if (right >= need) done();
        else moveFocus(1, true);
      } else {
        wrong++;
        S.sfx('miss', 0.35);
        c.el.classList.remove('no'); void c.el.offsetWidth; c.el.classList.add('no');
        S.say(NO[(wrong - 1) % NO.length], 'soft', 1.8);
        // a little help after a few misses: the fitting ones glow softly
        if (wrong >= 3) cards.forEach((k) => k.el.classList.toggle('hint', !!k.it.good && !k.el.classList.contains('chosen')));
      }
    };
    const avail = () => cards.filter((c) => !c.el.classList.contains('chosen'));
    const moveFocus = (d, keep = false) => {
      const list = avail(); if (!list.length) return;
      let i = list.findIndex((c) => cards.indexOf(c) === focus);
      if (keep && i < 0) i = 0; else i = ((i < 0 ? (d > 0 ? -1 : 0) : i) + d + list.length) % list.length;
      focus = cards.indexOf(list[i]);
      if (S.touch && keep) return;
      cards.forEach((c, k) => c.el.classList.toggle('focus', k === focus));
    };
    cards.forEach((c) => S.on(c.el, 'pointerdown', (e) => { e.preventDefault(); choose(c); }));
    S.keyDown((e) => {
      if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(e.code)) { moveFocus(-1); S.sfx('ui_hover', 0.3); return true; }
      if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS', 'Tab'].includes(e.code)) { moveFocus(1); S.sfx('ui_hover', 0.3); return true; }
      if (isAction(e)) { if (e.repeat) return true; if (focus < 0) { moveFocus(1); S.sfx('ui_hover', 0.3); } else choose(cards[focus]); return true; }
      return false;
    });
    S.expose({ game: 'offer', cards: cards.map((c) => ({ good: !!c.it.good, pick: () => choose(c) })) });
    await finished;
    cards.forEach((c) => { c.el.style.pointerEvents = 'none'; });
    await S.wait(0.8);
    const score = clamp(need / (need + 0.5 * wrong), 0, 1);
    await S.result({ won: true, score, title: wrong === 0 ? 'How thoughtful!' : 'A lovely offering!', sub: wrong === 0 ? 'Every choice was right' : `${need} offerings chosen`, iconName: 'keep_lamp' });
    return { score, won: true, wrong };
  });
}
