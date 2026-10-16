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
    throw new Error('dist directory does not exist! Please run npm run build first.');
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

  const outDir = resolve(process.cwd(), 'docs/handoff/ufo-states');
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }

  const evidenceDir = resolve(process.cwd(), 'docs/handoff/evidence');
  if (!existsSync(evidenceDir)) {
    mkdirSync(evidenceDir, { recursive: true });
  }

  const saveScreenshots = (filename, buf) => {
    writeFileSync(join(outDir, filename), buf);
    writeFileSync(join(evidenceDir, filename), buf);
  };

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  const page = await browser.newPage({ width: 1920, height: 1080 });

  console.log('Navigating to app with ?ufo=still...');
  await page.goto(`http://127.0.0.1:${port}/?ufo=still`, { settleMs: 1500 });

  // Chờ app & PixiJS khởi tạo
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
  console.log('PixiJS & __STILL_UFO__ detected.');

  // =========================================================================
  // Trạng thái 1: 01_hover_closed.png (lơ lửng cửa đóng)
  // =========================================================================
  console.log('Capturing 01_hover_closed.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      ufo.pilot.setMood('focused');
      ufo.setHatchOpen(0);
      ufo.drawBeam(false);
      ufo.pilot.update(1.0);
    })()
  `);
  await sleep(400);
  const buf1 = await page.screenshot({ format: 'png' });
  saveScreenshots('01_hover_closed.png', buf1);
  saveScreenshots('I1-01_hover_closed.png', buf1);
  console.log('Saved 01_hover_closed.png');

  // =========================================================================
  // Trạng thái 2: 02_lever_pull.png (bò kéo cần gạt 30 độ, mặt chăm chú)
  // =========================================================================
  console.log('Capturing 02_lever_pull.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      ufo.pilot.setMood('pull');
      ufo.setHatchOpen(0);
      ufo.drawBeam(false);
      ufo.pilot.update(1.0);
    })()
  `);
  await sleep(400);
  const buf2 = await page.screenshot({ format: 'png' });
  saveScreenshots('02_lever_pull.png', buf2);
  saveScreenshots('I1-02_lever_pull.png', buf2);
  console.log('Saved 02_lever_pull.png');

  // =========================================================================
  // Trạng thái 3: 03_hatch_open_beam.png (cửa mở khẩu độ iris >= 60% với tia hút)
  // =========================================================================
  console.log('Capturing 03_hatch_open_beam.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      ufo.pilot.setMood('pull');
      ufo.setHatchOpen(0.85);
      ufo.drawBeam(true, 0.85);
      ufo.pilot.update(1.0);
    })()
  `);
  await sleep(400);
  const buf3 = await page.screenshot({ format: 'png' });
  saveScreenshots('03_hatch_open_beam.png', buf3);
  saveScreenshots('I1-03_hatch_open_beam.png', buf3);
  console.log('Saved 03_hatch_open_beam.png');

  // =========================================================================
  // Trạng thái 4: 04_suction_active.png (đang hút: cửa mở 100%, bò cười/reo mừng, tia rọi)
  // =========================================================================
  console.log('Capturing 04_suction_active.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      ufo.pilot.setMood('cheer');
      ufo.setHatchOpen(1.0);
      ufo.drawBeam(true, 1.0);
      ufo.pilot.update(1.0);

      const bridge = window.__TEST_BRIDGE__;
      if (bridge && bridge.worldScene && bridge.worldScene.crowdManager) {
        const sprites = bridge.worldScene.crowdManager.sprites;
        if (sprites.length > 0) {
          const s = sprites[0];
          s.setPose('holdSkirt', { lock: true, force: true });
          s.root.position.set(ufo.x, ufo.y + 160);
          if (s.bubble) {
            s.bubble.setHighlighted(true);
            s.bubble.root.scale.set(1.4, 1.4);
            s.bubble.setVisible(true);
          }
        }
      }
    })()
  `);
  await sleep(400);
  const buf4 = await page.screenshot({ format: 'png' });
  saveScreenshots('04_suction_active.png', buf4);
  saveScreenshots('I1-04_suction_active.png', buf4);
  console.log('Saved 04_suction_active.png');

  if (page.consoleErrors.length > 0) {
    console.warn('Console errors caught:', page.consoleErrors);
  } else {
    console.log('Zero console errors detected during capture.');
  }

  await browser.close();
  server.close();

  console.log('All 4 UFO states captured successfully.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
