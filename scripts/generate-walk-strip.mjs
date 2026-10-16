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
  const distDir = resolve(process.cwd(), 'dist');
  if (!existsSync(distDir)) {
    throw new Error('dist directory does not exist! Run npm run build first.');
  }

  const evidenceDir = resolve(process.cwd(), 'docs/handoff/evidence');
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
  console.log(`[Walk-Strip] Server running at http://127.0.0.1:${port}`);

  const browser = await Browser.launch({ width: 1920, height: 1200 });
  globalBrowser = browser;

  const page = await browser.newPage({ width: 1920, height: 1200 });

  console.log('[Walk-Strip] Navigating to app...');
  await page.goto(`http://127.0.0.1:${port}/`, { settleMs: 1200 });

  console.log('[Walk-Strip] Waiting for __TEST_BRIDGE__...');
  await page.eval(`
    new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        if (window.__TEST_BRIDGE__) {
          resolve(true);
        } else if (Date.now() - start > 10000) {
          reject(new Error('window.__TEST_BRIDGE__ timeout'));
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);

  console.log('[Walk-Strip] Generating 8-frame walk strip for Nam, Nữ, Người qua đường...');

  const dataUrl = await page.eval(`
    (async () => {
      const bridge = window.__TEST_BRIDGE__;
      const app = bridge.worldScene.getApp();
      const crowd = bridge.worldScene.crowdManager;

      // Tìm 1 nam đặt tên, 1 nữ đặt tên, 1 người qua đường
      let maleSprite = crowd.sprites.find(s => s.person && s.person.gender === 'nam' && !s.built.isCustomAvatar);
      let femaleSprite = crowd.sprites.find(s => s.person && s.person.gender === 'nu' && !s.built.isCustomAvatar);
      let fillerSprite = crowd.sprites.find(s => s.isFiller && !s.built.isCustomAvatar);

      if (!maleSprite) maleSprite = crowd.sprites[0];
      if (!femaleSprite) femaleSprite = crowd.sprites[1];
      if (!fillerSprite) fillerSprite = crowd.sprites[crowd.sprites.length - 1];

      const characters = [
        { label: 'NAM (ĐỨC ANH)', sprite: maleSprite },
        { label: 'NỮ (NGỌC MAI)', sprite: femaleSprite },
        { label: 'NGƯỜI QUA ĐƯỜNG', sprite: fillerSprite },
      ];

      // Kích thước ô dải ảnh
      const cellWidth = 140;
      const cellHeight = 150;
      const cols = 8;
      const rows = characters.length * 2; // mỗi nhân vật có 2 hàng: Đi Phải và Đi Trái

      const canvas = document.createElement('canvas');
      canvas.width = cols * cellWidth + 240; // thêm 240px lề trái cho nhãn
      canvas.height = rows * cellHeight + 60; // thêm header
      const ctx = canvas.getContext('2d');

      // Nền kem hồng ấm áp tri ân 20/10
      ctx.fillStyle = '#FFF5F7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header tiêu đề
      ctx.fillStyle = '#6B3A5B';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText('DẢI HOẠT HÌNH 8 KHUNG BƯỚC ĐI (WALK STRIP) — MỐC K1 CHUẨN ĐỘNG HỌC', 24, 38);

      ctx.font = '14px system-ui, sans-serif';
      ctx.fillStyle = '#8B5A7B';
      ctx.fillText('Khẳng định: chân chạm đất trượt ngược chiều đi, đầu nghiêng cùng chiều đi, tay đối xứng chéo, tóc bay ra sau', 24, 56);

      const labelOffset = 240;
      const startY = 80;

      for (let cIdx = 0; cIdx < characters.length; cIdx++) {
        const item = characters[cIdx];
        const sp = item.sprite;

        // Lưu trạng thái cũ
        const oldX = sp.x;
        const oldY = sp.y;
        const oldDir = sp.direction;
        const oldControlled = sp.isControlled;
        const oldPose = sp.currentPose;

        sp.isControlled = false;
        sp.isPaused = false;
        sp.currentPose = 'walk';
        sp.actorScaleMultiplier = 1.35; // Cỡ Lớn chuẩn

        // 2 hướng: [Đi Phải (dir=1), Đi Trái (dir=-1)]
        const directions = [
          { dir: 1, text: item.label + ' — ĐI PHẢI (vx > 0)' },
          { dir: -1, text: item.label + ' — ĐI TRÁI (vx < 0)' },
        ];

        for (let dIdx = 0; dIdx < directions.length; dIdx++) {
          const dInfo = directions[dIdx];
          const rowIndex = cIdx * 2 + dIdx;
          const rowY = startY + rowIndex * cellHeight;

          // Vẽ nhãn hàng
          ctx.fillStyle = dInfo.dir === 1 ? '#D81B60' : '#4A148C';
          ctx.font = 'bold 13px system-ui, sans-serif';
          ctx.fillText(dInfo.text, 20, rowY + 70);

          sp.direction = dInfo.dir;
          sp.x = 960;
          sp.y = 700;
          sp.walkPhase = 0;

          // Warm-up 4 frames
          for (let w = 0; w < 4; w++) {
            sp.update(1.0, 1920, 0, 1920);
          }

          // Chụp 8 frames cách đều 1 chu kỳ bước (2 * PI)
          const stepDelta = (Math.PI * 2) / (cols * 0.07 * (sp.speed || 1.15));
          for (let col = 0; col < cols; col++) {
            sp.update(stepDelta, 1920, 0, 1920);
            app.render();

            const cellX = labelOffset + col * cellWidth;
            const cellCenter = cellX + cellWidth / 2;
            const groundY = rowY + cellHeight - 20;

            // Kẻ ô lưới nhẹ
            ctx.strokeStyle = '#F0D0D8';
            ctx.lineWidth = 1;
            ctx.strokeRect(cellX + 4, rowY + 4, cellWidth - 8, cellHeight - 8);

            // Kẻ vạch mặt đất
            ctx.strokeStyle = '#D8A0B0';
            ctx.beginPath();
            ctx.moveTo(cellX + 8, groundY);
            ctx.lineTo(cellX + cellWidth - 8, groundY);
            ctx.stroke();

            // Nhãn frame
            ctx.fillStyle = '#A06080';
            ctx.font = '11px monospace';
            ctx.fillText('F' + (col + 1), cellX + 10, rowY + 20);

            // Xuất sprite thành Canvas để vẽ vào ô
            try {
              const canvasExtract = app.renderer.extract.canvas(sp.root);
              const destW = canvasExtract.width;
              const destH = canvasExtract.height;
              ctx.drawImage(canvasExtract, cellCenter - destW / 2, groundY - destH + 12);
            } catch (err) {
              console.error('Extract error:', err);
            }
          }
        }

        // Hoàn trả trạng thái
        sp.x = oldX;
        sp.y = oldY;
        sp.direction = oldDir;
        sp.isControlled = oldControlled;
        sp.currentPose = oldPose;
      }

      return canvas.toDataURL('image/png');
    })()
  `);

  console.log('[Walk-Strip] Decoding and saving walk-strip.png...');
  const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
  const outPath = join(evidenceDir, 'walk-strip.png');
  writeFileSync(outPath, Buffer.from(base64Data, 'base64'));
  console.log(`[Walk-Strip] Saved to ${outPath}`);

  console.log('[Walk-Strip] Cleaning up browser and server...');
  await browser.close();
  globalBrowser = null;

  server.close();
  globalServer = null;

  clearTimeout(hardTimeout);
  console.log('[Walk-Strip] Done!');
}

run().catch(async (err) => {
  console.error('[Walk-Strip Error]:', err.message);
  if (globalBrowser) {
    try { await globalBrowser.close(); } catch {}
  }
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
});
