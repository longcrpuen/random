import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { ClawActor } from './claw-actor';
import { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
import { ClawGagManager } from './gags';
import { soundEffects } from '../../audio/sound-effects';
import type { PersonSprite } from '../../world/person-sprite';

// Danh sách câu thoại khi né càng gắp hụt hoặc bị rình rập
export const CLAW_PANIC_QUIPS = [
  'Né được rùi nha!',
  'Hụt rồi le le!',
  'Úi suýt trúng tui!',
  'Kẹp hụt rồi kìa!',
  'Càng gì mà lỏng le!',
  'Hú hồn chim én!',
  'Gắp trượt rùi bạn ơi!',
  'Cười xỉu luôn á!',
  'Đừng gắp tui nha!',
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
 * Chế độ bốc thăm Máy Gắp Thú Arcade (Arcade Claw Machine)
 */
export const clawMode: PickMode = {
  id: 'claw',
  name: 'Máy Gắp Thú',
  description:
    'Khung cảnh biến thành máy gắp thú arcade, càng kim loại lắc lư rình mồi, gắp hụt gay cấn rồi chốt hạ nhấc bổng vào ống quà',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      ctx.reportProgress?.('khoi_tao', 0.2);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('gap_nguoi', 0.6);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, screenHeight * 0.60);

    // Xác định số lần gắp hụt theo dramaLevel
    let missCount = 1;
    if (ctx.config.dramaLevel === 'thap') missCount = 0;
    if (ctx.config.dramaLevel === 'cao') missCount = 2;

    const gagEnabled = ctx.config.clothingGagAllowed ?? true;

    // 1. Khởi tạo Khung máy Arcade Enclosure và Gag Manager
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(screenWidth, screenHeight, groundY);
    worldScene.ufoLayer.addChild(enclosure);

    const gagManager = new ClawGagManager(worldScene.ufoLayer);

    // Tìm sprite của những người được chọn trong đám đông
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenSprites: PersonSprite[] = [];
    for (const p of chosen) {
      const sp = allSprites.find((s) => s.person && s.person.id === p.id);
      if (sp) chosenSprites.push(sp);
    }

    // Nếu N > 4, chia thành các đợt (batches) có nhịp, mỗi đợt tối đa 4 người
    const BATCH_SIZE = 4;
    const batches: PersonSprite[][] = [];
    for (let i = 0; i < chosenSprites.length; i += BATCH_SIZE) {
      batches.push(chosenSprites.slice(i, i + BATCH_SIZE));
    }

    // Nếu không tìm thấy sprite nào (danh sách rỗng trong test), tạo giả lập 1 đợt trống
    if (batches.length === 0) {
      batches.push([]);
    }

    try {
      // VÒNG LẶP QUA TỪNG ĐỢT GẮP
      for (let bIndex = 0; bIndex < batches.length; bIndex++) {
        const batch = batches[bIndex]!;
        const numClaws = Math.max(1, batch.length);

        // Tạo danh sách các càng gắp cho đợt này (1 đến 4 càng)
        const claws: ClawActor[] = [];
        for (let i = 0; i < numClaws; i++) {
          const claw = new ClawActor();
          claw.carriageY = 40;
          claw.carriageX = screenWidth * 0.15 + (i * (screenWidth * 0.7)) / numClaws;
          claw.clawX = claw.carriageX;
          claw.clawY = 120;
          worldScene.ufoLayer.addChild(claw);
          claws.push(claw);
        }

        // ==============================================================
        // GIAI ĐOẠN 1: GẮP HỤT CÓ CHỦ Ý (0 đến 2 lần tùy dramaLevel)
        // ==============================================================
        if (bIndex === 0 && missCount > 0) {
          for (let m = 0; m < missCount; m++) {
            ctx.reportProgress?.('gap_hut', 0.2 + m * 0.15);

            // Chọn 1 vị trí ngẫu nhiên để càng lao xuống gắp hụt
            const targetClaw = claws[0]!;
            const missX = Math.min(
              screenWidth - 100,
              Math.max(160, screenWidth * (0.35 + m * 0.25) + (Math.random() - 0.5) * 80)
            );

            // Tìm một người gần vị trí đó để diễn hoạt né đòn
            const passerby = allSprites.find(
              (s) => Math.abs(s.x - missX) < 120 && !chosenSprites.includes(s)
            );

            // A. Càng di chuyển đến vị trí ngắm bắn
            soundEffects.playClawMove();
            const startCarriageX = targetClaw.carriageX;
            await animateTimeline(600, (t, dt) => {
              targetClaw.carriageX = startCarriageX + (missX - startCarriageX) * t;
              targetClaw.clawX = targetClaw.carriageX;
              targetClaw.addImpulse((Math.random() - 0.5) * 0.04);
              targetClaw.updatePhysics(dt);
              targetClaw.updateClawPose();
              enclosure.update(dt);
            });

            // B. Càng lắc lư ngắm nghía, mở bung chấu đón mồi
            targetClaw.openRatio = 0.95;
            targetClaw.updateClawPose();
            await animateTimeline(350, (_t, dt) => {
              targetClaw.updatePhysics(dt);
              targetClaw.updateClawPose();
              enclosure.update(dt);
            });

            // C. Càng lao vút xuống
            soundEffects.playClawDrop();
            const startClawY = targetClaw.clawY;
            const targetDropY = groundY + 10;
            await animateTimeline(450, (t, dt) => {
              targetClaw.clawY = startClawY + (targetDropY - startClawY) * (t * t);
              targetClaw.updatePhysics(dt);
              targetClaw.updateClawPose();
              enclosure.update(dt);
            });

            // D. Người qua đường nhanh chân nhảy né sang bên
            if (passerby) {
              const dodgeDir = passerby.x < missX ? -1 : 1;
              passerby.x += dodgeDir * 35;
              const quip = CLAW_PANIC_QUIPS[Math.floor(Math.random() * CLAW_PANIC_QUIPS.length)]!;
              if (passerby.bubble) {
                passerby.bubble.setPanicText(quip, true);
              }
            }

            // E. Càng kẹp hụt vào khoảng không và kéo vút lên
            soundEffects.playClawMiss();
            targetClaw.openRatio = 0.3; // Khép lại vì hụt
            targetClaw.updateClawPose();

            await animateTimeline(500, (t, dt) => {
              targetClaw.clawY = targetDropY - (targetDropY - 120) * t;
              targetClaw.addImpulse(0.08); // Rung giật khi kéo lên
              targetClaw.updatePhysics(dt);
              targetClaw.updateClawPose();
              enclosure.update(dt);
            });
          }
        }

        // ==============================================================
        // GIAI ĐOẠN 2: DI CHUYỂN ĐẾN MỤC TIÊU THẬT & GẮP TRÚNG
        // ==============================================================
        ctx.reportProgress?.('gap_trung', 0.55);

        // Đồng loạt hoặc so le di chuyển các càng đến phía trên người trúng
        soundEffects.playClawMove();
        await Promise.all(
          claws.map((claw, idx) => {
            const victim = batch[idx];
            const targetX = victim ? victim.x : screenWidth * 0.5;
            const startX = claw.carriageX;

            return animateTimeline(750 + idx * 80, (t, dt) => {
              claw.carriageX = startX + (targetX - startX) * t;
              claw.clawX = claw.carriageX;
              claw.addImpulse((Math.random() - 0.5) * 0.05);
              claw.updatePhysics(dt);
              claw.updateClawPose();
            });
          })
        );

        // Mở rộng càng chuẩn bị hạ
        for (const claw of claws) {
          claw.openRatio = 0.95;
          claw.updateClawPose();
        }
        await new Promise((r) => setTimeout(r, 250));

        // Hạ các càng xuống kẹp mục tiêu
        soundEffects.playClawDrop();
        await Promise.all(
          claws.map((claw, idx) => {
            const startY = claw.clawY;
            const targetY = groundY + 12;

            return animateTimeline(500 + idx * 60, (t, dt) => {
              claw.clawY = startY + (targetY - startY) * (t * t);
              claw.updatePhysics(dt);
              claw.updateClawPose();
            });
          })
        );

        // Kẹp dính mục tiêu (Claw Grab impact)
        soundEffects.playClawGrab();
        worldScene.shake(250, 3); // Rung nhẹ camera hoạt hình

        for (let i = 0; i < claws.length; i++) {
          const claw = claws[i]!;
          const victim = batch[i];
          if (victim) {
            claw.attach(victim);
            victim.setStrugglingFloating(true);
            if (victim.bubble) {
              victim.bubble.setPanicText('Cứu tuiii!', true);
            }
            gagManager.triggerClawGag(victim, gagEnabled);
          }
        }

        // Kéo các nạn nhân bị kẹp lên cao lơ lửng giữa trời
        await Promise.all(
          claws.map((claw, idx) => {
            const startY = claw.clawY;
            const liftY = groundY - 170;

            return animateTimeline(700 + idx * 50, (t, dt) => {
              claw.clawY = startY + (liftY - startY) * (1 - Math.pow(1 - t, 2));
              claw.addImpulse((Math.random() - 0.5) * 0.04);
              claw.updatePhysics(dt);
              claw.updateClawPose();
              enclosure.update(dt);
              gagManager.update(dt, groundY);
            });
          })
        );

        // ==============================================================
        // GIAI ĐOẠN 3: VẬN CHUYỂN VỀ ỐNG XẢ GIẢI THƯỞNG (PRIZE CHUTE)
        // ==============================================================
        ctx.reportProgress?.('tha_ong_qua', 0.8);

        // Di chuyển xe đẩy về phía trên miệng phễu của ống trả giải ở góc trái
        soundEffects.playClawMove();
        await Promise.all(
          claws.map((claw, idx) => {
            const startCarriageX = claw.carriageX;
            // Xếp so le nhẹ trên miệng phễu
            const targetX = enclosure.chuteX + (idx - claws.length / 2) * 18;

            return animateTimeline(850 + idx * 80, (t, dt) => {
              claw.carriageX = startCarriageX + (targetX - startCarriageX) * t;
              claw.clawX = claw.carriageX;
              claw.updatePhysics(dt);
              claw.updateClawPose();
              enclosure.update(dt);
              gagManager.update(dt, groundY);
            });
          })
        );

        // Nhả từng người rơi vào trong lòng phễu ống quà
        soundEffects.playPrizeDrop();
        for (const claw of claws) {
          const victim = claw.release();
          if (victim) {
            // Rơi xuống phễu và ẩn đi
            const startY = victim.y;
            const dropY = enclosure.chuteTopY + 45;
            await animateTimeline(300, (t, _dt) => {
              victim.y = startY + (dropY - startY) * (t * t);
              victim.root.alpha = 1 - t * 0.8;
            });
            victim.root.visible = false;
            if (victim.bubble) {
              victim.bubble.setVisible(false);
            }
          }
        }

        // ==============================================================
        // GIAI ĐOẠN 4: REVEAL QUẢ CẦU CAPSULE BUNG NẮP
        // ==============================================================
        ctx.reportProgress?.('mo_capsule', 0.95);

        // Xuất hiện quả cầu capsule tại khay lấy quà bên dưới
        const capsule = new PrizeCapsuleActor();
        capsule.x = enclosure.chuteX;
        capsule.y = enclosure.chuteBottomY - 10;
        capsule.scale.set(0.2, 0.2);
        worldScene.ufoLayer.addChild(capsule);

        // Quả cầu nảy tưng ra khỏi khay
        await animateTimeline(450, (t) => {
          capsule.scale.set(0.2 + t * 0.8, 0.2 + t * 0.8);
          // Đường cong nảy lên rồi hạ xuống
          const bounce = Math.sin(t * Math.PI) * 24;
          capsule.y = enclosure.chuteBottomY - 10 - bounce;
        });

        // Bung mở nắp quả cầu kèm âm thanh ting arcade
        soundEffects.playCapsuleOpen();
        await animateTimeline(500, (t, dt) => {
          capsule.setOpen(t);
          enclosure.update(dt);
        });

        // Dọn dẹp các càng gắp của đợt này
        for (const claw of claws) {
          claw.destroy();
        }
      }
    } finally {
      // Dọn dẹp sạch sẽ sau khi hoàn tất lượt bốc
      gagManager.destroy();
      enclosure.destroy();
    }
  },
};
