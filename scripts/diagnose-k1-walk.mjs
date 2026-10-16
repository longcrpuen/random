import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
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

// HARD TIMEOUT 60s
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
  const distDir = resolve(process.cwd(), 'dist');
  if (!existsSync(distDir)) {
    throw new Error('dist directory does not exist! Please run "npm run build" first.');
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

  await new Promise((resolvePromise, reject) => {
    const listenTimeout = setTimeout(() => reject(new Error('Server failed to start on port 0 within 5s')), 5000);
    server.listen(0, '127.0.0.1', () => {
      clearTimeout(listenTimeout);
      resolvePromise();
    });
  });

  const port = server.address().port;
  console.log(`[Diagnostic] Production preview server running on http://127.0.0.1:${port}`);

  console.log('[Diagnostic] Launching headless browser...');
  const browser = await Browser.launch({ width: 1920, height: 1080 });
  globalBrowser = browser;

  const page = await browser.newPage({ width: 1920, height: 1080 });

  console.log('[Diagnostic] Navigating to production app...');
  await page.goto(`http://127.0.0.1:${port}/`, { settleMs: 1200 });

  console.log('[Diagnostic] Waiting for window.__TEST_BRIDGE__...');
  const ready = await page.eval(`
    new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        if (window.__TEST_BRIDGE__) {
          resolve(true);
        } else if (Date.now() - start > 10000) {
          reject(new Error('window.__TEST_BRIDGE__ not found within 10s'));
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);

  if (!ready) {
    throw new Error('App initialization failed: __TEST_BRIDGE__ not ready.');
  }

  console.log('[Diagnostic] Measuring walk kinematics in production bundle...');

  const results = await page.eval(`
    (() => {
      const bridge = window.__TEST_BRIDGE__;
      const app = bridge.worldScene.getApp();
      const crowd = bridge.worldScene.crowdManager;
      const sprite = crowd.sprites[0]; // first human sprite

      function measureDirection(dir, frames = 8) {
        sprite.direction = dir;
        sprite.x = 960;
        sprite.y = 700;
        sprite.isControlled = false;
        sprite.isPaused = false;
        sprite.currentPose = 'walk';

        const body = sprite.built.bodyContainer;
        const leftLeg = sprite.built.leftLeg;
        const rightLeg = sprite.built.rightLeg;
        const head = sprite.built.headContainer;

        // Warm-up 5 frames để lerp/blend các khớp xương vào chu kỳ bước ổn định
        for (let w = 0; w < 5; w++) {
          sprite.update(1.0, 1920, 0, 1920);
        }

        const frameData = [];
        let prevGroundFootName = null;
        let prevFootRelX = null;

        for (let f = 0; f < frames; f++) {
          sprite.update(1.0, 1920, 0, 1920);
          app.render();

          const hip = body.toGlobal({ x: 0, y: 18 });
          const headPos = head.toGlobal({ x: 0, y: -18 });
          const lFoot = leftLeg.toGlobal({ x: 0, y: 28 });
          const rFoot = rightLeg.toGlobal({ x: 0, y: 28 });

          const isLeftLower = lFoot.y >= rFoot.y;
          const groundFoot = isLeftLower ? lFoot : rFoot;
          const groundFootName = isLeftLower ? 'LEFT' : 'RIGHT';

          const headRelX = headPos.x - hip.x;
          const footRelX = groundFoot.x - hip.x;

          let footSlideDx = 0;
          let footSlideChecked = false;
          let footSlideCorrect = true;

          if (prevGroundFootName === groundFootName && prevFootRelX !== null) {
            footSlideDx = footRelX - prevFootRelX;
            footSlideChecked = true;
            footSlideCorrect = (footSlideDx * sprite.vx) <= 0.001;
          }

          prevGroundFootName = groundFootName;
          prevFootRelX = footRelX;

          frameData.push({
            frame: f,
            vx: sprite.vx,
            scaleX: sprite.built.root.scale.x,
            bodyRot: body.rotation,
            hipX: hip.x,
            hipY: hip.y,
            headX: headPos.x,
            headRelX,
            headLeanCorrect: (headRelX * sprite.vx) > 0,
            groundFootName,
            lFootY: lFoot.y,
            rFootY: rFoot.y,
            footRelX,
            footSlideDx,
            footSlideChecked,
            footSlideCorrect,
          });
        }
        return frameData;
      }

      const rightData = measureDirection(1, 8);
      const leftData = measureDirection(-1, 8);

      return { rightData, leftData };
    })()
  `);

  console.log('\n=================== DIAGNOSTIC REPORT: WALKING RIGHT (vx > 0) ===================');
  console.log('Frame | vx    | scaleX | bodyRot | headRelX | HeadOK? | LowFoot | footRelX | footSlideDx | FootSlideOK?');
  console.log('-----------------------------------------------------------------------------------------------------');
  for (const f of results.rightData) {
    console.log(
      `${String(f.frame).padEnd(5)} | ` +
      `${f.vx.toFixed(2).padEnd(5)} | ` +
      `${f.scaleX.toFixed(2).padEnd(6)} | ` +
      `${f.bodyRot.toFixed(4).padEnd(7)} | ` +
      `${f.headRelX.toFixed(2).padStart(8)} | ` +
      `${(f.headLeanCorrect ? 'PASS' : 'FAIL').padEnd(7)} | ` +
      `${f.groundFootName.padEnd(7)} | ` +
      `${f.footRelX.toFixed(2).padStart(8)} | ` +
      `${(f.footSlideChecked ? f.footSlideDx.toFixed(2) : 'switch').padStart(11)} | ` +
      `${f.footSlideChecked ? (f.footSlideCorrect ? 'PASS' : 'FAIL') : 'STEP'}`
    );
  }

  console.log('\n=================== DIAGNOSTIC REPORT: WALKING LEFT (vx < 0) ===================');
  console.log('Frame | vx    | scaleX | bodyRot | headRelX | HeadOK? | LowFoot | footRelX | footSlideDx | FootSlideOK?');
  console.log('-----------------------------------------------------------------------------------------------------');
  for (const f of results.leftData) {
    console.log(
      `${String(f.frame).padEnd(5)} | ` +
      `${f.vx.toFixed(2).padEnd(5)} | ` +
      `${f.scaleX.toFixed(2).padEnd(6)} | ` +
      `${f.bodyRot.toFixed(4).padEnd(7)} | ` +
      `${f.headRelX.toFixed(2).padStart(8)} | ` +
      `${(f.headLeanCorrect ? 'PASS' : 'FAIL').padEnd(7)} | ` +
      `${f.groundFootName.padEnd(7)} | ` +
      `${f.footRelX.toFixed(2).padStart(8)} | ` +
      `${(f.footSlideChecked ? f.footSlideDx.toFixed(2) : 'switch').padStart(11)} | ` +
      `${f.footSlideChecked ? (f.footSlideCorrect ? 'PASS' : 'FAIL') : 'STEP'}`
    );
  }

  // Summary verdict
  const rightHeadPass = results.rightData.every(f => f.headLeanCorrect);
  const leftHeadPass = results.leftData.every(f => f.headLeanCorrect);
  const rightFootPass = results.rightData.filter(f => f.footSlideChecked).every(f => f.footSlideCorrect);
  const leftFootPass = results.leftData.filter(f => f.footSlideChecked).every(f => f.footSlideCorrect);

  console.log('\n=================== SUMMARY VERDICT ===================');
  console.log(`Right Head Lean (head.x - hip.x cùng dấu vx): ${rightHeadPass ? 'PASS' : 'FAIL'}`);
  console.log(`Left Head Lean (head.x - hip.x cùng dấu vx):  ${leftHeadPass ? 'PASS' : 'FAIL'}`);
  console.log(`Right Foot Slide (d(foot-hip)/dt ngược dấu vx): ${rightFootPass ? 'PASS' : 'FAIL'}`);
  console.log(`Left Foot Slide (d(foot-hip)/dt ngược dấu vx):  ${leftFootPass ? 'PASS' : 'FAIL'}`);

  console.log('\n[Diagnostic] Cleaning up headless browser and server...');
  await browser.close();
  globalBrowser = null;

  server.close();
  globalServer = null;

  clearTimeout(hardTimeout);
  console.log('[Diagnostic] Complete.');
}

run().catch(async (err) => {
  console.error('\n[Diagnostic Error]:', err.message);
  if (globalBrowser) {
    try { await globalBrowser.close(); } catch {}
  }
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
});
