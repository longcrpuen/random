import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

let globalServer = null;
let globalBrowser = null;

const hardTimeout = setTimeout(async () => {
  console.error('\n[TIMEOUT] Script timed out after 60 seconds!');
  if (globalBrowser) {
    try { await globalBrowser.close(); } catch {}
  }
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
}, 60000);
hardTimeout.unref();

async function run() {
  const rootDir = process.cwd();
  const distDir = resolve(rootDir, 'dist');
  if (!existsSync(distDir)) {
    throw new Error('dist directory does not exist! Run npm run build first.');
  }

  const evidenceDir = resolve(rootDir, 'docs/handoff/evidence');
  if (!existsSync(evidenceDir)) {
    mkdirSync(evidenceDir, { recursive: true });
  }

  const server = createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let pathname = decodeURIComponent(url.pathname);

      let filePath = join(distDir, pathname);

      if (existsSync(filePath) && statSync(filePath).isDirectory()) {
        filePath = join(filePath, 'index.html');
      }
      if (!existsSync(filePath)) {
        filePath = join(distDir, 'index.html');
      }

      const ext = extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const content = readFileSync(filePath);

      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Server Error: ' + e.message);
    }
  });
  globalServer = server;

  await new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('Server start timeout')), 5000);
    server.listen(0, '127.0.0.1', () => {
      clearTimeout(t);
      res();
    });
  });

  const port = server.address().port;
  console.log(`[L2-Evidence] Production Preview server running at http://127.0.0.1:${port}`);

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  globalBrowser = browser;

  // 1. Chụp ảnh vỉa hè ở 1920x1080 Full HD
  console.log('[L2-Evidence] Capturing 1920x1080 Full HD...');
  const page1 = await browser.newPage({ width: 1920, height: 1080 });
  await page1.goto(`http://127.0.0.1:${port}/`, { settleMs: 1500 });
  await new Promise((r) => setTimeout(r, 600));

  const shot1080 = await page1.screenshot();
  const file1080 = join(evidenceDir, 'L2-sidewalk-1080p.png');
  writeFileSync(file1080, shot1080);
  console.log(`[L2-Evidence] Saved: ${file1080} (${shot1080.length} bytes)`);

  // 2. Chụp ảnh vỉa hè ở 2560x1080 Ultra-wide 21:9
  console.log('[L2-Evidence] Capturing 2560x1080 Ultra-wide 21:9...');
  const page2 = await browser.newPage({ width: 2560, height: 1080 });
  await page2.goto(`http://127.0.0.1:${port}/`, { settleMs: 1500 });
  await new Promise((r) => setTimeout(r, 600));

  const shot219 = await page2.screenshot();
  const file219 = join(evidenceDir, 'L2-sidewalk-ultrawide.png');
  writeFileSync(file219, shot219);
  console.log(`[L2-Evidence] Saved: ${file219} (${shot219.length} bytes)`);

  await page1.close();
  await page2.close();
  await browser.close();
  globalBrowser = null;

  server.close();
  globalServer = null;

  clearTimeout(hardTimeout);
  console.log('[L2-Evidence] All evidence captured successfully and cleanly shut down!');
}

run().catch(async (err) => {
  console.error('[L2-Evidence] Error:', err);
  if (globalBrowser) {
    try { await globalBrowser.close(); } catch {}
  }
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
});
