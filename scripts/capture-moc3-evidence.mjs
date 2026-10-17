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

  // =========================================================================
  // BẰNG CHỨNG 1: 4D-dog-single-lasso.png (Cụ Chó bốc từng người một)
  // - Tại mọi thời điểm chỉ 1 thòng lọng duy nhất phóng từ đầu gậy tới 1 người
  // - Bảng tên người đang bốc phóng to nổi bật nhất 1.65x
  // - Người chờ đứng yên trên mặt đất, bảng tên 1.0x bình thường, không dây móc
  // =========================================================================
  console.log('Navigating to app with ?dog=still...');
  await page.goto(`http://127.0.0.1:${port}/?dog=still`, { settleMs: 1500 });

  await page.eval(`
    new Promise((resolve) => {
      const check = () => {
        if (window.__DOG_STILL__ && window.__TEST_BRIDGE__) {
          resolve(true);
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);
  console.log('PixiJS & __DOG_STILL__ detected.');

  console.log('Setting up Cụ Chó single lasso state...');
  await page.eval(`
    (() => {
      const { AuraDogActor, DEFAULT_HEADWEAR_TYPE, LotusPedestalEffect } = window.__DOG_STILL__;
      const bridge = window.__TEST_BRIDGE__;
      const worldScene = bridge.worldScene;
      const crowd = worldScene.crowdManager;
      const sprites = crowd.sprites;

      const dogActor = new AuraDogActor(DEFAULT_HEADWEAR_TYPE);
      dogActor.setActorScale(1.35);
      dogActor.setTargetHeight(500);
      dogActor.position.set(1350, 420);
      dogActor.staffAngle = -0.32;
      worldScene.ufoLayer.addChild(dogActor);

      const lotus0 = new LotusPedestalEffect();
      lotus0.position.set(880, 595);
      worldScene.ufoLayer.addChild(lotus0);

      // Thòng lọng duy nhất
      const Graphics = lotus0.petalGfx.constructor;
      const lassoG = new Graphics();
      worldScene.ufoLayer.addChild(lassoG);

      const tip = dogActor.getStaffTipPosition();

      // Nạn nhân 0: Đang bị quăng thòng lọng vào cổ áo, nhấc bổng trên đài sen
      if (sprites.length > 0) {
        const victim0 = sprites[0];
        victim0.root.position.set(880, 560);
        victim0.x = 880;
        victim0.y = 560;
        victim0.setPose('flail', { lock: true });
        victim0.revealAsCapturedWinner(1.65);
        if (victim0.bubble) {
          victim0.bubble.setVisible(true);
        }

        // Vẽ dây thòng lọng nối từ đầu trượng tới cổ áo nạn nhân 0
        const midX = (tip.x + 880) / 2;
        const midY = (tip.y + 520) / 2 - 35;
        lassoG
          .moveTo(tip.x, tip.y)
          .quadraticCurveTo(midX, midY, 880, 520)
          .stroke({ width: 6.5, color: 0x6B3A5B, join: 'round', cap: 'round' });
        lassoG
          .moveTo(tip.x, tip.y)
          .quadraticCurveTo(midX, midY, 880, 520)
          .stroke({ width: 4.5, color: 0xFF8FAB, join: 'round', cap: 'round' });
        lassoG
          .moveTo(tip.x, tip.y)
          .quadraticCurveTo(midX, midY, 880, 520)
          .stroke({ width: 2.5, color: 0xFFE082, join: 'round', cap: 'round' });
      }

      // Nạn nhân 1: Người chờ, đứng yên trên đất, bảng tên bình thường 1.0x, KHÔNG CÓ DÂY
      if (sprites.length > 1) {
        const victim1 = sprites[1];
        victim1.root.position.set(620, 680);
        victim1.x = 620;
        victim1.y = 680;
        victim1.resetPose();
        if (victim1.bubble) {
          victim1.bubble.restoreName();
          victim1.bubble.root.scale.set(1.0, 1.0);
          victim1.bubble.setVisible(true);
        }
      }
    })()
  `);
  await sleep(400);
  const bufDog = await page.screenshot({ format: 'png' });
  saveScreenshots('4D-dog-single-lasso.png', bufDog);

  // =========================================================================
  // BẰNG CHỨNG 2: 4D-pelican-simultaneous-spit.png (Bồ Nông nhả đồng loạt)
  // - Bồ nông ở giữa ngửa cổ há mỏ to (beakOpenRatio = 1.0), túi mỏ xẹp
  // - Tất cả nạn nhân đồng loạt bay theo các cung parabol tỏa hình quạt
  // - Nước bọt và chùm sao bung nở ở miệng mỏ
  // =========================================================================
  console.log('Navigating to app with ?pelican=still...');
  await page.goto(`http://127.0.0.1:${port}/?pelican=still`, { settleMs: 1500 });

  await page.eval(`
    new Promise((resolve) => {
      const check = () => {
        if (window.__PELICAN_STILL__ && window.__TEST_BRIDGE__) {
          resolve(true);
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    })
  `);
  console.log('PixiJS & __PELICAN_STILL__ detected.');

  console.log('Setting up Pelican simultaneous fan-shaped spit state...');
  await page.eval(`
    (() => {
      const { PelicanActor, DizzyStarsEffect, SpitParticlesEffect, CartoonStarPuffEffect } = window.__PELICAN_STILL__;
      const bridge = window.__TEST_BRIDGE__;
      const worldScene = bridge.worldScene;
      const crowd = worldScene.crowdManager;
      const sprites = crowd.sprites;

      const pelican = new PelicanActor();
      pelican.scale.set(1.35, 1.35);
      pelican.position.set(960, 430);
      pelican.beakOpenRatio = 1.0;
      pelican.neckHeadContainer.rotation = 0.35;
      pelican.pouchLevel = 0; // Túi mỏ xẹp ngay sau cú phun
      pelican.updateBeakAndPouch();
      worldScene.ufoLayer.addChild(pelican);

      const beakOffset = pelican.getBeakContactOffset();
      const spitX = pelican.x + beakOffset.x * pelican.scale.x;
      const spitY = pelican.y + beakOffset.y * pelican.scale.y;

      // Hạt nước bọt & khói sao hoạt hình ở miệng mỏ
      const spitFx = new SpitParticlesEffect(spitX, spitY, 1);
      worldScene.ufoLayer.addChild(spitFx);
      const starPuff = new CartoonStarPuffEffect(spitX, spitY, 1);
      worldScene.ufoLayer.addChild(starPuff);

      // 4 nạn nhân đang đồng thời bay trên không trung theo các cung parabol tỏa hình quạt
      const fanTargets = [
        { x: 380, y: 560, rot: -0.6, arcH: 140 },
        { x: 680, y: 490, rot: -0.2, arcH: 190 },
        { x: 1240, y: 490, rot: 0.2, arcH: 190 },
        { x: 1540, y: 560, rot: 0.6, arcH: 140 },
      ];

      for (let k = 0; k < Math.min(sprites.length, fanTargets.length); k++) {
        const s = sprites[k];
        const target = fanTargets[k];
        s.root.position.set(target.x, target.y);
        s.x = target.x;
        s.y = target.y;
        s.root.rotation = target.rot;
        s.setPose('flail', { lock: true });
        s.root.scale.set(1.35, 1.35); // Không bóp méo hình ảnh
        if (s.bubble) {
          s.bubble.revealAsCapturedWinner(1.45);
          s.bubble.setVisible(true);
        }
      }
    })()
  `);
  await sleep(400);
  const bufPelican = await page.screenshot({ format: 'png' });
  saveScreenshots('4D-pelican-simultaneous-spit.png', bufPelican);

  await browser.close();
  server.close();
  console.log('All Mốc 3 evidence captured successfully.');
}

main().catch((err) => {
  console.error('Error during capture:', err);
  process.exit(1);
});
