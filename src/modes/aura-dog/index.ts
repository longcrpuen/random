import { Graphics } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { AuraDogActor, DEFAULT_HEADWEAR_TYPE } from './aura-dog-actor';
import { soundEffects } from '../../audio/sound-effects';
import { WORLD_COLORS } from '../../world/types';

export const AURA_DOG_CROWD_QUIPS = [
  'Ủa vị cao nhân nào đây?',
  'Aura đỉnh nóc kịch trần!',
  'Cụ Chó giáng thế kìa!',
  'Bái kiến tiền bối!',
  'Hào quang chói lóa quá má ơi!',
  'Chân cụ không chạm đất kìa!',
  'Cụ gõ gậy là có biến!',
  'Xin cụ phù hộ độ trì!',
];

export const AURA_DOG_VICTIM_QUIPS = [
  'Ủa tới lượt con hả cụ?!',
  'Con xin đầu hàng!',
  'Hào quang chiếu tới tui rồi!',
  'Bái phục bái phục cụ!',
  'Bay bổng thanh tịnh quá!',
  'Con vào bao cụ đây!',
];

/**
 * Điều khiển timeline chuyển động mượt mà 60 FPS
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
 * Chế độ bốc thăm Cụ Chó (Aura Dog Mode)
 * - Cụ Chó tiên phong chống gậy trúc, đội nón lá xuất hiện cùng hào quang rực rỡ
 * - Toàn cảnh tối mờ huyền bí, Cụ lướt đi chân không chạm đất phong thái đĩnh đạc
 * - Gõ gậy có nhịp, người được chọn phát sáng quay tròn và hút gọn vào bao tải thần
 */
export const auraDogMode: PickMode = {
  id: 'aura-dog',
  name: 'Cụ Chó',
  description:
    'Cụ Chó đội nón lá chống gậy xuất hiện giữa hào quang thần bí, gõ gậy hút người vào bao tải',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      ctx.reportProgress?.('cu_xuat_hien', 0.2);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('diem_danh', 0.6);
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

    // 1. Tạo lớp phủ mờ tối cảnh vật (Mystic Vignette Overlay)
    const vignetteG = new Graphics();
    vignetteG.rect(0, 0, screenWidth, screenHeight).fill({ color: 0x1d0f28, alpha: 0.65 });
    vignetteG.alpha = 0;
    worldScene.ufoLayer.addChild(vignetteG);

    // 2. Tạo diễn viên Cụ Chó
    const dogActor = new AuraDogActor(DEFAULT_HEADWEAR_TYPE);
    dogActor.scale.set(1.15);
    worldScene.ufoLayer.addChild(dogActor);

    // Vệt hào quang hút người (Vortex beam graphic)
    const vortexBeamG = new Graphics();
    worldScene.ufoLayer.addChild(vortexBeamG);

    // Lưu lại vị trí gốc của người trúng để phục hồi sau này
    const originalPositions = new Map<string, { x: number; y: number }>();
    chosenSprites.forEach((s) => {
      originalPositions.set(s.id, { x: s.root.position.x, y: s.root.position.y });
    });

    let totalTime = 0;

    try {
      // ========================================================
      // GIAI ĐOẠN 1: CẢNH TỐI ĐI & CỤ CHÓ XUẤT HIỆN ĐẦY AURA (~2.2s)
      // ========================================================
      ctx.reportProgress?.('cu_xuat_hien', 0.15);
      soundEffects.playMysticAura();

      // Đám đông ngơ ngác trầm trồ bái vọng Cụ
      bystanders.forEach((sprite, idx) => {
        const quip = AURA_DOG_CROWD_QUIPS[idx % AURA_DOG_CROWD_QUIPS.length] ?? 'Hào quang chói lóa quá!';
        sprite.bubble?.setPanicText(quip, true);
        sprite.bubble?.setVisible(true);
      });

      const startDogX = -120;
      const targetDogX = Math.min(220, screenWidth * 0.26);
      const targetDogY = groundY - 45;

      await animateTimeline(2200, (t, dt) => {
        totalTime += dt * 0.016;

        // Cảnh dần tối mờ huyền ảo
        vignetteG.alpha = Math.min(0.68, t * 0.68);

        // Cụ Chó lướt vào chậm rãi (slow-motion ease-out)
        const ease = 1 - Math.pow(1 - t, 3);
        dogActor.position.x = startDogX + (targetDogX - startDogX) * ease;
        dogActor.position.y = targetDogY;

        // Cập nhật chuyển động hào quang & bay bồng bềnh
        dogActor.updateAura(totalTime);
        dogActor.updateHover(totalTime);
      });

      // ========================================================
      // GIAI ĐOẠN 2: CHỈ GẬY / GÕ GẬY CÓ NHỊP & HÚT TỪNG NGƯỜI (~1.8s/người)
      // ========================================================
      ctx.reportProgress?.('diem_danh', 0.35);

      const count = chosenSprites.length;
      for (let i = 0; i < count; i++) {
        const victimSprite = chosenSprites[i];
        if (!victimSprite) continue;
        const victimX = victimSprite.root.position.x;
        const victimY = victimSprite.root.position.y;

        // Cụ Chó quay mặt về hướng nạn nhân
        const dir = victimX > dogActor.position.x ? 1 : -1;
        dogActor.dogBodyContainer.scale.x = dir;

        // Nạn nhân kinh ngạc phát biểu
        const quip = AURA_DOG_VICTIM_QUIPS[i % AURA_DOG_VICTIM_QUIPS.length] ?? 'Con vào bao cụ đây!';
        victimSprite.bubble?.setPanicText(quip, true);
        victimSprite.bubble?.setVisible(true);

        // Cú gõ gậy uy phong của Cụ Chó
        soundEffects.playStaffTap();

        // 1. Giai đoạn gõ gậy & sóng năng lượng lan tỏa (0.5s)
        await animateTimeline(480, (t, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Cánh tay giơ gậy lên rồi gõ xuống đất
          if (t < 0.4) {
            dogActor.staffAngle = -0.35 * (t / 0.4);
          } else {
            dogActor.staffAngle = 0.25 * ((t - 0.4) / 0.6);
          }

          // Sóng chấn động lan tỏa từ gậy
          dogActor.triggerStaffTapWave(t);
        });

        // 2. Nạn nhân phát sáng, nổi lên, xoay tròn trong vòng aura (0.6s)
        soundEffects.playMagicVortex();

        await animateTimeline(650, (t, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Nạn nhân nổi lên không trung và xoay nhẹ
          const liftY = victimY - Math.sin(t * Math.PI) * 75;
          victimSprite.root.position.y = liftY;
          victimSprite.floatRotation = t * Math.PI * 2.5;

          // Vòng hào quang sáng rực dưới chân người bị chọn
          vortexBeamG.clear();
          vortexBeamG
            .circle(victimX, liftY, 35 * Math.sin(t * Math.PI))
            .fill({ color: WORLD_COLORS.sunButter, alpha: 0.35 })
            .stroke({ width: 2.5, color: WORLD_COLORS.mintFresh, alpha: 0.8 });
        });

        // 3. Người bị hút gọn vào bao tải của Cụ Chó trong một vệt sáng (0.6s)
        const sackGlobalX = dogActor.position.x + (dir === 1 ? -24 : 24);
        const sackGlobalY = dogActor.position.y - 10;

        await animateTimeline(550, (t, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Quỹ đạo xoáy uốn cong bay về miệng bao tải
          const ease = t * t;
          const currentX = victimX + (sackGlobalX - victimX) * ease;
          const currentY = (victimY - 75) + (sackGlobalY - (victimY - 75)) * ease;

          victimSprite.root.position.set(currentX, currentY);
          const shrinkScale = Math.max(0.1, 1 - t * 0.9);
          victimSprite.root.scale.set(shrinkScale);
          victimSprite.floatRotation += 0.25;

          // Vẽ vệt sáng nối dài từ người đến bao tải (Light Vortex Streak)
          vortexBeamG.clear();
          vortexBeamG
            .moveTo(sackGlobalX, sackGlobalY)
            .quadraticCurveTo(
              (sackGlobalX + currentX) / 2,
              Math.min(sackGlobalY, currentY) - 40,
              currentX,
              currentY
            )
            .stroke({ width: 6 * (1 - t), color: WORLD_COLORS.sunButter, alpha: 0.85 });

          // Tia chớp ngọc bích phụ
          vortexBeamG
            .moveTo(sackGlobalX, sackGlobalY)
            .lineTo(currentX, currentY)
            .stroke({ width: 2.5 * (1 - t), color: WORLD_COLORS.mintFresh, alpha: 0.6 });
        });

        // Hút gọn vào bao tải: bao tải phồng to, người biến mất
        vortexBeamG.clear();
        dogActor.absorbVictim(victimSprite);

        // Báo cáo tiến độ bốc thăm
        ctx.reportProgress?.('diem_danh', 0.35 + 0.45 * ((i + 1) / count));

        // Nhịp nghỉ ngắn giữa các nạn nhân (nếu N > 1)
        if (i < count - 1) {
          await new Promise((r) => setTimeout(r, 160));
        }
      }

      // ========================================================
      // GIAI ĐOẠN 3: CỤ GẬT ĐẦU VÀ BIẾN MẤT CÙNG HÀO QUANG (~1.8s)
      // ========================================================
      ctx.reportProgress?.('hoan_tat', 0.9);

      // Cụ Chó nở nụ cười hiền hậu, gật đầu tao nhã
      dogActor.nodSage();
      soundEffects.playMysticAura();

      // Đám đông reo hò bái vọng tiễn đưa
      bystanders.forEach((s) => {
        s.bubble?.setPanicText('Cụ Chó vạn tuế!', false);
      });

      await animateTimeline(1600, (t, dt) => {
        totalTime += dt * 0.016;
        dogActor.updateAura(totalTime);
        dogActor.updateHover(totalTime);

        // Cụ Chó và hào quang thu nhỏ lại rồi biến mất
        if (t > 0.4) {
          const fadeT = (t - 0.4) / 0.6;
          dogActor.alpha = 1 - fadeT;
          dogActor.scale.set(1.15 * (1 - fadeT * 0.4));
        }

        // Cảnh sáng dần trở lại bình thường
        vignetteG.alpha = 0.68 * (1 - t);
      });
    } finally {
      // Phục hồi lại trạng thái ban đầu của nhân vật để không bị lỗi màn hình sau
      chosenSprites.forEach((s) => {
        const orig = originalPositions.get(s.id);
        if (orig) {
          s.root.position.set(orig.x, orig.y);
        }
        s.root.visible = true;
        s.root.scale.set(1);
        s.floatRotation = 0;
        s.bubble?.setVisible(false);
      });

      bystanders.forEach((s) => {
        s.bubble?.setVisible(false);
      });

      // Dọn dẹp đồ họa Cụ Chó và các layer phụ
      if (dogActor.parent) {
        dogActor.parent.removeChild(dogActor);
        dogActor.destroy({ children: true });
      }
      if (vignetteG.parent) {
        vignetteG.parent.removeChild(vignetteG);
        vignetteG.destroy();
      }
      if (vortexBeamG.parent) {
        vortexBeamG.parent.removeChild(vortexBeamG);
        vortexBeamG.destroy();
      }
    }
  },
};
