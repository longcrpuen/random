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

  console.log('Setting up suction frame for I2 evidence...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      ufo.pilot.setMood('cheer');
      ufo.setHatchOpen(1.0);
      ufo.drawBeam(true, 0.85);
      ufo.pilot.update(1.0);

      const bridge = window.__TEST_BRIDGE__;
      if (bridge && bridge.worldScene && bridge.worldScene.crowdManager) {
        const sprites = bridge.worldScene.crowdManager.sprites;
        if (sprites.length > 0) {
          const s = sprites[0];
          s.isControlled = true;
          if (s.built && s.built.shadow) {
            s.built.shadow.visible = false;
          }
          s.setPose('holdSkirt', { lock: true, force: true });
          s.root.position.set(ufo.x, ufo.y + 175);
          s.root.alpha = 1.0;
          s.root.visible = true;

          // Thêm halo tĩnh phía sau sprite trong scene
          const GraphicsClass = s.built.shadow.constructor;
          const auraG = new GraphicsClass();
          auraG.ellipse(s.root.x, s.root.y - 6, 38, 52).fill({ color: 0xffe082, alpha: 0.45 });
          auraG.ellipse(s.root.x, s.root.y - 6, 32, 44).stroke({ width: 3, color: 0xff8fab, alpha: 0.60, join: 'round', cap: 'round' });
          bridge.worldScene.ufoLayer.addChildAt(auraG, 0);

          // Thêm bóng đất thu nhỏ tại mặt đất (vị trí cũ theo I2)
          const shadowG = new GraphicsClass();
          shadowG.ellipse(ufo.x, ufo.y + 360, 10, 3.5).fill({ color: 0x6b3a5b, alpha: 0.12 });
          bridge.worldScene.ufoLayer.addChildAt(shadowG, 0);

          if (s.bubble) {
            s.bubble.setHighlighted(true);
            s.bubble.root.scale.set(1.5, 1.5);
            s.bubble.setVisible(true);
          }
        }
      }
    })()
  `);

  await sleep(500);
  const screenshotBuf = await page.screenshot({ format: 'png' });
  const targetPath = join(evidenceDir, 'I2-single-sprite-suction.png');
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
