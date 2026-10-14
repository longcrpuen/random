import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { ClawActor } from './claw-actor';
import { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
import { ClawGagManager } from './gags';
import { ChoreoTimeline } from '../../core/choreo';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import {
  CLAW_PANIC_QUIPS,
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  MIN_CLAW_SEPARATION,
  type ClawPlan,
} from './state-machine';

export {
  CLAW_PANIC_QUIPS,
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  MIN_CLAW_SEPARATION,
  type ClawPlan,
};
export { ClawActor } from './claw-actor';
export { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
export { ClawGagManager } from './gags';

/**
 * Chế độ bốc thăm Máy Gắp Thú Arcade (Arcade Claw Machine)
 * Mỗi người trúng có một càng gắp riêng chạy máy trạng thái độc lập,
 * điều khiển toàn diện qua ChoreoTimeline đồng bộ âm thanh & hình ảnh.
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
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));
    const clothingGagAllowed = ctx.config.clothingGagAllowed ?? true;

    // 1. Khởi tạo Khung máy Arcade Enclosure và Gag Manager
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(screenWidth, screenHeight, groundY);
    worldScene.ufoLayer.addChild(enclosure);

    const gagManager = new ClawGagManager(worldScene.ufoLayer);

    // 2. Tìm sprite tương ứng cho từng người được chọn
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenWithSprites: { sprite: PersonSprite; person: Person }[] = [];
    for (const p of chosen) {
      const sp = allSprites.find((s) => s.person && s.person.id === p.id);
      if (sp) {
        chosenWithSprites.push({ sprite: sp, person: p });
      }
    }

    const passerbySprites = allSprites.filter(
      (s) => !chosenWithSprites.some((item) => item.sprite === s)
    );

    // 3. Phân chia đợt gắp (Batching) - Tối đa 4 càng đồng thời
    const BATCH_SIZE = 4;
    const batches: { sprite: PersonSprite; person: Person }[][] = [];
    for (let i = 0; i < chosenWithSprites.length; i += BATCH_SIZE) {
      batches.push(chosenWithSprites.slice(i, i + BATCH_SIZE));
    }

    // Nếu danh sách chosen rỗng, tạo 1 batch rỗng để diễn hoạt tối thiểu
    if (batches.length === 0) {
      batches.push([]);
    }

    try {
      for (let bIndex = 0; bIndex < batches.length; bIndex++) {
        const batch = batches[bIndex]!;
        const numClaws = Math.max(1, batch.length);

        // Tạo diễn viên càng gắp cho đợt này
        const claws: ClawActor[] = [];
        for (let i = 0; i < numClaws; i++) {
          const claw = new ClawActor();
          worldScene.ufoLayer.addChild(claw);
          claws.push(claw);
        }

        // Tạo quả cầu capsule phần thưởng
        const capsuleColors = [
          WORLD_COLORS.accentPink,
          WORLD_COLORS.mint,
          WORLD_COLORS.lavender,
          WORLD_COLORS.accentLotus,
        ];
        const capsuleColor = capsuleColors[bIndex % capsuleColors.length]!;
        const capsule = new PrizeCapsuleActor(
          capsuleColor
        );
        worldScene.ufoLayer.addChild(capsule);

        // Lập kế hoạch gắp độc lập cho từng càng
        const plans = planClawBatch(
          batch,
          enclosure.chuteX,
          screenWidth,
          ctx.config.dramaLevel
        );

        // Xây dựng ChoreoTimeline đồng bộ
        const timeline = new ChoreoTimeline();
        buildClawBatchTimeline({
          timeline,
          claws,
          plans,
          enclosure,
          capsule,
          gagManager,
          passerbySprites,
          groundY,
          clothingGagAllowed,
          onShake: (durationMs, intensity) => {
            if (!ctx.config.reducedEffects) {
              worldScene.shake(durationMs, intensity);
            }
          },
          onProgress: (step, progress) => {
            const batchProgress = (bIndex + progress) / batches.length;
            ctx.reportProgress?.(step, batchProgress);
          },
        });

        // Chạy timeline của đợt này
        await timeline.play({
          speed: ctx.config.reducedEffects ? 2.2 : 1.0,
          reducedEffects: ctx.config.reducedEffects,
        });

        // Dọn dẹp các diễn viên của đợt này
        for (const claw of claws) {
          claw.destroy();
        }
        capsule.destroy();
      }

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // Dọn dẹp triệt để các đối tượng đồ họa
      gagManager.destroy();
      enclosure.destroy();
      worldScene.ufoLayer.removeChildren();

      // Phục hồi lại diện mạo ban đầu của người qua đường
      passerbySprites.forEach((sprite) => {
        if (sprite.bubble && sprite.alive) {
          sprite.bubble.restoreName();
        }
      });
    }
  },
};
