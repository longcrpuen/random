import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { PelicanActor } from './pelican-actor';
import { soundEffects } from '../../audio/sound-effects';

export const PELICAN_PANIC_QUIPS = [
  'Bồ nông ăn thịt người kìa!',
  'Chạy đii nó nuốt kìa!',
  'Cái mỏ nó to quá má ơi!',
  'Đừng ngoạm tui nha!',
  'Ủa chim bồ nông khổng lồ?!',
  'Né mau không nó hốt!',
  'Cứu tui, tui hổng ngon đâu!',
  'Trời ơi cái mỏ bự chảng!',
];

/**
 * Hàm điều khiển dòng thời gian diễn hoạt theo thời gian thực (60 FPS)
 */
function animateTimeline(
  durationMs: number,
  onFrame: (t: number, dt: number) => void
): Promise<void> {
  return new Promise((resolve) => {
    let lastTime = performance.now();
    const startTime = lastTime;

    function frame(now: number) {
      const elapsed = now - startTime;
      const dt = Math.min(3, Math.max(0.1, (now - lastTime) / 16.666));
      lastTime = now;
      const t = Math.min(1, elapsed / durationMs);

      onFrame(t, dt);

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(frame);
  });
}

/**
 * Chế độ bốc thăm Bồ Nông (Pelican Mode)
 */
export const pelicanMode: PickMode = {
  id: 'pelican',
  name: 'Bồ Nông',
  description:
    'Bồ nông cute khổng lồ sà xuống ngoạm người vào bọc mỏ phồng to dần rồi bay vào giữa nhả ra',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      ctx.reportProgress?.('bay_vao', 0.2);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('ngoam_nguoi', 0.6);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, screenHeight * 0.60);

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => !s.isFiller && chosenIds.has(s.id));
    const bystanders = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Khởi tạo diễn viên bồ nông
    const pelican = new PelicanActor();
    pelican.x = -140;
    pelican.y = 120;
    worldScene.ufoLayer.addChild(pelican);

    try {
      // ==============================================================
      // GIAI ĐOẠN 1: BỒ NÔNG BAY VÀO TỪ TRÊN CAO (~1.6s)
      // Mọi người hoảng hốt, người qua đường nhảy né
      // ==============================================================
      ctx.reportProgress?.('bay_vao', 0.2);
      soundEffects.playFlapWings();

      // Mọi người la hoảng
      allSprites.forEach((sprite, idx) => {
        sprite.setPanic(true, idx % 2 === 0 ? 1 : -1);
        if (sprite.bubble && sprite.alive) {
          const quip = PELICAN_PANIC_QUIPS[(idx + ctx.round) % PELICAN_PANIC_QUIPS.length]!;
          sprite.bubble.setPanicText(quip, true);
        }
      });

      // Người qua đường gần tâm nhảy né sang hai bên
      bystanders.forEach((b) => {
        if (Math.abs(b.x - screenWidth * 0.5) < 180) {
          b.x += b.x < screenWidth * 0.5 ? -60 : 60;
        }
      });

      // Diễn hoạt bồ nông lượn vào giữa bầu trời
      await animateTimeline(1500, (t, dt) => {
        pelican.x = -140 + (screenWidth * 0.45 - (-140)) * t;
        pelican.y = 100 + Math.sin(t * Math.PI * 2) * 25;
        pelican.updateFlight(dt);
      });

      // ==============================================================
      // GIAI ĐOẠN 2: SÀ XUỐNG NGOẠM TỪNG NGƯỜI TRÚNG (N >= 1)
      // Bọc mỏ phồng to dần theo từng người nuốt vào
      // ==============================================================
      ctx.reportProgress?.('ngoam_nguoi', 0.5);

      for (let i = 0; i < chosenSprites.length; i++) {
        const victim = chosenSprites[i]!;

        // A. Bồ nông sà xuống mục tiêu
        soundEffects.playSwoop();
        const startX = pelican.x;
        const startY = pelican.y;
        const targetX = victim.x - 40; // Đặt mỏ ngay trước người
        const targetY = groundY - 20;

        await animateTimeline(650, (t, dt) => {
          pelican.x = startX + (targetX - startX) * t;
          pelican.y = startY + (targetY - startY) * (t * t);
          pelican.beakOpenRatio = t > 0.4 ? (t - 0.4) / 0.6 : 0; // Há mỏ to dần khi gần đến
          pelican.updateBeakAndPouch();
          pelican.updateFlight(dt);
        });

        // B. Ngoạm nuốt chomp!
        soundEffects.playPelicanGulp();
        worldScene.shake(180, 2.5); // Rung nhẹ

        pelican.swallowPerson(victim);
        victim.root.visible = false;
        if (victim.bubble) {
          victim.bubble.setVisible(false);
        }

        // C. Nhún nảy đàn hồi (Squash & Stretch khi bọc phồng lên)
        await animateTimeline(320, (t, dt) => {
          const bounce = Math.sin(t * Math.PI);
          pelican.scale.set(1 + bounce * 0.18, 1 - bounce * 0.12);
          pelican.beakOpenRatio = Math.max(0, 0.9 - t * 1.5); // Ngậm mỏ lại
          pelican.updateBeakAndPouch();
          pelican.updateFlight(dt);
        });
        pelican.scale.set(1, 1);

        // D. Vỗ cánh nhấc mình lên cao chuẩn bị cho người tiếp theo
        const liftStartY = pelican.y;
        const liftTargetY = groundY - 140;
        await animateTimeline(450, (t, dt) => {
          pelican.y = liftStartY + (liftTargetY - liftStartY) * (1 - Math.pow(1 - t, 2));
          pelican.updateFlight(dt);
        });
      }

      // ==============================================================
      // GIAI ĐOẠN 3: BAY VÀO GIỮA MÀN HÌNH & HÁ MỎ NHẢ RA (~1.8s)
      // ==============================================================
      ctx.reportProgress?.('nha_nguoi', 0.85);

      // Bay vào chính giữa
      const midStartX = pelican.x;
      const midStartY = pelican.y;
      const centerX = screenWidth * 0.5;
      const centerY = groundY - 120;

      await animateTimeline(750, (t, dt) => {
        pelican.x = midStartX + (centerX - midStartX) * t;
        pelican.y = midStartY + (centerY - midStartY) * t;
        pelican.updateFlight(dt);
      });

      // Lấy đà nín thở 0.3s
      await new Promise((r) => setTimeout(r, 300));

      // Há to mỏ và nhả ộc ra!
      soundEffects.playPelicanSpit();
      worldScene.shake(220, 3);

      const releasedVictims = pelican.regurgitate();

      // Các nhân vật bung ra an toàn, đáp nhẹ xuống đất
      const spreadStep = Math.min(65, (screenWidth * 0.6) / Math.max(1, releasedVictims.length));
      const startSpreadX = centerX - ((releasedVictims.length - 1) * spreadStep) / 2;

      await animateTimeline(600, (t) => {
        releasedVictims.forEach((item, idx) => {
          const destX = startSpreadX + idx * spreadStep;
          const sp = item.sprite;
          sp.root.visible = true;
          sp.root.alpha = Math.min(1, t * 1.8);
          sp.x = centerX + (destX - centerX) * t;
          // Quỹ đạo cầu vồng nảy nhẹ rơi xuống đất
          const arc = Math.sin(t * Math.PI) * 45;
          sp.y = centerY + (groundY - centerY) * t - arc;
        });
      });

      // Phục hồi vị trí vững vàng trên mặt đất
      releasedVictims.forEach((item) => {
        item.sprite.y = groundY;
        if (item.sprite.bubble) {
          item.sprite.bubble.restoreName();
          item.sprite.bubble.setVisible(true);
        }
      });

      // ==============================================================
      // GIAI ĐOẠN 4: BỒ NÔNG BAY VÚT ĐI KHỎI MÀN HÌNH (~1.0s)
      // ==============================================================
      ctx.reportProgress?.('bay_di', 0.95);
      soundEffects.playFlapWings();

      const exitStartX = pelican.x;
      const exitStartY = pelican.y;
      await animateTimeline(900, (t, dt) => {
        pelican.x = exitStartX + (screenWidth + 200 - exitStartX) * (t * t);
        pelican.y = exitStartY - 180 * t;
        pelican.updateFlight(dt);
      });

      // Phục hồi đám đông
      allSprites.forEach((s) => s.resetPose());
    } finally {
      pelican.destroy({ children: true });
    }
  },
};
