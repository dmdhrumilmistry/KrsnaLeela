import type { LevelId } from '../data/levels';

const KEY = 'krsna-leela.save.v1';

export interface LevelRecord {
  completed: boolean;
  attempts: number;
  /** Seconds taken on the best successful run. */
  bestTime?: number;
}

export interface SaveData {
  levels: Partial<Record<LevelId, LevelRecord>>;
  /** Chapter numbers the player has opened in the codex. */
  readChapters: number[];
  volume: number;
}

const EMPTY: SaveData = { levels: {}, readChapters: [], volume: 0.7 };

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(EMPTY);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      levels: parsed.levels ?? {},
      readChapters: parsed.readChapters ?? [],
      volume: typeof parsed.volume === 'number' ? parsed.volume : EMPTY.volume,
    };
  } catch {
    // Private-browsing modes and disabled storage both land here. Playing
    // without persistence is fine; crashing on boot is not.
    return structuredClone(EMPTY);
  }
}

/** Progress store. Writes are best-effort and never throw. */
export class Save {
  private data: SaveData = load();

  private flush(): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch {
      /* storage unavailable — keep the in-memory copy and carry on */
    }
  }

  record(id: LevelId): LevelRecord {
    return this.data.levels[id] ?? { completed: false, attempts: 0 };
  }

  isCompleted(id: LevelId): boolean {
    return this.record(id).completed;
  }

  get completedCount(): number {
    return Object.values(this.data.levels).filter((r) => r?.completed).length;
  }

  noteAttempt(id: LevelId): void {
    const prev = this.record(id);
    this.data.levels[id] = { ...prev, attempts: prev.attempts + 1 };
    this.flush();
  }

  noteVictory(id: LevelId, seconds: number): void {
    const prev = this.record(id);
    const best = prev.bestTime === undefined ? seconds : Math.min(prev.bestTime, seconds);
    this.data.levels[id] = { ...prev, completed: true, bestTime: best };
    this.flush();
  }

  markRead(chapter: number): void {
    if (this.data.readChapters.includes(chapter)) return;
    this.data.readChapters.push(chapter);
    this.flush();
  }

  hasRead(chapter: number): boolean {
    return this.data.readChapters.includes(chapter);
  }

  get volume(): number {
    return this.data.volume;
  }

  set volume(value: number) {
    this.data.volume = Math.max(0, Math.min(1, value));
    this.flush();
  }

  reset(): void {
    this.data = structuredClone(EMPTY);
    this.flush();
  }
}
