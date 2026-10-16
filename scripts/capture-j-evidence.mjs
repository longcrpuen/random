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

  console.log('Navigating to app with ?tsunami=still...');
  await page.goto(`http://127.0.0.1:${port}/?tsunami=still`, { settleMs: 1500 });

  await page.eval(`
    new Promise((resolve) => {
      const check = () => {
        if (window.__TSUNAMI_STILL__ && window.__TEST_BRIDGE__) {
          resolve(true);
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);

  console.log('Capturing J1: Tsunami full water coverage (J1-tsunami-coverage.png)...');
  await page.eval(`
    (() => {
      const bridge = window.__TEST_BRIDGE__;
      const tsunami = window.__TSUNAMI_STILL__;
      const app = bridge.worldScene.getApp();
      const ufoLayer = bridge.worldScene.ufoLayer;

      // Dọn dẹp layer
      ufoLayer.removeChildren();

      const water = new tsunami.RisingWaterActor('rising');
      water.stageBounds = {
        minX: 0, maxX: app.screen.width, minY: 0, maxY: app.screen.height,
        xMin: 0, xMax: app.screen.width, yMin: 0, yMax: app.screen.height,
        width: app.screen.width, height: app.screen.height
      };
      water.visibleRect = { x: 0, y: 0, width: app.screen.width, height: app.screen.height };

      // Dâng nước lên 100%
      water.updateWaterLevel(1.0, app.screen.width, app.screen.height, 1.0);
      ufoLayer.addChild(water);
      window.__CUR_WATER__ = water;
    })()
  `);
  await sleep(400);

  const j1Buf = await page.screenshot();
  writeFileSync(join(evidenceDir, 'J1-tsunami-coverage.png'), j1Buf);
  console.log('Saved J1-tsunami-coverage.png');

  console.log('Capturing J2: Bubble with person (J2-bubble-with-person.png)...');
  await page.eval(`
    (() => {
      const bridge = window.__TEST_BRIDGE__;
      const tsunami = window.__TSUNAMI_STILL__;
      const app = bridge.worldScene.getApp();
      const ufoLayer = bridge.worldScene.ufoLayer;
      const crowd = bridge.worldScene.crowdManager;

      ufoLayer.removeChildren();

      // Môi trường dưới nước
      const env = new tsunami.UnderwaterEnvironment();
      env.resize(app.screen.width, app.screen.height);
      ufoLayer.addChild(env);

      // Lấy 2 người được chọn (chosen)
      const sprites = crowd.sprites.filter(s => !s.isFiller);
      const chosen1 = sprites[0];
      const chosen2 = sprites[1];

      // Kích hoạt bảng tên tập trung
      bridge.bubbles.focus([chosen1.id, chosen2.id]);

      // Tạo 2 quả bong bóng ôm người
      const b1 = new tsunami.AirBubbleActor(chosen1.person?.name || chosen1.name, 72, 1.35);
      b1.targetX = app.screen.width * 0.40;
      b1.targetY = app.screen.height * 0.42;
      b1.x = b1.targetX;
      b1.y = b1.targetY;
      b1.attachPerson(chosen1, [chosen1.person]);
      b1.setInflateProgress(1.0);
      b1.updatePhysics(1.0);
      ufoLayer.addChild(b1);

      const b2 = new tsunami.AirBubbleActor(chosen2.person?.name || chosen2.name, 72, 1.35);
      b2.targetX = app.screen.width * 0.60;
      b2.targetY = app.screen.height * 0.42;
      b2.x = b2.targetX;
      b2.y = b2.targetY;
      b2.attachPerson(chosen2, [chosen2.person]);
      b2.setInflateProgress(1.0);
      b2.updatePhysics(1.0);
      ufoLayer.addChild(b2);

      window.__BUBBLE_REFS__ = { b1, b2, chosen1, chosen2, env };
    })()
  `);
  await sleep(400);

  const j2BubbleBuf = await page.screenshot();
  writeFileSync(join(evidenceDir, 'J2-bubble-with-person.png'), j2BubbleBuf);
  console.log('Saved J2-bubble-with-person.png');

  console.log('Capturing J2: Bubble burst and free-fall (J2-bubble-pop-fall.png)...');
  await page.eval(`
    (() => {
      const bridge = window.__TEST_BRIDGE__;
      const tsunami = window.__TSUNAMI_STILL__;
      const app = bridge.worldScene.getApp();
      const ufoLayer = bridge.worldScene.ufoLayer;
      const crowd = bridge.worldScene.crowdManager;
      const { b1, b2, chosen1, chosen2 } = window.__BUBBLE_REFS__;

      // Nổ quả bong bóng thứ 1 và nhả người đang rơi ở giữa trời
      const rel1 = b1.releasePerson();
      b1.pop();

      if (rel1) {
        crowd.charactersContainer.addChild(rel1.sprite.root);
        rel1.sprite.x = rel1.worldX;
        rel1.sprite.y = rel1.worldY + 120; // Rơi xuống lưng chừng
        rel1.sprite.root.position.set(rel1.sprite.x, rel1.sprite.y);
        rel1.sprite.root.visible = true;
        rel1.sprite.root.alpha = 1;
        rel1.sprite.isControlled = true;
        rel1.sprite.setPose('flail', { lock: true });
      }

      // Giữ b2 đang chuẩn bị nổ
      b2.updatePhysics(1.0);
    })()
  `);
  await sleep(400);

  const j2PopBuf = await page.screenshot();
  writeFileSync(join(evidenceDir, 'J2-bubble-pop-fall.png'), j2PopBuf);
  console.log('Saved J2-bubble-pop-fall.png');

  console.log('Capturing J2: Person landed with knee bounce and splash (J2-person-landed.png)...');
  await page.eval(`
    (() => {
      const bridge = window.__TEST_BRIDGE__;
      const tsunami = window.__TSUNAMI_STILL__;
      const app = bridge.worldScene.getApp();
      const ufoLayer = bridge.worldScene.ufoLayer;
      const crowd = bridge.worldScene.crowdManager;
      const { chosen1, chosen2, env } = window.__BUBBLE_REFS__;

      ufoLayer.removeChildren();

      const groundY = Math.max(320, app.screen.height * 0.60);

      // Nạn nhân 1 đã tiếp đất: nhún nén co gối, vòng sao choáng váng, giọt nước bắn tung tóe
      chosen1.x = app.screen.width * 0.40;
      chosen1.y = groundY;
      chosen1.root.position.set(chosen1.x, chosen1.y);
      chosen1.isControlled = true;
      chosen1.applyLandingBounce(0.25);
      chosen1.setPose('armsUp', { lock: true });

      const splash1 = new tsunami.TsunamiWaterSplash(chosen1.x, chosen1.y, 20);
      ufoLayer.addChild(splash1);

      const dizzy1 = new tsunami.TsunamiDizzyStars(1.35);
      dizzy1.position.set(0, -78 * 1.35);
      chosen1.root.addChild(dizzy1);

      // Nạn nhân 2 tiếp đất kế bên
      chosen2.x = app.screen.width * 0.60;
      chosen2.y = groundY;
      chosen2.root.position.set(chosen2.x, chosen2.y);
      chosen2.isControlled = true;
      chosen2.applyLandingBounce(0.25);
      chosen2.setPose('armsUp', { lock: true });

      const splash2 = new tsunami.TsunamiWaterSplash(chosen2.x, chosen2.y, 20);
      ufoLayer.addChild(splash2);

      const dizzy2 = new tsunami.TsunamiDizzyStars(1.35);
      dizzy2.position.set(0, -78 * 1.35);
      chosen2.root.addChild(dizzy2);

      // Thoại reo mừng
      bridge.speech = bridge.speech || (bridge.worldScene && bridge.worldScene.speech);
      if (bridge.speech) {
        bridge.speech.say(chosen1.id, chosen1.person?.name + ': Tui sống rồi bà con ơiii!', { ttl: 5000 });
      }
    })()
  `);
  await sleep(400);

  const j2LandedBuf = await page.screenshot();
  writeFileSync(join(evidenceDir, 'J2-person-landed.png'), j2LandedBuf);
  console.log('Saved J2-person-landed.png');

  // Đóng browser và server ngay lập tức
  await browser.close();
  await new Promise((res) => server.close(res));
  console.log('Server and browser cleanly closed. Evidence capture complete!');
}

main().catch((err) => {
  console.error('Evidence capture failed:', err);
  process.exit(1);
});
