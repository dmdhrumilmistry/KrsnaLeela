/**
 * Quality tiers.
 *
 * The renderer's two backends are not equally fast: the WebGL2 fallback exists
 * for machines that could not get a WebGPU adapter, which in practice are the
 * slower machines. A cinematic post stack that runs comfortably on WebGPU can
 * halve the frame rate on the fallback, so the effects are tiered rather than
 * unconditional, and `?quality=` overrides the guess.
 */
export type QualityTier = 'low' | 'medium' | 'high' | 'ultra';

export interface QualitySettings {
  tier: QualityTier;

  /* ---- lighting ---- */
  /** Shadow map resolution per cascade. 0 disables shadows entirely. */
  shadowMapSize: number;
  /** Percentage-closer soft shadows rather than a hard edge. */
  softShadows: boolean;
  /** Resolution of the cube map the image-based lighting is baked from. */
  envResolution: number;

  /* ---- post-processing ---- */
  /**
   * Ink outlines.
   *
   * Not an effect that can be traded away for frame rate: without the lines the
   * flat cel fills have nothing separating them and the whole art direction
   * collapses. On at every tier; only the line weight changes.
   */
  ink: boolean;
  /** Outline weight in pixels. */
  inkThickness: number;
  /**
   * Screen-space ambient occlusion.
   *
   * Off at every tier, and measured rather than assumed: at a pixel ratio high
   * enough to be GPU-bound, GTAO cost 23ms of a 40ms frame -- 57% of the budget,
   * more than everything else in the renderer combined. Under flat cel fills its
   * contribution is close to invisible, and the ink lines and cast shadows
   * already do the job of seating objects on the ground. The reference art this
   * project is chasing bakes occlusion into textures offline for exactly this
   * reason; nobody computes it per frame if they can avoid it.
   *
   * Kept as a switch so `?ao=1` can still turn it on for comparison.
   */
  ambientOcclusion: boolean;
  bloom: boolean;
  depthOfField: boolean;
  godrays: boolean;
  antialias: 'none' | 'fxaa' | 'smaa';

  /* ---- scene density ---- */
  /**
   * Multiplier on ground-cover counts.
   *
   * Deliberately low. The reference art leaves open ground as flat colour and
   * puts vegetation in distinct clumps, so density here is about punctuation,
   * not coverage -- turned up, the field fills with green blobs.
   */
  grassDensity: number;
  /** Multiplier on tree counts. */
  treeDensity: number;
  /** Vertices per side on terrain heightfields. */
  terrainSegments: number;
  /** Segment counts on procedural characters and props. */
  meshDetail: number;

  /** Upper bound on device pixel ratio. */
  pixelRatioCap: number;
}

const TIERS: Record<QualityTier, Omit<QualitySettings, 'tier'>> = {
  low: {
    ink: true,
    inkThickness: 1.0,
    shadowMapSize: 1024,
    softShadows: false,
    envResolution: 128,
    ambientOcclusion: false,
    bloom: false,
    depthOfField: false,
    godrays: false,
    antialias: 'fxaa',
    grassDensity: 0.05,
    treeDensity: 0.5,
    terrainSegments: 96,
    meshDetail: 0.6,
    pixelRatioCap: 1,
  },
  medium: {
    ink: true,
    inkThickness: 1.2,
    shadowMapSize: 2048,
    softShadows: false,
    envResolution: 256,
    ambientOcclusion: false,
    bloom: true,
    depthOfField: false,
    godrays: false,
    antialias: 'fxaa',
    grassDensity: 0.09,
    treeDensity: 0.8,
    terrainSegments: 140,
    meshDetail: 0.85,
    pixelRatioCap: 1.5,
  },
  high: {
    ink: true,
    inkThickness: 1.4,
    shadowMapSize: 3072,
    softShadows: true,
    envResolution: 512,
    ambientOcclusion: false,
    bloom: true,
    // Off below ultra on purpose: a strong bokeh reads as "out of focus", not
    // as "cinematic", and it fights the detail the rest of this tier pays for.
    depthOfField: false,
    godrays: false,
    antialias: 'smaa',
    grassDensity: 0.13,
    treeDensity: 1,
    terrainSegments: 200,
    meshDetail: 1,
    // Every full-screen pass costs in proportion to pixels, so on a high-DPI
    // display this is the cheapest single lever there is. Ink lines hide the
    // difference between 1.75 and 2 almost entirely.
    pixelRatioCap: 1.75,
  },
  ultra: {
    ink: true,
    inkThickness: 1.6,
    shadowMapSize: 4096,
    softShadows: true,
    envResolution: 1024,
    ambientOcclusion: false,
    bloom: true,
    depthOfField: true,
    godrays: true,
    antialias: 'smaa',
    grassDensity: 0.18,
    treeDensity: 1.35,
    terrainSegments: 256,
    meshDetail: 1.3,
    pixelRatioCap: 2,
  },
};

function isTier(value: string | null): value is QualityTier {
  return value === 'low' || value === 'medium' || value === 'high' || value === 'ultra';
}

/**
 * Picks a tier. WebGPU implies a machine that could provide an adapter, which
 * is a decent proxy for "can afford the post stack"; the WebGL2 fallback gets
 * a step down. `?quality=` wins over both.
 */
export function resolveQuality(webgpu: boolean): QualitySettings {
  const params = new URLSearchParams(location.search);
  const requested = params.get('quality');
  const tier: QualityTier = isTier(requested) ? requested : webgpu ? 'high' : 'medium';
  const settings: QualitySettings = { tier, ...TIERS[tier] };

  // Individual feature overrides, for isolating a cost by measurement rather than
  // by guessing which stage is expensive:
  //   ?ao=0 ?bloom=0 ?ink=0 ?dof=0 ?aa=none|fxaa|smaa ?shadow=0|1024|4096
  //   ?grass=0.5 ?trees=0.5
  const off = (name: string): boolean => params.get(name) === '0';
  if (off('ao')) settings.ambientOcclusion = false;
  if (params.get('ao') === '1') settings.ambientOcclusion = true;
  if (off('bloom')) settings.bloom = false;
  if (off('ink')) settings.ink = false;
  if (off('dof')) settings.depthOfField = false;

  const aa = params.get('aa');
  if (aa === 'none' || aa === 'fxaa' || aa === 'smaa') settings.antialias = aa;

  const shadow = params.get('shadow');
  if (shadow !== null) settings.shadowMapSize = Math.max(0, Number(shadow) || 0);

  const grass = params.get('grass');
  if (grass !== null) settings.grassDensity = Math.max(0, Number(grass) || 0);
  const trees = params.get('trees');
  if (trees !== null) settings.treeDensity = Math.max(0, Number(trees) || 0);

  // Raising this deliberately drives the renderer GPU-bound, which is the only
  // way to compare the cost of individual stages on a machine fast enough to sit
  // on the vsync cap regardless of what is switched on.
  const ratio = params.get('pixelRatio');
  if (ratio !== null) settings.pixelRatioCap = Math.max(0.25, Number(ratio) || 1);

  return settings;
}

export function settingsFor(tier: QualityTier): QualitySettings {
  return { tier, ...TIERS[tier] };
}
