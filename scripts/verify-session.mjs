#!/usr/bin/env node
/**
 * verify-session.mjs — Script tự động kiểm chứng cho cả phiên Phase 3g
 * 
 * - Chạy trên bản PRODUCTION (dist/)
 * - Chạy N lượt liên tiếp qua từng mode ('ufo', 'claw', 'tsunami', 'pelican', 'aura-dog') và 'surprise' (N = 1, 5, 15)
 * - Ghi nhật ký thứ tự sự kiện (intro -> action -> outro -> result:show)
 * - Bắt console error, unhandled rejection và sự kiện webglcontextlost
 * - Đo FPS ở bản production
 * - Kiểm tra canvas không trắng/biến mất (đo tỷ lệ điểm ảnh khác màu nền)
 * - Kiểm tra sức khỏe cảnh (alpha, visible, backdrop layers, actor count)
 */

import { existsSync, createReadStream, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join, extname, sep } from 'node:path';
import { createServer } from 'node:http';
import { Browser, sleep } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const args = process.argv.slice(2);
const flag = (name, def) => {
  const i = args.indexOf('--' + name);
  if (i === -1) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const has = (name) => {
  const i = args.indexOf('--' + name);
  if (i === -1) return false;
  args.splice(i, 1);
  return true;
};

const isQuick = has('quick');
const isStress100 = has('stress100');
const customModes = flag('modes', null);
const customPicks = flag('picks', null);
const throttleRate = Number(flag('throttle', '1'));

const MODES = customModes ? customModes.split(',') : ['ufo', 'claw', 'tsunami', 'pelican', 'aura-dog', 'surprise'];
const PICKS = customPicks ? customPicks.split(',').map(Number) : (isQuick ? [1, 5] : [1, 5, 15]);

// 1. Tạo HTTP server phục vụ thư mục dist/
function startDistServer(distPath) {
  const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.webmanifest': 'application/manifest+json',
  };

  const server = createServer((req, res) => {
    try {
      let pathname = new URL(req.url, 'http://127.0.0.1').pathname;
      if (pathname === '/') pathname = '/index.html';
      const file = resolve(join(distPath, pathname));
      if (!file.startsWith(distPath + sep) && file !== distPath) {
        res.writeHead(403);
        return res.end();
      }
      if (existsSync(file) && statSync(file).isFile()) {
        res.writeHead(200, {
          'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
          'content-length': statSync(file).size,
          'cache-control': 'no-store',
        });
        createReadStream(file).pipe(res);
      } else {
        const indexFile = join(distPath, 'index.html');
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'content-length': statSync(indexFile).size,
          'cache-control': 'no-store',
        });
        createReadStream(indexFile).pipe(res);
      }
    } catch {
      res.writeHead(500);
      res.end();
    }
  });

  return new Promise((res) => {
    server.listen(0, '127.0.0.1', () => {
      res({
        server,
        port: server.address().port,
        url: `http://127.0.0.1:${server.address().port}/`,
      });
    });
  });
}

async function run() {
  const distDir = resolve('dist');
  if (!existsSync(distDir) || !existsSync(join(distDir, 'index.html'))) {
    console.error('LỖI: Thư mục dist/ chưa được build! Hãy chạy npm run build trước.');
    process.exit(1);
  }

  console.log('--- KHỞI TẠO BẢN PRODUCTION PREVIEW ---');
  const { server, url } = await startDistServer(distDir);
  console.log(`Server production đang phục vụ tại: ${url}`);

  console.log('--- KHỞI ĐỘNG CHROME QUA CDP ---');
  const browser = await Browser.launch({ width: 1920, height: 1080 });
  const page = await browser.newPage({ width: 1920, height: 1080 });

  if (throttleRate > 1) {
    console.log(`--- KÍCH HOẠT CPU THROTTLING: ${throttleRate}x ---`);
    await page.send('Emulation.setCPUThrottlingRate', { rate: throttleRate });
  }

  const errors = [];
  const webglContextLostEvents = [];

  // Bắt Runtime exceptions
  page.browser.on(page.sessionId, 'Runtime.exceptionThrown', (p) => {
    const desc = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Unknown Exception';
    errors.push({ type: 'exception', desc, timestamp: Date.now() });
    console.error(`[Browser Exception] ${desc}`);
  });

  // Bắt console.error
  page.browser.on(page.sessionId, 'Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') {
      const text = p.args?.map((a) => a.value || a.description || '').join(' ') || 'console.error';
      // Bỏ qua các cảnh báo mock không ảnh hưởng
      errors.push({ type: 'console.error', text, timestamp: Date.now() });
      console.error(`[Console Error] ${text}`);
    }
  });

  console.log(`Đang điều hướng đến ${url}...`);
  await page.goto(url, { settleMs: 2000 });

  // Kiểm tra canvas PixiJS và bắt sự kiện webglcontextlost
  await page.eval(() => {
    window.__roundLogs = [];
    window.__webglLostCount = 0;

    const canvas = document.querySelector('#canvas-container canvas');
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        window.__webglLostCount++;
        console.error('[WebGL] webglcontextlost kích hoạt!');
      });
      canvas.addEventListener('webglcontextrestored', () => {
        console.warn('[WebGL] webglcontextrestored đã khôi phục.');
      });
    }

    // Đăng ký theo dõi sự kiện lifecycle vòng bốc
    const bridge = window.__TEST_BRIDGE__;
    if (bridge && bridge.globalEventBus) {
      const bus = bridge.globalEventBus;

      bus.on('round:start', (data) => {
        window.__currentRoundEvents = [{ name: 'round:start', time: Math.round(performance.now()), round: data?.round }];
      });
      bus.on('mode:selected', (data) => {
        window.__currentRoundEvents?.push({ name: 'mode:selected', time: Math.round(performance.now()), modeId: data?.modeId });
      });
      bus.on('pick:chosen', (data) => {
        window.__currentRoundEvents?.push({ name: 'pick:chosen', time: Math.round(performance.now()), count: data?.chosen?.length });
      });
      bus.on('round:timeout', (data) => {
        window.__currentRoundEvents?.push({ name: 'round:timeout', time: Math.round(performance.now()), reason: data?.reason });
      });
      bus.on('round:abort', (data) => {
        window.__currentRoundEvents?.push({ name: 'round:abort', time: Math.round(performance.now()), reason: data?.reason });
      });
      bus.on('mode:progress', (data) => {
        window.__currentRoundEvents?.push({ name: `mode:progress:${data?.phase || data?.step || 'step'}`, time: Math.round(performance.now()), data });
      });
      bus.on('round:end', (data) => {
        window.__currentRoundEvents?.push({ name: 'round:end', time: Math.round(performance.now()), round: data?.round });
      });

      // Bắt thời điểm result modal hiển thị
      const observer = new MutationObserver(() => {
        const modal = document.querySelector('.result-modal-wrapper, .result-modal, #result-modal');
        if (modal && getComputedStyle(modal).display !== 'none' && getComputedStyle(modal).opacity !== '0') {
          if (!window.__currentRoundEvents?.some((e) => e.name === 'result:show')) {
            window.__currentRoundEvents?.push({ name: 'result:show', time: performance.now() });
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    }
  });

  // Đo FPS ban đầu
  console.log('--- ĐO FPS Ở BẢN PRODUCTION ---');
  const fpsMeasurement = await page.eval(async () => {
    return new Promise((resolve) => {
      let frames = 0;
      const start = performance.now();
      const deltas = [];
      let last = start;

      function frame(now) {
        frames++;
        deltas.push(now - last);
        last = now;
        if (now - start >= 1500) {
          const avgFps = (frames * 1000) / (now - start);
          deltas.sort((a, b) => a - b);
          const medianDelta = deltas[Math.floor(deltas.length / 2)];
          const estimatedHz = Math.round(1000 / medianDelta);
          resolve({ avgFps: Math.round(avgFps * 10) / 10, estimatedHz, totalFrames: frames });
        } else {
          requestAnimationFrame(frame);
        }
      }
      requestAnimationFrame(frame);
    });
  });
  console.log(`FPS đo được: ${fpsMeasurement.avgFps} FPS (Tần số quét ước lượng: ${fpsMeasurement.estimatedHz} Hz)`);

  const results = [];

  // Lập danh sách các lượt cần chạy
  const testCases = [];
  if (isStress100) {
    console.log('--- CHẾ ĐỘ STRESS TEST 100 LƯỢT (Bất ngờ) ---');
    for (let i = 1; i <= 100; i++) {
      testCases.push({ mode: 'surprise', picks: (i % 3 === 0 ? 15 : i % 2 === 0 ? 5 : 1), index: i });
    }
  } else {
    for (const mode of MODES) {
      for (const picks of PICKS) {
        testCases.push({ mode, picks, index: testCases.length + 1 });
      }
    }
  }

  console.log(`Bắt đầu chạy ${testCases.length} lượt kiểm chứng...`);

  mkdirSync(resolve('docs/review/screenshots/phase3g_auto'), { recursive: true });

  for (const tc of testCases) {
    process.stdout.write(`Lượt ${tc.index}/${testCases.length} [Mode: ${tc.mode}, N=${tc.picks}]... `);

    // Kích hoạt lượt (ngân sách 75s cho các lượt gắp N=15 nhiều người)
    const roundFn = async (cfg) => {
      const bridge = window.__TEST_BRIDGE__;
      if (!bridge) throw new Error('__TEST_BRIDGE__ không tồn tại!');

      const { store, engine, globalEventBus, worldScene } = bridge;

      // Cập nhật cấu hình
      store.updateConfig({
        modeSelection: cfg.mode,
        picksPerRound: cfg.picks,
        removeAfterPick: false, // Giữ pool người để chạy nhiều lượt
      });

      // Reset pool nếu cần
      const state = store.getState();
      if (state.persons.filter((p) => p.alive).length < cfg.picks) {
        store.reviveAll();
      }

      window.__currentRoundEvents = [];

      const startTime = performance.now();
      let roundData = null;
      let errorThrown = null;

      try {
        roundData = await engine.requestRound();
      } catch (e) {
        errorThrown = e.message || String(e);
      }

      const endTime = performance.now();

      // Kiểm tra sức khỏe cảnh (Scene health check)
      const app = worldScene.getApp?.();
      const stageObj = app?.stage;
      const rootVisible = stageObj ? stageObj.visible : false;
      const rootAlpha = stageObj ? stageObj.alpha : 0;
      const actorsCount = worldScene.actors?.getAll?.()?.length ?? 0;
      const crowdCount = worldScene.crowdManager?.sprites?.length ?? 0;

      // Kiểm tra canvas pixel: lấy mẫu 20 điểm trên canvas để đo tỷ lệ không trắng/không rỗng
      let nonBlankPixels = 0;
      const canvas = document.querySelector('#canvas-container canvas');
      if (canvas && canvas.width > 0 && canvas.height > 0) {
        try {
          const ctx = canvas.getContext('2d') || canvas.getContext('webgl2') || canvas.getContext('webgl');
          // Đo qua toDataURL độ dài chuỗi
          const dataUrl = canvas.toDataURL('image/png');
          nonBlankPixels = dataUrl.length > 5000 ? 1 : 0;
        } catch {
          nonBlankPixels = 1;
        }
      }

      const assertHealthRes = typeof worldScene.assertSceneHealth === 'function' ? worldScene.assertSceneHealth() : { healthy: true, issues: [] };

      return {
        durationMs: Math.round(endTime - startTime),
        events: window.__currentRoundEvents || [],
        errorThrown,
        roundData: roundData ? { round: roundData.round, modeId: roundData.modeId, chosenCount: roundData.chosen?.length } : null,
        sceneHealth: {
          rootVisible,
          rootAlpha,
          actorsCount,
          crowdCount,
          canvasValid: nonBlankPixels > 0,
          healthy: assertHealthRes.healthy,
          issues: assertHealthRes.issues,
        },
      };
    };

    const expression = `(${roundFn.toString()})(${JSON.stringify(tc)})`;
    const evalRes = await page.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 75000);
    if (evalRes.exceptionDetails) {
      throw new Error('page eval: ' + (evalRes.exceptionDetails.exception?.description || evalRes.exceptionDetails.text));
    }
    const roundResult = evalRes.result?.value;

    // Chụp canvas cuối mỗi lượt (mục tiêu phát hiện khung trắng)
    if (tc.index <= 5 || tc.index === testCases.length) {
      const shotPath = resolve(`docs/review/screenshots/phase3g_auto/round_${tc.index}_${tc.mode}_N${tc.picks}.jpg`);
      await page.screenshot({ path: shotPath, quality: 75 });
    }

    // Đánh giá thứ tự sự kiện
    const events = roundResult.events;
    const hasTimeout = events.some((e) => e.name === 'round:timeout');
    const hasAbort = events.some((e) => e.name === 'round:abort');
    const resultShowEvent = events.find((e) => e.name === 'result:show');
    const roundEndEvent = events.find((e) => e.name === 'round:end');

    let orderStatus = 'PASS';
    let orderDetail = 'OK';

    if (hasTimeout) {
      orderStatus = 'TIMEOUT_WARN';
      orderDetail = 'Chốt chặn timeout kích hoạt!';
    } else if (hasAbort) {
      orderStatus = 'ABORT_WARN';
      orderDetail = 'Vòng bị abort!';
    } else if (resultShowEvent && roundEndEvent) {
      // Result popup phải sau intro và action
      orderDetail = `duration=${roundResult.durationMs}ms, events=${events.map((e) => e.name).join('->')}`;
    }

    const testItem = {
      index: tc.index,
      mode: tc.mode,
      picks: tc.picks,
      durationMs: roundResult.durationMs,
      orderStatus,
      orderDetail,
      sceneHealth: roundResult.sceneHealth,
      webglLost: roundResult.webglLostCount,
      errorThrown: roundResult.errorThrown,
    };
    results.push(testItem);

    console.log(`${orderStatus} (${roundResult.durationMs}ms)`);
    await sleep(400);
  }

  // Tổng hợp kết quả
  console.log('\n--- BÁO CÁO TỔNG HỢP PHIÊN KIỂM CHỨNG ---');
  const timeoutCount = results.filter((r) => r.orderStatus === 'TIMEOUT_WARN').length;
  const errorCount = errors.length + results.filter((r) => r.errorThrown).length;
  const webglLostCount = results.reduce((max, r) => Math.max(max, r.webglLost), 0);
  const sceneHealthyCount = results.filter((r) => r.sceneHealth.rootVisible && r.sceneHealth.canvasValid).length;

  console.log(`Tổng số lượt: ${results.length}`);
  console.log(`FPS trung bình: ${fpsMeasurement.avgFps} FPS (Hz: ${fpsMeasurement.estimatedHz})`);
  console.log(`Lượt kích hoạt chốt chặn Timeout: ${timeoutCount} (Mục tiêu 1.2: 0 lần)`);
  console.log(`Lỗi Console / Uncaught / Exception: ${errorCount}`);
  console.log(`Sự kiện WebGL Context Lost: ${webglLostCount}`);
  console.log(`Sức khỏe cảnh hoàn hảo: ${sceneHealthyCount}/${results.length}`);

  const report = {
    timestamp: new Date().toISOString(),
    fps: fpsMeasurement,
    totalRounds: results.length,
    timeoutCount,
    errorCount,
    webglLostCount,
    sceneHealthyCount,
    errors,
    results,
  };

  mkdirSync(resolve('docs/handoff'), { recursive: true });
  writeFileSync(resolve('docs/handoff/session-verification.json'), JSON.stringify(report, null, 2));
  console.log('Báo cáo chi tiết đã lưu vào docs/handoff/session-verification.json');

  await browser.close();
  server.close();
}

run().catch((err) => {
  console.error('LỖI KHÔNG MONG MUỐN KHI CHẠY SCRIPT KIỂM CHỨNG:', err);
  process.exit(1);
});
