import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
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

async function waitForSnapshot(page, phaseName, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = await page.eval((p) => {
      const snaps = window.__stageSnapshots || {};
      const done = Boolean(window.__roundDone);
      return {
        found: Boolean(snaps[p]),
        time: snaps[p] || null,
        roundDone: done,
        snapshots: snaps,
      };
    }, phaseName);

    if (res.found) {
      return true;
    }
    if (res.roundDone) {
      console.warn(`[waitForSnapshot] Vòng bốc đã hoàn tất (roundDone=true) trước khi nhận phase "${phaseName}"! Snapshots ghi nhận:`, res.snapshots);
      throw new Error(`Round ended without phase "${phaseName}"!`);
    }
    await sleep(50);
  }

  const all = await page.eval(() => window.__stageSnapshots || {});
  console.error(`[waitForSnapshot] TIMEOUT sau ${timeoutMs}ms khi chờ phase "${phaseName}"! Toàn bộ snapshots hiện có:`, all);
  throw new Error(`Timeout ${timeoutMs}ms waiting for phase "${phaseName}"`);
}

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
  console.log(`Server preview running at http://127.0.0.1:${port}`);

  const evidenceDir = resolve(process.cwd(), 'docs/handoff/evidence');
  if (!existsSync(evidenceDir)) {
    mkdirSync(evidenceDir, { recursive: true });
  }

  console.log('--- KHỞI ĐỘNG BROWSER CDP & KÍCH HOẠT CPU THROTTLE 4X ---');
  const browser = await Browser.launch({ width: 1920, height: 1080 });
  const page = await browser.newPage({ width: 1920, height: 1080 });

  await page.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(`http://127.0.0.1:${port}/`, { settleMs: 2000 });

  console.log('Cấu hình chế độ Tsunami N=2...');
  await page.eval(() => {
    const bridge = window.__TEST_BRIDGE__;
    if (!bridge) throw new Error('__TEST_BRIDGE__ không tồn tại!');
    bridge.store.updateConfig({
      modeSelection: 'tsunami',
      picksPerRound: 2,
      removeAfterPick: false,
    });
    bridge.store.reviveAll();

    window.__stageSnapshots = {};
    window.__roundDone = false;
    const bus = bridge.globalEventBus;

    bus.on('mode:progress', (data) => {
      const p = data?.phase || data;
      if (p && !window.__stageSnapshots[p]) {
        window.__stageSnapshots[p] = performance.now();
        console.log('[Snapshot Tracker] Ghi nhận phase:', p);
      }
    });

    const observer = new MutationObserver(() => {
      const modal = document.querySelector('.result-modal-wrapper, .result-modal, #result-modal');
      if (modal && getComputedStyle(modal).display !== 'none' && getComputedStyle(modal).opacity !== '0') {
        if (!window.__stageSnapshots['result:show']) {
          window.__stageSnapshots['result:show'] = performance.now();
          console.log('[Snapshot Tracker] Ghi nhận result:show từ MutationObserver');
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    // Khởi chạy vòng bốc
    bridge.engine.requestRound().then(() => {
      window.__roundDone = true;
    }).catch((err) => {
      console.error('Lỗi requestRound:', err);
      window.__roundDone = true;
    });
  });

  // Chờ và chụp 5 thời điểm theo 4D-2:
  // 1. bubble_float
  console.log('Chờ thời điểm 1: bubble_float...');
  await waitForSnapshot(page, 'bubble_float', 15000);
  const shot1 = join(evidenceDir, '4D-tsunami-1-bubble_float.png');
  await page.screenshot({ path: shot1 });
  console.log(`[1/5] Đã chụp: ${shot1}`);

  // 2. pop_0 (+ 0.15s)
  console.log('Chờ thời điểm 2: pop_0 (+0.15s)...');
  await waitForSnapshot(page, 'pop_0', 15000);
  await sleep(150); // +0.15 giây theo yêu cầu đặc tả
  const shot2 = join(evidenceDir, '4D-tsunami-2-pop_0.png');
  await page.screenshot({ path: shot2 });
  console.log(`[2/5] Đã chụp: ${shot2}`);

  // 3. fall_0 (giữa đường rơi)
  console.log('Chờ thời điểm 3: fall_0 (giữa đường rơi)...');
  await waitForSnapshot(page, 'fall_0', 15000);
  await sleep(250); // Giữa đường rơi tự do
  const shot3 = join(evidenceDir, '4D-tsunami-3-fall_0.png');
  await page.screenshot({ path: shot3 });
  console.log(`[3/5] Đã chụp: ${shot3}`);

  // 4. landed_0
  console.log('Chờ thời điểm 4: landed_0...');
  await waitForSnapshot(page, 'landed_0', 15000);
  await sleep(100);
  const shot4 = join(evidenceDir, '4D-tsunami-4-landed_0.png');
  await page.screenshot({ path: shot4 });
  console.log(`[4/5] Đã chụp: ${shot4}`);

  // 5. result:show
  console.log('Chờ thời điểm 5: result:show...');
  await waitForSnapshot(page, 'result:show', 15000);
  await sleep(200);
  const shot5 = join(evidenceDir, '4D-tsunami-5-result_show.png');
  await page.screenshot({ path: shot5 });
  console.log(`[5/5] Đã chụp: ${shot5}`);

  console.log('Chờ vòng bốc kết thúc...');
  const finishStart = Date.now();
  while (Date.now() - finishStart < 10000) {
    const done = await page.eval(() => Boolean(window.__roundDone));
    if (done) break;
    await sleep(100);
  }

  await browser.close();
  server.close();
  console.log('Hoàn thành chụp 5 bằng chứng cho 4D-2!');
}

main().catch((err) => {
  console.error('Lỗi khi chạy capture-tsunami-4d2:', err);
  process.exit(1);
});
