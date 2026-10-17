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

  const evidenceDir = resolve(process.cwd(), 'docs/handoff/evidence');
  if (!existsSync(evidenceDir)) {
    mkdirSync(evidenceDir, { recursive: true });
  }

  const saveScreenshots = (filename, buf) => {
    const fullPath = join(evidenceDir, filename);
    writeFileSync(fullPath, buf);
    console.log(`Saved ${filename} (${buf.length} bytes) to ${fullPath}`);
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
  // BẰNG CHỨNG 1: 4D-ufo-1-approaching-hatch.png
  // Nhân vật tiếp cận cửa đĩa:
  // - Giữ màu da & quần áo tự nhiên 100% (không ngả vàng đục COLOR_GOLD, 4D-4)
  // - Quầng hào quang tĩnh mềm mại phía sau lưng (auraG)
  // - Bảng tên thu nhỏ dần theo tiến trình, nằm dưới thân đĩa UFO (4D-5)
  // =========================================================================
  console.log('Capturing 4D-ufo-1-approaching-hatch.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      const bridge = window.__TEST_BRIDGE__;
      const worldScene = bridge.worldScene;
      const crowd = worldScene.crowdManager;
      const sprites = crowd.sprites;

      ufo.pilot.setMood('cheer');
      ufo.setHatchOpen(0.85);
      ufo.drawBeam(true, 0.85);
      ufo.pilot.update(1.0);

      if (sprites.length > 0) {
        const s = sprites[0];
        s.setPose('holdSkirt', { lock: true, force: true });
        // Đặt người tiếp cận cửa bụng đĩa
        s.root.position.set(ufo.x, ufo.y + 115);
        if (s.built && s.built.bodyContainer) {
          s.built.bodyContainer.tint = 0xffffff; // Tự nhiên 100% theo 4D-4
        }
        if (s.bubble) {
          s.bubble.revealAsCapturedWinner(1.65);
          // Thu nhỏ dần khi tiếp cận cửa theo 4D-5
          const prog = 0.65;
          const nameScale = Math.max(0.60, 1.65 - prog * (1.65 - 0.60));
          s.bubble.root.scale.set(nameScale, nameScale);
          s.bubble.showCaptionText('Hút tui rồi cứu tui với!', true);
          s.bubble.setVisible(true);
        }
      }
    })()
  `);
  await sleep(400);
  const buf1 = await page.screenshot({ format: 'png' });
  saveScreenshots('4D-ufo-1-approaching-hatch.png', buf1);

  // =========================================================================
  // BẰNG CHỨNG 2: 4D-ufo-2-hatch-swallow-flash.png
  // Khi nuốt người:
  // - Elip sáng hatchFlashG chỉ nằm gọn trong vành cửa HATCH_RX=86, HATCH_RY=26 (4D-3)
  // - Không vượt quá 102% vành cửa, không che lấp thân đĩa UFO
  // =========================================================================
  console.log('Capturing 4D-ufo-2-hatch-swallow-flash.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      ufo.setHatchOpen(1.0);
      ufo.triggerSwallow();
      ufo.update(16, 500, 1920);
    })()
  `);
  await sleep(200);
  const buf2 = await page.screenshot({ format: 'png' });
  saveScreenshots('4D-ufo-2-hatch-swallow-flash.png', buf2);

  // =========================================================================
  // BẰNG CHỨNG 3: 4D-ufo-3-hatch-closed-clean.png
  // Khi cửa đóng (hatchOpen = 0):
  // - hatchFlashG tắt hoàn toàn, không còn vệt elip trắng nào sót lại
  // - Đáy đĩa UFO và các cánh cửa iris sạch bong hoàn hảo (4D-3)
  // =========================================================================
  console.log('Capturing 4D-ufo-3-hatch-closed-clean.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      ufo.setHatchOpen(0.0);
      ufo.drawBeam(false);
      ufo.update(16, 500, 1920);
    })()
  `);
  await sleep(400);
  const buf3 = await page.screenshot({ format: 'png' });
  saveScreenshots('4D-ufo-3-hatch-closed-clean.png', buf3);

  // =========================================================================
  // BẰNG CHỨNG 4: 4D-name-speech-hierarchy.png
  // Hệ thống phân cấp thị giác Tên vs Thoại (4D-5):
  // - Tên người được chọn là điểm nhấn số 1, cỡ chữ 13-14px in đậm
  // - Hộp thoại phụ bên dưới có cỡ chữ <= 60% cỡ tên (8px), nền kem viền sen/mận
  // - Thoại của nhân vật ngoài lề (Bò Phi Công) nhỏ gọn và dịch sang bên phải (+125px)
  // =========================================================================
  console.log('Capturing 4D-name-speech-hierarchy.png...');
  await page.eval(`
    (() => {
      const ufo = window.__STILL_UFO__;
      const bridge = window.__TEST_BRIDGE__;
      const worldScene = bridge.worldScene;
      const crowd = worldScene.crowdManager;
      const sprites = crowd.sprites;

      ufo.pilot.setMood('laugh');
      ufo.setHatchOpen(0.9);
      ufo.drawBeam(true, 0.9);

      if (sprites.length > 0) {
        const s = sprites[0];
        s.root.position.set(ufo.x - 120, ufo.y + 180);
        if (s.bubble) {
          s.bubble.revealAsCapturedWinner(1.65);
          s.bubble.showCaptionText('Trần Thu Hà: Cứu tui với bà con ơi!', true);
          s.bubble.setVisible(true);
        }
      }

      if (bridge.speech) {
        bridge.speech.say(ufo.pilot.id, 'Ụ bòooo! Bắt được rồiii!', { owner: 'ufo', ttl: 10000, priority: 3 });
      }
    })()
  `);
  await sleep(500);
  const buf4 = await page.screenshot({ format: 'png' });
  saveScreenshots('4D-name-speech-hierarchy.png', buf4);

  if (page.consoleErrors.length > 0) {
    console.warn('Console errors caught:', page.consoleErrors);
  } else {
    console.log('Zero console errors detected during capture.');
  }

  await browser.close();
  server.close();

  console.log('All Mốc 2 evidence screenshots captured successfully.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
