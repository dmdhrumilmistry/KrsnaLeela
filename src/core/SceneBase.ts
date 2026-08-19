import { Color, FogExp2, PerspectiveCamera, Scene } from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import type { Caps } from './Renderer';
import type { Input } from './Input';
import type { Save } from './Save';
import type { Audio } from './Audio';
import type { Hud } from '../ui/Hud';
import { MOODS } from '../world/palette';
import type { LevelId, TimeOfDay } from '../data/levels';

/** Everything a scene is handed on construction. Scenes never reach past this. */
export interface GameContext {
  renderer: WebGPURenderer;
  caps: Caps;
  input: Input;
  save: Save;
  audio: Audio;
  hud: Hud;
  /** Ask the director to leave this scene. */
  finish(outcome: Outcome): void;
  /** Ask the director to load a pastime. Used by the hub's shrines. */
  requestLevel(id: LevelId): void;
}

export type Outcome =
  | { kind: 'victory'; seconds: number }
  | { kind: 'defeat'; reason: string }
  | { kind: 'quit' };

/**
 * A level or hub. The director owns exactly one of these at a time and is
 * responsible for calling `dispose` before dropping it -- GPU resources are not
 * garbage collected, so anything a scene allocates it must also free.
 */
export abstract class SceneBase {
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;
  protected readonly ctx: GameContext;
  /** Seconds of simulated time since `enter`. */
  protected clock = 0;
  private readonly teardown: Array<() => void> = [];

  constructor(ctx: GameContext) {
    this.ctx = ctx;
    this.camera = new PerspectiveCamera(58, 1, 0.1, 900);
    this.camera.position.set(0, 4, 10);
  }

  /** Async setup: build geometry, compile materials, warm the pipeline. */
  abstract load(): Promise<void>;

  /** Called once after load, when the scene becomes visible. */
  enter(): void {}

  /** Fixed-step simulation. */
  abstract update(step: number): void;

  /** Optional presentation-rate hook for camera smoothing and effects. */
  render(_alpha: number, _dt: number): void {}

  /** Register a cleanup callback to run on dispose. */
  protected onDispose(fn: () => void): void {
    this.teardown.push(fn);
  }

  /**
   * Flat backdrop and distance fog for a time of day.
   *
   * Levels that build a Stage get this from the sky instead; this remains for
   * scenes that stand up their own backdrop.
   */
  protected applyMood(time: TimeOfDay): void {
    const m = MOODS[time];
    this.scene.background = new Color(m.horizon);
    this.scene.fog = new FogExp2(m.fogColour, m.fogDensity);
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
  }

  advanceClock(step: number): void {
    this.clock += step;
  }

  get elapsed(): number {
    return this.clock;
  }

  /**
   * Frees every GPU resource the scene created. Walks the graph rather than
   * relying on bookkeeping, because levels build geometry procedurally and
   * would otherwise leak a little on every retry.
   */
  dispose(): void {
    for (const fn of this.teardown.reverse()) fn();
    this.teardown.length = 0;

    this.scene.traverse((obj) => {
      const mesh = obj as {
        geometry?: { dispose(): void };
        material?: { dispose(): void } | Array<{ dispose(): void }>;
      };
      mesh.geometry?.dispose();
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) m.dispose();
      } else {
        mesh.material?.dispose();
      }
    });
    this.scene.clear();
  }
}
