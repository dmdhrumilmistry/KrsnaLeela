import { NoToneMapping, PCFSoftShadowMap, PCFShadowMap } from 'three';
import { WebGPURenderer } from 'three/webgpu';
import type { Backend } from 'three/webgpu';
import { resolveQuality, type QualitySettings } from './Quality';

/** Which of the two graphics APIs actually ended up driving the frame. */
export type BackendName = 'webgpu' | 'webgl2';

export interface Caps {
  /** True when the live backend is WebGPU (not the WebGL2 fallback). */
  webgpu: boolean;
  /** Compute shaders exist only on WebGPU; every compute path needs a CPU twin. */
  compute: boolean;
  backend: BackendName;
  /** Set when the user pinned a backend with ?renderer=… */
  forced: boolean;
  maxSamples: number;
  quality: QualitySettings;
}

interface MaybeWebGPUBackend extends Backend {
  isWebGPUBackend?: boolean;
}

function readPreference(): 'webgl' | 'webgpu' | null {
  const raw = new URLSearchParams(location.search).get('renderer');
  if (raw === 'webgl' || raw === 'webgl2') return 'webgl';
  if (raw === 'webgpu') return 'webgpu';
  return null;
}

export interface Bootstrap {
  renderer: WebGPURenderer;
  caps: Caps;
}

/**
 * Builds the single renderer used by the whole game.
 *
 * Three's WebGPURenderer carries both backends: a native WebGPU one and a
 * WebGL2 one it falls back to. We pick between them here and expose the result
 * as `caps`, so gameplay code never has to ask the browser anything itself.
 *
 * `?renderer=webgl` and `?renderer=webgpu` pin the choice, which is how both
 * paths get tested on one machine.
 */
export async function createRenderer(container: HTMLElement): Promise<Bootstrap> {
  const preference = readPreference();
  const supportsWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;

  if (preference === 'webgpu' && !supportsWebGPU) {
    throw new Error('WebGPU was requested with ?renderer=webgpu, but this browser exposes no navigator.gpu.');
  }

  const forceWebGL = preference === 'webgl' || (preference === null && !supportsWebGPU);

  const renderer = new WebGPURenderer({
    antialias: true,
    alpha: false,
    forceWebGL,
    powerPreference: 'high-performance',
  });

  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // Nothing may touch the renderer before init() resolves — the backend, and
  // therefore every capability answer below, does not exist until it does.
  await renderer.init();

  const backend = renderer.backend as MaybeWebGPUBackend;
  const isWebGPU = backend.isWebGPUBackend === true;

  const quality = resolveQuality(isWebGPU);

  // No filmic curve. A tone-mapping operator compresses high dynamic range into
  // something a display can show, which a flat-filled cel image does not have
  // any of -- all ACES did here was desaturate and lift the palette, so authored
  // teal arrived on screen as grey. Unmapped, a fill renders as the colour it was
  // picked as, which is the whole premise of the art direction.
  renderer.toneMapping = NoToneMapping;
  renderer.toneMappingExposure = 1;

  renderer.shadowMap.enabled = quality.shadowMapSize > 0;
  renderer.shadowMap.type = quality.softShadows ? PCFSoftShadowMap : PCFShadowMap;

  // `?pixelRatio=` is authoritative rather than a cap. Clamping to the device's
  // own ratio makes it impossible to push a fast machine GPU-bound, which is the
  // only way to compare the cost of render stages on hardware that otherwise sits
  // on the vsync ceiling no matter what is enabled.
  const forcedRatio = new URLSearchParams(location.search).get('pixelRatio');
  renderer.setPixelRatio(
    forcedRatio !== null
      ? Math.max(0.25, Number(forcedRatio) || 1)
      : Math.min(globalThis.devicePixelRatio ?? 1, quality.pixelRatioCap),
  );

  const caps: Caps = {
    webgpu: isWebGPU,
    compute: isWebGPU,
    backend: isWebGPU ? 'webgpu' : 'webgl2',
    forced: preference !== null,
    maxSamples: isWebGPU ? 4 : 1,
    quality,
  };

  // `navigator.gpu` existing is not the same as a usable adapter existing:
  // headless browsers and machines with no Vulkan/D3D12 device expose the API and
  // then hand back nothing, and three quietly falls back. Say so, rather than
  // letting a pinned request look like it was honoured.
  if (preference === 'webgpu' && !isWebGPU) {
    console.warn(
      '[KrsnaLeela] WebGPU was requested, but no adapter was available -- '
      + 'running on the WebGL2 backend instead.',
    );
  }

  return { renderer, caps };
}

export function describeBackend(caps: Caps): string {
  const api = caps.backend === 'webgpu' ? 'WebGPU' : 'WebGL2';
  const pinned = caps.forced ? ' (pinned)' : '';
  return `${api}${pinned} · ${caps.quality.tier}`;
}
