/** Every verb the game understands, decoupled from the keys that trigger it. */
export type Action =
  | 'forward'
  | 'back'
  | 'left'
  | 'right'
  | 'jump'
  | 'act'
  | 'flute'
  | 'hold'
  | 'sprint'
  | 'pause'
  | 'codex';

const KEY_MAP: Record<string, Action> = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'back',
  ArrowDown: 'back',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'jump',
  KeyE: 'act',
  KeyF: 'flute',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
  Escape: 'pause',
  KeyC: 'codex',
};

export class Input {
  private readonly down = new Set<Action>();
  private readonly pressed = new Set<Action>();
  private readonly released = new Set<Action>();
  /** Raw key codes, independent of the action map. */
  private readonly rawDown = new Set<string>();
  private readonly rawPressed = new Set<string>();

  /** Mouse/touch delta since the last frame, in pixels. */
  readonly look = { x: 0, y: 0 };
  /** Normalised analogue stick, magnitude clamped to 1. */
  readonly move = { x: 0, y: 0 };
  wheel = 0;
  pointerLocked = false;

  private readonly element: HTMLElement;
  private readonly disposers: Array<() => void> = [];

  constructor(element: HTMLElement) {
    this.element = element;
    this.bind();
  }

  private bind(): void {
    // Widened past WindowEventMap on purpose: the same helper binds document
    // (pointerlockchange) and the canvas (pointer/wheel) events too.
    type AnyEventMap = WindowEventMap & DocumentEventMap & HTMLElementEventMap;
    const on = <K extends keyof AnyEventMap>(
      target: EventTarget,
      type: K,
      handler: (ev: AnyEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ): void => {
      const wrapped = handler as EventListener;
      target.addEventListener(type as string, wrapped, opts);
      this.disposers.push(() => target.removeEventListener(type as string, wrapped, opts));
    };

    on(window, 'keydown', (ev) => {
      // Space and the arrows scroll the page otherwise.
      if (ev.code === 'Space' || ev.code.startsWith('Arrow')) ev.preventDefault();
      if (!ev.repeat) {
        this.rawDown.add(ev.code);
        this.rawPressed.add(ev.code);
      }

      const action = KEY_MAP[ev.code];
      if (!action || ev.repeat) return;
      this.down.add(action);
      this.pressed.add(action);
    });

    on(window, 'keyup', (ev) => {
      this.rawDown.delete(ev.code);
      const action = KEY_MAP[ev.code];
      if (!action) return;
      this.down.delete(action);
      this.released.add(action);
    });

    // Losing focus mid-hold would otherwise leave the key stuck down forever.
    on(window, 'blur', () => this.clear());

    on(this.element, 'pointerdown', (ev) => {
      if (ev.button === 0) {
        this.down.add('act');
        this.pressed.add('act');
        this.down.add('hold');
        this.pressed.add('hold');
      }
      if (ev.button === 2) {
        this.down.add('flute');
        this.pressed.add('flute');
      }
    });

    on(window, 'pointerup', (ev) => {
      if (ev.button === 0) {
        this.down.delete('act');
        this.down.delete('hold');
        this.released.add('act');
        this.released.add('hold');
      }
      if (ev.button === 2) {
        this.down.delete('flute');
        this.released.add('flute');
      }
    });

    on(this.element, 'pointermove', (ev) => {
      if (this.pointerLocked) {
        this.look.x += ev.movementX;
        this.look.y += ev.movementY;
      } else if (ev.buttons & 1 || ev.pointerType === 'touch') {
        this.look.x += ev.movementX;
        this.look.y += ev.movementY;
      }
    });

    on(this.element, 'wheel', (ev) => {
      ev.preventDefault();
      this.wheel += Math.sign(ev.deltaY);
    }, { passive: false });

    on(this.element, 'contextmenu', (ev) => ev.preventDefault());

    on(document, 'pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.element;
    });
  }

  requestPointerLock(): void {
    if (!this.pointerLocked) void this.element.requestPointerLock?.();
  }

  exitPointerLock(): void {
    if (this.pointerLocked) document.exitPointerLock?.();
  }

  /** Held right now. */
  isDown(action: Action): boolean {
    return this.down.has(action);
  }

  /** Went down during the frame just simulated. */
  wasPressed(action: Action): boolean {
    return this.pressed.has(action);
  }

  /**
   * Raw key access, bypassing the action map entirely.
   *
   * The rhythm pastime needs the arrow keys as four independent lanes rather
   * than as movement, and remapping the whole scheme per level would be worse
   * than reading the keys directly.
   */
  wasKeyPressed(code: string): boolean {
    return this.rawPressed.has(code);
  }

  isKeyDown(code: string): boolean {
    return this.rawDown.has(code);
  }

  wasReleased(action: Action): boolean {
    return this.released.has(action);
  }

  /** Merges keyboard, gamepad and touch into one movement vector. */
  private sampleMove(): void {
    let x = (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0);
    let y = (this.isDown('forward') ? 1 : 0) - (this.isDown('back') ? 1 : 0);

    const pad = navigator.getGamepads?.()[0];
    if (pad) {
      const dead = 0.18;
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (Math.abs(ax) > dead) x = ax;
      if (Math.abs(ay) > dead) y = -ay;
      if (pad.buttons[0]?.pressed && !this.down.has('jump')) {
        this.down.add('jump');
        this.pressed.add('jump');
      } else if (!pad.buttons[0]?.pressed) {
        this.down.delete('jump');
      }
      const rx = pad.axes[2] ?? 0;
      const ry = pad.axes[3] ?? 0;
      if (Math.abs(rx) > dead) this.look.x += rx * 14;
      if (Math.abs(ry) > dead) this.look.y += ry * 14;
    }

    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    this.move.x = x;
    this.move.y = y;
  }

  /** Call once per frame, before update. */
  beginFrame(): void {
    this.sampleMove();
  }

  /** Call once per frame, after update, to retire edge-triggered state. */
  endFrame(): void {
    this.pressed.clear();
    this.released.clear();
    this.rawPressed.clear();
    this.look.x = 0;
    this.look.y = 0;
    this.wheel = 0;
  }

  clear(): void {
    this.down.clear();
    this.pressed.clear();
    this.released.clear();
    this.rawDown.clear();
    this.rawPressed.clear();
  }

  dispose(): void {
    for (const off of this.disposers) off();
    this.disposers.length = 0;
    this.clear();
  }
}
