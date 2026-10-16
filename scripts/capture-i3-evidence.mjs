import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { Browser, sleep } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

async function main() {
  const distDir = resolve(process.cwd(), 'dist');
  if (!existsSync(distDir)) {
    throw new Error('dist directory does not exist! Run npm run build first.');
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

  await new Promise((res) => server.listen(0, '127.0.0.1', res));
  const port = server.address().port;
  console.log(`Preview server running at http://127.0.0.1:${port}`);

  const evidenceDir = resolve(process.cwd(), 'docs/handoff/evidence');
  if (!existsSync(evidenceDir)) {
    mkdirSync(evidenceDir, { recursive: true });
  }

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  const page = await browser.newPage({ width: 1920, height: 1080 });

  console.log('Navigating to app with ?ufo=still...');
  await page.goto(`http://127.0.0.1:${port}/?ufo=still`, { settleMs: 1500 });

  await page.eval(`
    new Promise((resolve) => {
      const check = () => {
        if (window.__STILL_UFO__ && window.__TEST_BRIDGE__) {
          resolve(true);
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);

  console.log('Applying bubble focus for I3 evidence...');
  const focusResult = await page.eval(`
    (() => {
      const bridge = window.__TEST_BRIDGE__;
      if (!bridge || !bridge.worldScene || !bridge.worldScene.crowdManager) {
        return { error: 'No crowd manager' };
      }
      const crowd = bridge.worldScene.crowdManager;
      const sprites = crowd.sprites.filter(s => !s.isFiller);
      if (sprites.length === 0) return { error: 'No sprites' };

      // Chọn 2 người để focus (N = 2)
      const chosen = [sprites[0], sprites[1]];
      const chosenIds = chosen.map(s => s.id);

      // Kích hoạt bubbles.focus qua bridge hoặc gọi trực tiếp crowd
      if (window.__BUBBLES__) {
        window.__BUBBLES__.focus(chosenIds);
      } else {
        crowd.applyBubbleFocus(new Set(chosenIds));
      }

      // Đưa 1 người lên vị trí bị hút/nâng nhẹ và 1 người đứng dưới
      const ufo = window.__STILL_UFO__;
      if (ufo) {
        ufo.pilot.setMood('cheer');
        ufo.setHatchOpen(1.0);
        ufo.drawBeam(true, 0.85);
        ufo.pilot.update(1.0);

        chosen[0].isControlled = true;
        chosen[0].setPose('holdSkirt', { lock: true, force: true });
        chosen[0].root.position.set(ufo.x, ufo.y + 180);
      }

      crowd.update(0.016, 1920);

      // Đếm số bubble visible
      let visibleCount = 0;
      for (const s of crowd.sprites) {
        if (s.bubble && s.bubble.root.visible && s.alive) {
          visibleCount++;
        }
      }

      return {
        chosenIds,
        chosenNames: chosen.map(s => s.name),
        visibleCount,
        totalSprites: crowd.sprites.length,
      };
    })()
  `);

  console.log('Focus result:', focusResult);

  await sleep(600);
  const screenshotBuf = await page.screenshot({ format: 'png' });
  const targetPath = join(evidenceDir, 'I3-bubble-focus.png');
  writeFileSync(targetPath, screenshotBuf);
  console.log(`Saved screenshot to ${targetPath}`);

  await browser.close();
  server.close();
  console.log('Capture complete and server closed.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
