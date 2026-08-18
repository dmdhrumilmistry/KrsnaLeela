import { defineConfig, devices } from '@playwright/test';

/**
 * The suite drives a real Chromium against the production build, because the
 * thing being tested is shader compilation on two graphics backends -- a jsdom
 * environment cannot compile a shader at all.
 */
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
        launchOptions: {
          args: [
            // Headless Chromium will not expose WebGPU, or give WebGL2 anything
            // better than software rasterisation, without being asked.
            '--enable-unsafe-webgpu',
            '--enable-features=Vulkan',
            '--use-angle=swiftshader',
            '--use-gl=angle',
            '--ignore-gpu-blocklist',
          ],
        },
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
