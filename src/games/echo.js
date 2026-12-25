// echo - Kṛṣṇa plays a tune on four lotus pads; play it back.
// Tap / click the pads, keys 1-4, arrows or W A S D.
// params: title, hint, rounds (3..5, default 4), start_len (default 3).
// Each round the tune grows by one note; a wrong note replays the tune (two
// tries per round, never punishing).
// result: { score 0..1, rounds (cleared), won }
import { withStage, el, icon, num, clamp, randi, flute } from './kit.js';

// left, top, bottom, right
const POS = [[16, 50], [50, 17], [50, 83], [84, 50]];
const FREQ = [523.25, 659.25, 587.33, 783.99];         // Sa Ga Re Pa
const FLOWERS = ['lotus', 'flower', 'kadamba', 'lotus'];
const LEAF = [['#86c870', '#2c6b34'], ['#9ccf6a', '#3a7030'], ['#7cc488', '#24604a'], ['#8cc07a', '#2e5e3a']];
const GLOW = ['#ffb0c8', '#ffd27a', '#ffb05a', '#b8d0ff'];

export default async function echo(ctx, p = {}) {
  return withStage(ctx, { title: p.title || 'Kṛṣṇa\'s flute', hint: p.hint || 'Listen to the flute, then play the same notes back.', icon: 'flute' }, async (S) => {
    const rounds = clamp(Math.round(num(p.rounds, 4)), 3, 5);
    const startLen = clamp(Math.round(num(p.start_len, 3)), 1, 6);
    const pond = el('div', 'kg-pond'); S.play.appendChild(pond);
    const fl = el('div', 'kg-flutebox', icon('flute')); pond.appendChild(fl);
    S.sayEl.style.bottom = 'calc(max(14px, env(safe-area-inset-bottom)) + 26px)';
    const dots = el('div', 'kg-dots', Array.from({ length: rounds }, () => '<i></i>').join('')); S.root.appendChild(dots);
    dots.style.bottom = 'max(14px, env(safe-area-inset-bottom))';
    const keysTxt = ['1', '2', '3', '4'];
    const pads = POS.map(([x, y], i) => {
      const pad = el('div', 'kg-pad', `<div class="glow" style="background:radial-gradient(circle, ${GLOW[i]}ee, ${GLOW[i]}55 45%, transparent 70%)"></div><div class="leaf" style="--c1:${LEAF[i][0]};--c2:${LEAF[i][1]}"></div><div class="flower" ${i === 3 ? 'style="filter:hue-rotate(200deg) saturate(1.2) drop-shadow(0 6px 6px #0008)"' : ''}>${icon(FLOWERS[i])}</div><div class="num${y > 60 ? ' side' : ''}">${S.touch ? '' : keysTxt[i]}</div>`);
      pad.style.left = x + '%'; pad.style.top = y + '%';
      pond.appendChild(pad);
      return pad;
    });

    await S.intro({ how: { desk: 'Click the pads, or keys <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> / arrows', touch: 'Listen, then tap the same lotus pads' } });

    const light = (i, vol = 0.32) => {
      const pad = pads[i];
      pad.classList.remove('lit', 'wrong'); void pad.offsetWidth; pad.classList.add('lit');
      flute(ctx, FREQ[i], 0.5, vol);
      const c = S.center(pad);
      S.fx.burst(c.x, c.y, { kind: 'ring', speed: 220, colors: [GLOW[i]] });
      S.fx.burst(c.x, c.y, { kind: 'spark', count: 6, speed: 180, colors: [GLOW[i], '#fff6c8'] });
    };
    let accept = false, waiter = null, hintTok = null;
    const press = (i) => {
      if (!accept) return;
      light(i);
      if (waiter) waiter(i);
    };
    pads.forEach((pad, i) => S.on(pad, 'pointerdown', (e) => { e.preventDefault(); press(i); }));
    S.keyDown((e) => {
      const map = { Digit1: 0, Numpad1: 0, ArrowLeft: 0, KeyA: 0, Digit2: 1, Numpad2: 1, ArrowUp: 1, KeyW: 1, Digit3: 2, Numpad3: 2, ArrowDown: 2, KeyS: 2, Digit4: 3, Numpad4: 3, ArrowRight: 3, KeyD: 3 };
      if (!(e.code in map)) return false;
      if (!e.repeat) press(map[e.code]);
      return true;
    });
    const nextPress = () => new Promise((r) => { waiter = (i) => { waiter = null; r(i); }; });

    const seq = [];
    for (let i = 0; i < startLen - 1; i++) seq.push(randi(4));
    S.expose({ game: 'echo', seq, press, get accept() { return accept; } });

    const listen = async () => {
      accept = false;
      S.say('Listen...', 'soft', 0);
      fl.classList.add('play');
      await S.wait(0.7);
      for (const i of seq) { light(i, 0.36); await S.wait(0.62); }
      fl.classList.remove('play');
    };
    const repeat = async () => {
      S.say('Your turn!', '', 0);
      accept = true;
      for (let k = 0; k < seq.length; k++) {
        // stuck? after a quiet while the next pad glows (no sound) to help a little one along
        const tok = {}; hintTok = tok;
        (async () => {
          await S.wait(k === 0 ? 8 : 6);
          if (hintTok !== tok || !accept || S.dead) return;
          const h = pads[seq[k]]; h.classList.remove('lit'); void h.offsetWidth; h.classList.add('lit');
          S.say('This one...', 'soft', 0);
        })();
        const i = await nextPress();
        hintTok = null;
        if (S.dead) return false;
        if (i !== seq[k]) {
          accept = false;
          S.sfx('miss', 0.35);
          pads[i].classList.remove('lit'); void pads[i].offsetWidth; pads[i].classList.add('wrong');
          return false;
        }
        S.say(`${k + 1} / ${seq.length}`, '', 0);
      }
      accept = false;
      return true;
    };

    let cleared = 0, lastOk = true;
    for (let r = 0; r < rounds; r++) {
      // the tune grows by a note after a success; after a miss it stays as long (a fresh last note)
      if (lastOk || !seq.length) seq.push(randi(4)); else seq[seq.length - 1] = randi(4);
      dots.querySelectorAll('i').forEach((d, k) => { d.classList.toggle('now', k === r); });
      let ok = false;
      for (let attempt = 0; attempt < 2 && !ok; attempt++) {
        await listen();
        ok = await repeat();
        if (S.dead) return { score: 0, rounds: cleared, won: false };
        if (!ok) { S.say(attempt === 0 ? 'Almost! Listen once more...' : 'Never mind - here is a new one!', 'soft', 0); await S.wait(1.1); }
      }
      lastOk = ok;
      if (ok) {
        cleared++;
        dots.querySelectorAll('i')[r].classList.add('on');
        S.say('Beautiful!', '', 0);
        S.sfx('sparkle', 0.5);
        const c = S.center(pond);
        S.fx.burst(c.x, c.y, { kind: 'petal', count: 16, speed: 320, up: 100 });
        await S.wait(0.9);
      }
    }
    S.say('', '', 0);
    const score = cleared / rounds;
    const won = score >= 0.5;
    await S.result({ won, score, title: won ? 'Kṛṣṇa smiles!' : 'What a sweet tune!', sub: `${cleared} of ${rounds} tunes played back`, iconName: 'flute' });
    return { score, rounds: cleared, won };
  });
}
