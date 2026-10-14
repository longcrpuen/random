import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { UFOActor } from './ufo-actor';
import { TractorBeam } from './beam';
import { UFOGagManager } from './gags';
import { audio } from '../../audio/api';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import type { Container } from 'pixi.js';

// Danh sách câu thoại hoảng hốt tiếng Việt tự nhiên, dí dỏm cho giai đoạn Báo hiệu & Hoảng loạn
export const PANIC_QUIPS = [
  'Á!',
  'Chạy đii!',
  'Mẹ ơi!',
  'Ủa cái gì dợ?!',
  'Á á á!',
  'Cứu tui với!',
  'Trời ơi đất hỡi!',
  'Đĩa bay kìa bà con!',
  'Chạy mau lên!',
  'Gì sáng chói dạ?!',
  'Mẹ ơi cứu con!',
  'Hút tui là tui la ó!',
  'Chuyện tâm linh đó!',
  'Chạy đi má ơi!',
];

interface PropOriginalState {
  container: Container;
  baseY: number;
  baseRot: number;
  weight: number; // 0.3 = nhẹ (bay cao), 1.0 = nặng (nhấc nhẹ)
}

/**
 * Chế độ bốc thăm Đĩa Bay UFO — Flagship Pick Mode
 * Đồng bộ toàn diện qua ChoreoTimeline, đường hút cong mượt hội tụ về bụng đĩa,
 * tia thẳng đứng đối xứng, âm thanh khớp khung hình và tôn trọng cấu hình.
 */
export const ufoMode: PickMode = {
  id: 'ufo',
  name: 'Đĩa Bay UFO',
  description: 'UFO xuất hiện phủ bóng, chiếu chùm sáng phản trọng lực hút người lên trời với các trò đùa trang phục hài hước',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh an toàn
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      ctx.reportProgress?.('bao_hieu', 0.25);
      await new Promise((r) => setTimeout(r, 50));
      ctx.reportProgress?.('dang_hut', 0.6);
      await new Promise((r) => setTimeout(r, 50));
      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));
    const ufoTargetX = screenWidth * 0.5;
    const ufoTargetY = groundY - 260;

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // 1. Khởi tạo diễn viên & hiệu ứng
    const ufo = new UFOActor();
    const beam = new TractorBeam();
    const gagManager = new UFOGagManager(worldScene.ufoLayer);

    ufo.x = ufoTargetX;
    ufo.y = -160;
    ufo.setShadowVisible(false);

    worldScene.ufoLayer.addChild(beam.root);
    worldScene.ufoLayer.addChild(ufo.root);

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => !s.isFiller && chosenIds.has(s.id));
    const remainingSprites = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Cấu hình vùng phủ mục tiêu cho chùm tia
    if (chosenSprites.length > 0) {
      const minX = Math.min(...chosenSprites.map((s) => s.x));
      const maxX = Math.max(...chosenSprites.map((s) => s.x));
      beam.setTargetZone(minX, maxX);
    }

    // Thu thập đồ vật đường phố để tác động trọng lực
    const propsStates: PropOriginalState[] = [];
    worldScene.propsLayer.children.forEach((child, index) => {
      let weight = 0.7;
      if (index === 9 || index === 7) weight = 0.35; // Chú chó nhỏ
      else if (index === 5 || index === 4) weight = 0.45; // Xe đạp
      else if (index === 6 || index === 3) weight = 0.55; // Thùng rác
      else if (index === 0 || index === 1) weight = 0.9; // Cây to

      propsStates.push({
        container: child as Container,
        baseY: child.y,
        baseRot: child.rotation,
        weight,
      });
    });

    // Tạo Trục Thời Gian Đồng Bộ (ChoreoTimeline) cho lượt bốc UFO
    const timeline = new ChoreoTimeline();
    let runningTime = 0;
    const swallowedVictims = new Set<string>();

    try {
      // =========================================================================
      // GIAI ĐOẠN A: BÁO HIỆU (~1.9s)
      // UFO xuất hiện phủ bóng, đám đông ngẩng đầu rồi hoảng loạn la hét
      // =========================================================================
      const durA = 1.9 * dramaFactor;
      timeline.addLabel('phase_a', 0);

      // Cue bắt đầu: SFX ufo_arrive, hiện bóng đĩa bay, mọi người ngẩng đầu
      timeline.addCue('phase_a', {
        label: 'ufo_arrive_cue',
        sfx: 'ufo_arrive',
        visual: () => {
          ctx.reportProgress?.('bao_hieu', 0.2);
          ufo.setShadowVisible(true);
          allSprites.forEach((sprite, idx) => {
            sprite.setLookUp(true);
            if (sprite.bubble && sprite.alive) {
              sprite.bubble.setPanicText(idx % 2 === 0 ? '???' : 'Ủa cái gì dợ?!', true);
            }
          });
        },
      });

      // Cue hoảng loạn: phát panic_scream, đám đông chạy cuống cuồng
      timeline.addCue(0.7 * dramaFactor, {
        label: 'panic_scream_cue',
        sfx: 'panic_scream',
        visual: () => {
          allSprites.forEach((sprite, idx) => {
            sprite.setLookUp(false);
            const dir = (idx % 2 === 0 ? 1 : -1) * (idx % 3 === 0 ? -1 : 1);
            sprite.setPanic(true, dir);
            if (sprite.bubble && sprite.alive) {
              const quip = PANIC_QUIPS[(idx + ctx.round) % PANIC_QUIPS.length]!;
              sprite.bubble.setPanicText(quip, true);
            }
          });
        },
      });

      // Tween hạ cánh UFO với độ nảy trọng lượng
      timeline.addTween({
        start: 'phase_a',
        duration: durA,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          const dropEase = 1 - Math.pow(1 - t, 2.8);
          const dipBounce = t > 0.45 ? Math.sin((t - 0.45) / 0.55 * Math.PI * 2) * Math.exp(-(t - 0.45) * 4) * 32 : 0;
          ufo.y = -180 + (ufoTargetY - (-180)) * dropEase + dipBounce;
          ufo.x = ufoTargetX + Math.sin(t * Math.PI * 2.5) * 12;

          const tiltWobble = Math.sin(t * Math.PI * 4) * Math.max(0, 1 - t * 1.1) * 0.08;
          ufo.bodyContainer.rotation = tiltWobble;

          ufo.update(dt, groundY, screenWidth);
          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN B: HÚT THẬT (~2.2s)
      // Bật tia tractor beam loop, camera rung, TẤT CẢ bay bồng bềnh đạp chân
      // =========================================================================
      const durB = 2.2 * dramaFactor;
      timeline.addLabel('phase_b', durA);

      timeline.addCue('phase_b', {
        label: 'ufo_beam_loop_start',
        sfx: () => {
          audio.loop('ufo_beam_loop');
        },
        visual: () => {
          ctx.reportProgress?.('dang_hut', 0.5);
          if (!ctx.config.reducedEffects) {
            worldScene.shake(1400 * dramaFactor, 3.8);
          }
          gagManager.triggerGagsForSprites(allSprites, ctx.config.clothingGagAllowed);
          allSprites.forEach((sprite) => {
            if (sprite.alive) sprite.setStrugglingFloating(true);
          });
        },
      });

      timeline.addTween({
        start: 'phase_b',
        duration: durB,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          const beamAlpha = Math.min(1, t * 3.5);
          beam.setAlpha(beamAlpha);
          beam.update(dt, ufo.bodyContainer.x, ufo.bodyContainer.y, groundY, screenWidth);

          ufo.update(dt, groundY, screenWidth);

          // Toàn bộ người bay lơ lửng bồng bềnh
          allSprites.forEach((sprite, idx) => {
            if (!sprite.alive) return;
            const phaseOffset = idx * 0.7;
            const floatSpeed = 2.8;

            const maxLift = sprite.built.isCustomAvatar ? 55 : 42;
            const currentLift = Math.sin(t * Math.PI * 0.9) * maxLift;
            const swayY = Math.sin(runningTime * floatSpeed + phaseOffset) * 8;
            const swayRot = Math.sin(runningTime * 2.2 + phaseOffset) * 0.12;

            sprite.setFloating(
              -(currentLift + swayY),
              swayRot,
              1 + Math.sin(runningTime * 3 + phaseOffset) * 0.04,
              1 - Math.sin(runningTime * 3 + phaseOffset) * 0.04
            );
          });

          // Đồ vật bay bổng
          propsStates.forEach((prop, idx) => {
            const phaseOffset = idx * 1.1;
            const liftAmount = (1 - prop.weight) * 55 * Math.sin(t * Math.PI * 0.85);
            const sway = Math.sin(runningTime * 3 + phaseOffset) * 6;
            prop.container.y = prop.baseY - (liftAmount + sway);
            prop.container.rotation = prop.baseRot + Math.sin(runningTime * 2.5 + phaseOffset) * 0.14 * (1 - prop.weight);
          });

          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN C: CHỐT & NUỐT VÀO ĐĨA BAY (ĐƯỜNG HÚT CONG HỘI TỤ VỀ BỤNG ĐĨA)
      // Người trúng được kéo theo đường cong spline hội tụ về cửa hút đáy đĩa
      // N > 1: Lần lượt hút theo nhịp, mỗi lần đĩa nhún & phát SFX
      // =========================================================================
      const victimCount = chosenSprites.length;
      const durC = (2.2 + Math.max(0, victimCount - 1) * 0.42) * dramaFactor;
      timeline.addLabel('phase_c', durA + durB);

      // Lưu tọa độ xuất phát thực tế của các nạn nhân để vẽ đường cong hội tụ
      const victimStartCoords: Array<{ x: number; y: number }> = [];

      timeline.addCue('phase_c', {
        label: 'ufo_hatch_open_cue',
        visual: () => {
          ctx.reportProgress?.('chot_danh_sach', 0.8);
          ufo.setHatchOpen(1.0);
          chosenSprites.forEach((s) => {
            victimStartCoords.push({ x: s.root.x, y: s.root.y });
          });
        },
      });

      // Thêm các điểm cue ufo_pull theo nhịp từng người
      const staggerFraction = victimCount > 1 ? 0.62 / victimCount : 0;
      chosenSprites.forEach((_sprite, idx) => {
        const pullTime = durA + durB + idx * staggerFraction * durC;
        timeline.addCue(pullTime, {
          label: `ufo_pull_${idx}`,
          sfx: 'ufo_pull',
          sfxOptions: { pitch: 1 + idx * 0.08 },
        });
      });

      timeline.addTween({
        start: 'phase_c',
        duration: durC,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          beam.update(dt, ufo.bodyContainer.x, ufo.bodyContainer.y, groundY, screenWidth);
          ufo.update(dt, groundY, screenWidth);

          const hatchTargetX = ufo.x;
          const hatchTargetY = ufo.y + 46;

          // 1. KÉO NGƯỜI TRÚNG THEO ĐƯỜNG CONG HỘI TỤ VỀ CỬA BỤNG ĐĨA (SPLINE/EASE)
          chosenSprites.forEach((sprite, index) => {
            const startPt = victimStartCoords[index] || { x: sprite.root.x, y: sprite.root.y };
            const startFrac = index * staggerFraction;
            const liftWindow = Math.max(0.35, 1 - startFrac);

            if (t >= startFrac) {
              const rawProg = (t - startFrac) / liftWindow;
              const p = Math.min(1, Math.max(0, rawProg));

              // Gia tốc nâng theo trục Y (nhấc lên êm rồi vút mạnh vào cửa)
              const pY = Math.pow(p, 2.3);
              const currentY = startPt.y + (hatchTargetY - startPt.y) * pY;

              // Đường cong hút ngang theo trục X: hội tụ mượt về hatchTargetX
              const pX = Math.pow(p, 1.8);
              const vortexSway = Math.sin(p * Math.PI * 2) * 12 * (1 - p);
              const currentX = startPt.x + (hatchTargetX - startPt.x) * pX + vortexSway;

              // Góc xoay chao đảo nhẹ trong luồng xoáy
              const rot = Math.sin(p * Math.PI * 3) * 0.22 + (hatchTargetX > startPt.x ? 0.12 : -0.12) * (1 - p);

              sprite.root.x = currentX;
              sprite.root.y = currentY;

              // Co giãn theo luồng xoáy: dãn dài khi vút lên, thu nhỏ khi vào phễu
              if (p < 0.72) {
                const stretchY = 1 + p * 0.35;
                const shrinkX = Math.max(0.6, 1 - p * 0.25);
                sprite.setFloating(0, rot, shrinkX, stretchY);
              } else {
                const enterT = (p - 0.72) / 0.28;
                const funnelScale = Math.max(0.12, 1 - enterT * 0.88);
                sprite.setFloating(0, rot + enterT * 0.4, funnelScale, funnelScale * 1.4);
              }

              // Khi chạm đáy đĩa và chui vào trong
              if (p >= 0.96 && !swallowedVictims.has(sprite.id)) {
                swallowedVictims.add(sprite.id);
                sprite.root.visible = false;
                if (sprite.bubble) sprite.bubble.setVisible(false);

                // Nuốt người: Đĩa bay nhún mạnh, phát SFX ufo_swallow, thêm vào buồng lái
                ufo.triggerSwallow();
                audio.play('ufo_swallow');

                const personData = chosen.find((item) => item.id === sprite.id);
                if (personData) {
                  ufo.addSwallowedVictim(personData);
                }

                if (!ctx.config.reducedEffects) {
                  worldScene.shake(220, 2.5);
                }
              }
            }
          });

          // 2. NGƯỜI CÒN LẠI RƠI XUỐNG VÀ BÌNH TĨNH LẠI
          const fallT = Math.min(1, t * 1.5);
          remainingSprites.forEach((sprite) => {
            if (!sprite.alive) return;
            sprite.applyLandingBounce(fallT);

            if (fallT >= 0.7 && !sprite.isPanicking && sprite.calmingRunTimer <= 0) {
              sprite.setStrugglingFloating(false);
              sprite.startCalmingRun(2200);
              if (sprite.bubble) sprite.bubble.setPanicText('Hú hồn!', true);
            }
          });

          // 3. ĐỒ VẬT RƠI TIẾP ĐẤT
          propsStates.forEach((prop) => {
            if (fallT < 0.35) {
              const prog = fallT / 0.35;
              prop.container.y = prop.baseY - (1 - prog) * 20;
              prop.container.rotation = prop.baseRot + (1 - prog) * 0.1;
            } else if (fallT < 0.7) {
              const bounce = Math.sin(((fallT - 0.35) / 0.35) * Math.PI) * 7 * (1 - prop.weight);
              prop.container.y = prop.baseY - bounce;
              prop.container.rotation = prop.baseRot;
            } else {
              prop.container.y = prop.baseY;
              prop.container.rotation = prop.baseRot;
            }
          });

          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN D & E: REVEAL & THU DỌN (~1.1s)
      // Tắt beam loop, đóng cửa hút, UFO phóng vút lên trời
      // =========================================================================
      const durD = 1.1 * dramaFactor;
      timeline.addLabel('phase_d', durA + durB + durC);

      timeline.addCue('phase_d', {
        label: 'ufo_cleanup_cue',
        visual: () => {
          ctx.reportProgress?.('reveal', 0.95);
          audio.stop('ufo_beam_loop');
          beam.setAlpha(0);
          ufo.setHatchOpen(0);
          ufo.showCapturedVictims(chosen);

          remainingSprites.forEach((sprite) => {
            sprite.resetPose();
            if (sprite.bubble) {
              sprite.bubble.restoreName();
              sprite.bubble.setVisible(sprite.alive);
            }
          });
        },
      });

      let flyAwayTriggered = false;
      timeline.addTween({
        start: 'phase_d',
        duration: durD,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          if (t < 0.25) {
            ufo.y = ufoTargetY + Math.sin((t / 0.25) * Math.PI) * 14;
          } else {
            if (!flyAwayTriggered) {
              flyAwayTriggered = true;
              audio.play('result_pop');
            }
            const blastT = (t - 0.25) / 0.75;
            const blastEase = Math.pow(blastT, 3);
            ufo.y = ufoTargetY - blastEase * 650;
            ufo.bodyContainer.scale.y = 1 + blastEase * 0.55;
            ufo.bodyContainer.scale.x = Math.max(0.45, 1 - blastEase * 0.35);
          }
          ufo.update(dt, groundY, screenWidth);
        },
      });

      // Chạy toàn bộ chuỗi hoạt ảnh đồng bộ
      await timeline.play();

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // Dọn dẹp an toàn các đối tượng diễn xuất
      audio.stop('ufo_beam_loop');
      timeline.cancel();
      worldScene.ufoLayer.removeChildren();
      beam.destroy();
      ufo.destroy();
      gagManager.destroy();

      propsStates.forEach((prop) => {
        prop.container.y = prop.baseY;
        prop.container.rotation = prop.baseRot;
      });

      chosenSprites.forEach((sprite) => {
        sprite.root.visible = true;
        sprite.root.alpha = 1;
        sprite.root.scale.set(1, 1);
        sprite.resetPose();
      });
    }
  },
};
