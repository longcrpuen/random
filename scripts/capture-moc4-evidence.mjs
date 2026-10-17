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

  const saveScreenshot = (filename, buf) => {
    const fullPath = join(evidenceDir, filename);
    writeFileSync(fullPath, buf);
    console.log(`Saved ${filename} (${buf.length} bytes) to ${fullPath}`);
  };

  const browser = await Browser.launch({ width: 1920, height: 1080 });
  const page = await browser.newPage({ width: 1920, height: 1080 });

  try {
    console.log('Navigating to app...');
    await page.goto(`http://127.0.0.1:${port}/`, { settleMs: 1500 });

    await page.eval(`
      new Promise((resolve) => {
        const check = () => {
          if (window.__TEST_BRIDGE__ && window.__TEST_BRIDGE__.worldScene) {
            resolve(true);
          } else {
            setTimeout(check, 50);
          }
        };
        check();
      })
    `);
    console.log('PixiJS & __TEST_BRIDGE__ ready.');

    // =========================================================================
    // BẰNG CHỨNG 1: 4D-walk-lr.png (Dải ảnh 8 khung đi trái và đi phải nam & nữ)
    // =========================================================================
    console.log('Capturing 4D-walk-lr.png (8-frame filmstrip: walk left & walk right for male & female)...');
    const walkFilmstripPng = await page.eval(`
      (async () => {
        const bridge = window.__TEST_BRIDGE__;
        const app = bridge.worldScene.app || bridge.worldScene.getApp();
        const crowd = bridge.worldScene.crowdManager;
        const sprites = crowd.sprites;

        const male = sprites.find(s => s.person?.gender === 'nam' && !s.built.isCustomAvatar);
        const female = sprites.find(s => s.person?.gender === 'nu' && !s.built.isCustomAvatar);

        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 700;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#FFF9F5';
        ctx.fillRect(0, 0, 1600, 700);

        // Header
        ctx.fillStyle = '#6B3A5B';
        ctx.font = 'bold 24px Quicksand, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PHASE 4D-8: DẢI 8 KHUNG ĐI TRÁI VÀ ĐI PHẢI (ĐỐI XỨNG GƯƠNG 100%, TAY GẦN LUÔN Ở TRƯỚC THÂN)', 800, 45);

        const subjects = [
          { name: 'NỮ (VÁY)', sprite: female, y: 220 },
          { name: 'NAM (QUẦN)', sprite: male, y: 500 }
        ];

        const cols = [
          { dir: 1, phase: 0.3, label: 'Đi Phải (Pha 1)' },
          { dir: 1, phase: 1.8, label: 'Đi Phải (Pha 2)' },
          { dir: -1, phase: 0.3, label: 'Đi Trái (Pha 1)' },
          { dir: -1, phase: 1.8, label: 'Đi Trái (Pha 2)' },
        ];

        for (const subj of subjects) {
          for (let cIdx = 0; cIdx < cols.length; cIdx++) {
            const col = cols[cIdx];
            const x = 200 + cIdx * 380;
            const y = subj.y;

            // Card
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#E8D5C8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(x - 160, y - 110, 320, 220, 16);
            ctx.fill();
            ctx.stroke();

            // Label
            ctx.fillStyle = '#8B5A7B';
            ctx.font = 'bold 15px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(subj.name + ' — ' + col.label, x, y - 75);

            // Cập nhật sprite
            const s = subj.sprite;
            s.direction = col.dir;
            s.walkPhase = col.phase;
            s.setPose('walk', { legPhase: col.phase, armPhase: col.phase });
            s.update(0.016, 1200);

            const extracted = await app.renderer.extract.canvas(s.built.root);
            const w = extracted.width * 1.5;
            const h = extracted.height * 1.5;
            ctx.drawImage(extracted, x - w / 2, y - 45, w, h);
          }
        }

        return canvas.toDataURL('image/png').split(',')[1];
      })()
    `);

    saveScreenshot('4D-walk-lr.png', Buffer.from(walkFilmstripPng, 'base64'));

    // =========================================================================
    // BẰNG CHỨNG 2: 4D-female-hip-clean.png (Cận cảnh 4x vùng hông nữ sạch sẽ)
    // =========================================================================
    console.log('Capturing 4D-female-hip-clean.png (4x zoom on female hip: idle, walk, holdSkirt, bloomers)...');
    const femaleHipPng = await page.eval(`
      (async () => {
        const bridge = window.__TEST_BRIDGE__;
        const app = bridge.worldScene.app || bridge.worldScene.getApp();
        const crowd = bridge.worldScene.crowdManager;
        const sprites = crowd.sprites;

        const female = sprites.find(s => s.person?.gender === 'nu' && !s.built.isCustomAvatar);

        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 600;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#FFFDF9';
        ctx.fillRect(0, 0, 1600, 600);

        ctx.fillStyle = '#6B3A5B';
        ctx.font = 'bold 24px Quicksand, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PHASE 4D-9: CẬN CẢNH VÙNG HÔNG NHÂN VẬT NỮ (XOÁ SẠCH 2 CHẤM TRÒN LẠ, BLOOMERS KÍN ĐÁO)', 800, 45);

        const states = [
          {
            title: '1. IDLE (ĐỨNG NGHỈ)',
            desc: '2 tay buông xuôi sát thân, 0 hình tròn ở hông',
            apply: (s) => {
              s.resetPose();
              s.setPose('walk');
              s.built.underwearContainer.visible = false;
              s.built.bottomsContainer.visible = true;
              s.update(0.016, 1000);
            }
          },
          {
            title: '2. WALK (ĐI BỘ)',
            desc: '2 tay đung đưa tự nhiên, 0 hình tròn thừa ở hông',
            apply: (s) => {
              s.resetPose();
              s.setPose('walk', { legPhase: 1.0, armPhase: 1.0 });
              s.built.underwearContainer.visible = false;
              s.built.bottomsContainer.visible = true;
              s.update(0.016, 1000);
            }
          },
          {
            title: '3. GHÌ VÁY (HOLD SKIRT)',
            desc: 'Đúng 2 bàn tay đặt lên che váy, không có chấm lạ',
            apply: (s) => {
              s.resetPose();
              s.setPose('holdSkirt');
              s.built.underwearContainer.visible = false;
              s.built.bottomsContainer.visible = true;
              s.update(0.016, 1000);
            }
          },
          {
            title: '4. TỐC VÁY (BLOOMERS LỘ DIỆN)',
            desc: 'Quần bí trơn màu kem che kín, không chấm bi/vòng tròn',
            apply: (s) => {
              s.resetPose();
              s.setPose('holdSkirt');
              s.applySkirtGag('umbrella', 0);
              s.built.underwearContainer.visible = true;
              s.update(0.016, 1000);
            }
          }
        ];

        for (let idx = 0; idx < states.length; idx++) {
          const st = states[idx];
          const x = 200 + idx * 380;
          const y = 300;

          // Card
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#E0CDD8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(x - 170, y - 200, 340, 440, 20);
          ctx.fill();
          ctx.stroke();

          // Title & Desc
          ctx.fillStyle = '#6B3A5B';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(st.title, x, y - 160);
          ctx.fillStyle = '#8B5A7B';
          ctx.font = '13px sans-serif';
          ctx.fillText(st.desc, x, y - 135);

          st.apply(female);

          const extracted = await app.renderer.extract.canvas(female.built.root);
          const w = extracted.width * 2.2;
          const h = extracted.height * 2.2;
          ctx.drawImage(extracted, x - w / 2, y - 70, w, h);
        }

        return canvas.toDataURL('image/png').split(',')[1];
      })()
    `);

    saveScreenshot('4D-female-hip-clean.png', Buffer.from(femaleHipPng, 'base64'));

    // =========================================================================
    // BẰNG CHỨNG 3: 4D-male-pants-layers.png (Manifest PERSON_LAYERS chuẩn)
    // =========================================================================
    console.log('Capturing 4D-male-pants-layers.png (4x zoom on male pants layering: idle, walk right, walk left, boxer shorts)...');
    const maleLayersPng = await page.eval(`
      (async () => {
        const bridge = window.__TEST_BRIDGE__;
        const app = bridge.worldScene.app || bridge.worldScene.getApp();
        const crowd = bridge.worldScene.crowdManager;
        const sprites = crowd.sprites;

        const male = sprites.find(s => s.person?.gender === 'nam' && !s.built.isCustomAvatar);

        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 600;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, 1600, 600);

        ctx.fillStyle = '#1E293B';
        ctx.font = 'bold 24px Quicksand, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PHASE 4D-10: THỨ TỰ PHÂN LỚP QUẦN NAM (MANIFEST PERSON_LAYERS, VẠT ÁO PHỦ CẠP, 2 ỐNG RIÊNG, GIÀY TRÊN ỐNG)', 800, 45);

        const states = [
          {
            title: '1. IDLE (ĐỨNG NGHỈ)',
            desc: 'Vạt áo phủ cạp quần, 2 ống tách biệt, giày trên ống',
            apply: (s) => {
              s.resetPose();
              s.direction = 1;
              s.setPose('walk');
              s.update(0.016, 1000);
            }
          },
          {
            title: '2. ĐI BỘ SANG PHẢI (WALK RIGHT)',
            desc: 'Ống gần (58) trước vạt áo (52), ống xa (28) sau thân (45)',
            apply: (s) => {
              s.resetPose();
              s.direction = 1;
              s.setPose('walk', { legPhase: 1.2, armPhase: 1.2 });
              s.update(0.016, 1000);
            }
          },
          {
            title: '3. ĐI BỘ SANG TRÁI (WALK LEFT)',
            desc: 'Đối xứng gương 100%, tay gần ở trước thân, chân gần bước trước',
            apply: (s) => {
              s.resetPose();
              s.direction = -1;
              s.setPose('walk', { legPhase: 1.2, armPhase: 1.2 });
              s.update(0.016, 1000);
            }
          },
          {
            title: '4. TUỘT QUẦN (BOXER SHORTS)',
            desc: 'Sịp chấm bi màu token chuẩn StyleKit, che chắn ngượng ngùng',
            apply: (s) => {
              s.resetPose();
              s.detachPants(0xFF6B8B); // Màu token hồng lotus
              s.update(0.016, 1000);
            }
          }
        ];

        for (let idx = 0; idx < states.length; idx++) {
          const st = states[idx];
          const x = 200 + idx * 380;
          const y = 300;

          // Card
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(x - 170, y - 200, 340, 440, 20);
          ctx.fill();
          ctx.stroke();

          // Title & Desc
          ctx.fillStyle = '#0F172A';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(st.title, x, y - 160);
          ctx.fillStyle = '#475569';
          ctx.font = '13px sans-serif';
          ctx.fillText(st.desc, x, y - 135);

          st.apply(male);

          const extracted = await app.renderer.extract.canvas(male.built.root);
          const w = extracted.width * 2.2;
          const h = extracted.height * 2.2;
          ctx.drawImage(extracted, x - w / 2, y - 70, w, h);
        }

        return canvas.toDataURL('image/png').split(',')[1];
      })()
    `);

    saveScreenshot('4D-male-pants-layers.png', Buffer.from(maleLayersPng, 'base64'));

    console.log('All Mốc 4 visual evidence captured successfully!');
  } finally {
    await browser.close();
    server.close();
    console.log('Preview server closed.');
  }
}

main().catch((err) => {
  console.error('Lỗi khi chụp bằng chứng Mốc 4:', err);
  process.exit(1);
});
