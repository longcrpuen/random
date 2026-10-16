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
  const rootDir = process.cwd();
  const distDir = resolve(rootDir, 'dist');
  if (!existsSync(distDir)) {
    throw new Error('dist directory does not exist! Run npm run build first.');
  }

  const evidenceDir = resolve(rootDir, 'docs/handoff/evidence');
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
  console.log(`[L3-Evidence] Production Preview server running at http://127.0.0.1:${port}`);

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  globalBrowser = browser;

  // 1. Chụp ảnh toàn cảnh vỉa hè với 3 cây anh đào tại 1920x1080 Full HD
  console.log('[L3-Evidence] Capturing 1920x1080 Full HD overview...');
  const page = await browser.newPage({ width: 1920, height: 1080 });
  await page.goto(`http://127.0.0.1:${port}/`, { settleMs: 1500 });
  await new Promise((r) => setTimeout(r, 800));

  const shotOverview = await page.screenshot();
  const fileOverview = join(evidenceDir, 'L3-cherry-trees-overview.png');
  writeFileSync(fileOverview, shotOverview);
  console.log(`[L3-Evidence] Saved overview: ${fileOverview} (${shotOverview.length} bytes)`);

  // 2. Chụp cận cảnh 3 biến thể hoa anh đào kết hợp (bloom, medium, young)
  console.log('[L3-Evidence] Generating 3-variant comparison card in browser...');
  const dataUrl = await page.eval(`
    (async () => {
      const bridge = window.__TEST_BRIDGE__;
      if (!bridge || !bridge.worldScene) {
        throw new Error('window.__TEST_BRIDGE__ or worldScene not found!');
      }

      const app = bridge.worldScene.app;
      const allProps = bridge.worldScene.propsList || [];
      const cherryTrees = allProps.filter((p) => p && (p.label === 'CherryBlossomTree' || p.treeVariant));

      const treeBloom = cherryTrees.find((t) => t.treeVariant === 'bloom') || cherryTrees[0];
      const treeMed = cherryTrees.find((t) => t.treeVariant === 'medium') || cherryTrees[1];
      const treeYoung = cherryTrees.find((t) => t.treeVariant === 'young') || cherryTrees[2];

      if (!treeBloom || !treeMed || !treeYoung) {
        throw new Error('Could not find all 3 cherry tree variants in scene! Found: ' + cherryTrees.length);
      }

      const cardCanvas = document.createElement('canvas');
      cardCanvas.width = 1200;
      cardCanvas.height = 540;
      const ctx = cardCanvas.getContext('2d');

      // Nền kem ấm viền mận chuẩn StyleKit
      ctx.fillStyle = '#FFF7F2';
      ctx.fillRect(0, 0, 1200, 540);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#6B3A5B';
      ctx.strokeRect(8, 8, 1184, 524);

      // Tiêu đề card
      ctx.fillStyle = '#562B46';
      ctx.font = 'bold 26px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ĐỒNG BỘ 3 BIẾN THỂ CÂY HOA ANH ĐÀO (STYLEKIT & TOKENS HỒNG)', 600, 48);

      ctx.font = '16px "Nunito", sans-serif';
      ctx.fillStyle = '#9C6A8B';
      ctx.fillText('Thân nâu mận #5A3825 · Viền mận #6B3A5B · Tán hồng tokens #FF9AA2 / #FF8FAB · Nhụy vàng #FFEAA7', 600, 76);

      // Xuất canvas của từng cây qua renderer.extract
      const cBloom = await app.renderer.extract.canvas(treeBloom);
      const cMed = await app.renderer.extract.canvas(treeMed);
      const cYoung = await app.renderer.extract.canvas(treeYoung);

      // Vẽ 3 cây vào 3 cột
      const colCenters = [230, 600, 970];
      const treeY = 320;

      // Cột 1: Bloom
      ctx.drawImage(cBloom, colCenters[0] - cBloom.width / 2, treeY - cBloom.height + 60);
      // Cột 2: Medium
      ctx.drawImage(cMed, colCenters[1] - cMed.width / 2, treeY - cMed.height + 60);
      // Cột 3: Young
      ctx.drawImage(cYoung, colCenters[2] - cYoung.width / 2, treeY - cYoung.height + 60);

      // Vạch đường vỉa hè dưới chân
      ctx.strokeStyle = '#D8B4E2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(60, treeY + 60);
      ctx.lineTo(1140, treeY + 60);
      ctx.stroke();

      // Nhãn 3 cột
      ctx.fillStyle = '#562B46';
      ctx.font = 'bold 20px "Nunito", sans-serif';
      ctx.fillText('1. Nở rộ ("bloom")', colCenters[0], 430);
      ctx.fillText('2. Vừa vặn ("medium")', colCenters[1], 430);
      ctx.fillText('3. Cây non ("young")', colCenters[2], 430);

      ctx.font = '15px "Nunito", sans-serif';
      ctx.fillStyle = '#7A4A6B';
      ctx.fillText('Dáng thấp xòe rộng, 7 cụm tán,', colCenters[0], 460);
      ctx.fillText('7 hoa lớn, cánh hoa rơi dày', colCenters[0], 482);

      ctx.fillText('Dáng chữ S uốn lượn, 5 cụm tán,', colCenters[1], 460);
      ctx.fillText('5 hoa nở nhụy bơ, 3 cánh rơi', colCenters[1], 482);

      ctx.fillText('Thân mảnh khảnh vươn cao,', colCenters[2], 460);
      ctx.fillText('4 cụm tán, 4 hoa + 2 nụ chúm chím', colCenters[2], 482);

      return cardCanvas.toDataURL('image/png');
    })()
  `);

  const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
  const bufferVariants = Buffer.from(base64Data, 'base64');
  const fileVariants = join(evidenceDir, 'L3-cherry-3variants.png');
  writeFileSync(fileVariants, bufferVariants);
  console.log(`[L3-Evidence] Saved variants: ${fileVariants} (${bufferVariants.length} bytes)`);

  await browser.close();
  server.close();
  clearTimeout(hardTimeout);
  console.log('[L3-Evidence] Complete!');
  process.exit(0);
}

run().catch((e) => {
  console.error('[L3-Evidence ERROR]', e);
  if (globalBrowser) globalBrowser.close().catch(() => {});
  if (globalServer) {
    try { globalServer.close(); } catch {}
  }
  process.exit(1);
});
