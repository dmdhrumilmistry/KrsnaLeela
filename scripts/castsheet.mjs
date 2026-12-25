// A contact sheet of the cast, photographed with Playwright (dev only).
//
//   node scripts/castsheet.mjs out.png krsna,balarama,yasoda [view=both|full|face] [cols] [clip]
//
// Serves the repository on a spare port and renders scripts/castsheet.html
// (plain Three.js) in headless Chromium with SwiftShader.

import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [outFile = 'cast.png', chars = 'krsna', view = 'both', cols = '', clip = 'idle', extra = ''] = process.argv.slice(2);
const require = createRequire(join(execSync('npm root -g').toString().trim(), 'noop.js'));
const { chromium } = require('playwright');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try {
    const body = await readFile(join(root, p));
    res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const port = server.address().port;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on('console', (m) => { if (m.type() === 'error') console.log('page:', m.text()); });
page.on('pageerror', (e) => console.log('page error:', e.message));
const qs = new URLSearchParams({ chars, view, clip, ...(cols ? { cols } : {}), ...Object.fromEntries(new URLSearchParams(extra)) });
await page.goto(`http://127.0.0.1:${port}/scripts/castsheet.html?${qs}`);
await page.waitForFunction(() => window.SHEET, null, { timeout: 30 * 60 * 1000, polling: 1000 });
const sheet = await page.evaluate(() => window.SHEET);
await writeFile(outFile, Buffer.from(sheet.data.split(',')[1], 'base64'));
for (const [k, v] of Object.entries(sheet.info)) console.log(k, v.error || `${v.height?.toFixed(2)} m, ${v.clips.length} clips`);
await browser.close();
server.close();
