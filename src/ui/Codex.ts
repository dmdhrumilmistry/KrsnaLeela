import { ARC_BLURBS, ARC_ORDER, CHAPTERS, type Arc, type Chapter } from '../data/chapters';
import type { LevelId } from '../data/levels';
import type { Save } from '../core/Save';

/**
 * The codex: every chapter of the source, browsable.
 *
 * Nine of the ninety are playable in this build. The other eighty-one are here
 * because the catalogue is the point -- each entry names the chapter, says in a
 * line what happens in it, and links out to the chapter itself so the text is
 * read at the source rather than reproduced in the game.
 */
const STYLE = `
.kl-codex { position: fixed; inset: 0; z-index: 60; overflow-y: auto;
  background: linear-gradient(180deg, #120e1c 0%, #0d0a14 100%);
  padding: 3.5rem 1.5rem 5rem; }
.kl-codex-inner { max-width: 62rem; margin: 0 auto; }
.kl-codex h2 { font-size: clamp(1.6rem, 5vw, 2.6rem); font-weight: 400;
  letter-spacing: 0.14em; text-transform: uppercase; color: var(--marigold); }
.kl-codex .lede { margin-top: 0.7rem; opacity: 0.62; max-width: 58ch;
  line-height: 1.7; font-size: 0.92rem; }
.kl-codex .lede a { color: var(--peacock); }
.kl-arc { margin-top: 2.6rem; }
.kl-arc > h3 { font-size: 0.72rem; letter-spacing: 0.26em; text-transform: uppercase;
  color: var(--saffron); opacity: 0.9; }
.kl-arc > p { margin-top: 0.35rem; opacity: 0.5; font-size: 0.86rem; line-height: 1.6;
  max-width: 56ch; }
.kl-list { margin-top: 1rem; display: grid; gap: 0.5rem; }
.kl-entry { display: grid; grid-template-columns: 2.6rem 1fr auto; gap: 0.9rem;
  align-items: baseline; padding: 0.72rem 0.9rem; border-radius: 7px;
  background: rgba(244,228,200,0.035); border: 1px solid rgba(244,228,200,0.07); }
.kl-entry.playable { border-color: rgba(232,149,47,0.4);
  background: rgba(232,149,47,0.07); }
.kl-entry .num { font-variant-numeric: tabular-nums; opacity: 0.4; font-size: 0.86rem; }
.kl-entry .title { font-size: 0.98rem; line-height: 1.4; }
.kl-entry .syn { display: block; margin-top: 0.3rem; opacity: 0.55;
  font-size: 0.84rem; line-height: 1.6; }
.kl-entry .meta { display: block; margin-top: 0.4rem; font-size: 0.68rem;
  letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.38; }
.kl-entry .side { display: flex; flex-direction: column; align-items: flex-end; gap: 0.4rem; }
.kl-entry a { font-size: 0.7rem; letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--peacock); text-decoration: none; border-bottom: 1px solid currentColor;
  white-space: nowrap; }
.kl-entry button { font-family: inherit; font-size: 0.7rem; letter-spacing: 0.12em;
  text-transform: uppercase; color: var(--night); background: var(--marigold);
  border: 0; border-radius: 4px; padding: 0.34rem 0.7rem; cursor: pointer;
  white-space: nowrap; }
.kl-entry button:hover { background: var(--saffron); }
.kl-entry .done { font-size: 0.66rem; letter-spacing: 0.1em; text-transform: uppercase;
  color: #6ee7b7; opacity: 0.85; }
.kl-close { position: fixed; top: 1.1rem; right: 1.3rem; z-index: 61;
  font-family: inherit; font-size: 0.72rem; letter-spacing: 0.16em;
  text-transform: uppercase; color: var(--parchment); background: rgba(13,10,20,0.7);
  border: 1px solid rgba(244,228,200,0.22); border-radius: 999px;
  padding: 0.5rem 1rem; cursor: pointer; }
.kl-close:hover { border-color: var(--marigold); color: var(--marigold); }
.kl-count { margin-top: 1.4rem; font-size: 0.72rem; letter-spacing: 0.14em;
  text-transform: uppercase; opacity: 0.4; }
`;

export interface CodexHandlers {
  onPlay(id: LevelId): void;
  onClose(): void;
}

export class Codex {
  private root: HTMLDivElement | null = null;
  private styled = false;

  constructor(
    private readonly save: Save,
    private readonly handlers: CodexHandlers,
  ) {}

  get isOpen(): boolean {
    return this.root !== null;
  }

  toggle(): void {
    if (this.root) this.close();
    else this.open();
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
    root.className = 'kl-codex';

    const inner = document.createElement('div');
    inner.className = 'kl-codex-inner';

    const heading = document.createElement('h2');
    heading.textContent = 'The Ninety Chapters';

    const lede = document.createElement('p');
    lede.className = 'lede';
    lede.append(
      document.createTextNode(
        'Every chapter of the source, in order. Nine pastimes are playable here, between '
        + 'them covering thirteen of these chapters; the rest are catalogued so the whole '
        + 'arc stays visible. Each entry links to its chapter at ',
      ),
    );
    const link = document.createElement('a');
    link.href = 'https://vedabase.io/en/library/kb/';
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
    link.textContent = 'vedabase.io';
    lede.append(link, document.createTextNode(', where the text itself is read.'));

    const count = document.createElement('p');
    count.className = 'kl-count';
    count.textContent = `${this.save.completedCount} of 9 pastimes played`;

    inner.append(heading, lede, count);

    for (const arc of ARC_ORDER) {
      inner.appendChild(this.renderArc(arc));
    }

    root.appendChild(inner);

    const close = document.createElement('button');
    close.className = 'kl-close';
    close.textContent = 'Close';
    close.addEventListener('click', () => {
      this.close();
      this.handlers.onClose();
    });
    root.appendChild(close);

    document.body.appendChild(root);
    this.root = root;
  }

  private renderArc(arc: Arc): HTMLElement {
    const section = document.createElement('section');
    section.className = 'kl-arc';

    const title = document.createElement('h3');
    const chapters = CHAPTERS.filter((c) => c.arc === arc);
    const first = chapters[0]?.n ?? 0;
    const last = chapters[chapters.length - 1]?.n ?? 0;
    title.textContent = `${arc} — chapters ${first}–${last}`;

    const blurb = document.createElement('p');
    blurb.textContent = ARC_BLURBS[arc];

    const list = document.createElement('div');
    list.className = 'kl-list';
    for (const chapter of chapters) list.appendChild(this.renderEntry(chapter));

    section.append(title, blurb, list);
    return section;
  }

  private renderEntry(chapter: Chapter): HTMLElement {
    const row = document.createElement('div');
    row.className = 'kl-entry';
    if (chapter.levelId) row.classList.add('playable');

    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = String(chapter.n);

    const body = document.createElement('div');
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = chapter.title;

    const syn = document.createElement('span');
    syn.className = 'syn';
    syn.textContent = chapter.synopsis;

    const meta = document.createElement('span');
    meta.className = 'meta';
    const bits = [chapter.place, chapter.kind];
    if (chapter.figures.length > 0) bits.push(chapter.figures.join(' · '));
    meta.textContent = bits.join('  —  ');

    body.append(title, syn, meta);

    const side = document.createElement('div');
    side.className = 'side';

    if (chapter.levelId) {
      const id = chapter.levelId;
      if (this.save.isCompleted(id)) {
        const done = document.createElement('span');
        done.className = 'done';
        const best = this.save.record(id).bestTime;
        done.textContent = best === undefined ? 'Played' : `Played · ${best.toFixed(1)}s`;
        side.appendChild(done);
      }
      const play = document.createElement('button');
      play.textContent = 'Play';
      play.addEventListener('click', () => {
        this.close();
        this.handlers.onPlay(id);
      });
      side.appendChild(play);
    }

    const read = document.createElement('a');
    read.href = chapter.url;
    read.target = '_blank';
    read.rel = 'noreferrer noopener';
    read.textContent = 'Read';
    read.addEventListener('click', () => this.save.markRead(chapter.n));
    side.appendChild(read);

    row.append(num, body, side);
    return row;
  }

  close(): void {
    this.root?.remove();
    this.root = null;
  }
}
