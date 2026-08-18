import { defineConfig, devices } from '@playwright/test';

/**
 * The suite drives a real Chromium against the production build, because the
 * thing being tested is shader compilation on two graphics backends -- a jsdom
 * environment cannot compile a shader at all.
 */

/**
 * Chromium flags, and they cannot be the same in both places.
 *
 * A hosted runner has no GPU, so WebGL2 only works there if we force ANGLE onto
 * SwiftShader. But forcing SwiftShader also guarantees no WebGPU adapter will
 * ever appear -- so using the CI flags locally would silently skip every WebGPU
 * test on a machine that has a perfectly good GPU, which is the one thing this
 * suite exists to check. Locally we therefore ask for the real device.
 */
function browserArgs(): string[] {
  const common = ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist'];
  return process.env.CI
    ? [...common, '--enable-features=Vulkan', '--use-angle=swiftshader', '--use-gl=angle']
    : [...common, '--enable-gpu'];
}
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  // Each worker is a browser with a GPU context; several at once thrash the
  // driver and produce failures that are about the runner, not the code.
  workers: 1,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 90_000,
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: browserArgs() },
      },
    },
  ],
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
