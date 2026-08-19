/**
 * Visual check harness.
 *
 *   npm run build && npm run preview     # in one shell
 *   node tools/screenshot.mjs hub kaliya # in another
 *
 * Boots the production build in a real (headed) Chromium so it gets the actual
 * GPU, waits for frames to accumulate, reports the live backend and any console
 * errors, and writes <name>.png beside the repo root.
 *
 * Headed on purpose: a headless run falls back to software rendering, which
 * neither exercises WebGPU nor tells you what the lighting really looks like.
 *
 * Options: --renderer=webgpu|webgl (default webgpu), --quality=low|medium|high|ultra
 */
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const flags = Object.fromEntries(
  args.filter((a) => a.startsWith('--')).map((a) => a.replace(/^--/, '').split('=')),
);
const levels = args.filter((a) => !a.startsWith('--'));
if (levels.length === 0) levels.push('hub');

const renderer = flags.renderer ?? 'webgpu';
const quality = flags.quality ?? '';
const base = flags.base ?? 'http://localhost:4173';

const browser = await chromium.launch({
  headless: false,
  args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist', '--enable-gpu'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });

const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 240));
});
page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message.slice(0, 240)}`));

let failed = false;
for (const level of levels) {
  errors.length = 0;
  const url = `${base}/?renderer=${renderer}&level=${level}${quality ? `&quality=${quality}` : ''}`;
  await page.goto(url);
  try {
    await page.waitForFunction(() => (window.__krsnaLeela?.frames ?? 0) > 30, undefined, { timeout: 45_000 });
  } catch {
    console.log(`${level}: NO FRAMES PRODUCED`);
    failed = true;
  }
  // Let the environment bake settle and any intro animation play out.
  await page.waitForTimeout(4000);
  const d = await page.evaluate(() => window.__krsnaLeela ?? null);
  const file = `shot-${level}.png`;
  await page.screenshot({ path: file });
  if (errors.length > 0) failed = true;
  console.log(
    `${level.padEnd(12)} backend=${d?.backend} frames=${d?.frames} scene=${d?.scene} `
    + `-> ${file}${errors.length ? `\n  errors: ${errors.join(' | ')}` : ''}`,
  );
}

await browser.close();
process.exit(failed ? 1 : 0);
