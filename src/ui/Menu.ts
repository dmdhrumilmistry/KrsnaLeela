import { LEVELS, type LevelDef, type LevelId } from '../data/levels';
import { getChapter } from '../data/chapters';
import type { Save } from '../core/Save';
import type { Caps } from '../core/Renderer';
import { describeBackend } from '../core/Renderer';

const STYLE = `
.kl-menu { position: fixed; inset: 0; z-index: 50; overflow-y: auto;
  background: radial-gradient(circle at 50% 22%, rgba(46,32,72,0.92) 0%, rgba(13,10,20,0.97) 62%);
  backdrop-filter: blur(3px); padding: 3rem 1.5rem 4rem; }
.kl-menu-inner { max-width: 58rem; margin: 0 auto; text-align: center; }
.kl-menu h1 { font-size: clamp(2.2rem, 8vw, 4.4rem); font-weight: 400;
  letter-spacing: 0.24em; text-transform: uppercase; color: var(--marigold);
  line-height: 1.1; }
.kl-menu .sub { margin-top: 0.9rem; opacity: 0.6; font-size: 0.94rem;
  letter-spacing: 0.06em; line-height: 1.7; max-width: 46ch;
  margin-left: auto; margin-right: auto; }
.kl-actions { margin-top: 2.2rem; display: flex; flex-wrap: wrap;
  justify-content: center; gap: 0.7rem; }
.kl-btn { font-family: inherit; font-size: 0.78rem; letter-spacing: 0.18em;
  text-transform: uppercase; padding: 0.85rem 1.6rem; cursor: pointer;
  border-radius: 999px; border: 1px solid rgba(244,228,200,0.28);
  background: transparent; color: var(--parchment); transition: all 0.2s ease; }
.kl-btn:hover { border-color: var(--marigold); color: var(--marigold);
  transform: translateY(-1px); }
.kl-btn.primary { background: var(--marigold); color: var(--night);
  border-color: var(--marigold); font-weight: 600; }
.kl-btn.primary:hover { background: var(--saffron); border-color: var(--saffron);
  color: var(--night); }
.kl-grid { margin-top: 2.6rem; display: grid; gap: 0.75rem;
  grid-template-columns: repeat(auto-fill, minmax(15.5rem, 1fr)); text-align: left; }
.kl-card { padding: 1rem 1.1rem; border-radius: 9px; cursor: pointer;
  background: rgba(244,228,200,0.04); border: 1px solid rgba(244,228,200,0.09);
  transition: all 0.18s ease; }
.kl-card:hover { border-color: var(--saffron); background: rgba(232,149,47,0.09);
  transform: translateY(-2px); }
.kl-card .ch { font-size: 0.64rem; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--saffron); opacity: 0.85; }
.kl-card h4 { margin-top: 0.4rem; font-size: 1.02rem; font-weight: 400; line-height: 1.3; }
.kl-card p { margin-top: 0.45rem; font-size: 0.83rem; line-height: 1.6; opacity: 0.58; }
.kl-card .foot { margin-top: 0.7rem; display: flex; justify-content: space-between;
  align-items: baseline; font-size: 0.65rem; letter-spacing: 0.12em;
  text-transform: uppercase; opacity: 0.42; }
.kl-card .foot .ok { color: #6ee7b7; opacity: 1; }
.kl-foot { margin-top: 2.8rem; display: flex; flex-wrap: wrap; gap: 1.4rem;
  align-items: center; justify-content: center; font-size: 0.7rem;
  letter-spacing: 0.1em; opacity: 0.42; }
.kl-foot a { color: var(--peacock); }
.kl-vol { display: flex; align-items: center; gap: 0.6rem;
  text-transform: uppercase; letter-spacing: 0.14em; }
.kl-vol input { width: 7rem; accent-color: var(--marigold); }
.kl-section-label { margin-top: 3rem; font-size: 0.68rem; letter-spacing: 0.26em;
  text-transform: uppercase; color: var(--saffron); opacity: 0.8; }
`;

export interface MenuHandlers {
  onHub(): void;
  onLevel(id: LevelId): void;
  onCodex(): void;
  onVolume(value: number): void;
}

/** Title screen and level select. */
export class Menu {
  private root: HTMLDivElement | null = null;
  private styled = false;

  constructor(
    private readonly save: Save,
    private readonly caps: Caps,
    private readonly handlers: MenuHandlers,
  ) {}

  get isOpen(): boolean {
    return this.root !== null;
  }

  open(): void {
    if (this.root) return;
    if (!this.styled) {
      const style = document.createElement('style');
      style.textContent = STYLE;
      document.head.appendChild(style);
      this.styled = true;
    }

    const root = document.createElement('div');
    root.className = 'kl-menu';

    const inner = document.createElement('div');
    inner.className = 'kl-menu-inner';

    const title = document.createElement('h1');
    title.textContent = 'Krsna Leela';

    const sub = document.createElement('p');
    sub.className = 'sub';
    sub.textContent =
      'Play as Krsna through the pastimes of Vrindavan — the river, the hill, '
      + 'the flute, and everything sent to stop him.';

    const actions = document.createElement('div');
    actions.className = 'kl-actions';
    actions.append(
      this.button('Enter Vrindavan', () => this.handlers.onHub(), true),
      this.button('The Ninety Chapters', () => this.handlers.onCodex()),
    );

    const label = document.createElement('p');
    label.className = 'kl-section-label';
    label.textContent = 'Or go straight to a pastime';

    const grid = document.createElement('div');
    grid.className = 'kl-grid';
    for (const level of [...LEVELS].sort((a, b) => a.order - b.order)) {
      grid.appendChild(this.card(level));
    }

    inner.append(title, sub, actions, label, grid, this.footer());
    root.appendChild(inner);
    document.body.appendChild(root);
    this.root = root;
  }

  private button(text: string, onClick: () => void, primary = false): HTMLButtonElement {
    const b = document.createElement('button');
    b.className = primary ? 'kl-btn primary' : 'kl-btn';
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  }

  private card(level: LevelDef): HTMLElement {
    const card = document.createElement('div');
    card.className = 'kl-card';
    card.setAttribute('role', 'button');
    card.tabIndex = 0;

    const ch = document.createElement('div');
    ch.className = 'ch';
    ch.textContent = `Chapter ${level.chapter}`;

    const name = document.createElement('h4');
    name.textContent = level.title;

    const line = document.createElement('p');
    line.textContent = level.tagline;

    const foot = document.createElement('div');
    foot.className = 'foot';
    const place = document.createElement('span');
    place.textContent = level.place;
    const status = document.createElement('span');
    const record = this.save.record(level.id);
    if (record.completed) {
      status.className = 'ok';
      status.textContent = record.bestTime === undefined
        ? 'Played'
        : `${record.bestTime.toFixed(1)}s`;
    } else {
      status.textContent = record.attempts > 0 ? `${record.attempts} tries` : 'New';
    }
    foot.append(place, status);

    card.append(ch, name, line, foot);

    const go = (): void => this.handlers.onLevel(level.id);
    card.addEventListener('click', go);
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        go();
      }
    });
    return card;
  }

  private footer(): HTMLElement {
    const foot = document.createElement('div');
    foot.className = 'kl-foot';

    const vol = document.createElement('label');
    vol.className = 'kl-vol';
    vol.append(document.createTextNode('Sound'));
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '1';
    slider.step = '0.05';
    slider.value = String(this.save.volume);
    slider.addEventListener('input', () => this.handlers.onVolume(Number(slider.value)));
    vol.appendChild(slider);

    const backend = document.createElement('span');
    backend.textContent = `Rendering: ${describeBackend(this.caps)}`;

    const source = document.createElement('span');
    source.append(document.createTextNode('Events from the Krsna book at '));
    const link = document.createElement('a');
    link.href = 'https://vedabase.io/en/library/kb/';
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
    link.textContent = 'vedabase.io';
    source.appendChild(link);

    foot.append(vol, backend, source);
    return foot;
  }

  /** Rebuilds the cards so completion state and best times stay current. */
  refresh(): void {
    if (!this.root) return;
    this.close();
    this.open();
  }

  close(): void {
    this.root?.remove();
    this.root = null;
  }
}

/** Title text for a level's loading card, including its chapter heading. */
export function levelHeading(level: LevelDef): string {
  const chapter = getChapter(level.chapter);
  return chapter ? `Chapter ${chapter.n} — ${chapter.title}` : level.title;
}
