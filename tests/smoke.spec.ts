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

async function bootAndCollect(
  page: import('@playwright/test').Page,
  url: string,
): Promise<{ diag: Diagnostics; errors: string[] }> {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto(url);

  // The boot overlay removes itself only after the first scene is live.
  await expect(page.locator('#boot')).toHaveCount(0, { timeout: 45_000 });

  // Let a second of frames accumulate so the count means something.
  await page.waitForFunction(
    () => (window.__krsnaLeela?.frames ?? 0) > 20,
    undefined,
    { timeout: 20_000 },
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
async function webgpuAvailable(page: import('@playwright/test').Page): Promise<boolean> {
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
    expect(diag.frames).toBeGreaterThan(20);
    expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
  });

  for (const level of LEVELS) {
    test(`loads the ${level} pastime`, async ({ page }) => {
      const { diag, errors } = await bootAndCollect(page, `/?renderer=webgl&level=${level}`);
      expect(diag.backend).toBe('webgl2');
      expect(diag.frames).toBeGreaterThan(20);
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
  test('boots on the native backend when the runner has WebGPU', async ({ page }) => {
    test.skip(!(await webgpuAvailable(page)), 'this runner exposes no navigator.gpu');

    const { diag, errors } = await bootAndCollect(page, '/?renderer=webgpu');
    expect(diag.backend).toBe('webgpu');
    expect(diag.frames).toBeGreaterThan(20);
    expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
  });

  for (const level of LEVELS) {
    test(`compiles the ${level} shaders on WebGPU`, async ({ page }) => {
      test.skip(!(await webgpuAvailable(page)), 'this runner exposes no navigator.gpu');

      const { diag, errors } = await bootAndCollect(page, `/?renderer=webgpu&level=${level}`);
      expect(diag.backend).toBe('webgpu');
      expect(diag.frames).toBeGreaterThan(20);
      expect(diag.scene).toBe(level);
      expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
    });
  }
});
