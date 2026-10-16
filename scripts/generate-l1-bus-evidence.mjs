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

      // Cho phép truy cập sandbox/
      if (pathname.startsWith('/sandbox/')) {
        filePath = join(rootDir, pathname);
      } else if (pathname.startsWith('/src/')) {
        filePath = join(rootDir, pathname);
      } else if (pathname.startsWith('/node_modules/')) {
        filePath = join(rootDir, pathname);
      } else {
        if (existsSync(filePath) && statSync(filePath).isDirectory()) {
          filePath = join(filePath, 'index.html');
        }
        if (!existsSync(filePath)) {
          filePath = join(distDir, 'index.html');
        }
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
  console.log(`[Bus-Evidence] Server running at http://127.0.0.1:${port}`);

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  globalBrowser = browser;

  // 1. Chụp ảnh Xe đỗ tại trạm (L1-bus-parked.png) từ bản production
  console.log('[Bus-Evidence] Navigating to ?bus=parked...');
  const page1 = await browser.newPage({ width: 1920, height: 1080 });
  await page1.goto(`http://127.0.0.1:${port}/?bus=parked`, { settleMs: 1500 });
  await new Promise((r) => setTimeout(r, 600));

  const shotParked = await page1.screenshot();
  const parkedPath = join(evidenceDir, 'L1-bus-parked.png');
  writeFileSync(parkedPath, shotParked);
  console.log(`[Bus-Evidence] Saved parked bus to ${parkedPath}`);
  await page1.close();

  // 2. Chụp ảnh Xe chạy ngang đường sau vỉa hè, cây, người (L1-bus-driving.png)
  console.log('[Bus-Evidence] Navigating to ?bus=driving...');
  const page2 = await browser.newPage({ width: 1920, height: 1080 });
  await page2.goto(`http://127.0.0.1:${port}/?bus=driving`, { settleMs: 1500 });
  await new Promise((r) => setTimeout(r, 600));

  const shotDriving = await page2.screenshot();
  const drivingPath = join(evidenceDir, 'L1-bus-driving.png');
  writeFileSync(drivingPath, shotDriving);
  console.log(`[Bus-Evidence] Saved driving bus to ${drivingPath}`);
  await page2.close();

  console.log('[Bus-Evidence] Cleaning up browser and server...');
  await browser.close();
  globalBrowser = null;

  server.close();
  globalServer = null;

  clearTimeout(hardTimeout);
  console.log('[Bus-Evidence] Done successfully!');
  process.exit(0);
}

run().catch(async (err) => {
  console.error('[Bus-Evidence Error]:', err.message);
  if (globalBrowser) {
    try { await globalBrowser.close(); } catch {}
  }
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
});
