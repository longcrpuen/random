import { Graphics } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { worldScene, actors, speech, backdrop } from '../../world/scene';
import {
  AuraDogActor,
  DEFAULT_HEADWEAR_TYPE,
  getPersonCollarPosition,
} from './aura-dog-actor';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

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
  'Con vào giỏ cụ đây!',
  'Cụ móc cổ áo con êm ru!',
  'Á á thòng lọng giật rồi!',
];

export interface AuraDogModePlugin extends PickMode {
  lastCapturedIds: string[];
  lastCapturedPersons: Person[];
}

/**
 * Chế độ bốc thăm Cụ Chó (Aura Dog Mode) — Phase 3d
 * - KHÓA MỤC TIÊU THEO ID: Cụ Chó lần lượt lơ lửng tới sát từng người trong chosen, dùng gậy chỉ đúng người (người phát sáng, bubble tên đánh dấu).
 * - THÒNG LỌNG: Quăng thòng lọng từ đầu gậy, đầu dây bám chặt cổ áo theo từng frame (khoảng cách thực tế, không tween rời), người bị giật nhẹ, vùng vẫy (flail), kéo về sát Cụ.
 * - TÚM VÀ BỎ VÀO GIỎ: Cụ túm cổ áo (pose dangle), nhấc bổng, quay người bỏ vào GIỎ TRE ĐEO LƯNG (gùi).
 * - GIỎ SAU LƯNG: Giỏ nằm sau lưng (layer index 0 sau thân, bám lưng, không đè mặt/thân kể cả khi Cụ quay ngang). Giỏ phồng rung mỗi lần nuốt người, thấy đầu người thò ra rồi chìm xuống; bubble tên đi theo người vào giỏ.
 * - ĐỒNG BỘ: Toàn bộ chuỗi (chỉ, quăng, kéo, túm, bỏ giỏ, đậy giỏ) qua ChoreoTimeline với nhãn chuẩn, SFX dog_aura/dog_tap/sack_pull trùng khung hình, thoại chỉ hiện khi captionsEnabled().
 * - Hỗ trợ đầy đủ nhân vật custom (bò), nam/nữ/khác, N = 1, 2, 5, 15.
 */
export const auraDogMode: AuraDogModePlugin = {
  id: 'aura-dog',
  name: 'Cụ Chó',
  description:
    'Cụ Chó đội nón lá chống gậy xuất hiện giữa hào quang thần bí, quăng thòng lọng kéo người bỏ vào giỏ tre đeo lưng',
  weight: 5,
  lastCapturedIds: [],
  lastCapturedPersons: [],

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    // 1. Kiểm tra xác nhận nhân vật mục tiêu theo ID bằng dev assertion
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }
    auraDogMode.lastCapturedIds = chosen.map((p) => p.id);
    auraDogMode.lastCapturedPersons = [...chosen];

    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn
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

    // Thu thập danh sách nhân vật: BẮT BUỘC map theo đúng thứ tự trong chosen
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites: PersonSprite[] = [];

    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
      const sprite = allSprites.find((s) => !s.isFiller && s.id === p.id);
      if (sprite) {
        chosenSprites.push(sprite);
      }
    }

    const bystanders = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Thiết lập hiệu ứng nền cảnh quan phản ứng với Aura Cụ Chó
    backdrop.setEffect('dim', { intensity: 0.45 });
    backdrop.setEffect('tint', { intensity: 0.65, color: 0xffb300 }); // Tông vàng ấm thần bí
    backdrop.setEffect('lightRays', { intensity: 0.85, color: 0xfff8e1 }); // Tia sáng thần thánh
    backdrop.setEffect('glow', { intensity: 0.95, color: 0xffe082 }); // Viền sáng rực rỡ quanh các tòa nhà
    backdrop.setEffect('wind', { intensity: 0.35 }); // Gió nhẹ làm hạt lấp lánh và cánh hoa bay

    // 1. Lớp phủ huyền bí (Mystic Vignette Overlay)
    const vignetteG = new Graphics();
    vignetteG.rect(0, 0, screenWidth, screenHeight).fill({ color: 0x1d0f28, alpha: 0.55 });
    vignetteG.alpha = 0;
    worldScene.ufoLayer.addChild(vignetteG);

    // 2. Đồ họa vệt sáng hào quang và vòng khóa mục tiêu
    const vortexBeamG = new Graphics();
    worldScene.ufoLayer.addChild(vortexBeamG);

    // 3. Đồ họa THÒNG LỌNG quăng từ gậy trúc
    const lassoG = new Graphics();
    worldScene.ufoLayer.addChild(lassoG);

    // 4. Diễn viên Cụ Chó phóng to đạt 40-50% chiều cao màn hình
    const dogActor = new AuraDogActor(DEFAULT_HEADWEAR_TYPE);
    const targetDogHeight = Math.round(screenHeight * 0.45);
    dogActor.setTargetHeight(targetDogHeight);
    worldScene.ufoLayer.addChild(dogActor);

    // Lưu lại vị trí ban đầu của các nạn nhân
    const originalPositions = new Map<string, { x: number; y: number }>();
    chosenSprites.forEach((s) => {
      originalPositions.set(s.id, { x: s.root.position.x, y: s.root.position.y });
    });

    const timeline = new ChoreoTimeline();
    let totalTime = 0;

    try {
      // ========================================================
      // GIAI ĐOẠN 1: CẢNH TỐI MỜ & CỤ CHÓ GIÁNG THẾ VỚI AURA
      // ========================================================
      const dur1 = (chosenSprites.length <= 2 ? 1.3 : 0.95) * dramaFactor;
      timeline.addLabel('arrive', 0);

      timeline.addCue('arrive', {
        label: 'dog_arrive_cue',
        sfx: 'dog_aura',
        visual: () => {
          ctx.reportProgress?.('cu_xuat_hien', 0.15);

          // 1. Tác động lên toàn bộ diễn viên trong Actor Registry:
          // Aura của Cụ làm NPC, thú, props lơ lửng / phát sáng nhẹ / đứng sững
          actors.applyEffectToAll('highlight', { intensity: 0.75, color: 0xffe082 });
          actors.applyEffectToKind('npc', 'lift', { intensity: 0.35, direction: 1 });
          actors.applyEffectToKind('creature', 'freeze', { intensity: 1.0 });
          actors.applyEffectToKind('prop', 'freeze', { intensity: 1.0 });

          // 2. Đám đông ngơ ngác trầm trồ bái vọng Cụ qua Speech API
          if (captionsEnabled(ctx.config)) {
            bystanders.slice(0, 3).forEach((sprite, idx) => {
              const quip = AURA_DOG_CROWD_QUIPS[(idx + ctx.round) % AURA_DOG_CROWD_QUIPS.length]!;
              speech.say(sprite.id, quip, { owner: 'aura-dog', ttl: 2500 });
            });
          }
        },
      });

      const startDogX = -targetDogHeight;
      const initialDogX = Math.min(screenWidth * 0.25, 260);
      const initialDogY = groundY - 50;

      timeline.addTween({
        start: 'arrive',
        duration: dur1,
        ease: ChoreoEase.easeOutCubic,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;

          // Cảnh mờ tối dần
          vignetteG.alpha = Math.min(0.55, t * 0.55);

          // Cụ Chó lướt vào lơ lửng bồng bềnh
          dogActor.x = startDogX + (initialDogX - startDogX) * t;
          dogActor.y = initialDogY;

          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);
        },
      });

      // ========================================================
      // GIAI ĐOẠN 2: CHU KỲ TỪNG NGƯỜI (N >= 1):
      // CHỈ MỤC TIÊU -> QUĂNG THÒNG LỌNG -> KÉO VỀ SÁT CỤ -> TÚM CỔ ÁO -> BỎ VÀO GIỎ
      // ========================================================
      const victimCount = chosenSprites.length;
      let cumulativeTime = dur1;

      // Tính toán nhịp điệu thích ứng theo số lượng người bốc (N = 1, 2, 5, 15)
      const speedScale = 1 / Math.pow(Math.max(1, victimCount), 0.38);
      const durFloat = (victimCount === 1 ? 0.45 : Math.max(0.12, 0.40 * speedScale)) * dramaFactor;
      const durPoint = (victimCount === 1 ? 0.35 : Math.max(0.10, 0.30 * speedScale)) * dramaFactor;
      const durLasso = (victimCount === 1 ? 0.38 : Math.max(0.10, 0.32 * speedScale)) * dramaFactor;
      const durPull = (victimCount === 1 ? 0.42 : Math.max(0.12, 0.36 * speedScale)) * dramaFactor;
      const durGrab = (victimCount === 1 ? 0.28 : Math.max(0.08, 0.24 * speedScale)) * dramaFactor;
      const durBasket = (victimCount === 1 ? 0.45 : Math.max(0.14, 0.38 * speedScale)) * dramaFactor;

      let prevDogX = initialDogX;
      let prevDogY = initialDogY;

      for (let i = 0; i < victimCount; i++) {
        const victimSprite = chosenSprites[i]!;
        const victimOrig = originalPositions.get(victimSprite.id) || {
          x: victimSprite.root.position.x,
          y: victimSprite.root.position.y,
        };

        // Xác định vị trí Cụ Chó lơ lửng tiếp cận gần người đó
        const isRightSide = victimOrig.x >= screenWidth * 0.5;
        const targetDir = isRightSide ? 1 : -1; // Cụ quay mặt về phía nạn nhân
        const targetDogX = isRightSide
          ? Math.max(90, victimOrig.x - 145)
          : Math.min(screenWidth - 90, victimOrig.x + 145);
        const targetDogY = Math.max(groundY - 75, victimOrig.y - 45);

        const pointLabel = `point_${i}`;
        const lassoLabel = `lasso_${i}`;
        const pullLabel = `pull_${i}`;
        const grabLabel = `grab_${i}`;
        const basketLabel = `basket_${i}`;

        const moveFromX = prevDogX;
        const moveFromY = prevDogY;

        // ----------------------------------------------------
        // 2.1. LƠ LỬNG TỚI SÁT VÀ CHỈ GẬY KHÓA MỤC TIÊU THEO ID
        // ----------------------------------------------------
        timeline.addLabel(pointLabel, cumulativeTime);

        timeline.addCue(pointLabel, {
          label: `cue_point_${i}`,
          sfx: 'dog_tap',
          visual: () => {
            // Dev assertion xác nhận đúng người trong chosen
            assertTargetIsChosen(victimSprite.id, chosen);

            // Quay mặt về phía nạn nhân
            dogActor.dogBodyContainer.scale.x = targetDir;

            // Người phát sáng, NameBubble đánh dấu đúng người này qua Speech API
            if (captionsEnabled(ctx.config)) {
              const line =
                getPanicLine('dog', ctx.config) ||
                AURA_DOG_VICTIM_QUIPS[(i + ctx.round) % AURA_DOG_VICTIM_QUIPS.length]!;
              const victimTtl = Math.max(
                2000,
                Math.round((totalPointDur + durLasso + durPull + durGrab + durBasket) * 1000)
              );
              speech.say(victimSprite.id, line, { owner: 'aura-dog', ttl: victimTtl });
            } else {
              victimSprite.bubble?.restoreName();
              victimSprite.bubble?.setHighlighted(true);
            }

            // Sóng chấn động lan tỏa từ đầu gậy
            dogActor.triggerStaffTapWave(0.5);
          },
        });

        const totalPointDur = durFloat + durPoint;
        timeline.addTween({
          start: pointLabel,
          duration: totalPointDur,
          ease: ChoreoEase.easeInOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;

            // Cụ Chó lướt tới sát người được chọn
            dogActor.x = moveFromX + (targetDogX - moveFromX) * t;
            dogActor.y = moveFromY + (targetDogY - moveFromY) * t;

            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            // Cụ chỉ gậy vào đúng người
            dogActor.staffAngle = -0.32 * Math.sin(t * Math.PI);

            // Vòng hào quang phát sáng quanh người được chỉ
            vortexBeamG.clear();
            const pulse = 28 + Math.sin(t * Math.PI * 3) * 6;
            vortexBeamG
              .circle(victimOrig.x, victimOrig.y - 12, pulse)
              .fill({ color: WORLD_COLORS.butter, alpha: 0.28 })
              .stroke({ width: 2.8, color: WORLD_COLORS.mint, alpha: 0.85 });
          },
        });

        cumulativeTime += totalPointDur;
        prevDogX = targetDogX;
        prevDogY = targetDogY;

        // ----------------------------------------------------
        // 2.2. QUĂNG THÒNG LỌNG TỪ ĐẦU GẬY MÓC ĐÚNG CỔ ÁO
        // ----------------------------------------------------
        timeline.addLabel(lassoLabel, cumulativeTime);

        timeline.addTween({
          start: lassoLabel,
          duration: durLasso,
          ease: ChoreoEase.easeOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            const tip = dogActor.getStaffTipPosition();
            const collar = getPersonCollarPosition(victimSprite);

            // Đầu thòng lọng bay từ đầu gậy tới điểm cổ áo của người
            const curLassoX = tip.x + (collar.x - tip.x) * t;
            const curLassoY = tip.y + (collar.y - tip.y) * t;

            // Vẽ dây thòng lọng động bám thực tế từng frame
            lassoG.clear();
            const midX = (tip.x + curLassoX) / 2;
            const midY = (tip.y + curLassoY) / 2 - 20 * Math.sin(t * Math.PI);

            lassoG
              .moveTo(tip.x, tip.y)
              .quadraticCurveTo(midX, midY, curLassoX, curLassoY)
              .stroke({ width: 2.6, color: WORLD_COLORS.butter });

            // Vòng thòng lọng mở rộng dần khi tiếp cận cổ áo
            const loopRadius = 6 + t * 6;
            lassoG
              .ellipse(curLassoX, curLassoY, loopRadius, loopRadius * 0.65)
              .stroke({ width: 2.4, color: WORLD_COLORS.butter });
          },
        });

        cumulativeTime += durLasso;

        const lassoLockLabel = `lasso_lock_${i}`;
        timeline.addLabel(lassoLockLabel, cumulativeTime);
        timeline.addCue(lassoLockLabel, {
          label: `cue_lasso_lock_${i}`,
          sfx: 'dog_tap',
          visual: () => {
            // Thòng lọng thít vào cổ áo: người bị giật nhẹ và vùng vẫy
            victimSprite.setPose('flail');
            victimSprite.root.position.y = victimOrig.y - 6;
          },
        });

        // ----------------------------------------------------
        // 2.3. DÂY KÉO NGƯỜI VỀ SÁT CỤ CHÓ (BÁM TỪNG FRAME, KHÔNG TWEEN RỜI)
        // ----------------------------------------------------
        timeline.addLabel(pullLabel, cumulativeTime);

        const grabNearX = targetDogX + targetDir * 65;
        const grabNearY = targetDogY - 10;

        timeline.addCue(pullLabel, {
          label: `cue_pull_${i}`,
          sfx: 'sack_pull',
        });

        timeline.addTween({
          start: pullLabel,
          duration: durPull,
          ease: ChoreoEase.easeInOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            // Tọa độ người bị kéo từ vị trí gốc về sát Cụ
            const curVictimX = victimOrig.x + (grabNearX - victimOrig.x) * t;
            const curVictimY = victimOrig.y - 6 + (grabNearY - (victimOrig.y - 6)) * t;

            victimSprite.root.position.set(curVictimX, curVictimY);
            victimSprite.x = curVictimX;
            victimSprite.y = curVictimY;
            victimSprite.bubble?.updatePosition(
              curVictimX,
              curVictimY,
              0,
              victimSprite.root.scale.x,
              -52 * victimSprite.root.scale.y
            );

            // Tính toán tọa độ thực tế mỗi frame: đầu gậy và điểm cổ áo
            const tip = dogActor.getStaffTipPosition();
            const collar = getPersonCollarPosition(victimSprite);

            // Dây kéo căng bám chặt vào cổ áo người
            lassoG.clear();
            const midX = (tip.x + collar.x) / 2;
            const midY = (tip.y + collar.y) / 2 - 10 * (1 - t);

            lassoG
              .moveTo(tip.x, tip.y)
              .quadraticCurveTo(midX, midY, collar.x, collar.y)
              .stroke({ width: 2.8, color: WORLD_COLORS.butter });

            // Vòng thòng lọng thít chặt quanh cổ áo
            lassoG
              .ellipse(collar.x, collar.y, 8, 5)
              .stroke({ width: 2.6, color: WORLD_COLORS.butter });

            // Hào quang dẫn đường bám theo người
            vortexBeamG.clear();
            vortexBeamG
              .circle(collar.x, collar.y, 24)
              .fill({ color: WORLD_COLORS.butter, alpha: 0.25 })
              .stroke({ width: 2.0, color: WORLD_COLORS.mint, alpha: 0.8 });
          },
        });

        cumulativeTime += durPull;

        // ----------------------------------------------------
        // 2.4. TÚM CỔ ÁO (POSE DANGLE) VÀ NHẤC BỔNG
        // ----------------------------------------------------
        timeline.addLabel(grabLabel, cumulativeTime);

        timeline.addCue(grabLabel, {
          visual: () => {
            lassoG.clear();
            // Đổi tư thế: pose dangle (thả lỏng chân tay đung đưa khi bị túm nhấc bổng)
            victimSprite.setPose('dangle');
          },
        });

        timeline.addTween({
          start: grabLabel,
          duration: durGrab,
          ease: ChoreoEase.easeOutBack,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            // Cụ vươn tay túm cổ áo
            dogActor.setHookPose(t);

            // Nhấc bổng người lên cao
            const liftDist = Math.sin(t * Math.PI * 0.5) * 45;
            const liftedY = grabNearY - liftDist;

            victimSprite.root.position.set(grabNearX, liftedY);
            victimSprite.x = grabNearX;
            victimSprite.y = liftedY;
            victimSprite.bubble?.updatePosition(
              grabNearX,
              liftedY,
              0,
              victimSprite.root.scale.x,
              -52 * victimSprite.root.scale.y
            );
          },
        });

        cumulativeTime += durGrab;

        // ----------------------------------------------------
        // 2.5. QUAY NGƯỜI QUĂNG RA SAU BỎ VÀO GIỎ TRE ĐEO LƯNG (GÙI)
        // Thấy đầu người thò ra rồi chìm xuống; bubble tên đi theo người vào giỏ
        // ----------------------------------------------------
        timeline.addLabel(basketLabel, cumulativeTime);

        const startSwingX = grabNearX;
        const startSwingY = grabNearY - 45;

        timeline.addTween({
          start: basketLabel,
          duration: durBasket,
          ease: ChoreoEase.easeInOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            const sackMouth = dogActor.getSackMouthPosition();

            // Đường cong parabol uốn qua đỉnh đầu cụ vào miệng giỏ tre sau lưng
            const peakArcY = Math.min(startSwingY, sackMouth.y) - 55;
            const currentX = startSwingX + (sackMouth.x - startSwingX) * t;
            const currentY =
              (1 - t) * (1 - t) * startSwingY + 2 * (1 - t) * t * peakArcY + t * t * sackMouth.y;

            if (t < 0.72) {
              // Giai đoạn 1: Bay vào miệng giỏ, thu nhỏ dần
              const shrink = Math.max(0.45, 1 - t * 0.65);
              victimSprite.root.position.set(currentX, currentY);
              victimSprite.root.scale.set(shrink, shrink);
              victimSprite.x = currentX;
              victimSprite.y = currentY;
              victimSprite.bubble?.updatePosition(
                currentX,
                currentY,
                0,
                shrink,
                -52 * shrink
              );
            } else {
              // Giai đoạn 2: Đầu người thò ra ở miệng giỏ rồi chìm dần xuống đáy giỏ
              const sinkT = (t - 0.72) / 0.28;
              const sinkY = sackMouth.y + sinkT * 26;
              const sinkScale = Math.max(0.12, 0.45 * (1 - sinkT * 0.55));

              victimSprite.root.position.set(sackMouth.x, sinkY);
              victimSprite.root.scale.set(sinkScale, sinkScale);
              victimSprite.root.alpha = Math.max(0, 1 - sinkT * 0.9);
              victimSprite.x = sackMouth.x;
              victimSprite.y = sinkY;

              // Bubble tên đi theo người chìm dần vào miệng giỏ
              victimSprite.bubble?.updatePosition(
                sackMouth.x,
                sinkY,
                0,
                sinkScale,
                -45 * sinkScale
              );
              if (sinkT > 0.8) {
                victimSprite.bubble?.setVisible(false);
              }
            }

            // Vệt sáng nối vào miệng giỏ
            vortexBeamG.clear();
            vortexBeamG
              .moveTo(sackMouth.x, sackMouth.y)
              .quadraticCurveTo((sackMouth.x + currentX) / 2, peakArcY - 15, currentX, currentY)
              .stroke({ width: 4.5 * (1 - t), color: WORLD_COLORS.butter, alpha: 0.75 });
          },
        });

        cumulativeTime += durBasket;

        const absorbLabel = `absorb_${i}`;
        timeline.addLabel(absorbLabel, cumulativeTime);
        timeline.addCue(absorbLabel, {
          label: `cue_absorb_${i}`,
          sfx: 'sack_pull',
          visual: () => {
            vortexBeamG.clear();
            // Bỏ vào giỏ: Giỏ phồng và rung mỗi lần có người
            dogActor.absorbVictim(victimSprite);
            dogActor.setHookPose(0);

            if (!ctx.config.reducedEffects) {
              worldScene.shake(120, 2);
            }

            ctx.reportProgress?.('diem_danh', 0.25 + 0.55 * ((i + 1) / victimCount));
          },
        });
      }

      // ========================================================
      // GIAI ĐOẠN 3: ĐẬY NẮP / THÍT DÂY MIỆNG GIỎ TRE KHỚP TỪNG FRAME (~0.65s)
      // ========================================================
      const dur3 = (victimCount === 1 ? 0.65 : 0.50) * dramaFactor;
      timeline.addLabel('cinch', cumulativeTime);

      timeline.addCue('cinch', {
        label: 'cinch_cue',
        sfx: 'sack_pull',
      });

      timeline.addTween({
        start: 'cinch',
        duration: dur3,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Cập nhật hoạt ảnh đậy nắp / thít dây miệng giỏ khớp từng frame
          dogActor.setDrawstringCinch(t);
        },
      });

      cumulativeTime += dur3;

      // ========================================================
      // GIAI ĐOẠN 4: CỤ GẬT ĐẦU VÀ BIẾN MẤT CÙNG HÀO QUANG (~1.0s)
      // ========================================================
      const dur4 = (victimCount === 1 ? 1.0 : 0.85) * dramaFactor;
      timeline.addLabel('departure', cumulativeTime);

      timeline.addCue('departure', {
        label: 'departure_cue',
        sfx: 'result_pop',
        visual: () => {
          ctx.reportProgress?.('hoan_tat', 0.95);
          dogActor.nodSage();

          // Đám đông reo hò tiễn đưa qua Speech API
          if (captionsEnabled(ctx.config)) {
            bystanders.slice(0, 3).forEach((s) => {
              speech.say(s.id, 'Cụ Chó vạn tuế!', { owner: 'aura-dog', ttl: 1800 });
            });
          }
        },
      });

      timeline.addTween({
        start: 'departure',
        duration: dur4,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Cụ Chó và hào quang thu nhỏ lại rồi mờ dần
          if (t > 0.25) {
            const fadeT = (t - 0.25) / 0.75;
            dogActor.alpha = 1 - fadeT;
            dogActor.scale.set((targetDogHeight / dogActor.baseDogHeight) * (1 - fadeT * 0.35));
          }

          // Cảnh sáng dần trở lại
          vignetteG.alpha = 0.55 * (1 - t);
        },
      });

      // Chạy toàn bộ chuỗi diễn hoạt đồng bộ qua ChoreoTimeline
      await timeline.play({ reducedEffects: ctx.config.reducedEffects });

      auraDogMode.lastCapturedIds = [...dogActor.capturedPersonIds];
      auraDogMode.lastCapturedPersons = [...dogActor.capturedPersons];

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      timeline.cancel();

      // 1. Phục hồi sạch toàn bộ hiệu ứng nền
      backdrop.resetAllEffects();

      // 2. Thu hồi sạch sẽ toàn bộ câu thoại của Cụ Chó (triệt tiêu rò rỉ INVALID_BUBBLE)
      speech.clearByOwner('aura-dog');

      // 3. Phục hồi toàn bộ diễn viên trong Actor Registry
      actors.resetAll();

      // 4. Phục hồi nguyên trạng thái của nhân vật
      chosenSprites.forEach((s) => {
        const orig = originalPositions.get(s.id);
        if (orig) {
          s.root.position.set(orig.x, orig.y);
          s.x = orig.x;
          s.y = orig.y;
        }
        s.root.visible = true;
        s.root.alpha = 1;
        s.root.scale.set(1);
        s.floatRotation = 0;
        s.resetPose();
        s.bubble?.restoreName();
        s.bubble?.setVisible(s.alive);
        if (s.built?.bodyContainer) {
          s.built.bodyContainer.tint = 0xffffff;
        }
      });

      bystanders.forEach((s) => {
        s.bubble?.restoreName();
        s.bubble?.setVisible(s.alive);
        if (s.built?.bodyContainer) {
          s.built.bodyContainer.tint = 0xffffff;
        }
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

      if (lassoG.parent) {
        lassoG.parent.removeChild(lassoG);
      }
      lassoG.destroy();
    }
  },
};
