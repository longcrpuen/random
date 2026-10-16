import type { PickMode, PickModeContext } from '../types';
import type { Person, ClawSpeedSetting } from '../../core/types';
import { worldScene, backdrop } from '../../world/scene';
import { actors } from '../../world/actors';
import { speech } from '../../world/speech';
import { camera } from '../../world/camera';
import type { ActorScaleSetting } from '../../world/stage';
import { store } from '../../core/store';
import { ClawActor } from './claw-actor';
import { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
import { ClawGagManager } from './gags';
import { ChoreoTimeline, choreo } from '../../core/choreo';
import { WORLD_COLORS } from '../../world/types';
import { PersonSprite } from '../../world/person-sprite';
import {
  CLAW_PANIC_QUIPS,
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  MIN_CLAW_SEPARATION,
  CLAW_SPEED_FACTORS,
  getClawSpeedFactor,
  type ClawPlan,
} from './state-machine';

export {
  CLAW_PANIC_QUIPS,
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  MIN_CLAW_SEPARATION,
  CLAW_SPEED_FACTORS,
  getClawSpeedFactor,
  type ClawPlan,
};
export { ClawActor } from './claw-actor';
export { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
export { ClawGagManager } from './gags';

// Quản lý biến trạng thái đang chạy phục vụ abort() khẩn cấp
let activeTimeline: ChoreoTimeline | null = null;
let activeGagManager: ClawGagManager | null = null;
let activeEnclosure: ArcadeEnclosure | null = null;
let activeClaws: ClawActor[] = [];
let activeCapsule: PrizeCapsuleActor | null = null;
let isAborted = false;

/**
 * Chế độ bốc thăm Máy Gắp Thú Arcade (Arcade Claw Machine) — Phase 3f
 * Mỗi người trúng có một càng gắp riêng chạy máy trạng thái độc lập:
 * - Điều chỉnh tốc độ theo clawSpeed ('cham' 0.6x mặc định, 'vua' 0.85, 'nhanh' 1.1)
 * - Tự động co giãn kích thước càng theo actorScale ('vua' 1.0, 'lon' 1.35, 'rat_lon' 1.7)
 * - Khóa chặt tư thế pose 'dangle' (hai chân đung đưa, kẹp sau gáy/lưng)
 * - Camera focus nhẹ vào người trúng
 * - Bọc các bước hoạt cảnh bằng choreo.step(name, { maxMs, onTimeout })
 * - Hỗ trợ abort(reason) dọn dẹp khẩn cấp an toàn
 */
export const clawMode: PickMode = {
  id: 'claw',
  name: 'Máy Gắp Thú',
  description:
    'Khung cảnh biến thành máy gắp thú arcade, càng kim loại lắc lư rình mồi, gắp hụt gay cấn rồi chốt hạ nhấc bổng vào ống quà',
  weight: 5,

  /**
   * Hủy bỏ an toàn khẩn cấp khi timeout hoặc người dùng dừng giữa chừng
   */
  abort(_reason?: string): void {
    void _reason;
    isAborted = true;
    if (activeTimeline) {
      activeTimeline.stop();
      activeTimeline = null;
    }
    for (const claw of activeClaws) {
      claw.release();
      claw.destroy();
    }
    activeClaws = [];
    if (activeCapsule) {
      activeCapsule.destroy();
      activeCapsule = null;
    }
    if (activeEnclosure) {
      activeEnclosure.destroy();
      activeEnclosure = null;
    }
    if (activeGagManager) {
      activeGagManager.destroy();
      activeGagManager = null;
    }
    if (worldScene.ufoLayer) {
      worldScene.ufoLayer.removeChildren();
    }
    speech.clearByOwner('claw');
    backdrop.resetAllEffects();
    actors.resetAll();
    camera.reset(0.2);
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    isAborted = false;
    const app = worldScene.getApp();

    // 1. Đọc cấu hình clawSpeed, actorScale, cameraFocus từ ctx.config hoặc store
    const storeCfg = store.getState()?.config;
    const clawSpeed = (ctx.config.clawSpeed ?? storeCfg?.clawSpeed ?? 'cham') as ClawSpeedSetting;
    const actorScale = (ctx.config.actorScale ?? storeCfg?.actorScale ?? 'lon') as ActorScaleSetting;
    const cameraFocus = ctx.config.cameraFocus !== false && storeCfg?.cameraFocus !== false;

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      backdrop.setEffect('flicker', { intensity: 0.8 });
      backdrop.setEffect('tint', { color: 0xffb7b2, intensity: 0.65 });
      backdrop.setEffect('lightRays', { intensity: 0.7, color: 0xffe082 });
      try {
        ctx.reportProgress?.('intro', 0.2);
        if (chosen.length > 0) {
          actors.applyEffectToAll('panic', { intensity: 0.8 });
          speech.say(chosen[0]!.id, 'Cứu tuiii!', { owner: 'claw', ttl: 2000 });
        }
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('action', 0.5);
        backdrop.setEffect('shake', { intensity: 0.4, duration: 0.2 });
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('outro', 0.85);
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('hoan_tat', 1.0);
      } finally {
        speech.clearByOwner('claw');
        backdrop.resetAllEffects();
        actors.resetAll();
      }
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));
    const clothingGagAllowed = ctx.config.clothingGagAllowed ?? true;

    // Kích hoạt hiệu ứng nền chuẩn theo Phase 3e:
    // - flicker ánh sáng chập chờn như phòng máy arcade
    // - tint hồng neon dịu
    // - lightRays tia sáng từ trên rọi xuống
    backdrop.setEffect('flicker', { intensity: 0.8 });
    backdrop.setEffect('tint', { color: 0xffb7b2, intensity: 0.65 });
    backdrop.setEffect('lightRays', { intensity: 0.7, color: 0xffe082 });

    // 2. Khởi tạo Khung máy Arcade Enclosure và Gag Manager
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(screenWidth, screenHeight, groundY);
    worldScene.ufoLayer.addChild(enclosure);
    activeEnclosure = enclosure;

    const gagManager = new ClawGagManager(worldScene.ufoLayer);
    activeGagManager = gagManager;

    // 3. Tìm hoặc ánh xạ sprite tương ứng cho từng người được chọn (hỗ trợ đầy đủ N = 1, 2, 3, 5, 15)
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenWithSprites: { sprite: PersonSprite; person: Person }[] = [];
    for (const p of chosen) {
      let sp = allSprites.find((s) => s.id === p.id || (s.person && s.person.id === p.id));
      if (!sp) {
        const actor = actors.get(p.id);
        if (actor && 'built' in actor) {
          sp = actor as PersonSprite;
        }
      }
      if (!sp) {
        // Fallback tạo sprite nếu chưa có trong crowdManager
        sp = new PersonSprite(p, false, 0, screenWidth);
        worldScene.crowdManager.sprites.push(sp);
        worldScene.crowdManager.charactersContainer.addChild(sp.root);
        actors.register(sp);
      }
      chosenWithSprites.push({ sprite: sp, person: p });
    }

    const passerbySprites = allSprites.filter(
      (s) => !chosenWithSprites.some((item) => item.sprite === s)
    );

    // 4. Phân chia đợt gắp (Batching) - Tối đa 4 càng đồng thời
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
        if (isAborted) break;

        const batch = batches[bIndex]!;
        const numClaws = Math.max(1, batch.length);

        // Tạo diễn viên càng gắp cho đợt này
        const claws: ClawActor[] = [];
        for (let i = 0; i < numClaws; i++) {
          const claw = new ClawActor();
          claw.groundY = groundY;
          claw.setActorScale(actorScale);
          worldScene.ufoLayer.addChild(claw);
          claws.push(claw);
        }
        activeClaws = claws;

        // Tạo quả cầu capsule phần thưởng
        const capsuleColors = [
          WORLD_COLORS.accentPink,
          WORLD_COLORS.mint,
          WORLD_COLORS.lavender,
          WORLD_COLORS.accentLotus,
        ];
        const capsuleColor = capsuleColors[bIndex % capsuleColors.length]!;
        const capsule = new PrizeCapsuleActor(capsuleColor);
        worldScene.ufoLayer.addChild(capsule);
        activeCapsule = capsule;

        // Lập kế hoạch gắp độc lập cho từng càng
        const plans = planClawBatch(
          batch,
          enclosure.chuteX,
          screenWidth,
          ctx.config.dramaLevel
        );

        // Xây dựng ChoreoTimeline đồng bộ
        const timeline = new ChoreoTimeline();
        activeTimeline = timeline;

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
          clawSpeed,
          actorScale,
          cameraFocus,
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

        // Bọc bước diễn hoạt bằng choreo.step chống treo
        const stepName = `claw_batch_${bIndex + 1}_of_${batches.length}`;
        const maxStepMs = Math.round(
          (timeline.totalDuration * 1000 + 2000) / (ctx.config.reducedEffects ? 2.0 : 1.0)
        );

        await choreo.step(
          stepName,
          {
            maxMs: maxStepMs,
            onTimeout: (sName) => {
              console.warn(`[clawMode] Bước "${sName}" vượt quá ngân sách ${maxStepMs}ms, tiếp tục an toàn.`);
              timeline.stop();
            },
          },
          async () => {
            if (isAborted) return;
            await timeline.play({
              speed: ctx.config.reducedEffects ? 2.2 : 1.0,
              reducedEffects: ctx.config.reducedEffects,
            });
          }
        );

        // Dọn dẹp các diễn viên của đợt này
        for (const claw of claws) {
          claw.destroy();
        }
        capsule.destroy();
        activeClaws = [];
        activeCapsule = null;
        activeTimeline = null;
      }

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // 1. Trả camera về toàn cảnh ban đầu
      try {
        await camera.reset(0.4);
      } catch {
        // an toàn trong môi trường mock test
      }

      // 2. Dọn dẹp triệt để các đối tượng đồ họa
      gagManager.destroy();
      enclosure.destroy();
      worldScene.ufoLayer.removeChildren();
      activeGagManager = null;
      activeEnclosure = null;
      activeClaws = [];
      activeCapsule = null;
      activeTimeline = null;

      // 3. Dọn sạch toàn bộ thoại của owner 'claw' theo Hợp đồng Speech API
      speech.clearByOwner('claw');

      // 4. Phục hồi sạch sẽ toàn bộ hiệu ứng nền
      backdrop.resetAllEffects();

      // 5. Khôi phục toàn bộ diễn viên trong scene
      actors.resetAll();
    }
  },
};
