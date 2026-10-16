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
  console.log(`[M1-Evidence] Production Preview server running at http://127.0.0.1:${port}`);

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  globalBrowser = browser;

  const page = await browser.newPage({ width: 1920, height: 1080 });
  console.log('[M1-Evidence] Loading app on 1080p canvas...');
  await page.goto(`http://127.0.0.1:${port}/`, { settleMs: 1500 });
  await new Promise((r) => setTimeout(r, 600));

  // Chờ window.__TEST_BRIDGE__
  await page.eval(`
    new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        if (window.__TEST_BRIDGE__ && window.__TEST_BRIDGE__.overlay) {
          resolve(true);
        } else if (Date.now() - start > 8000) {
          reject(new Error('Timeout waiting for __TEST_BRIDGE__.overlay'));
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);

  const cases = [
    {
      N: 1,
      file: 'M1-result-N1.png',
      names: ['Nguyễn Thị Hương Giang'],
      modeName: 'Đĩa Bay UFO',
    },
    {
      N: 2,
      file: 'M1-result-N2.png',
      names: ['Đỗ Thị Mỹ Linh', 'Trần Thu Hà'],
      modeName: 'Máy Gắp Thú',
    },
    {
      N: 3,
      file: 'M1-result-N3.png',
      names: ['Lê Hoàng Cát Tường', 'Phạm Ngọc Ánh', 'Hoàng Minh Châu'],
      modeName: 'Sóng Thần',
    },
    {
      N: 5,
      file: 'M1-result-N5.png',
      names: ['Vũ Mai Phương', 'Đinh Thùy Dung', 'Ngô Bảo Ngọc', 'Bùi Quỳnh Nga', 'Dương Thảo Nhi'],
      modeName: 'Cụ Chó Hào Quang',
    },
  ];

  for (const c of cases) {
    console.log(`[M1-Evidence] Generating Result Modal for N = ${c.N} (${c.file})...`);
    const metrics = await page.eval(`
      ((c) => {
        const overlay = window.__TEST_BRIDGE__.overlay;
        const modal = overlay.resultModal;
        const chosen = c.names.map((name, i) => ({
          id: 'test-p-' + (i + 1),
          name: name,
          gender: 'nu',
          weight: 1,
          alive: true
        }));

        const mockResult = {
          round: c.N,
          modeId: 'test-mode',
          modeName: c.modeName,
          chosen: chosen,
          quips: {},
          timestamp: Date.now()
        };

        modal.show(mockResult);

        const card = document.querySelector('.result-compact-card');
        const body = document.querySelector('.result-compact-body');
        const scaleSelector = document.querySelector('.result-scale-selector');
        const nameEls = Array.from(document.querySelectorAll('.victim-name-fit'));
        const fontSizes = nameEls.map(el => window.getComputedStyle(el).fontSize);

        return {
          cardFound: !!card,
          cardClasses: card ? card.className : '',
          bodyClasses: body ? body.className : '',
          scaleSelectorFound: !!scaleSelector,
          displayScale: modal.displayScale,
          namesRendered: nameEls.length,
          fontSizes: fontSizes,
          hasScrollbar: card ? (card.scrollHeight > card.clientHeight + 4) : false
        };
      })(${JSON.stringify(c)})
    `);

    console.log(`[M1-Evidence] Metrics for N=${c.N}:`, JSON.stringify(metrics, null, 2));
    await new Promise((r) => setTimeout(r, 400));

    const shot = await page.screenshot();
    const filePath = join(evidenceDir, c.file);
    writeFileSync(filePath, shot);
    console.log(`[M1-Evidence] Saved: ${filePath} (${shot.length} bytes)`);
  }

  await page.close();
  console.log('[M1-Evidence] All 4 evidence screenshots captured successfully.');
  await browser.close();
  globalBrowser = null;
  server.close();
  globalServer = null;
  clearTimeout(hardTimeout);
  process.exit(0);
}

run().catch((err) => {
  console.error('[M1-Evidence] Fatal error:', err);
  if (globalBrowser) {
    try { globalBrowser.close(); } catch {}
  }
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
});
