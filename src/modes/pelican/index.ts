import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { PelicanActor } from './pelican-actor';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine } from '../../core/quips';

export const PELICAN_PANIC_QUIPS = [
  'Bồ nông ăn thịt người kìa!',
  'Chạy đii nó nuốt kìa!',
  'Cái mỏ nó to quá má ơi!',
  'Đừng ngoạm tui nha!',
  'Ủa chim bồ nông khổng lồ?!',
  'Né mau không nó hốt!',
  'Cứu tui, tui hổng ngon đâu!',
  'Trời ơi cái mỏ bự chảng!',
  'Gãy cánh giờ bồ nông ơi!',
  'Chim gì mà to dữ thần!',
];

/**
 * Chế độ bốc thăm Bồ Nông (Pelican Mode) — Phase 3d
 *
 * - Thiết kế vector 100% nguyên bản mascot cute: thân giọt nước tròn mập, cổ cong chữ S,
 *   đầu có mào lông xù, mắt to long lanh, mỏ cong móng sừng, túi mỏ đàn hồi,
 *   cánh lông vũ đa lớp, đuôi mềm mại, chân vịt vàng bơ có màng.
 * - Sải cánh đạt 50-60% chiều rộng màn hình, luôn hiển thị trên đám đông (ufoLayer).
 * - Sà xuống NGOẠM ĐÚNG người trúng (khóa mục tiêu theo personId, mỏ chạm đúng tọa độ nhân vật).
 * - Khẳng định Dev assertion: assertTargetIsChosen(person.id, chosen) cho mọi mục tiêu.
 * - Đồng bộ hoàn hảo qua ChoreoTimeline:
 *   [Mỏ đóng] - [Người biến khỏi mặt đất] - [Túi phồng to kèm tên & hình bóng] tại CÙNG MỘT NHÃN.
 * - Hiệu ứng âm thanh khớp khung hình qua Audio API: pelican_swoop, pelican_gulp, result_pop.
 * - Người khác chỉ la hoảng / né khi captionsEnabled() từ src/core/quips.ts.
 * - Tích hợp Pose API: 'armsUp' khi bị sà tới, 'flail' / 'dangle' khi nhả ra giữa không trung,
 *   và đáp đất nảy đàn hồi (applyLandingBounce) trở lại tư thế bình thường.
 * - Hoạt động mượt mà với nhân vật custom (bò, thú cưng) và mọi quy mô N = 1, 2, 5, 15.
 */
export const pelicanMode: PickMode = {
  id: 'pelican',
  name: 'Bồ Nông',
  description:
    'Bồ nông cute khổng lồ sà xuống ngoạm người vào bọc mỏ phồng to dần rồi bay vào giữa nhả ra',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    // 1. Dev assertion: Xác nhận toàn bộ người trúng đều hợp lệ
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }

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
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // Kiểm tra cấu hình hiển thị câu thoại từ Single Source of Truth
    const showCaptions = captionsEnabled(ctx.config);

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => !s.isFiller && chosenIds.has(s.id));
    const bystanders = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Khởi tạo diễn viên bồ nông và phóng to sải cánh đạt 50-60% chiều rộng màn hình
    const pelican = new PelicanActor();
    const targetWingspan = Math.round(screenWidth * 0.55);
    pelican.setTargetWingspan(targetWingspan);

    // Đặt vị trí xuất phát ngoài màn hình bên trái
    pelican.x = -screenWidth * 0.35;
    pelican.y = groundY - 260;

    // Pelican luôn nằm trên đám đông (ufoLayer nằm trên charactersContainer & bubblesContainer)
    worldScene.ufoLayer.addChild(pelican);

    const timeline = new ChoreoTimeline();

    try {
      // ==============================================================
      // GIAI ĐOẠN 1: BỒ NÔNG BAY VÀO TỪ TRÊN CAO (~1.4s)
      // Người khác la hoảng / né CHỈ KHI captionsEnabled() === true
      // ==============================================================
      const dur1 = 1.4 * dramaFactor;
      timeline.addLabel('phase_1_fly_in', 0);

      timeline.addCue('phase_1_fly_in', {
        label: 'pelican_arrive_cue',
        sfx: 'pelican_swoop',
        visual: () => {
          ctx.reportProgress?.('bay_vao', 0.2);

          if (showCaptions) {
            // Đám đông hoảng loạn chạy né và phát câu thoại hoảng hốt
            allSprites.forEach((sprite, idx) => {
              const dir = idx % 2 === 0 ? 1 : -1;
              sprite.setPose('panicRun', { direction: dir });
              if (sprite.bubble && sprite.alive) {
                const quip =
                  getPanicLine('pelican', ctx.config) ||
                  PELICAN_PANIC_QUIPS[(idx + ctx.round) % PELICAN_PANIC_QUIPS.length]!;
                sprite.bubble.setPanicText(quip, true);
                sprite.bubble.setVisible(true);
              }
            });

            // Người qua đường gần tâm né dạt sang hai bên
            bystanders.forEach((b) => {
              if (Math.abs(b.x - screenWidth * 0.5) < 180) {
                b.x += b.x < screenWidth * 0.5 ? -60 : 60;
              }
            });
          } else {
            // Tắt thoại: Không ai la hét hoảng loạn, ẩn hoàn toàn bong bóng
            allSprites.forEach((sprite) => {
              sprite.bubble?.setVisible(false);
            });
          }
        },
      });

      const entryStartX = pelican.x;
      const entryStartY = pelican.y;
      const entryTargetX = screenWidth * 0.42;
      const entryTargetY = groundY - 210;

      timeline.addTween({
        start: 'phase_1_fly_in',
        duration: dur1,
        ease: ChoreoEase.easeOutQuad,
        onUpdate: (t, _eased, dt) => {
          pelican.x = entryStartX + (entryTargetX - entryStartX) * t;
          pelican.y = entryStartY + (entryTargetY - entryStartY) * t + Math.sin(t * Math.PI * 2) * 20;
          pelican.updateFlight(dt);
        },
      });

      // ==============================================================
      // GIAI ĐOẠN 2: SÀ XUỐNG NGOẠM TỪNG NGƯỜI TRÚNG (N >= 1)
      // Khóa mục tiêu theo personId, mỏ chạm đúng tọa độ nhân vật
      // CUE ĐỒNG BỘ: Mỏ đóng - Người biến mất - Bọc phồng cùng 1 nhãn
      // ==============================================================
      const victimCount = chosenSprites.length;
      let cumulativeTime = dur1;

      // Nhịp điệu thích ứng thích hợp cho cả N = 1, 2, 5, 15
      const perVictimSwoopDur =
        (victimCount === 1 ? 0.65 : Math.max(0.28, 0.72 / Math.pow(victimCount, 0.38))) * dramaFactor;
      const perVictimLiftDur =
        (victimCount === 1 ? 0.42 : Math.max(0.18, 0.40 / Math.pow(victimCount, 0.38))) * dramaFactor;

      for (let i = 0; i < victimCount; i++) {
        const victim = chosenSprites[i]!;

        // Khẳng định Dev assertion tại từng bước khóa mục tiêu
        assertTargetIsChosen(victim.id, chosen);

        const swoopLabel = `swoop_down_${i}`;
        const swallowLabel = `swallow_snap_${i}`;
        const liftLabel = `lift_up_${i}`;

        timeline.addLabel(swoopLabel, cumulativeTime);

        // A. Điểm bắt đầu sà xuống: phát âm thanh lượn cánh
        timeline.addCue(swoopLabel, {
          sfx: 'pelican_swoop',
          visual: () => {
            // Pose API: Người bị nhắm tới hoảng hốt giơ tay đầu hàng
            victim.setPose('armsUp');
            if (showCaptions && victim.bubble) {
              const quip = getPanicLine('pelican', ctx.config) || 'Á á cái mỏ to kìa!';
              victim.bubble.setPanicText(quip, true);
              victim.bubble.setVisible(true);
            }
          },
        });

        // Tính toán tọa độ sà xuống để mỏ chạm CHÍNH XÁC vào nhân vật
        const swoopStartX = i === 0 ? entryTargetX : pelican.x;
        const swoopStartY = i === 0 ? entryTargetY : pelican.y;

        // Bù trừ vị trí chóp mỏ so với tâm của PelicanActor
        const beakOffset = pelican.getBeakContactOffset();
        const pelicanScaleX = pelican.scale.x;
        const pelicanScaleY = pelican.scale.y;

        // Điểm đích để mỏ chim vừa chạm vào giữa ngực/đầu nhân vật
        const targetX = victim.x - beakOffset.x * pelicanScaleX;
        const targetY = (victim.y - 18) - beakOffset.y * pelicanScaleY;

        timeline.addTween({
          start: swoopLabel,
          duration: perVictimSwoopDur,
          ease: ChoreoEase.easeInQuad,
          onUpdate: (t, _eased, dt) => {
            pelican.x = swoopStartX + (targetX - swoopStartX) * t;
            pelican.y = swoopStartY + (targetY - swoopStartY) * t;

            // Há to mỏ dần khi tiếp cận mục tiêu (đạt cực đại ~1.0 ở đích)
            pelican.beakOpenRatio = t > 0.25 ? Math.min(1.0, (t - 0.25) / 0.75) : 0;
            pelican.updateBeakAndPouch();
            pelican.updateFlight(dt);
          },
        });

        cumulativeTime += perVictimSwoopDur;
        timeline.addLabel(swallowLabel, cumulativeTime);

        // B. CUE ĐỒNG BỘ TUYỆT ĐỐI: MỎ ĐÓNG - NGƯỜI BIẾN MẤT - TÚI PHỒNG CÙNG 1 NHÃN
        timeline.addCue(swallowLabel, {
          label: `cue_swallow_${i}`,
          sfx: 'pelican_gulp',
          visual: () => {
            // 1. Khẳng định Dev assertion
            assertTargetIsChosen(victim.id, chosen);

            // 2. Mỏ đóng sập lại ngay lập tức
            pelican.beakOpenRatio = 0;

            // 3. Người biến mất khỏi mặt đất
            victim.root.visible = false;
            if (victim.bubble) {
              victim.bubble.setVisible(false);
            }

            // 4. Bọc mỏ nuốt người, phồng to dần và rung nảy
            pelican.swallowPerson(victim);
            pelican.triggerPouchJiggle();

            // Hiệu ứng rung nhẹ màn hình
            if (!ctx.config.reducedEffects) {
              worldScene.shake(190, 2.5);
            }

            ctx.reportProgress?.('ngoam_nguoi', 0.25 + 0.45 * ((i + 1) / victimCount));
          },
        });

        // C. Tween nhấc mình lên cao chuẩn bị cho lượt tiếp theo
        timeline.addLabel(liftLabel, cumulativeTime);
        const liftTargetY = groundY - 170;

        timeline.addTween({
          start: liftLabel,
          duration: perVictimLiftDur,
          ease: ChoreoEase.easeOutQuad,
          onUpdate: (t, _eased, dt) => {
            const bounce = Math.sin(t * Math.PI);
            pelican.scale.set(
              (targetWingspan / pelican.baseWingspan) * (1 + bounce * 0.08),
              (targetWingspan / pelican.baseWingspan) * (1 - bounce * 0.06)
            );
            pelican.y = targetY + (liftTargetY - targetY) * t;
            pelican.updateFlight(dt);
          },
          onComplete: () => {
            pelican.setTargetWingspan(targetWingspan);
          },
        });

        cumulativeTime += perVictimLiftDur;
      }

      // ==============================================================
      // GIAI ĐOẠN 3: BAY VÀO CHÍNH GIỮA MÀN HÌNH (~0.7s)
      // ==============================================================
      const dur3 = 0.7 * dramaFactor;
      timeline.addLabel('phase_3_center', cumulativeTime);

      const centerStartX = pelican.x;
      const centerStartY = pelican.y;
      const centerX = screenWidth * 0.5;
      const centerY = groundY - 130;

      timeline.addTween({
        start: 'phase_3_center',
        duration: dur3,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          pelican.x = centerStartX + (centerX - centerStartX) * t;
          pelican.y = centerStartY + (centerY - centerStartY) * t;
          pelican.updateFlight(dt);
        },
      });

      cumulativeTime += dur3;

      // ==============================================================
      // GIAI ĐOẠN 4: HÁ MỎ TO NHẢ NGƯỜI RA & TIẾP ĐẤT ĐÀN HỒI (~1.1s)
      // Dùng Pose API: 'flail' trên không -> đáp đất nảy đàn hồi
      // ==============================================================
      const dur4 = 1.1 * dramaFactor;
      timeline.addLabel('phase_4_regurgitate', cumulativeTime);

      const targetXMap = new Map<string, number>();

      timeline.addCue('phase_4_regurgitate', {
        label: 'regurgitate_cue',
        sfx: 'result_pop',
        visual: () => {
          ctx.reportProgress?.('nha_nguoi', 0.85);

          if (!ctx.config.reducedEffects) {
            worldScene.shake(220, 3.2);
          }

          // Nhả toàn bộ người trong bọc mỏ
          const releasedVictims = pelican.regurgitate();

          // Sắp xếp các nhân vật đáp xuống đất theo hình cánh cung cân đối
          const spreadStep = Math.min(65, (screenWidth * 0.65) / Math.max(1, releasedVictims.length));
          const startSpreadX = centerX - ((releasedVictims.length - 1) * spreadStep) / 2;

          targetXMap.clear();
          releasedVictims.forEach((item, idx) => {
            const destX = startSpreadX + idx * spreadStep;
            item.sprite.root.visible = true;
            item.sprite.root.alpha = 0;
            item.sprite.x = centerX;
            item.sprite.y = centerY;
            item.sprite.root.position.set(centerX, centerY);

            // Pose API: Vùng vẫy / lơ lửng trên không
            item.sprite.setPose('flail');

            targetXMap.set(item.sprite.id, destX);
          });
        },
      });

      timeline.addTween({
        start: 'phase_4_regurgitate',
        duration: dur4,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          chosenSprites.forEach((sp) => {
            const destX = targetXMap.get(sp.id) ?? centerX;
            sp.root.visible = true;
            sp.root.alpha = Math.min(1, t * 2.2);
            sp.x = centerX + (destX - centerX) * t;

            // Quỹ đạo cầu vồng nảy rơi xuống đất
            const arc = Math.sin(t * Math.PI) * 55;
            sp.y = centerY + (groundY - centerY) * t - arc;

            // Hiệu ứng tiếp đất đàn hồi ở 30% thời gian cuối
            if (t > 0.7) {
              const landT = (t - 0.7) / 0.3;
              sp.applyLandingBounce(landT);
            }
          });
        },
        onComplete: () => {
          chosenSprites.forEach((sp) => {
            sp.y = groundY;
            sp.root.alpha = 1;
            sp.resetPose();
            if (sp.bubble) {
              sp.bubble.restoreName();
              sp.bubble.setVisible(true);
            }
          });
        },
      });

      cumulativeTime += dur4;

      // ==============================================================
      // GIAI ĐOẠN 5: BỒ NÔNG BAY VÚT ĐI KHỎI MÀN HÌNH (~0.9s)
      // ==============================================================
      const dur5 = 0.9 * dramaFactor;
      timeline.addLabel('phase_5_exit', cumulativeTime);

      timeline.addCue('phase_5_exit', {
        label: 'exit_cue',
        sfx: 'pelican_swoop',
        visual: () => {
          ctx.reportProgress?.('bay_di', 0.95);
          // Đám đông bình tĩnh trở lại tư thế đi bộ bình thường
          allSprites.forEach((s) => s.resetPose());
        },
      });

      const exitStartX = pelican.x;
      const exitStartY = pelican.y;
      const exitTargetX = screenWidth + targetWingspan;
      const exitTargetY = -140;

      timeline.addTween({
        start: 'phase_5_exit',
        duration: dur5,
        ease: ChoreoEase.easeInQuad,
        onUpdate: (t, _eased, dt) => {
          pelican.x = exitStartX + (exitTargetX - exitStartX) * t;
          pelican.y = exitStartY + (exitTargetY - exitStartY) * t;
          pelican.updateFlight(dt);
        },
      });

      // Chạy toàn bộ trục thời gian ChoreoTimeline
      await timeline.play({ reducedEffects: ctx.config.reducedEffects });

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      timeline.cancel();

      if (pelican.parent) {
        pelican.parent.removeChild(pelican);
      }
      pelican.destroy({ children: true });

      // Phục hồi nguyên vẹn các nhân vật
      chosenSprites.forEach((sprite) => {
        sprite.root.visible = true;
        sprite.root.alpha = 1;
        sprite.root.scale.set(1, 1);
        sprite.resetPose();
      });
      allSprites.forEach((s) => s.resetPose());
    }
  },
};
