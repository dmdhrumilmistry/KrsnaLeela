// rhythm - hit the notes as they reach the ring, in time with the music.
// params: title, hint, music (rasa / kirtan / vraja_day / danger / battle / mathura /
//   dvaraka ...), beats (16..40, default 24), icon (note icon, default "lotus"),
//   lanes (1 = one button: Space / tap; 2 = left / right: A D or arrows, or tap
//   each half of the screen)
// result: { score 0..1, hits, misses, perfect, won (score >= 0.5) }
//
// Timing: a steady beat grid from the track's tempo (ctx.musicInfo(name) or the
// table below, same numbers as public/audio/manifest.json), clocked from the
// moment ctx.music(name) is called and, when the director offers
// ctx.musicTime() (seconds into the current track), gently locked to it.
import { withStage, el, icon, isAction, num, clamp, rand } from './kit.js';

const TEMPO = {
  vraja_morning: 72, vraja_day: 96, vraja_evening: 60, forest: 80, danger: 100, battle: 120, rasa: 88, kirtan: 92,
  flute_call: 60, separation: 56, mathura: 90, dvaraka: 60, story: 64, title: 70, victory: 100,
};
const PERFECT = 0.085, GOOD = 0.18, TRAVEL = 1.6;

export default async function rhythm(ctx, p = {}) {
  const lanes = clamp(Math.round(num(p.lanes, 1)), 1, 2);
  const hint = p.hint || (lanes === 1 ? 'Press when a lotus reaches the ring!' : 'Left and right - step with the beat!');
  return withStage(ctx, { title: p.title || 'Kīrtana', hint, icon: p.icon || 'lotus' }, async (S) => {
    const track = p.music || 'vraja_day';
    let info = null;
    try { info = ctx.musicInfo?.(track); } catch { /* none */ }
    const bpm = num(info?.bpm, TEMPO[track] || 96);
    const beat = 60 / bpm;
    const first = num(info?.first_beat_sec, 0);
    const total = clamp(Math.round(num(p.beats, 24)), 16, 40);

    // ---- build the stage
    const lanesEl = el('div', 'kg-lanes'); S.play.appendChild(lanesEl);
    const noteLayer = el('div'); noteLayer.style.cssText = 'position:absolute;inset:0'; lanesEl.appendChild(noteLayer);
    const xs = lanes === 1 ? [0.5] : [0.3, 0.7];
    const touch = S.touch;
    const keyLabels = lanes === 1 ? [touch ? 'tap' : '<kbd>Space</kbd> or tap'] : (touch ? ['tap left', 'tap right'] : ['<kbd>A</kbd> or <kbd>&larr;</kbd>', '<kbd>D</kbd> or <kbd>&rarr;</kbd>']);
    const targets = xs.map((x, i) => {
      const ln = el('div', 'kg-lane'); ln.style.left = x * 100 + '%'; lanesEl.appendChild(ln);
      const tg = el('div', 'kg-target', `<div class="flash"></div><div class="key">${keyLabels[i]}</div>`);
      tg.style.left = x * 100 + '%'; lanesEl.appendChild(tg);
      return tg;
    });
    const combo = el('div', 'kg-combo'); S.root.appendChild(combo);
    const prog = el('div', 'kg-progress', '<i></i>'); S.root.appendChild(prog);
    const progI = prog.querySelector('i');
    let W = 0, H = 0, ringY = 0;
    const layout = () => {
      const r = lanesEl.getBoundingClientRect(); W = r.width; H = r.height;
      ringY = H * (H > W * 1.3 ? 0.8 : 0.78);
      targets.forEach((tg) => { tg.style.top = ringY + 'px'; });
      lanesEl.querySelectorAll('.kg-lane').forEach((ln) => { ln.style.bottom = (H - ringY + 55) + 'px'; });
    };
    layout(); S.onResize = layout;

    await S.intro({ how: lanes === 1
      ? { desk: 'Press <kbd>Space</kbd> (or click) as each note meets the ring', touch: 'Tap as each note meets the ring' }
      : { desk: '<kbd>A</kbd>/<kbd>&larr;</kbd> left ring, <kbd>D</kbd>/<kbd>&rarr;</kbd> right ring', touch: 'Tap the left or right half as notes meet the rings' } });

    // ---- the clock
    S.music(track);
    const t0 = performance.now();
    let song = 0;
    const clock = (dt) => {
      song += dt;
      let mt = null;
      try { mt = ctx.musicTime?.(); } catch { mt = null; }
      if (typeof mt === 'number' && Number.isFinite(mt)) {
        const err = (((mt - song + beat * 0.5) % beat) + beat) % beat - beat * 0.5;
        song += clamp(err, -0.05, 0.05) * Math.min(1, dt * 4);
      }
    };
    void t0;

    // ---- countdown on the beat, notes start falling right after
    const startBeat = Math.ceil((song + 0.6 - first) / beat) + 1;
    const countAt = [0, 1, 2, 3].map((i) => first + (startBeat + i) * beat);
    const firstNoteBeat = startBeat + 4 + Math.ceil(TRAVEL / beat * 0.5);
    const notes = [];
    {
      let lane = 0, lastEighth = -9;
      for (let i = 0; i < total; i++) {
        const times = [];
        if (i % 4 === 0 || Math.random() < 0.65) times.push(i);
        if (i - lastEighth > 2 && i % 4 !== 3 && Math.random() < 0.28 && times.length) { times.push(i + 0.5); lastEighth = i; }
        for (const bt of times) {
          if (lanes === 2 && Math.random() > 0.4) lane = Math.random() < 0.5 ? 0 : 1;
          const n = el('div', 'kg-note l' + lane, icon(lane === 0 ? (p.icon || 'lotus') : 'item_flower'));
          n.style.left = '0px'; n.style.top = '0px'; n.style.opacity = 0;
          noteLayer.appendChild(n);
          notes.push({ t: first + (firstNoteBeat + bt) * beat, lane, el: n, done: false });
        }
      }
    }
    const lastT = notes[notes.length - 1].t;
    let perfect = 0, good = 0, missed = 0, streak = 0, counted = 0;
    const flash = [0, 0];
    const countEl = el('div', 'kg-count'); S.root.appendChild(countEl);

    const judge = (lane) => {
      let best = null, bd = GOOD + 0.001;
      for (const n of notes) {
        if (n.done || (lane >= 0 && n.lane !== lane)) continue;
        const d = Math.abs(n.t - song);
        if (d < bd) { bd = d; best = n; }
      }
      const li = lane < 0 ? (best ? best.lane : 0) : lane;
      const tg = targets[Math.min(li, targets.length - 1)];
      if (!best) { S.sfx('ui_hover', 0.25); tg.animate([{ transform: 'scale(0.94)' }, { transform: 'scale(1)' }], { duration: 160 }); return; }
      best.done = true;
      const isP = bd <= PERFECT;
      if (isP) perfect++; else good++;
      streak++;
      flash[best.lane] = 1;
      S.sfx(best.lane === 0 ? 'drum_dha' : 'drum_tin', 0.8, isP ? 1 : 0.94);
      if (isP) S.sfx('kartal', 0.3);
      const c = S.center(tg);
      S.pop(isP ? 'Perfect!' : 'Good', c.x + (lanes === 2 ? (best.lane ? 40 : -40) : 0), c.y - 110, isP ? 'perfect' : 'good');
      S.fx.burst(c.x, c.y, { kind: 'ring', speed: 260, colors: [isP ? '#fff3c8' : '#ffcf6a'] });
      S.fx.burst(c.x, c.y, { kind: isP ? 'petal' : 'spark', count: isP ? 12 : 8, speed: 320, up: 80 });
      tg.querySelector('.flash').animate([{ opacity: 1, transform: 'scale(0.9)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 360, easing: 'ease-out' });
      best.el.animate([{ transform: best.el.style.transform, opacity: 1 }, { transform: best.el.style.transform + ' scale(1.8)', opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' });
      setTimeout(() => best.el.remove(), 260);
      combo.textContent = streak > 2 ? `${streak} in a row!` : '';
      combo.classList.toggle('on', streak > 2);
    };
    let running = false;
    S.keyDown((e) => {
      if (!running) return false;
      if (e.repeat) return true;
      if (lanes === 2 && (e.code === 'KeyA' || e.code === 'ArrowLeft')) { judge(0); return true; }
      if (lanes === 2 && (e.code === 'KeyD' || e.code === 'ArrowRight')) { judge(1); return true; }
      if (isAction(e) || (lanes === 1 && (e.code.startsWith('Arrow') || e.code === 'KeyA' || e.code === 'KeyD'))) { judge(lanes === 2 ? -1 : 0); return true; }
      return false;
    });
    S.pointer({ down: (e) => {
      if (!running) return;
      e.preventDefault();
      if (lanes === 1) judge(0); else judge(e.clientX < window.innerWidth / 2 ? 0 : 1);
    } });
    S.expose({ game: 'rhythm', get song() { return song; }, notes, judge, get running() { return running; } });

    running = true;
    await S.loop((dt) => {
      clock(dt);
      // countdown words, on the beat
      while (counted < 4 && song >= countAt[counted]) {
        countEl.textContent = ['3', '2', '1', 'Go!'][counted];
        countEl.classList.remove('beat'); void countEl.offsetWidth; countEl.classList.add('beat');
        S.sfx(counted < 3 ? 'kartal' : 'drum_dha', 0.5);
        counted++;
      }
      const phase = ((((song - first) % beat) + beat) % beat) / beat;
      const pulse = 1 + 0.08 * Math.max(0, 1 - phase * 4);
      targets.forEach((tg, i) => {
        flash[i] = Math.max(0, flash[i] - dt * 4);
        tg.style.transform = `scale(${pulse + flash[i] * 0.12})`;
        tg.style.boxShadow = `0 0 ${30 + flash[i] * 40}px rgba(255,170,60,${0.55 + flash[i] * 0.4}), inset 0 0 18px rgba(255,207,106,.35)`;
      });
      for (const n of notes) {
        if (n.done) continue;
        const dtn = n.t - song;
        if (dtn > TRAVEL + 0.1) continue;
        const k = 1 - dtn / TRAVEL;                 // 0 at top, 1 at the ring
        const top0 = Math.min(130, ringY * 0.28);
        const y = top0 + (ringY - top0) * k;
        const x = W * xs[n.lane];
        const s = 0.7 + 0.3 * Math.min(1, k);
        n.el.style.opacity = Math.min(1, k * 5);
        n.el.style.transform = `translate(${x}px, ${y}px) scale(${s}) rotate(${Math.sin(song * 3 + n.t) * 8}deg)`;
        if (dtn < -GOOD) {
          n.done = true; missed++; streak = 0; combo.classList.remove('on');
          n.el.animate([{ opacity: 0.8 }, { opacity: 0, transform: n.el.style.transform + ' translateY(40px)' }], { duration: 350, fill: 'forwards' });
          setTimeout(() => n.el.remove(), 380);
        }
      }
      progI.style.width = clamp((song - notes[0].t + TRAVEL) / (lastT - notes[0].t + TRAVEL), 0, 1) * 100 + '%';
      return song < lastT + 0.9;
    });
    running = false;
    countEl.remove();
    const all = Math.max(1, notes.length);
    const score = clamp((perfect + good * 0.7) / all, 0, 1);
    const won = score >= 0.5;
    await S.result({ won, score, title: score > 0.8 ? 'Wonderful!' : won ? 'Lovely!' : 'Good try!', sub: `${perfect + good} of ${notes.length} notes in time` });
    return { score, hits: perfect + good, misses: missed, perfect, won };
  });
}
