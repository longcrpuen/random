import { Graphics } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { AuraDogActor, DEFAULT_HEADWEAR_TYPE } from './aura-dog-actor';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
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
  'Cụ ơi đừng bắt con!',
  'Tiên ông Cụ Chó hiển linh!',
];

export const AURA_DOG_VICTIM_QUIPS = [
  'Ủa tới lượt con hả cụ?!',
  'Con xin đầu hàng!',
  'Hào quang chiếu tới tui rồi!',
  'Bái phục bái phục cụ!',
  'Bay bổng thanh tịnh quá!',
  'Con vào bao cụ đây!',
  'Cụ móc cổ áo con êm ru!',
  'Á á lơ lửng rồi!',
];

/**
 * Chế độ bốc thăm Cụ Chó (Aura Dog Mode) — Phase 3c
 * - Thiết kế vector 100% nguyên bản chuẩn phong cách app
 * - Cụ Chó cao khoảng 40-50% chiều cao màn hình, aura tỏa rộng tương ứng
 * - Phụ kiện: Nón lá Việt Nam tinh xảo + gậy trúc hồ lô vàng
 * - Bao tải nằm SAU LƯNG (layer sau thân, bám vào lưng, không đè lên mặt hay thân)
 * - Cơ chế bắt: Cụ Chó túm người (móc cổ áo, nhấc bổng vùng vẫy) -> vung ra sau bỏ vào bao -> bao phồng rung nhẹ
 * - Kéo dây rút bao: Miệng bao và dây rút thu lại khớp nhau từng frame (không tween rời)
 * - Đồng bộ toàn diện qua ChoreoTimeline, SFX qua audio API (dog_aura, dog_tap, sack_pull, result_pop)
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
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => !s.isFiller && chosenIds.has(s.id));
    const bystanders = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // 1. Lớp phủ huyền bí (Mystic Vignette Overlay)
    const vignetteG = new Graphics();
    vignetteG.rect(0, 0, screenWidth, screenHeight).fill({ color: 0x1d0f28, alpha: 0.65 });
    vignetteG.alpha = 0;
    worldScene.ufoLayer.addChild(vignetteG);

    // 2. Diễn viên Cụ Chó phóng to đạt 40-50% chiều cao màn hình
    const dogActor = new AuraDogActor(DEFAULT_HEADWEAR_TYPE);
    const targetDogHeight = Math.round(screenHeight * 0.45);
    dogActor.setTargetHeight(targetDogHeight);
    worldScene.ufoLayer.addChild(dogActor);

    // 3. Đồ họa vệt sáng hào quang dẫn đường (Vortex trail)
    const vortexBeamG = new Graphics();
    worldScene.ufoLayer.addChild(vortexBeamG);

    // Lưu lại vị trí ban đầu của các nạn nhân
    const originalPositions = new Map<string, { x: number; y: number }>();
    chosenSprites.forEach((s) => {
      originalPositions.set(s.id, { x: s.root.position.x, y: s.root.position.y });
    });

    const timeline = new ChoreoTimeline();
    let totalTime = 0;

    try {
      // ========================================================
      // GIAI ĐOẠN 1: CẢNH TỐI MỜ & CỤ CHÓ GIÁNG THẾ VỚI AURA (~1.6s)
      // ========================================================
      const dur1 = 1.6 * dramaFactor;
      timeline.addLabel('phase_1_arrive', 0);

      timeline.addCue('phase_1_arrive', {
        label: 'dog_arrive_cue',
        sfx: 'dog_aura',
        visual: () => {
          ctx.reportProgress?.('cu_xuat_hien', 0.15);

          // Đám đông ngơ ngác trầm trồ bái vọng Cụ
          bystanders.forEach((sprite, idx) => {
            const quip = AURA_DOG_CROWD_QUIPS[(idx + ctx.round) % AURA_DOG_CROWD_QUIPS.length]!;
            sprite.bubble?.setPanicText(quip, true);
            sprite.bubble?.setVisible(true);
          });
        },
      });

      const startDogX = -targetDogHeight;
      const targetDogX = Math.min(screenWidth * 0.28, 280);
      const targetDogY = groundY - 50;

      timeline.addTween({
        start: 'phase_1_arrive',
        duration: dur1,
        ease: ChoreoEase.easeOutCubic,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;

          // Cảnh mờ tối dần
          vignetteG.alpha = Math.min(0.68, t * 0.68);

          // Cụ Chó lướt vào lơ lửng bồng bềnh
          dogActor.x = startDogX + (targetDogX - startDogX) * t;
          dogActor.y = targetDogY;

          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);
        },
      });

      // ========================================================
      // GIAI ĐOẠN 2: CHU KỲ TÚM - NHẤC - BỎ VÀO BAO TỪNG NGƯỜI MỘT (N >= 1)
      // ========================================================
      const victimCount = chosenSprites.length;
      let cumulativeTime = dur1;

      // Tính toán nhịp điệu thích ứng theo số người
      const perHookDur = (victimCount === 1 ? 0.42 : Math.max(0.18, 0.45 / Math.pow(victimCount, 0.35))) * dramaFactor;
      const perLiftDur = (victimCount === 1 ? 0.48 : Math.max(0.20, 0.50 / Math.pow(victimCount, 0.35))) * dramaFactor;
      const perSwingDur = (victimCount === 1 ? 0.46 : Math.max(0.18, 0.48 / Math.pow(victimCount, 0.35))) * dramaFactor;

      for (let i = 0; i < victimCount; i++) {
        const victimSprite = chosenSprites[i]!;
        const victimX = victimSprite.root.position.x;
        const victimY = victimSprite.root.position.y;

        const hookLabel = `hook_${i}`;
        const liftLabel = `lift_${i}`;
        const swingLabel = `swing_${i}`;
        const absorbLabel = `absorb_${i}`;

        // 1. TÚM LẤY: Cụ Chó quay người, vươn gậy/tay móc lấy cổ áo
        timeline.addLabel(hookLabel, cumulativeTime);

        timeline.addCue(hookLabel, {
          label: `cue_hook_${i}`,
          sfx: 'dog_tap',
          visual: () => {
            // Hướng mặt về phía nạn nhân
            const dir = victimX > dogActor.x ? 1 : -1;
            dogActor.dogBodyContainer.scale.x = dir;

            // Nạn nhân hoảng hốt
            const quip = AURA_DOG_VICTIM_QUIPS[(i + ctx.round) % AURA_DOG_VICTIM_QUIPS.length]!;
            victimSprite.bubble?.setPanicText(quip, true);
            victimSprite.bubble?.setVisible(true);

            // Sóng chấn động lan tỏa
            dogActor.triggerStaffTapWave(0.5);
          },
        });

        timeline.addTween({
          start: hookLabel,
          duration: perHookDur,
          ease: ChoreoEase.easeOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);
            dogActor.setHookPose(t);

            // Cụ gõ nhẹ đầu gậy
            dogActor.staffAngle = -0.32 * Math.sin(t * Math.PI);
          },
        });

        cumulativeTime += perHookDur;

        // 2. NHẤC BỔNG: Nạn nhân bị nhấc lên khỏi mặt đất, chân tay vùng vẫy
        timeline.addLabel(liftLabel, cumulativeTime);

        timeline.addCue(liftLabel, {
          visual: () => {
            victimSprite.setStrugglingFloating(true);
          },
        });

        timeline.addTween({
          start: liftLabel,
          duration: perLiftDur,
          ease: ChoreoEase.easeOutBack,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            // Nhấc bổng nạn nhân lên không trung
            const liftDist = Math.sin(t * Math.PI * 0.5) * 80;
            victimSprite.root.position.y = victimY - liftDist;

            // Vùng vẫy chao đảo
            victimSprite.floatRotation = Math.sin(t * Math.PI * 4) * 0.25;

            // Vòng hào quang sáng rực quanh người bị nhấc
            vortexBeamG.clear();
            vortexBeamG
              .circle(victimX, victimY - liftDist, 38 * Math.sin(t * Math.PI))
              .fill({ color: WORLD_COLORS.butter, alpha: 0.35 })
              .stroke({ width: 2.8, color: WORLD_COLORS.mint, alpha: 0.85 });
          },
        });

        cumulativeTime += perLiftDur;

        // 3. VUNG RA SAU BỎ VÀO BAO TẢI: Quỹ đạo cong vòng qua vai vào miệng bao
        timeline.addLabel(swingLabel, cumulativeTime);

        timeline.addTween({
          start: swingLabel,
          duration: perSwingDur,
          ease: ChoreoEase.easeInOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            const sackMouth = dogActor.getSackMouthPosition();
            const startX = victimX;
            const startY = victimY - 80;

            // Đường cong parabol uốn qua đỉnh đầu cụ vào miệng bao tải sau lưng
            const currentX = startX + (sackMouth.x - startX) * t;
            const peakArcY = Math.min(startY, sackMouth.y) - 60;
            const currentY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * peakArcY + t * t * sackMouth.y;

            victimSprite.root.position.set(currentX, currentY);

            // Thu nhỏ dần khi chui vào miệng bao
            const shrink = Math.max(0.15, 1 - t * 0.85);
            victimSprite.root.scale.set(shrink, shrink);
            victimSprite.floatRotation += 0.22;

            // Vệt sáng nối từ người vào miệng bao
            vortexBeamG.clear();
            vortexBeamG
              .moveTo(sackMouth.x, sackMouth.y)
              .quadraticCurveTo((sackMouth.x + currentX) / 2, peakArcY - 20, currentX, currentY)
              .stroke({ width: 5.5 * (1 - t), color: WORLD_COLORS.butter, alpha: 0.8 });
          },
        });

        cumulativeTime += perSwingDur;

        // 4. BAO PHỒNG LÊN & RUNG NHẸ: Người biến mất, phát SFX sack_pull
        timeline.addLabel(absorbLabel, cumulativeTime);

        timeline.addCue(absorbLabel, {
          label: `cue_absorb_${i}`,
          sfx: 'sack_pull',
          visual: () => {
            vortexBeamG.clear();
            victimSprite.setStrugglingFloating(false);
            dogActor.absorbVictim(victimSprite);
            dogActor.setHookPose(0);

            if (!ctx.config.reducedEffects) {
              worldScene.shake(140, 2);
            }

            ctx.reportProgress?.('diem_danh', 0.25 + 0.45 * ((i + 1) / victimCount));
          },
        });
      }

      // ========================================================
      // GIAI ĐOẠN 3: KÉO DÂY RÚT BAO ĐỒNG BỘ TỪNG FRAME (~0.8s)
      // Dây rút và miệng bao thu lại phải khớp nhau từng frame (không tween rời)
      // ========================================================
      const dur3 = 0.8 * dramaFactor;
      timeline.addLabel('phase_3_cinch', cumulativeTime);

      timeline.addCue('phase_3_cinch', {
        label: 'cinch_cue',
        sfx: 'sack_pull',
      });

      timeline.addTween({
        start: 'phase_3_cinch',
        duration: dur3,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Cập nhật đồng bộ cả miệng bao và độ dài dây rút từng frame
          dogActor.setDrawstringCinch(t);
        },
      });

      cumulativeTime += dur3;

      // ========================================================
      // GIAI ĐOẠN 4: CỤ GẬT ĐẦU VÀ BIẾN MẤT CÙNG HÀO QUANG (~1.2s)
      // ========================================================
      const dur4 = 1.2 * dramaFactor;
      timeline.addLabel('phase_4_departure', cumulativeTime);

      timeline.addCue('phase_4_departure', {
        label: 'departure_cue',
        sfx: 'result_pop',
        visual: () => {
          ctx.reportProgress?.('hoan_tat', 0.95);
          dogActor.nodSage();

          // Đám đông reo hò bái vọng tiễn đưa
          bystanders.forEach((s) => {
            s.bubble?.setPanicText('Cụ Chó vạn tuế!', false);
          });
        },
      });

      timeline.addTween({
        start: 'phase_4_departure',
        duration: dur4,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Cụ Chó và hào quang thu nhỏ lại rồi mờ dần
          if (t > 0.3) {
            const fadeT = (t - 0.3) / 0.7;
            dogActor.alpha = 1 - fadeT;
            dogActor.scale.set((targetDogHeight / dogActor.baseDogHeight) * (1 - fadeT * 0.35));
          }

          // Cảnh sáng dần trở lại
          vignetteG.alpha = 0.68 * (1 - t);
        },
      });

      // Chạy toàn bộ chuỗi diễn hoạt đồng bộ qua ChoreoTimeline
      await timeline.play({ reducedEffects: ctx.config.reducedEffects });

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      timeline.cancel();

      // Phục hồi nguyên trạng thái của nhân vật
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

      // Dọn dẹp tài nguyên
      if (dogActor.parent) {
        dogActor.parent.removeChild(dogActor);
      }
      dogActor.destroy({ children: true });

      if (vignetteG.parent) {
        vignetteG.parent.removeChild(vignetteG);
      }
      vignetteG.destroy();

      if (vortexBeamG.parent) {
        vortexBeamG.parent.removeChild(vortexBeamG);
      }
      vortexBeamG.destroy();
    }
  },
};
