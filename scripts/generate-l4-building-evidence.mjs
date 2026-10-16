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
  console.log(`[L4-Evidence] Production Preview server running at http://127.0.0.1:${port}`);

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  globalBrowser = browser;

  const scenarios = [
    { name: '16:9 Full HD', file: 'L4-buildings-16x9.png', width: 1920, height: 1080 },
    { name: '16:10 WUXGA', file: 'L4-buildings-16x10.png', width: 1920, height: 1200 },
    { name: '21:9 Ultra-wide', file: 'L4-buildings-21x9.png', width: 2560, height: 1080 },
  ];

  for (const s of scenarios) {
    console.log(`[L4-Evidence] Capturing ${s.name} (${s.width}x${s.height})...`);
    const page = await browser.newPage({ width: s.width, height: s.height });
    await page.goto(`http://127.0.0.1:${port}/`, { settleMs: 1500 });
    await new Promise((r) => setTimeout(r, 600));

    // Lấy thông số từ runtime bridge nếu có
    try {
      const metrics = await page.eval(`(() => {
        const scene = window.__TEST_BRIDGE__?.worldScene;
        if (!scene) return null;
        return {
          width: window.innerWidth,
          height: window.innerHeight,
        };
      })()`);
      console.log(`[L4-Evidence] Page runtime check for ${s.name}:`, metrics);
    } catch (err) {
      console.warn(`[L4-Evidence] Could not inspect runtime metrics:`, err.message);
    }

    const shot = await page.screenshot();
    const filePath = join(evidenceDir, s.file);
    writeFileSync(filePath, shot);
    console.log(`[L4-Evidence] Saved: ${filePath} (${shot.length} bytes)`);
    await page.close();
  }

  console.log('[L4-Evidence] All 3 building clearance evidence screenshots captured successfully.');
  await browser.close();
  globalBrowser = null;
  server.close();
  globalServer = null;
  clearTimeout(hardTimeout);
  process.exit(0);
}

run().catch((err) => {
  console.error('[L4-Evidence] Fatal error:', err);
  if (globalBrowser) {
    try { globalBrowser.close(); } catch {}
  }
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
});
