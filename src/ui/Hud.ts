/**
 * The in-game overlay, built from DOM rather than drawn into the scene.
 *
 * Text is the one thing a canvas is worse at than the browser: DOM gives real
 * font rendering, real accessibility and reflow for free, and the HUD is never
 * the bottleneck. Levels drive it through `meter()` / `objective()` / `say()`
 * and never touch the elements themselves.
 */
export interface MeterOptions {
  label: string;
  /** 0..1 */
  value: number;
  /** CSS colour for the fill. */
  colour?: string;
  /** Pulses the bar to draw the eye, for danger states. */
  urgent?: boolean;
}

const STYLE = `
.kl-hud { position: absolute; inset: 0; font-family: inherit;
  /* Read-only overlay. Left interactive, this full-screen element swallowed
     every mouse event before it reached the canvas, which killed camera look
     and zoom entirely. Interactive HUD elements must opt back in. */
  pointer-events: none; user-select: none; }
.kl-top { position: absolute; top: 0; left: 0; right: 0; padding: 1.1rem 1.4rem 3rem;
  display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem;
  /* Levels run under noon skies and night skies alike, so the HUD cannot rely on
     the scene behind it being dark. A scrim makes the text legible over both. */
  background: linear-gradient(180deg, rgba(13,10,20,0.72) 0%, rgba(13,10,20,0.35) 45%, rgba(13,10,20,0) 100%); }
.kl-objective { max-width: 46ch; font-size: 0.98rem; line-height: 1.5;
  text-shadow: 0 1px 3px rgba(0,0,0,1), 0 2px 14px rgba(0,0,0,0.85); opacity: 1; }
.kl-objective b { display: block; font-size: 0.74rem; letter-spacing: 0.18em;
  text-transform: uppercase; color: var(--marigold); opacity: 1;
  margin-bottom: 0.35rem; font-weight: 600;
  text-shadow: 0 1px 3px rgba(0,0,0,1); }
.kl-timer { font-variant-numeric: tabular-nums; font-size: 1.5rem; opacity: 0.85;
  text-shadow: 0 2px 12px rgba(0,0,0,0.9); }
.kl-scrim-bottom { position: absolute; left: 0; right: 0; bottom: 0; height: 12rem;
  background: linear-gradient(0deg, rgba(13,10,20,0.7) 0%, rgba(13,10,20,0) 100%); }
.kl-meters { position: absolute; left: 1.4rem; bottom: 1.4rem;
  display: flex; flex-direction: column; gap: 0.55rem; min-width: 15rem; }
.kl-meter { font-size: 0.68rem; letter-spacing: 0.16em; text-transform: uppercase;
  text-shadow: 0 1px 3px rgba(0,0,0,1); }
.kl-meter span { opacity: 0.9; }
.kl-track { margin-top: 0.28rem; height: 7px; border-radius: 4px;
  background: rgba(244,228,200,0.16); overflow: hidden; }
.kl-fill { height: 100%; width: 0%; border-radius: 4px;
  transition: width 0.12s linear, background-color 0.3s ease; }
.kl-meter.urgent .kl-fill { animation: kl-pulse 0.55s ease-in-out infinite; }
@keyframes kl-pulse { 50% { opacity: 0.45; } }
.kl-say { position: absolute; left: 50%; bottom: 5.5rem; transform: translateX(-50%);
  max-width: 52ch; text-align: center; font-size: 1.05rem; line-height: 1.55;
  opacity: 0; transition: opacity 0.4s ease; text-shadow: 0 2px 14px rgba(0,0,0,0.95);
  pointer-events: none; }
.kl-say.show { opacity: 0.96; }
.kl-toast { position: absolute; top: 46%; left: 50%; transform: translate(-50%,-50%);
  font-size: clamp(1.4rem, 4vw, 2.4rem); letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--marigold); opacity: 0; transition: opacity 0.35s ease, letter-spacing 0.8s ease;
  text-shadow: 0 4px 24px rgba(0,0,0,0.95); pointer-events: none; text-align: center; }
.kl-toast.show { opacity: 1; letter-spacing: 0.3em; }
.kl-hint { position: absolute; right: 1.4rem; bottom: 1.4rem; text-align: right;
  font-size: 0.74rem; letter-spacing: 0.08em; opacity: 0.78; line-height: 1.9;
  text-shadow: 0 1px 3px rgba(0,0,0,1); }
.kl-hint kbd { font-family: inherit; border: 1px solid rgba(244,228,200,0.3);
  border-radius: 3px; padding: 0 0.32rem; margin-right: 0.3rem; }
`;

export class Hud {
  private readonly root: HTMLDivElement;
  private readonly objectiveEl: HTMLDivElement;
  private readonly timerEl: HTMLDivElement;
  private readonly metersEl: HTMLDivElement;
  private readonly sayEl: HTMLDivElement;
  private readonly toastEl: HTMLDivElement;
  private readonly hintEl: HTMLDivElement;
  private readonly meters = new Map<string, { wrap: HTMLDivElement; fill: HTMLDivElement }>();
  private sayTimer = 0;
  private toastTimer = 0;

  constructor(parent: HTMLElement) {
    const style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);

    this.root = document.createElement('div');
    this.root.className = 'kl-hud';
    this.root.style.display = 'none';

    this.objectiveEl = document.createElement('div');
    this.objectiveEl.className = 'kl-objective';
    this.timerEl = document.createElement('div');
    this.timerEl.className = 'kl-timer';

    const top = document.createElement('div');
    top.className = 'kl-top';
    top.append(this.objectiveEl, this.timerEl);

    this.metersEl = document.createElement('div');
    this.metersEl.className = 'kl-meters';
    this.sayEl = document.createElement('div');
    this.sayEl.className = 'kl-say';
    this.toastEl = document.createElement('div');
    this.toastEl.className = 'kl-toast';
    this.hintEl = document.createElement('div');
    this.hintEl.className = 'kl-hint';

    const bottomScrim = document.createElement('div');
    bottomScrim.className = 'kl-scrim-bottom';

    this.root.append(bottomScrim, top, this.metersEl, this.sayEl, this.toastEl, this.hintEl);
    parent.appendChild(this.root);
  }

  show(): void {
    this.root.style.display = '';
  }

  hide(): void {
    this.root.style.display = 'none';
  }

  /** Sets the standing objective text, with a small eyebrow label above it. */
  objective(label: string, text: string): void {
    this.objectiveEl.replaceChildren();
    const b = document.createElement('b');
    b.textContent = label;
    this.objectiveEl.append(b, document.createTextNode(text));
  }

  timer(seconds: number | null): void {
    if (seconds === null) {
      this.timerEl.textContent = '';
      return;
    }
    const s = Math.max(0, seconds);
    const m = Math.floor(s / 60);
    const rest = Math.floor(s % 60);
    this.timerEl.textContent = `${m}:${String(rest).padStart(2, '0')}`;
  }

  /** Creates or updates a named meter. Order of first call sets stacking order. */
  meter(id: string, opts: MeterOptions): void {
    let entry = this.meters.get(id);
    if (!entry) {
      const wrap = document.createElement('div');
      wrap.className = 'kl-meter';
      const label = document.createElement('span');
      const track = document.createElement('div');
      track.className = 'kl-track';
      const fill = document.createElement('div');
      fill.className = 'kl-fill';
      track.appendChild(fill);
      wrap.append(label, track);
      this.metersEl.appendChild(wrap);
      entry = { wrap, fill };
      this.meters.set(id, entry);
    }
    const label = entry.wrap.firstElementChild as HTMLSpanElement;
    label.textContent = opts.label;
    entry.fill.style.width = `${Math.max(0, Math.min(1, opts.value)) * 100}%`;
    entry.fill.style.backgroundColor = opts.colour ?? 'var(--marigold)';
    entry.wrap.classList.toggle('urgent', opts.urgent === true);
  }

  removeMeter(id: string): void {
    const entry = this.meters.get(id);
    if (!entry) return;
    entry.wrap.remove();
    this.meters.delete(id);
  }

  clearMeters(): void {
    for (const id of [...this.meters.keys()]) this.removeMeter(id);
  }

  /** A line of narration. Replaces whatever was showing. */
  say(text: string, seconds = 4): void {
    this.sayEl.textContent = text;
    this.sayEl.classList.add('show');
    this.sayTimer = seconds;
  }

  /** A big centred announcement, for phase changes and outcomes. */
  toast(text: string, seconds = 2.2): void {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    this.toastTimer = seconds;
  }

  /** Control reminders, bottom right. Each verb reads "KEY rest of the label". */
  hints(verbs: readonly string[]): void {
    this.hintEl.replaceChildren();
    for (const verb of verbs) {
      const row = document.createElement('div');
      const parts = verb.split(' ');
      const kbd = document.createElement('kbd');
      kbd.textContent = parts[0] ?? '';
      row.append(kbd, document.createTextNode(parts.slice(1).join(' ')));
      this.hintEl.appendChild(row);
    }
  }

  /** Drives the timed fades. Called every frame by the director. */
  update(dt: number): void {
    if (this.sayTimer > 0) {
      this.sayTimer -= dt;
      if (this.sayTimer <= 0) this.sayEl.classList.remove('show');
    }
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastEl.classList.remove('show');
    }
  }

  reset(): void {
    this.clearMeters();
    this.objectiveEl.replaceChildren();
    this.timerEl.textContent = '';
    this.hintEl.replaceChildren();
    this.sayEl.classList.remove('show');
    this.toastEl.classList.remove('show');
  }
}
