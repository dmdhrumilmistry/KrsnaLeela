import type { WebGPURenderer } from 'three/webgpu';
import type { Caps } from './Renderer';
import { Engine } from './Engine';
import { Input } from './Input';
import { Save } from './Save';
import { Audio } from './Audio';
import { Hud } from '../ui/Hud';
import { Menu } from '../ui/Menu';
import { Codex } from '../ui/Codex';
import type { GameContext, Outcome, SceneBase } from './SceneBase';
import { getLevel, isLevelId, LEVEL_ORDER, type LevelId } from '../data/levels';

/**
 * Top-level state machine: menu, hub, level, outcome, codex.
 *
 * Levels are dynamically imported so Vite splits each into its own chunk -- the
 * menu and codex are interactive long before the Kaliya level's geometry code
 * has been parsed, which matters on a first visit.
 */
type State = 'menu' | 'hub' | 'level';

const LEVEL_LOADERS: Record<LevelId, () => Promise<{ create(ctx: GameContext): SceneBase }>> = {
  kaliya: () => import('../levels/Kaliya'),
  trnavarta: () => import('../levels/Trnavarta'),
  putana: () => import('../levels/Putana'),
  'vatsa-baka': () => import('../levels/VatsaBaka'),
  damodara: () => import('../levels/Damodara'),
  aghasura: () => import('../levels/Aghasura'),
  'flute-rasa': () => import('../levels/FluteRasa'),
  'forest-fire': () => import('../levels/ForestFire'),
  govardhana: () => import('../levels/Govardhana'),
};

export class Director {
  private readonly engine: Engine;
  private readonly input: Input;
  private readonly save = new Save();
  private readonly audio: Audio;
  private readonly hud: Hud;
  private readonly menu: Menu;
  private readonly codex: Codex;
  private state: State = 'menu';
  private currentLevel: LevelId | null = null;
  /** Guards against overlapping scene loads from rapid clicks. */
  private busy = false;

  constructor(
    renderer: WebGPURenderer,
    readonly caps: Caps,
    container: HTMLElement,
    uiLayer: HTMLElement,
  ) {
    this.input = new Input(renderer.domElement);
    this.audio = new Audio(this.save.volume);
    this.hud = new Hud(uiLayer);

    this.engine = new Engine(renderer, caps, container, {
      beforeFrame: () => this.input.beginFrame(),
      beforeRender: (dt) => this.hud.update(dt),
      afterFrame: () => this.input.endFrame(),
    });

    this.menu = new Menu(this.save, caps, {
      onHub: () => void this.enterHub(),
      onLevel: (id) => void this.enterLevel(id),
      onCodex: () => this.codex.open(),
      onVolume: (v) => {
        this.save.volume = v;
        this.audio.volume = v;
        this.audio.unlock();
      },
    });

    this.codex = new Codex(this.save, {
      onPlay: (id) => void this.enterLevel(id),
      onClose: () => {
        if (this.state === 'menu') this.menu.open();
      },
    });

    this.bindGlobalKeys();
    // The first gesture anywhere unlocks audio; browsers will not start an
    // AudioContext before one.
    const unlock = (): void => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
  }

  private bindGlobalKeys(): void {
    window.addEventListener('keydown', (ev) => {
      if (ev.code === 'KeyC' && this.state !== 'menu') {
        ev.preventDefault();
        this.codex.toggle();
        this.engine.setPaused(this.codex.isOpen);
        if (this.codex.isOpen) this.input.exitPointerLock();
      }
      if (ev.code === 'Escape') {
        if (this.codex.isOpen) {
          this.codex.close();
          this.engine.setPaused(false);
          return;
        }
        if (this.state !== 'menu') void this.toMenu();
      }
      if (ev.code === 'KeyM') this.audio.toggleMute();
    });
  }

  /** Publishes which state is live, for the smoke test and the console. */
  private report(scene: string): void {
    const diag = window.__krsnaLeela;
    if (diag) diag.scene = scene;
  }

  private context(): GameContext {
    return {
      renderer: this.engine.renderer,
      caps: this.caps,
      input: this.input,
      save: this.save,
      audio: this.audio,
      hud: this.hud,
      finish: (outcome) => this.onFinish(outcome),
      requestLevel: (id) => void this.enterLevel(id),
    };
  }

  /** Boots into the menu, or straight into a level if the URL asked for one. */
  async begin(): Promise<void> {
    this.engine.start();

    const requested = new URLSearchParams(location.search).get('level');
    if (requested && isLevelId(requested)) {
      await this.enterLevel(requested);
      return;
    }
    if (requested === 'hub') {
      await this.enterHub();
      return;
    }
    await this.toMenu();
  }

  private async toMenu(): Promise<void> {
    this.state = 'menu';
    this.currentLevel = null;
    this.input.exitPointerLock();
    this.input.clear();
    this.hud.reset();
    this.hud.hide();
    this.codex.close();
    this.engine.setPaused(false);
    this.menu.refresh();
    this.menu.open();
    this.report('menu');

    // Something has to be on screen behind the menu, and the hub doubles as an
    // attract shot. If it fails to build, the menu still stands on its own.
    if (!this.engine.active) {
      try {
        const mod = await import('../levels/VrindavanHub');
        // Backdrop only: the attract shot must not be able to start a level or
        // report an outcome behind the menu.
        await this.engine.setScene(mod.create({
          ...this.context(),
          finish: () => {},
          requestLevel: () => {},
        }));
      } catch (err) {
        console.error('[KrsnaLeela] could not build the menu backdrop', err);
      }
    }
  }

  private async enterHub(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      this.menu.close();
      this.codex.close();
      this.state = 'hub';
      this.currentLevel = null;
      this.hud.reset();
      this.hud.show();
      const mod = await import('../levels/VrindavanHub');
      await this.engine.setScene(mod.create(this.context()));
      this.engine.setPaused(false);
      this.report('hub');
    } catch (err) {
      console.error('[KrsnaLeela] hub failed to load', err);
      this.hud.toast('Vrindavan could not be reached', 3);
      await this.toMenu();
    } finally {
      this.busy = false;
    }
  }

  private async enterLevel(id: LevelId): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      this.menu.close();
      this.codex.close();
      this.state = 'level';
      this.currentLevel = id;
      this.save.noteAttempt(id);

      const def = getLevel(id);
      this.hud.reset();
      this.hud.show();
      this.hud.objective(def.title, def.objective);
      this.hud.hints(def.verbs);

      const mod = await LEVEL_LOADERS[id]();
      await this.engine.setScene(mod.create(this.context()));
      this.engine.setPaused(false);
      this.report(id);
    } catch (err) {
      console.error(`[KrsnaLeela] level ${id} failed to load`, err);
      this.hud.toast('That pastime could not be reached', 3);
      await this.toMenu();
    } finally {
      this.busy = false;
    }
  }

  private onFinish(outcome: Outcome): void {
    const id = this.currentLevel;

    if (outcome.kind === 'victory') {
      if (id) this.save.noteVictory(id, outcome.seconds);
      this.audio.fanfare();
      this.hud.toast('The pastime is complete', 3);
      // Long enough to read the toast and see the win state land.
      window.setTimeout(() => {
        if (id) void this.advanceFrom(id);
        else void this.toMenu();
      }, 3200);
      return;
    }

    if (outcome.kind === 'defeat') {
      this.hud.toast(outcome.reason, 3);
      window.setTimeout(() => {
        if (id) void this.enterLevel(id);
        else void this.toMenu();
      }, 3000);
      return;
    }

    void this.toMenu();
  }

  /** After a win, offer the next unplayed pastime rather than dumping to menu. */
  private async advanceFrom(id: LevelId): Promise<void> {
    const index = LEVEL_ORDER.indexOf(id);
    const next = LEVEL_ORDER.slice(index + 1).find((candidate) => !this.save.isCompleted(candidate));
    if (next) {
      await this.enterLevel(next);
    } else {
      await this.toMenu();
    }
  }

  dispose(): void {
    this.engine.dispose();
    this.input.dispose();
    this.audio.dispose();
    this.menu.close();
    this.codex.close();
  }
}
