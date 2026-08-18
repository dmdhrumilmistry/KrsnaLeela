import { expect, test } from '@playwright/test';

/**
 * Boot smoke test, run once per graphics backend.
 *
 * What it proves: the page boots, the requested backend is the one that ends up
 * driving the frame, frames keep being produced, and nothing throws on the way.
 *
 * On WebGPU: headless Chromium exposes `navigator.gpu` only on some platforms
 * and driver combinations, so that case is skipped rather than failed when the
 * runner has no WebGPU. CI therefore reliably covers the WebGL2 path, and the
 * WebGPU path is covered locally and wherever the runner supports it. The two
 * are not interchangeable -- a TSL graph can compile on one backend and fail on
 * the other -- so a green CI run is not on its own proof that WebGPU works.
 */
const LEVELS = [
  'kaliya',
  'trnavarta',
  'putana',
  'vatsa-baka',
  'damodara',
  'aghasura',
  'flute-rasa',
  'forest-fire',
  'govardhana',
] as const;

interface Diagnostics {
  backend: string;
  frames: number;
  scene: string | null;
  lastError: string | null;
}

/**
 * Frames that prove the loop is alive.
 *
 * Deliberately low. A CI runner has no GPU and rasterises in software, where this
 * scene manages well under one frame a second -- so a high bar here measures the
 * runner's throughput, not whether the game works. A handful of frames is enough
 * to show the render loop is turning over and drawing.
 */
const FRAME_TARGET = 3;
const FRAME_TIMEOUT = 90_000;

/**
 * Console errors that say nothing about whether the game works.
 *
 * Navigating away from a page with a live WebGPU device makes Chromium log the
 * device teardown as an error. It happens after the frames we asserted on, and it
 * happens whatever the page was drawing. Everything not matched here still fails
 * the test.
 */
const BENIGN = [
  /Instance dropped in popErrorScope/i,
  /Device lost/i,
];

const isBenign = (text: string): boolean => BENIGN.some((re) => re.test(text));

async function bootAndCollect(
  page: import('@playwright/test').Page,
  url: string,
): Promise<{ diag: Diagnostics; errors: string[] }> {
  const errors: string[] = [];
  page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error' && !isBenign(text)) errors.push(text);
  });
  page.on('pageerror', (err) => {
    if (!isBenign(err.message)) errors.push(err.message);
  });

  await page.goto(url);

  // The boot overlay removes itself only after the first scene is live.
  await expect(page.locator('#boot')).toHaveCount(0, { timeout: 45_000 });

  // Wait for the render loop to actually produce frames.
  await page.waitForFunction(
    (target: number) => (window.__krsnaLeela?.frames ?? 0) >= target,
    FRAME_TARGET,
    { timeout: FRAME_TIMEOUT },
  );

  const diag = await page.evaluate(() => window.__krsnaLeela ?? null);
  expect(diag, 'diagnostics were never published').not.toBeNull();
  return { diag: diag as Diagnostics, errors };
}

/**
 * Whether this runner can actually give us a WebGPU device.
 *
 * `'gpu' in navigator` is not the question: headless Chromium exposes the API and
 * then reports "no available adapters", at which point three falls back to
 * WebGL2. Only an adapter we can really acquire means the WebGPU path is testable.
 */
let webgpuProbe: Promise<boolean> | null = null;

/** Probed once per run: a software adapter can answer differently each time. */
function webgpuAvailable(page: import('@playwright/test').Page): Promise<boolean> {
  webgpuProbe ??= probeWebgpu(page);
  return webgpuProbe;
}

async function probeWebgpu(page: import('@playwright/test').Page): Promise<boolean> {
  await page.goto('/');
  return page.evaluate(async () => {
    // Typed locally rather than pulling in @webgpu/types for one call.
    const gpu = (navigator as unknown as {
      gpu?: { requestAdapter(): Promise<unknown> };
    }).gpu;
    if (!gpu) return false;
    try {
      return (await gpu.requestAdapter()) !== null;
    } catch {
      return false;
    }
  });
}

test.describe('WebGL2 backend', () => {
  test('boots the menu and keeps drawing', async ({ page }) => {
    const { diag, errors } = await bootAndCollect(page, '/?renderer=webgl');
    expect(diag.backend).toBe('webgl2');
    expect(diag.scene).toBe('menu');
    expect(diag.frames).toBeGreaterThanOrEqual(FRAME_TARGET);
    expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
  });

  for (const level of LEVELS) {
    test(`loads the ${level} pastime`, async ({ page }) => {
      const { diag, errors } = await bootAndCollect(page, `/?renderer=webgl&level=${level}`);
      expect(diag.backend).toBe('webgl2');
      expect(diag.frames).toBeGreaterThanOrEqual(FRAME_TARGET);
      // A level that fails to build falls back to the menu, so assert the level
      // itself is the live scene rather than trusting that nothing threw.
      expect(diag.scene).toBe(level);
      expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
    });
  }

  test('opens the codex with all ninety chapters', async ({ page }) => {
    await bootAndCollect(page, '/?renderer=webgl');
    await page.getByRole('button', { name: 'The Ninety Chapters' }).click();
    await expect(page.locator('.kl-entry')).toHaveCount(90);
    // Every entry must link back to the source chapter it stands for.
    await expect(page.locator('.kl-entry a[href^="https://vedabase.io/en/library/kb/"]')).toHaveCount(90);
    // Thirteen chapters are playable, because several levels cover two apiece
    // (the mortar and the trees; both forest fires; the flute and the dance;
    // the worship of the hill and the lifting of it).
    await expect(page.locator('.kl-entry.playable')).toHaveCount(13);
    await expect(page.locator('.kl-entry.playable button')).toHaveCount(13);
  });
});

test.describe('WebGPU backend', () => {
  /*
   * Skipped wholesale on CI, at describe level rather than inside each test.
   *
   * A hosted runner's software WebGPU stack reports an adapter and then wedges
   * the GPU process while using it -- and the damage lands on the *next* test,
   * which times out launching a browser context before any in-test guard can
   * run. That is exactly how the second CI run failed. Skipping the group here
   * means CI never creates a context for a WebGPU test in the first place.
   *
   * This is not a loss of coverage so much as an admission of where it comes
   * from: WebGPU is verified against a real adapter locally. See README > Testing.
   */
  test.skip(
    !!process.env.CI,
    'CI has no usable GPU; the WebGPU path is verified locally -- see README > Testing',
  );

  test('boots on the native backend when the runner has WebGPU', async ({ page }) => {
    test.skip(!(await webgpuAvailable(page)), 'this runner has no usable WebGPU adapter');

    const { diag, errors } = await bootAndCollect(page, '/?renderer=webgpu');
    expect(diag.backend).toBe('webgpu');
    expect(diag.frames).toBeGreaterThanOrEqual(FRAME_TARGET);
    expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
  });

  for (const level of LEVELS) {
    test(`compiles the ${level} shaders on WebGPU`, async ({ page }) => {
      test.skip(!(await webgpuAvailable(page)), 'this runner has no usable WebGPU adapter');

      const { diag, errors } = await bootAndCollect(page, `/?renderer=webgpu&level=${level}`);
      expect(diag.backend).toBe('webgpu');
      expect(diag.frames).toBeGreaterThanOrEqual(FRAME_TARGET);
      expect(diag.scene).toBe(level);
      expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
    });
  }
});
