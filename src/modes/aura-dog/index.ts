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
export { OogwayPeachVortex } from './oogway-vortex';
import { ChoreoTimeline, ChoreoEase, choreo } from '../../core/choreo';
import { WORLD_COLORS } from '../../world/types';
import { StyleKit } from '../../world/style/stylekit';
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';
import { setPose, unlockPose, type PersonSprite } from '../../world/person-sprite';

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

export const AURA_DOG_PET_QUIPS = [
  'Gâu gâu! Cụ Tiên giáng thế kìa!',
  'Gâu gâu! Giỏ tre thần kỳ mở rồi!',
  'Gâu gâu! Bái kiến Tiên Ông!',
  'Gâu gâu! Hào quang chói mắt quá!',
];

export interface AuraDogModePlugin extends PickMode {
  lastCapturedIds: string[];
  lastCapturedPersons: Person[];
  abort(reason?: string): void;
}

let activeTimeline: ChoreoTimeline | null = null;
let isAborted = false;
let currentChosenSprites: PersonSprite[] = [];
let cleanupFn: (() => void) | null = null;

/**
 * Chế độ bốc thăm Cụ Chó (Aura Dog Mode) — Phase 3f
 * - ĐỒNG BỘ STYLEKIT & TỶ LỆ KÍCH THƯỚC:
 *   + Nét vẽ Cụ Chó, gậy phép, thòng lọng và giỏ tre qua StyleKit viền mận #6B3A5B bo tròn.
 *   + Kích thước Cụ Chó (40-50% màn hình), thòng lọng và giỏ tre co giãn tương ứng theo actorScale ('vua' 1.0, 'lon' 1.35 mặc định, 'rat_lon' 1.7) để chứa vừa vặn nhân vật lớn.
 * - TƯ THẾ POSE KHÓA VÀ HOẠT CẢNH VÙNG VẪY:
 *   + Khi móc thòng lọng: victim chuyển pose 'flail' (lock).
 *   + Khi Cụ túm cổ áo: gọi setPose(person, 'dangle', { lock: true }) (người thực sự đung đưa, 2 tay buông thõng, chân lắc lư).
 *   + Bỏ vào giỏ sau lưng: giỏ phồng và rung lắc, thấy đầu người thò ra rồi chìm xuống; bubble tên đi theo người vào giỏ.
 * - BIÊN SÂN KHẤU & CHỐT CHẶN AN TOÀN:
 *   + Mọi vị trí xuất hiện và đường di chuyển của Cụ Chó nằm nghiêm ngặt trong stage.bounds và stage.clamp.
 *   + Cài đặt mode.abort(reason) hủy khẩn cấp và dọn dẹp sạch sẽ không treo app.
 *   + Từng bước hoạt ảnh bọc bằng choreo.step(name, { maxMs, onTimeout }) bảo vệ chống treo bước.
 *   + Gọi camera.focus nhẹ vào người được Cụ chỉ gậy (theo config.cameraFocus); gọi camera.reset khi hoàn tất.
 *   + Chú cún nhỏ đi theo phát ngôn câu thoại hài hước qua speech.say('creature-dog', ...).
 */
export const auraDogMode: AuraDogModePlugin = {
  id: 'aura-dog',
  name: 'Cụ Chó',
  description:
    'Cụ Chó đội nón lá chống gậy xuất hiện giữa hào quang thần bí, quăng thòng lọng kéo người bỏ vào giỏ tre đeo lưng',
  weight: 5,
  lastCapturedIds: [],
  lastCapturedPersons: [],

  abort(_reason?: string): void {
    void _reason;
    isAborted = true;
    if (activeTimeline) {
      activeTimeline.stop();
      activeTimeline = null;
    }
    camera.reset(0);
    backdrop.resetAllEffects();
    speech.clearByOwner('aura-dog');
    actors.resetAll();
    currentChosenSprites.forEach((s) => {
      unlockPose(s);
      s.resetPose();
      s.bubble?.restoreName();
      s.bubble?.setVisible(s.alive);
      if (s.built?.bodyContainer) {
        s.built.bodyContainer.tint = 0xffffff;
      }
    });
    if (cleanupFn) {
      try {
        cleanupFn();
      } catch {
        // ignore
      }
      cleanupFn = null;
    }
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    isAborted = false;

    // 1. Kiểm tra xác nhận nhân vật mục tiêu theo ID bằng dev assertion
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }
    auraDogMode.lastCapturedIds = chosen.map((p) => p.id);
    auraDogMode.lastCapturedPersons = [...chosen];

    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn đồng bộ qua choreo.step
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      await choreo.step('intro', { maxMs: 1000 }, async () => {
        ctx.reportProgress?.('intro', 0.2);
        await new Promise((r) => setTimeout(r, 20));
      });
      await choreo.step('action', { maxMs: 1500 }, async () => {
        ctx.reportProgress?.('action', 0.5);
        await new Promise((r) => setTimeout(r, 20));
      });
      await choreo.step('outro', { maxMs: 1000 }, async () => {
        ctx.reportProgress?.('outro', 0.85);
        await new Promise((r) => setTimeout(r, 20));
      });
      await choreo.step('hoan_tat', { maxMs: 1000 }, async () => {
        ctx.reportProgress?.('hoan_tat', 1.0);
      });
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));

    // Hệ số cỡ nhân vật từ cấu hình (actorScale: 1.0 / 1.35 / 1.7)
    const actorScaleFactor = stage.getActorScale(ctx.config);
    const lassoScale = actorScaleFactor / 1.35;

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

    currentChosenSprites = chosenSprites;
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

    // 4. Diễn viên Cụ Chó phóng to đạt 40-50% chiều cao màn hình, co giãn theo actorScale
    const dogActor = new AuraDogActor(DEFAULT_HEADWEAR_TYPE);
    dogActor.setActorScale(actorScaleFactor);

    const baseFraction = 0.45;
    const clampedFraction = Math.min(0.49, Math.max(0.41, baseFraction * (0.88 + 0.12 * lassoScale)));
    const targetDogHeight = Math.round(screenHeight * clampedFraction);
    dogActor.setTargetHeight(targetDogHeight);
    worldScene.ufoLayer.addChild(dogActor);

    // Lưu lại vị trí ban đầu của các nạn nhân
    const originalPositions = new Map<string, { x: number; y: number }>();
    chosenSprites.forEach((s) => {
      originalPositions.set(s.id, { x: s.root.position.x, y: s.root.position.y });
    });

    // Định vị xuất hiện của Cụ Chó nghiêm ngặt trong stage.bounds qua stage.clamp
    const initialDogPos = stage.clamp(
      {
        x: Math.min(stage.bounds.xMin + 220 * lassoScale, screenWidth * 0.25),
        y: groundY - 50,
      },
      60
    );
    const startDogPos = stage.clamp(
      {
        x: stage.bounds.xMin + 50,
        y: groundY - 50,
      },
      30
    );

    dogActor.x = startDogPos.x;
    dogActor.y = startDogPos.y;

    cleanupFn = () => {
      if (dogActor.parent) dogActor.parent.removeChild(dogActor);
      dogActor.destroy({ children: true });
      if (vignetteG.parent) vignetteG.parent.removeChild(vignetteG);
      vignetteG.destroy();
      if (vortexBeamG.parent) vortexBeamG.parent.removeChild(vortexBeamG);
      vortexBeamG.destroy();
      if (lassoG.parent) lassoG.parent.removeChild(lassoG);
      lassoG.destroy();
    };

    let totalTime = 0;

    try {
      // ========================================================
      // GIAI ĐOẠN 1: CẢNH TỐI MỜ & CỤ CHÓ GIÁNG THẾ VỚI AURA
      // Bọc an toàn qua choreo.step('arrive', { maxMs, onTimeout })
      // ========================================================
      const dur1 = (chosenSprites.length <= 2 ? 1.3 : 0.95) * dramaFactor;
      const timelineArrive = new ChoreoTimeline();
      timelineArrive.addLabel('arrive', 0);

      timelineArrive.addCue('arrive', {
        label: 'dog_arrive_cue',
        sfx: 'dog_aura',
        visual: () => {
          ctx.reportProgress?.('intro', 0.15);

          // 1. Tác động lên toàn bộ diễn viên trong Actor Registry:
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

            // 3. Chú cún nhỏ phát ngôn câu thoại hài hước
            const petQuip = AURA_DOG_PET_QUIPS[(ctx.round || 0) % AURA_DOG_PET_QUIPS.length]!;
            speech.say('creature-dog', petQuip, { owner: 'aura-dog', ttl: 2500 });
          }
        },
      });

      timelineArrive.addTween({
        start: 'arrive',
        duration: dur1,
        ease: ChoreoEase.easeOutCubic,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;

          // Cảnh mờ tối dần
          vignetteG.alpha = Math.min(0.55, t * 0.55);

          // Cụ Chó lướt vào bồng bềnh, nghiêm ngặt trong stage.bounds
          const curX = startDogPos.x + (initialDogPos.x - startDogPos.x) * t;
          const curPos = stage.clamp({ x: curX, y: initialDogPos.y }, 40);
          dogActor.x = curPos.x;
          dogActor.y = curPos.y;

          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);
        },
      });

      await choreo.step('arrive', {
        maxMs: Math.round(dur1 * 1000) + 1500,
        onTimeout: () => {
          timelineArrive.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineArrive;
        await timelineArrive.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      if (isAborted) return;

      // ========================================================
      // GIAI ĐOẠN 2: CHU KỲ TỪNG NGƯỜI (N >= 1):
      // CHỈ MỤC TIÊU -> QUĂNG THÒNG LỌNG -> KÉO VỀ SÁT CỤ -> TÚM CỔ ÁO -> BỎ VÀO GIỎ
      // Bọc từng lượt bằng choreo.step(`victim_${i}`, { maxMs, onTimeout })
      // ========================================================
      const victimCount = chosenSprites.length;

      // Tính toán nhịp điệu thích ứng theo số lượng người bốc (N = 1, 2, 5, 15)
      const speedScale = 1 / Math.pow(Math.max(1, victimCount), 0.38);
      const durFloat = (victimCount === 1 ? 0.45 : Math.max(0.12, 0.40 * speedScale)) * dramaFactor;
      const durPoint = (victimCount === 1 ? 0.35 : Math.max(0.10, 0.30 * speedScale)) * dramaFactor;
      const durLasso = (victimCount === 1 ? 0.38 : Math.max(0.10, 0.32 * speedScale)) * dramaFactor;
      const durPull = (victimCount === 1 ? 0.42 : Math.max(0.12, 0.36 * speedScale)) * dramaFactor;
      const durGrab = (victimCount === 1 ? 0.28 : Math.max(0.08, 0.24 * speedScale)) * dramaFactor;
      const durBasket = (victimCount === 1 ? 0.45 : Math.max(0.14, 0.38 * speedScale)) * dramaFactor;

      let prevDogX = initialDogPos.x;
      let prevDogY = initialDogPos.y;

      for (let i = 0; i < victimCount; i++) {
        if (isAborted) break;

        const victimSprite = chosenSprites[i]!;
        const victimOrig = originalPositions.get(victimSprite.id) || {
          x: victimSprite.root.position.x,
          y: victimSprite.root.position.y,
        };

        // Xác định vị trí Cụ Chó lơ lửng tiếp cận gần người đó, kẹp nghiêm ngặt trong stage.bounds
        const isRightSide = victimOrig.x >= screenWidth * 0.5;
        const targetDir = isRightSide ? 1 : -1;
        const rawTargetX = isRightSide
          ? victimOrig.x - 145 * lassoScale
          : victimOrig.x + 145 * lassoScale;
        const rawTargetY = Math.max(groundY - 75, victimOrig.y - 45);

        const targetDogPos = stage.clamp({ x: rawTargetX, y: rawTargetY }, 60);
        const moveFromX = prevDogX;
        const moveFromY = prevDogY;

        const timelineVictim = new ChoreoTimeline();
        let stepTime = 0;

        // 2.1. LƠ LỬNG TỚI SÁT VÀ CHỈ GẬY KHÓA MỤC TIÊU THEO ID
        const totalPointDur = durFloat + durPoint;
        timelineVictim.addLabel('point', stepTime);

        timelineVictim.addCue('point', {
          label: `cue_point_${i}`,
          sfx: 'dog_tap',
          visual: () => {
            assertTargetIsChosen(victimSprite.id, chosen);
            dogActor.dogBodyContainer.scale.x = targetDir;

            // Camera focus nhẹ vào người được Cụ chỉ gậy (theo config.cameraFocus)
            if (ctx.config.cameraFocus !== false) {
              camera.focus([victimSprite], { zoom: 1.25, duration: totalPointDur * 0.8 });
            }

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

        timelineVictim.addTween({
          start: 'point',
          duration: totalPointDur,
          ease: ChoreoEase.easeInOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;

            // Cụ Chó lướt tới sát người được chọn, kẹp an toàn qua stage.clamp
            const curX = moveFromX + (targetDogPos.x - moveFromX) * t;
            const curY = moveFromY + (targetDogPos.y - moveFromY) * t;
            const clamped = stage.clamp({ x: curX, y: curY }, 40);
            dogActor.x = clamped.x;
            dogActor.y = clamped.y;

            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            // Cụ chỉ gậy vào đúng người
            dogActor.staffAngle = -0.32 * Math.sin(t * Math.PI);

            // Vòng hào quang phát sáng quanh người được chỉ
            vortexBeamG.clear();
            const pulse = (28 + Math.sin(t * Math.PI * 3) * 6) * lassoScale;
            vortexBeamG
              .circle(victimOrig.x, victimOrig.y - 12 * lassoScale, pulse)
              .fill({ color: WORLD_COLORS.butter, alpha: 0.28 })
              .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, {
                width: 2.8 * lassoScale,
                color: WORLD_COLORS.mint,
                alpha: 0.85,
              }));
          },
        });

        stepTime += totalPointDur;

        // 2.2. QUĂNG THÒNG LỌNG TỪ ĐẦU GẬY MÓC ĐÚNG CỔ ÁO
        timelineVictim.addLabel('lasso', stepTime);

        timelineVictim.addTween({
          start: 'lasso',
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

            // Vẽ dây thòng lọng động chuẩn StyleKit viền mận #6B3A5B
            lassoG.clear();
            const midX = (tip.x + curLassoX) / 2;
            const midY = (tip.y + curLassoY) / 2 - 20 * Math.sin(t * Math.PI);

            // Viền mận StyleKit
            lassoG
              .moveTo(tip.x, tip.y)
              .quadraticCurveTo(midX, midY, curLassoX, curLassoY)
              .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, { width: 3.6 * lassoScale }));

            // Dây vàng bơ bên trong
            lassoG
              .moveTo(tip.x, tip.y)
              .quadraticCurveTo(midX, midY, curLassoX, curLassoY)
              .stroke({
                width: 2.0 * lassoScale,
                color: WORLD_COLORS.butter,
                join: 'round',
                cap: 'round',
              });

            // Vòng thòng lọng mở rộng dần khi tiếp cận cổ áo
            const loopRadius = (6 + t * 6) * lassoScale;
            lassoG
              .ellipse(curLassoX, curLassoY, loopRadius, loopRadius * 0.65)
              .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, { width: 3.2 * lassoScale }));
            lassoG
              .ellipse(curLassoX, curLassoY, loopRadius, loopRadius * 0.65)
              .stroke({
                width: 1.6 * lassoScale,
                color: WORLD_COLORS.butter,
                join: 'round',
                cap: 'round',
              });
          },
        });

        stepTime += durLasso;

        // Thòng lọng thít vào cổ áo: người bị giật nhẹ và vùng vẫy với pose khóa 'flail'
        timelineVictim.addLabel('lasso_lock', stepTime);
        timelineVictim.addCue('lasso_lock', {
          label: `cue_lasso_lock_${i}`,
          sfx: 'dog_tap',
          visual: () => {
            victimSprite.setPose('flail', { lock: true });
            victimSprite.root.position.y = victimOrig.y - 6;
            victimSprite.triggerCaptureNameZoom(2200);
          },
        });

        // 2.3. DÂY KÉO NGƯỜI VỀ SÁT CỤ CHÓ
        timelineVictim.addLabel('pull', stepTime);

        const grabNearRawX = targetDogPos.x + targetDir * 65 * lassoScale;
        const grabNearRawY = targetDogPos.y - 10;
        const grabNearPos = stage.clamp({ x: grabNearRawX, y: grabNearRawY }, 30);

        timelineVictim.addCue('pull', {
          label: `cue_pull_${i}`,
          sfx: 'sack_pull',
        });

        timelineVictim.addTween({
          start: 'pull',
          duration: durPull,
          ease: ChoreoEase.easeInOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            // Tọa độ người bị kéo từ vị trí gốc về sát Cụ
            const curVictimX = victimOrig.x + (grabNearPos.x - victimOrig.x) * t;
            const curVictimY = victimOrig.y - 6 + (grabNearPos.y - (victimOrig.y - 6)) * t;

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

            const tip = dogActor.getStaffTipPosition();
            const collar = getPersonCollarPosition(victimSprite);

            // Dây kéo căng bám chặt vào cổ áo người
            lassoG.clear();
            const midX = (tip.x + collar.x) / 2;
            const midY = (tip.y + collar.y) / 2 - 10 * (1 - t);

            lassoG
              .moveTo(tip.x, tip.y)
              .quadraticCurveTo(midX, midY, collar.x, collar.y)
              .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, { width: 3.6 * lassoScale }));

            lassoG
              .moveTo(tip.x, tip.y)
              .quadraticCurveTo(midX, midY, collar.x, collar.y)
              .stroke({
                width: 2.0 * lassoScale,
                color: WORLD_COLORS.butter,
                join: 'round',
                cap: 'round',
              });

            // Vòng thòng lọng thít chặt quanh cổ áo
            const collarLoopRadius = 8 * lassoScale;
            lassoG
              .ellipse(collar.x, collar.y, collarLoopRadius, collarLoopRadius * 0.62)
              .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, { width: 3.2 * lassoScale }));
            lassoG
              .ellipse(collar.x, collar.y, collarLoopRadius, collarLoopRadius * 0.62)
              .stroke({
                width: 1.6 * lassoScale,
                color: WORLD_COLORS.butter,
                join: 'round',
                cap: 'round',
              });

            // Hào quang dẫn đường bám theo người
            vortexBeamG.clear();
            vortexBeamG
              .circle(collar.x, collar.y, 24 * lassoScale)
              .fill({ color: WORLD_COLORS.butter, alpha: 0.25 })
              .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, {
                width: 2.0 * lassoScale,
                color: WORLD_COLORS.mint,
                alpha: 0.8,
              }));
          },
        });

        stepTime += durPull;

        // 2.4. TÚM CỔ ÁO (POSE DANGLE KHÓA) VÀ NHẤC BỔNG ĐUNG ĐƯA
        timelineVictim.addLabel('grab', stepTime);

        timelineVictim.addCue('grab', {
          visual: () => {
            lassoG.clear();
            // Đổi tư thế: pose dangle khóa (người bị túm thực sự đung đưa, 2 tay buông thõng, chân lắc lư)
            setPose(victimSprite, 'dangle', { lock: true });
            victimSprite.setPose('dangle', { lock: true });
          },
        });

        timelineVictim.addTween({
          start: 'grab',
          duration: durGrab,
          ease: ChoreoEase.easeOutBack,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            // Cụ vươn tay túm cổ áo
            dogActor.setHookPose(t);

            // Nhấc bổng người lên cao và đung đưa chân tay
            const liftDist = Math.sin(t * Math.PI * 0.5) * 45 * lassoScale;
            const liftedY = grabNearPos.y - liftDist;

            // Hiệu ứng đung đưa thực sự của người bị túm (swinging dangle)
            const swingAngle = Math.sin(totalTime * 8) * 0.12;
            victimSprite.floatRotation = swingAngle;

            victimSprite.root.position.set(grabNearPos.x, liftedY);
            victimSprite.x = grabNearPos.x;
            victimSprite.y = liftedY;
            victimSprite.bubble?.updatePosition(
              grabNearPos.x,
              liftedY,
              0,
              victimSprite.root.scale.x,
              -52 * victimSprite.root.scale.y
            );
          },
        });

        stepTime += durGrab;

        // 2.5. QUAY NGƯỜI QUĂNG RA SAU BỎ VÀO GIỎ TRE ĐEO LƯNG (GÙI)
        // Thấy đầu người thò ra rồi chìm xuống; bubble tên đi theo người vào giỏ
        timelineVictim.addLabel('basket', stepTime);

        const startSwingX = grabNearPos.x;
        const startSwingY = grabNearPos.y - 45 * lassoScale;

        timelineVictim.addTween({
          start: 'basket',
          duration: durBasket,
          ease: ChoreoEase.easeInOutQuad,
          onUpdate: (t, _eased, dt) => {
            totalTime += dt * 0.016;
            dogActor.updateAura(totalTime);
            dogActor.updateHover(totalTime);

            const sackMouth = dogActor.getSackMouthPosition();

            // Đường cong parabol uốn qua đỉnh đầu cụ vào miệng giỏ tre sau lưng
            const peakArcY = Math.min(startSwingY, sackMouth.y) - 55 * lassoScale;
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
              victimSprite.floatRotation = Math.sin(totalTime * 10) * 0.15 * (1 - t * 0.5);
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
              const sinkY = sackMouth.y + sinkT * 26 * lassoScale;
              const sinkScale = Math.max(0.12, 0.45 * (1 - sinkT * 0.55));

              victimSprite.root.position.set(sackMouth.x, sinkY);
              victimSprite.root.scale.set(sinkScale, sinkScale);
              victimSprite.root.alpha = Math.max(0, 1 - sinkT * 0.9);
              victimSprite.x = sackMouth.x;
              victimSprite.y = sinkY;
              victimSprite.floatRotation = Math.sin(totalTime * 12) * 0.08 * (1 - sinkT);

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
              .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, {
                width: 4.5 * (1 - t) * lassoScale,
                color: WORLD_COLORS.butter,
                alpha: 0.75,
              }));
          },
        });

        stepTime += durBasket;

        // Bỏ vào giỏ: Giỏ phồng và rung lắc mỗi lần nuốt người
        timelineVictim.addLabel('absorb', stepTime);
        timelineVictim.addCue('absorb', {
          label: `cue_absorb_${i}`,
          sfx: 'sack_pull',
          visual: () => {
            vortexBeamG.clear();
            dogActor.absorbVictim(victimSprite);
            dogActor.setHookPose(0);

            if (!ctx.config.reducedEffects) {
              worldScene.shake(120, 2);
            }

            ctx.reportProgress?.('action', 0.25 + 0.55 * ((i + 1) / victimCount));
          },
        });

        // Bọc từng bước bắt người bằng choreo.step bảo vệ chống treo bước
        await choreo.step(`victim_${i}`, {
          maxMs: Math.round(stepTime * 1000) + 2000,
          onTimeout: () => {
            timelineVictim.cancel();
          },
        }, async () => {
          if (isAborted) return;
          activeTimeline = timelineVictim;
          await timelineVictim.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
        });

        prevDogX = targetDogPos.x;
        prevDogY = targetDogPos.y;
      }

      if (isAborted) return;

      // ========================================================
      // GIAI ĐOẠN 3: ĐẬY NẮP / THÍT DÂY MIỆNG GIỎ TRE KHỚP TỪNG FRAME (~0.65s)
      // Bọc an toàn qua choreo.step('cinch', { maxMs, onTimeout })
      // ========================================================
      const dur3 = (victimCount === 1 ? 0.65 : 0.50) * dramaFactor;
      const timelineCinch = new ChoreoTimeline();
      timelineCinch.addLabel('cinch', 0);

      timelineCinch.addCue('cinch', {
        label: 'cinch_cue',
        sfx: 'sack_pull',
      });

      timelineCinch.addTween({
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

      await choreo.step('cinch', {
        maxMs: Math.round(dur3 * 1000) + 1500,
        onTimeout: () => {
          timelineCinch.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineCinch;
        await timelineCinch.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      if (isAborted) return;

      // ========================================================
      // GIAI ĐOẠN 4: CỤ GẬT ĐẦU VÀ BIẾN MẤT CÙNG HÀO QUANG (~1.0s)
      // Bọc an toàn qua choreo.step('departure', { maxMs, onTimeout })
      // ========================================================
      const dur4 = (victimCount === 1 ? 1.0 : 0.85) * dramaFactor;
      const timelineDepart = new ChoreoTimeline();
      timelineDepart.addLabel('departure', 0);

      timelineDepart.addCue('departure', {
        label: 'departure_cue',
        sfx: 'result_pop',
        visual: () => {
          ctx.reportProgress?.('outro', 0.95);
          dogActor.nodSage();

          // Camera reset đưa toàn cảnh trở về ban đầu
          if (ctx.config.cameraFocus !== false) {
            camera.reset(dur4 * 0.8);
          }

          // Đám đông reo hò tiễn đưa qua Speech API
          if (captionsEnabled(ctx.config)) {
            bystanders.slice(0, 3).forEach((s) => {
              speech.say(s.id, 'Cụ Chó vạn tuế!', { owner: 'aura-dog', ttl: 1800 });
            });

            // Chú cún nhỏ tiễn đưa
            speech.say('creature-dog', 'Gâu gâu! Cụ ơi nhớ về sớm nha!', { owner: 'aura-dog', ttl: 2000 });
          }
        },
      });

      timelineDepart.addTween({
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

      await choreo.step('departure', {
        maxMs: Math.round(dur4 * 1000) + 1500,
        onTimeout: () => {
          timelineDepart.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineDepart;
        await timelineDepart.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      auraDogMode.lastCapturedIds = [...dogActor.capturedPersonIds];
      auraDogMode.lastCapturedPersons = [...dogActor.capturedPersons];

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      activeTimeline?.stop();
      activeTimeline = null;

      // 1. Phục hồi sạch toàn bộ hiệu ứng nền
      backdrop.resetAllEffects();

      // 2. Thu hồi sạch sẽ toàn bộ câu thoại của Cụ Chó và chú cún nhỏ (triệt tiêu rò rỉ INVALID_BUBBLE)
      speech.clearByOwner('aura-dog');

      // 3. Phục hồi toàn bộ diễn viên trong Actor Registry
      actors.resetAll();

      // 4. Reset camera về vị trí toàn cảnh
      if (ctx.config.cameraFocus !== false) {
        camera.reset(0);
      }

      // 5. Phục hồi nguyên trạng thái và mở khóa pose của nhân vật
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
        unlockPose(s);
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
      if (cleanupFn) {
        cleanupFn();
        cleanupFn = null;
      }
    }
  },
};
