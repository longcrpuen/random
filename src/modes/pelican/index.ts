import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { PelicanActor } from './pelican-actor';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';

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
 * Chế độ bốc thăm Bồ Nông (Pelican Mode) — Phase 3c
 * - Thiết kế vector 100% nguyên bản chuẩn phong cách cute, mập mạp, viền mận #6B3A5B dày
 * - Phóng to kích thước: Sải cánh chiếm 50-60% chiều rộng màn hình
 * - Cơ chế nuốt mồi đồng bộ tuyệt đối qua ChoreoTimeline:
 *   Mỏ đóng - người biến mất - bọc phồng to tại cùng một nhãn thời gian
 * - Bọc mỏ phồng to dần theo số người, chứa bóng người và tên
 * - Há to mỏ nhả người ra ở giữa màn hình, các nhân vật đáp đất nảy đàn hồi
 * - Toàn bộ âm thanh phát qua audio API (pelican_swoop, pelican_gulp, result_pop)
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

    // Khởi tạo diễn viên bồ nông và phóng to sải cánh đạt 50-60% chiều rộng màn hình
    const pelican = new PelicanActor();
    const targetWingspan = Math.round(screenWidth * 0.55);
    pelican.setTargetWingspan(targetWingspan);

    pelican.x = -screenWidth * 0.3;
    pelican.y = groundY - 260;
    worldScene.ufoLayer.addChild(pelican);

    const timeline = new ChoreoTimeline();

    try {
      // ==============================================================
      // GIAI ĐOẠN 1: BỒ NÔNG BAY VÀO TỪ TRÊN CAO (~1.4s)
      // Mọi người hoảng loạn, người qua đường né dạt sang hai bên
      // ==============================================================
      const dur1 = 1.4 * dramaFactor;
      timeline.addLabel('phase_1_fly_in', 0);

      timeline.addCue('phase_1_fly_in', {
        label: 'pelican_arrive_cue',
        sfx: 'pelican_swoop',
        visual: () => {
          ctx.reportProgress?.('bay_vao', 0.2);

          // Đám đông hoảng loạn la hét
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
          pelican.y = entryStartY + (entryTargetY - entryStartY) * t + Math.sin(t * Math.PI * 2) * 22;
          pelican.updateFlight(dt);
        },
      });

      // ==============================================================
      // GIAI ĐOẠN 2: SÀ XUỐNG NGOẠM TỪNG NGƯỜI TRÚNG (N >= 1)
      // Mỏ đóng - người biến mất - bọc phồng đồng bộ ở cùng một nhãn
      // ==============================================================
      const victimCount = chosenSprites.length;
      let cumulativeTime = dur1;

      // Tính toán nhịp điệu thích ứng theo số lượng người (N = 1, 2, 5, 15)
      const perVictimSwoopDur = (victimCount === 1 ? 0.65 : Math.max(0.28, 0.72 / Math.pow(victimCount, 0.38))) * dramaFactor;
      const perVictimLiftDur = (victimCount === 1 ? 0.42 : Math.max(0.18, 0.4 / Math.pow(victimCount, 0.38))) * dramaFactor;

      for (let i = 0; i < victimCount; i++) {
        const victim = chosenSprites[i]!;
        const swoopLabel = `swoop_down_${i}`;
        const swallowLabel = `swallow_snap_${i}`;
        const liftLabel = `lift_up_${i}`;

        timeline.addLabel(swoopLabel, cumulativeTime);

        // A. Điểm bắt đầu sà xuống: phát SFX lượn cánh
        timeline.addCue(swoopLabel, {
          sfx: 'pelican_swoop',
          visual: () => {
            if (victim.bubble) {
              victim.bubble.setPanicText('Á á cái mỏ kìa!', true);
            }
          },
        });

        // Tween sà xuống mục tiêu và há to mỏ
        const swoopStartX = (i === 0 ? entryTargetX : pelican.x);
        const swoopStartY = (i === 0 ? entryTargetY : pelican.y);

        timeline.addTween({
          start: swoopLabel,
          duration: perVictimSwoopDur,
          ease: ChoreoEase.easeInQuad,
          onUpdate: (t, _eased, dt) => {
            const currentVictimX = victim.x;
            const targetX = currentVictimX - 45;
            const targetY = groundY - 24;

            pelican.x = swoopStartX + (targetX - swoopStartX) * t;
            pelican.y = swoopStartY + (targetY - swoopStartY) * t;
            pelican.beakOpenRatio = t > 0.3 ? Math.min(1.0, (t - 0.3) / 0.7) : 0;
            pelican.updateBeakAndPouch();
            pelican.updateFlight(dt);
          },
        });

        cumulativeTime += perVictimSwoopDur;
        timeline.addLabel(swallowLabel, cumulativeTime);

        // B. CUE ĐỒNG BỘ TUYỆT ĐỐI: MỎ ĐÓNG - NGƯỜI BIẾN MẤT - BỌC PHỒNG CÙNG 1 NHÃN
        timeline.addCue(swallowLabel, {
          label: `cue_swallow_${i}`,
          sfx: 'pelican_gulp',
          visual: () => {
            // 1. Mỏ đóng sập lại ngay lập tức
            pelican.beakOpenRatio = 0;

            // 2. Người biến mất khỏi mặt đất
            victim.root.visible = false;
            if (victim.bubble) {
              victim.bubble.setVisible(false);
            }

            // 3. Bọc mỏ phồng to lên và rung nảy
            pelican.swallowPerson(victim);
            pelican.triggerPouchJiggle();

            // Rung nhẹ màn hình
            if (!ctx.config.reducedEffects) {
              worldScene.shake(190, 2.5);
            }

            ctx.reportProgress?.('ngoam_nguoi', 0.25 + 0.45 * ((i + 1) / victimCount));
          },
        });

        // C. Tween nhấc mình lên cao chuẩn bị cho mục tiêu tiếp theo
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
            pelican.y = (groundY - 24) + (liftTargetY - (groundY - 24)) * t;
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
      // ==============================================================
      const dur4 = 1.1 * dramaFactor;
      timeline.addLabel('phase_4_regurgitate', cumulativeTime);

      // Điểm kích hoạt nhả người: SFX result_pop, há mỏ, bung người ra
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

          // Sắp xếp các nhân vật đáp xuống đất theo hình cánh cung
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

            // Quỹ đạo cầu vồng nảy nhẹ rơi xuống đất
            const arc = Math.sin(t * Math.PI) * 55;
            sp.y = centerY + (groundY - centerY) * t - arc;

            // Hiệu ứng đàn hồi khi chạm đất ở 30% thời gian cuối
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
          // Đám đông bình tĩnh trở lại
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

      // Chạy toàn bộ trục thời gian ChoreoTimeline đồng bộ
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
