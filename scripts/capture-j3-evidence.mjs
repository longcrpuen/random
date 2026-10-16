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

  console.log('Navigating to app with ?claw=still...');
  await page.goto(`http://127.0.0.1:${port}/?claw=still`, { settleMs: 1500 });

  await page.eval(`
    new Promise((resolve) => {
      const check = () => {
        if (window.__CLAW_STILL__ && window.__TEST_BRIDGE__) {
          resolve(true);
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);

  console.log('Setting up Scene for J3 Claw evidence capture...');

  // 1. Chụp J3-claw-target-lock.png: Càng khóa mục tiêu, người dừng lại ngước nhìn (pose lookUp)
  console.log('Capturing J3-claw-target-lock.png...');
  await page.eval(`
    (() => {
      const bridge = window.__TEST_BRIDGE__;
      const clawModule = window.__CLAW_STILL__;
      const app = bridge.worldScene.getApp();
      const ufoLayer = bridge.worldScene.ufoLayer;
      const crowd = bridge.worldScene.crowdManager;
      const bubbles = bridge.bubbles;

      ufoLayer.removeChildren();

      // Chọn 2 người làm mục tiêu
      const chosen1 = crowd.sprites[0];
      const chosen2 = crowd.sprites[1];

      // Đặt vị trí rõ ràng trên vỉa hè
      chosen1.x = 720;
      chosen1.y = 700;
      chosen2.x = 1180;
      chosen2.y = 700;

      // Khóa mục tiêu: dừng lại và ngước nhìn lên càng (pose lookUp)
      chosen1.setLookUp(true);
      chosen2.setLookUp(true);

      // Kích hoạt bảng tên tập trung
      bubbles.focus([chosen1.id, chosen2.id]);
      crowd.applyBubbleFocus(new Set([chosen1.id, chosen2.id]));

      // Tạo 2 càng gắp treo phía trên đầu
      const groundY = 700;
      const claw1 = new clawModule.ClawActor();
      claw1.setPosition(720, 50, 180);
      claw1.groundY = groundY;
      claw1.openRatio = 0.98;
      claw1.showLightRay = true;
      claw1.updateClawPose();
      ufoLayer.addChild(claw1);

      const claw2 = new clawModule.ClawActor();
      claw2.setPosition(1180, 50, 200);
      claw2.groundY = groundY;
      claw2.openRatio = 0.98;
      claw2.showLightRay = true;
      claw2.updateClawPose();
      ufoLayer.addChild(claw2);

      // Thêm khung máy arcade enclosure
      const enclosure = new clawModule.ArcadeEnclosure();
      enclosure.resize(app.screen.width, app.screen.height, groundY);
      ufoLayer.addChild(enclosure);

      window.__CLAW_STAGE__ = { claw1, claw2, chosen1, chosen2, enclosure };
    })()
  `);

  await sleep(400);
  const shot1 = await page.screenshot();
  writeFileSync(join(evidenceDir, 'J3-claw-target-lock.png'), shot1);
  console.log('Saved docs/handoff/evidence/J3-claw-target-lock.png');

  // 2. Chụp J3-claw-tracking-descent.png: Càng hạ xuống bám theo vị trí người mỗi frame
  console.log('Capturing J3-claw-tracking-descent.png...');
  await page.eval(`
    (() => {
      const stage = window.__CLAW_STAGE__;
      const claw1 = stage.claw1;
      const claw2 = stage.claw2;
      const chosen1 = stage.chosen1;
      const chosen2 = stage.chosen2;

      // Càng 1 hạ xuống sát đầu mục tiêu 1, bám đúng X của người
      claw1.clawX = chosen1.x;
      claw1.carriageX = chosen1.x;
      claw1.clawY = chosen1.y - 40;
      claw1.openRatio = 0.95;
      claw1.updateClawPose();

      // Càng 2 hạ nửa đường
      claw2.clawX = chosen2.x;
      claw2.carriageX = chosen2.x;
      claw2.clawY = chosen2.y - 250;
      claw2.openRatio = 0.98;
      claw2.updateClawPose();
    })()
  `);

  await sleep(300);
  const shot2 = await page.screenshot();
  writeFileSync(join(evidenceDir, 'J3-claw-tracking-descent.png'), shot2);
  console.log('Saved docs/handoff/evidence/J3-claw-tracking-descent.png');

  // 3. Chụp J3-claw-grip-lift.png: Càng kẹp dính mục tiêu (pose dangle), nhấc lên cao
  console.log('Capturing J3-claw-grip-lift.png...');
  await page.eval(`
    (() => {
      const stage = window.__CLAW_STAGE__;
      const claw1 = stage.claw1;
      const claw2 = stage.claw2;
      const chosen1 = stage.chosen1;
      const chosen2 = stage.chosen2;

      // Kẹp dính mục tiêu 1 và nhấc lên cao 200px
      claw1.attach(chosen1);
      chosen1.setPose('dangle', { lock: true });
      claw1.clawY = 460;
      claw1.openRatio = 0.05;
      claw1.updateClawPose();

      // Kẹp dính mục tiêu 2
      claw2.attach(chosen2);
      chosen2.setPose('dangle', { lock: true });
      claw2.clawY = 520;
      claw2.openRatio = 0.05;
      claw2.updateClawPose();
    })()
  `);

  await sleep(300);
  const shot3 = await page.screenshot();
  writeFileSync(join(evidenceDir, 'J3-claw-grip-lift.png'), shot3);
  console.log('Saved docs/handoff/evidence/J3-claw-grip-lift.png');

  console.log('Cleaning up browser and server...');
  await browser.close();
  server.close();
  console.log('Done capturing J3 evidence!');
}

main().catch((err) => {
  console.error('Error during J3 evidence capture:', err);
  process.exit(1);
});
