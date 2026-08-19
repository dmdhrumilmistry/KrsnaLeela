import type { WebGPURenderer } from 'three/webgpu';
import type { Caps } from './Renderer';
import { Loop } from './Loop';
import { Postfx } from './Postfx';
import type { SceneBase } from './SceneBase';

/**
 * Diagnostics published on `window`, for the smoke test and for anyone poking at
 * a running build from the console.
 *
 * A frame counter is a far more reliable liveness check than reading pixels back
 * off the canvas: WebGL clears its drawing buffer after compositing, so
 * `toDataURL` on a live renderer routinely comes back blank even when the frame
 * was drawn correctly.
 */
export interface Diagnostics {
  backend: string;
  frames: number;
  /** Rolling mean frame time over the last second, in milliseconds. */
  frameMs: number;
  /** Frames per second, derived from `frameMs`. */
  fps: number;
  /** Draw calls, geometries, textures and programs from the renderer's own info. */
  render: { calls: number; triangles: number; geometries: number; textures: number };
  /**
   * Skinned-mesh sharing.
   *
   * `bodies` counts skinned meshes in the scene and `bodyGeometries` how many
   * distinct geometries they use. With the baked library working these differ
   * sharply -- thirty villagers sharing two baked bodies -- and if they are equal,
   * every character is still generating its own geometry.
   */
  skinning: { bodies: number; bodyGeometries: number };
  /**
   * Which state is live, as a stable id. Deliberately not the scene class name:
   * that gets minified in a production build, which is exactly the build the
   * smoke test runs against.
   */
  scene: string | null;
  lastError: string | null;
}

declare global {
  interface Window {
    __krsnaLeela?: Diagnostics;
  }
}

/**
 * Owns the render loop, the canvas size, and the single active scene.
 *
 * Scene swaps go through `setScene`, which disposes the outgoing one -- GPU
 * memory is not garbage collected, and levels here are rebuilt on every retry,
 * so a missed dispose is a leak the player would feel within a few attempts.
 */
export interface EngineHooks {
  /** Top of the frame, before any simulation. */
  beforeFrame?(): void;
  /** Called every rendered frame, before the draw, with real elapsed time. */
  beforeRender?(dt: number): void;
  /** Called every simulation step. */
  beforeUpdate?(step: number): void;
  /** End of the frame, after the draw. */
  afterFrame?(): void;
}

export class Engine {
  private readonly loop: Loop;
  readonly postfx: Postfx;
  private scene: SceneBase | null = null;
  private paused = false;
  private disposed = false;
  private width = 1;
  private height = 1;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    readonly renderer: WebGPURenderer,
    readonly caps: Caps,
    private readonly container: HTMLElement,
    private readonly hooks: EngineHooks = {},
  ) {
    this.postfx = new Postfx(renderer, caps.quality);
    this.loop = new Loop({
      update: (step) => this.update(step),
      render: (alpha, dt) => this.draw(alpha, dt),
    });
  }

  start(): void {
    window.__krsnaLeela = {
      backend: this.caps.backend,
      frames: 0,
      frameMs: 0,
      fps: 0,
      render: { calls: 0, triangles: 0, geometries: 0, textures: 0 },
      skinning: { bodies: 0, bodyGeometries: 0 },
      scene: null,
      lastError: null,
    };
    this.observeSize();
    // setAnimationLoop rather than requestAnimationFrame: on the WebGPU backend
    // it is what keeps submission in step with the device, and it is the only
    // loop that works inside an XR session should that ever be added.
    void this.renderer.setAnimationLoop((time) => {
      if (this.disposed) return;
      // Edge-triggered input must be sampled once per frame and retired once
      // per frame, around however many fixed steps the loop decides to run.
      this.hooks.beforeFrame?.();
      this.loop.tick(time);
      this.hooks.afterFrame?.();
    });
  }

  private observeSize(): void {
    const apply = (): void => {
      const w = Math.max(1, Math.floor(this.container.clientWidth));
      const h = Math.max(1, Math.floor(this.container.clientHeight));
      if (w === this.width && h === this.height) return;
      this.width = w;
      this.height = h;
      this.renderer.setSize(w, h);
      this.scene?.resize(w, h);
    };
    apply();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(apply);
      this.resizeObserver.observe(this.container);
    } else {
      window.addEventListener('resize', apply);
    }
  }

  get active(): SceneBase | null {
    return this.scene;
  }

  /** Loads a scene, then swaps it in and disposes whatever was there. */
  async setScene(next: SceneBase): Promise<void> {
    await next.load();
    if (this.disposed) {
      next.dispose();
      return;
    }
    const previous = this.scene;
    this.scene = next;
    next.resize(this.width, this.height);
    // The post chain binds to a specific scene and camera, so it is rebuilt on
    // every swap rather than reused.
    this.postfx.setScene(next.scene, next.camera);
    next.enter();
    // Reset after enter(): loading can take seconds, and without this the first
    // step would be handed all of it at once.
    this.loop.reset();
    previous?.dispose();
  }

  setPaused(value: boolean): void {
    this.paused = value;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  private update(step: number): void {
    if (this.paused || !this.scene) return;
    this.hooks.beforeUpdate?.(step);
    this.scene.advanceClock(step);
    this.scene.update(step);
  }

  private draw(alpha: number, dt: number): void {
    if (!this.scene) return;
    const diag = window.__krsnaLeela;
    if (diag) {
      diag.frames += 1;
      // Exponential mean rather than an instantaneous reading: a single frame is
      // dominated by whatever the browser was doing that millisecond.
      const ms = dt * 1000;
      diag.frameMs = diag.frameMs === 0 ? ms : diag.frameMs * 0.9 + ms * 0.1;
      diag.fps = diag.frameMs > 0 ? 1000 / diag.frameMs : 0;
    }

    this.hooks.beforeRender?.(dt);
    // Presentation keeps running while paused so the pause menu is not frozen
    // behind a stale frame.
    this.scene.render(alpha, this.paused ? 0 : dt);
    this.postfx.render(this.scene.scene, this.scene.camera);

    // Read the counters *after* drawing. `info.autoReset` clears them at the top
    // of each frame, so sampling before the draw reports zero for everything --
    // which is exactly what the first round of measurements did.
    if (diag) {
      const info = this.renderer.info;
      diag.render.calls = info.render.drawCalls;
      diag.render.triangles = info.render.triangles;
      diag.render.geometries = info.memory.geometries;
      diag.render.textures = info.memory.textures;

      // Walking the graph is not free, so this samples about once a second rather
      // than every frame.
      if (diag.frames % 60 === 0) {
        const seen = new Set<string>();
        let bodies = 0;
        this.scene.scene.traverse((object) => {
          const skinned = object as { isSkinnedMesh?: boolean; geometry?: { uuid: string } };
          if (skinned.isSkinnedMesh !== true || !skinned.geometry) return;
          bodies += 1;
          seen.add(skinned.geometry.uuid);
        });
        diag.skinning.bodies = bodies;
        diag.skinning.bodyGeometries = seen.size;
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    void this.renderer.setAnimationLoop(null);
    this.resizeObserver?.disconnect();
    this.postfx.dispose();
    this.scene?.dispose();
    this.scene = null;
    this.renderer.dispose();
  }
}
