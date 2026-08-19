import { createRenderer } from './core/Renderer';
import { Director } from './core/Director';
import { mountBadge } from './ui/Badge';
import { Assets } from './core/AssetLibrary';

/**
 * Boot.
 *
 * Order matters: the renderer must finish `init()` before anything touches a
 * material, because on the WebGPU backend the device -- and therefore every
 * pipeline -- does not exist until then.
 */
async function boot(): Promise<void> {
  const app = document.getElementById('app');
  const ui = document.getElementById('ui');
  const bootScreen = document.getElementById('boot');
  const bootMsg = document.getElementById('boot-msg');

  if (!app || !ui) throw new Error('Missing #app or #ui in the document.');

  const say = (text: string): void => {
    if (bootMsg) bootMsg.textContent = text;
  };

  say('Choosing a graphics backend…');
  const { renderer, caps } = await createRenderer(app);

  say(caps.backend === 'webgpu' ? 'WebGPU ready. Painting Vrindavan…' : 'WebGL2 ready. Painting Vrindavan…');
  mountBadge(caps);

  // Baked geometry, before any scene is built. This never rejects -- on failure
  // the levels generate their geometry at runtime instead.
  say('Loading baked geometry…');
  await Assets.load();
  if (Assets.ready) {
    console.info(`[KrsnaLeela] baked library: ${Assets.size} meshes`);
  }

  const director = new Director(renderer, caps, app, ui);
  await director.begin();

  bootScreen?.classList.add('done');
  // Removed rather than left hidden, so it can never eat a click.
  window.setTimeout(() => bootScreen?.remove(), 700);

  window.addEventListener('beforeunload', () => director.dispose());
}

void boot().catch((err: unknown) => {
  console.error('[KrsnaLeela] boot failed', err);
  const msg = document.getElementById('boot-msg');
  if (msg) {
    msg.classList.add('err');
    const detail = err instanceof Error ? err.message : String(err);
    msg.textContent = `${detail}\n\nThis game needs WebGPU or WebGL2. Try a recent Chrome, Edge or Firefox.`;
    msg.style.whiteSpace = 'pre-line';
  }
  document.querySelector('.spinner')?.remove();
});
