/** Simulation step, in seconds. Physics and gameplay run at this exact rate. */
export const FIXED_STEP = 1 / 60;
/** Never simulate more than this much time in one frame — a backgrounded tab
 *  otherwise returns with a multi-second dt and tunnels the player through
 *  the world while it catches up. */
const MAX_CATCHUP = 0.25;

export interface LoopCallbacks {
  /** Deterministic simulation tick. */
  update(step: number): void;
  /** Presentation, with the leftover fraction of a step for interpolation. */
  render(alpha: number, dt: number): void;
}

/**
 * Fixed-step accumulator with a variable render rate. Keeps gameplay
 * frame-rate independent so a 144 Hz machine and a 60 Hz one behave alike.
 */
export class Loop {
  private accumulator = 0;
  private last = 0;
  private running = false;
  elapsed = 0;

  constructor(private readonly callbacks: LoopCallbacks) {}

  /** Advance by real time; call from the renderer's animation callback. */
  tick(nowMs: number): void {
    if (!this.running) {
      this.running = true;
      this.last = nowMs;
      return;
    }

    const dt = Math.min((nowMs - this.last) / 1000, MAX_CATCHUP);
    this.last = nowMs;
    this.accumulator += dt;

    let steps = 0;
    while (this.accumulator >= FIXED_STEP && steps < 8) {
      this.callbacks.update(FIXED_STEP);
      this.accumulator -= FIXED_STEP;
      this.elapsed += FIXED_STEP;
      steps += 1;
    }

    this.callbacks.render(this.accumulator / FIXED_STEP, dt);
  }

  /** Drop accumulated time — use after a load, so the first frame is not huge. */
  reset(): void {
    this.running = false;
    this.accumulator = 0;
  }
}
