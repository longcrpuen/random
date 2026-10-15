import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { PelicanActor } from './pelican-actor';
import { DizzyStarsEffect } from './dizzy-stars';
import { SpitParticlesEffect } from './spit-particles';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { audio } from '../../audio/api';
import { soundEffects } from '../../audio/sound-effects';
import { speech } from '../../world/speech';
import { backdrop } from '../../world/scene/backdrop';
import { Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';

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

export const PELICAN_DIZZY_QUIPS = [
  'Toàn mùi cá... tanh quá!',
  'Chóng mặt quá, sao bay tùm lum!',
  'Ủa tui vừa bị ĩa ra hả trời?!',
  'Cứu tui, ướt nhẹp cả người rồi!',
  'Ai bấm nút quay cuồng zậy?!',
  'Hết hồn chim én... à bồ nông!',
  'Đầu tui quay mòng mòng nè!',
  'Cái mỏ nó như cái nhà lầu!',
];

/**
 * Chế độ bốc thăm Bồ Nông (Pelican Mode) — Phase 3e
 *
 * - Dựng lại bộ xương mỏ: Mỏ trên và mỏ dưới cùng xoay quanh MỘT điểm bản lề duy nhất (Hinge Pivot).
 * - Túi da (Gular Pouch) là bezier kết nối liên tục từ mép mỏ dưới tới cổ họng, căng ra theo góc mở mỏ
 *   và phồng theo số người bên trong. Tuyệt đối không bao giờ hở khe, không xuyên mỏ.
 * - Ý TƯỞNG MỚI (Phase 3e): Sau khi ngoạm, bồ nông bay vào giữa màn hình, vươn cổ rồi "ĨA RA" / phun ra
 *   đúng những người vừa ngoạm (nếu ngoạm 2 người thì ĩa ra đúng 2 người đó, theo thứ tự):
 *   + Mỏ vươn cổ rồi phun ra từng người theo cung parabol hài hước kèm giọt nước bọt / bong bóng cute.
 *   + Người xoay tít rồi đáp xuống đất có hiệu ứng squash & bounce, choáng váng với vòng sao quay trên đầu,
 *     bubble tên nảy lên, rồi chuẩn bị mở popup kết quả.
 *   + Túi mỏ xẹp dần theo mỗi người được ĩa ra (spitOnePerson).
 * - Sải cánh đạt 50-60% chiều rộng màn hình, luôn hiển thị trên đám đông (ufoLayer).
 * - Tác động lên toàn bộ diễn viên trong Actor Registry: Gió từ cánh vỗ làm NPC, thú, props rung lắc (wind, panic).
 * - Hiệu ứng nền: backdrop.setEffect('wind', { intensity: 1.0 }), backdrop.setEffect('shake', { intensity: 0.4 })
 *   khi sà xuống, bóng bồ nông trượt trên mặt đất và các tầng nền.
 * - Thoại qua Speech API: speech.say(personId, text, { owner: 'pelican', ttl }), tự động dọn sạch.
 * - Âm thanh khớp khung hình qua Audio API: pelican_swoop, pelican_gulp, pelican_spit, pelican_splat / result_pop.
 * - Khẳng định Dev assertion: assertTargetIsChosen(person.id, chosen) cho mọi mục tiêu.
 * - Hỗ trợ mượt mà mọi quy mô N = 1, 2, 5, 15 với nam/nữ/khác/thú preset.
 */
export const pelicanMode: PickMode = {
  id: 'pelican',
  name: 'Bồ Nông',
  description:
    'Bồ nông cute khổng lồ sà xuống ngoạm người vào túi mỏ phồng to rồi bay vào giữa ĩa ra từng người',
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
      ctx.reportProgress?.('ngoam_nguoi', 0.5);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('ia_ra', 0.8);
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

    // Kiểm tra cấu hình hiển thị câu thoại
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

    // Bóng bồ nông trượt trên mặt đất
    const pelicanShadow = new Graphics();
    pelicanShadow
      .ellipse(0, 0, 75, 18)
      .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.22 });
    worldScene.crowdManager.charactersContainer.addChild(pelicanShadow);

    const dizzyEffects: DizzyStarsEffect[] = [];
    const spitParticlesList: SpitParticlesEffect[] = [];
    const timeline = new ChoreoTimeline();

    // Cập nhật liên tục các hiệu ứng phụ (vòng sao, hạt nước bọt, bóng đổ)
    timeline.addTween({
      start: 0,
      duration: 30, // Chạy xuyên suốt timeline
      ease: ChoreoEase.linear,
      onUpdate: (_progress, _eased, dt) => {
        dizzyEffects.forEach((d) => d.update(dt));
        for (let i = spitParticlesList.length - 1; i >= 0; i--) {
          const sp = spitParticlesList[i]!;
          sp.update(dt);
          if (sp.isFinished) {
            if (sp.parent) sp.parent.removeChild(sp);
            sp.destroy({ children: true });
            spitParticlesList.splice(i, 1);
          }
        }

        // Cập nhật bóng bồ nông trên mặt đất
        if (pelicanShadow.parent) {
          pelicanShadow.x = pelican.x;
          pelicanShadow.y = groundY + 14;
          const altitude = Math.max(0, groundY - pelican.y);
          const shadowScale = Math.max(0.5, 1.25 - altitude / 320);
          pelicanShadow.scale.set(
            shadowScale * (pelican.getWingspan() / pelican.baseWingspan) * 0.65,
            shadowScale * 0.45
          );
          pelicanShadow.alpha = Math.max(0.06, 0.25 - altitude / 550);
        }
      },
    });

    try {
      // ==============================================================
      // GIAI ĐOẠN 1: BỒ NÔNG BAY VÀO TỪ TRÊN CAO (~1.3s)
      // Tác động nền: backdrop.setEffect('wind', { intensity: 1.0 })
      // Tác động diễn viên: actors.applyEffectToAll('wind' / 'panic')
      // ==============================================================
      const dur1 = 1.3 * dramaFactor;
      timeline.addLabel('phase_1_fly_in', 0);

      timeline.addCue('phase_1_fly_in', {
        label: 'pelican_arrive_cue',
        sfx: 'pelican_swoop',
        visual: () => {
          ctx.reportProgress?.('bay_vao', 0.15);

          // 1. Hiệu ứng nền: Gió mạnh làm lay cờ, băng rôn, cây cối NEU
          backdrop.setEffect('wind', { intensity: 1.0 });

          // 2. Tác động toàn bộ diễn viên trong Actor Registry: Gió cánh vỗ làm rung lắc
          worldScene.actors.applyEffectToAll('wind', { intensity: 0.95, direction: 1 });
          worldScene.actors.applyEffectToKind('person', 'panic', { intensity: 0.85 });
          worldScene.actors.applyEffectToKind('npc', 'panic', { intensity: 0.75 });
          worldScene.actors.applyEffectToKind('creature', 'panic', { intensity: 0.8 });

          if (showCaptions) {
            // Thoại hoảng hốt qua Speech API (owner: 'pelican')
            bystanders.slice(0, 4).forEach((sprite, idx) => {
              const quip =
                getPanicLine('pelican', ctx.config) ||
                PELICAN_PANIC_QUIPS[(idx + ctx.round) % PELICAN_PANIC_QUIPS.length]!;
              speech.say(sprite.id, quip, { owner: 'pelican', ttl: 2200 });
            });

            // Người qua đường gần tâm né dạt sang hai bên
            bystanders.forEach((b) => {
              if (Math.abs(b.x - screenWidth * 0.5) < 180) {
                b.x += b.x < screenWidth * 0.5 ? -60 : 60;
              }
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
          pelican.y = entryStartY + (entryTargetY - entryStartY) * t + Math.sin(t * Math.PI * 2) * 18;
          pelican.updateFlight(dt);
        },
      });

      // ==============================================================
      // GIAI ĐOẠN 2: SÀ XUỐNG NGOẠM TỪNG NGƯỜI TRÚNG (N >= 1)
      // Khóa mục tiêu theo personId, mỏ chạm đúng tọa độ nhân vật
      // CUE ĐỒNG BỘ: Mỏ đóng - Người biến mất - Túi phồng cùng 1 nhãn
      // ==============================================================
      const victimCount = chosenSprites.length;
      let cumulativeTime = dur1;

      // Nhịp điệu thích ứng thích hợp cho cả N = 1, 2, 5, 15
      const perVictimSwoopDur =
        (victimCount === 1 ? 0.62 : Math.max(0.24, 0.65 / Math.pow(victimCount, 0.4))) * dramaFactor;
      const perVictimLiftDur =
        (victimCount === 1 ? 0.38 : Math.max(0.16, 0.36 / Math.pow(victimCount, 0.4))) * dramaFactor;

      for (let i = 0; i < victimCount; i++) {
        const victim = chosenSprites[i]!;

        // Khẳng định Dev assertion tại từng bước khóa mục tiêu
        assertTargetIsChosen(victim.id, chosen);

        const swoopLabel = `swoop_down_${i}`;
        const swallowLabel = `swallow_snap_${i}`;
        const liftLabel = `lift_up_${i}`;

        timeline.addLabel(swoopLabel, cumulativeTime);

        timeline.addCue(swoopLabel, {
          sfx: 'pelican_swoop',
          visual: () => {
            // Pose API: Người bị nhắm tới giơ tay đầu hàng
            victim.setPose('armsUp');
            if (showCaptions) {
              const quip = getPanicLine('pelican', ctx.config) || 'Á á cái mỏ to kìa!';
              speech.say(victim.id, quip, { owner: 'pelican', ttl: 1500 });
            }

            // Hiệu ứng nền: Rung nhẹ khi bồ nông sà sát mặt đất
            backdrop.setEffect('shake', { intensity: 0.4, duration: 0.25 });
          },
        });

        // Tính toán tọa độ sà xuống để chóp mỏ chạm CHÍNH XÁC vào nhân vật
        const swoopStartX = i === 0 ? entryTargetX : pelican.x;
        const swoopStartY = i === 0 ? entryTargetY : pelican.y;

        const beakOffset = pelican.getBeakContactOffset();
        const pelicanScaleX = pelican.scale.x;
        const pelicanScaleY = pelican.scale.y;

        const targetX = victim.x - beakOffset.x * pelicanScaleX;
        const targetY = victim.y - 18 - beakOffset.y * pelicanScaleY;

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

            // 4. Túi mỏ nuốt người, phồng to dần theo số người và rung nảy đàn hồi
            pelican.swallowPerson(victim);
            pelican.triggerPouchJiggle();

            // Màn hình rung nhẹ
            if (!ctx.config.reducedEffects) {
              worldScene.shake(180, 2.2);
            }

            ctx.reportProgress?.('ngoam_nguoi', 0.2 + 0.35 * ((i + 1) / victimCount));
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
      // GIAI ĐOẠN 3: BAY VÀO CHÍNH GIỮA MÀN HÌNH & VƯƠN CỔ LẤY ĐÀ (~0.7s)
      // ==============================================================
      const dur3 = 0.7 * dramaFactor;
      timeline.addLabel('phase_3_center', cumulativeTime);

      const centerStartX = pelican.x;
      const centerStartY = pelican.y;
      const centerX = screenWidth * 0.5;
      const centerY = groundY - 150;

      timeline.addTween({
        start: 'phase_3_center',
        duration: dur3,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          pelican.x = centerStartX + (centerX - centerStartX) * t;
          pelican.y = centerStartY + (centerY - centerStartY) * t;

          // Vươn cổ ngửa nhẹ ra sau lấy đà chuẩn bị "ĩa" (Anticipation)
          pelican.neckHeadContainer.rotation = -Math.sin(t * Math.PI) * 0.22;
          pelican.updateFlight(dt);
        },
        onComplete: () => {
          pelican.neckHeadContainer.rotation = 0;
        },
      });

      cumulativeTime += dur3;

      // ==============================================================
      // GIAI ĐOẠN 4: "ĨA RA" / PHUN RA TỪNG NGƯỜI VỪA NGOẠM THEO THỨ TỰ
      // - Mỏ vươn cổ rồi phun từng người theo cung parabol hài hước kèm giọt nước bọt / bong bóng
      // - Người xoay tít rồi đáp xuống đất có hiệu ứng squash & bounce
      // - Choáng váng với vòng sao quay trên đầu, bubble tên nảy lên
      // - Túi mỏ xẹp dần theo mỗi người được nhả ra
      // ==============================================================
      const spreadStep = Math.min(65, (screenWidth * 0.65) / Math.max(1, victimCount));
      const startSpreadX = centerX - ((victimCount - 1) * spreadStep) / 2;

      // Nhịp phun thích ứng: N=1 chậm rãi, N=15 bắn liên thanh vui nhộn
      const perVictimSpitInterval =
        victimCount === 1 ? 0.75 : Math.max(0.28, 0.85 / Math.pow(victimCount, 0.45));
      const perVictimFlightDur =
        victimCount === 1 ? 0.65 : Math.max(0.35, 0.65 / Math.pow(victimCount, 0.35));

      for (let k = 0; k < victimCount; k++) {
        const spitLaunchLabel = `spit_launch_${k}`;
        const spitLandLabel = `spit_land_${k}`;
        const destX = startSpreadX + k * spreadStep;

        timeline.addLabel(spitLaunchLabel, cumulativeTime);

        // A. CUE PHUN RA: Mỏ há to ngoác, túi xẹp 1 nấc, người bắn ra cùng hạt bọt
        timeline.addCue(spitLaunchLabel, {
          label: `cue_spit_${k}`,
          sfx: () => soundEffects.playPelicanSpit(),
          visual: () => {
            // Mỏ há to cực đại và cổ dướn mạnh về phía trước (Heave forward)
            pelican.beakOpenRatio = 1.0;
            pelican.neckHeadContainer.rotation = 0.24;

            // Nhả ĐÚNG 1 người ra: Túi mỏ xẹp bớt 1 nấc tương ứng!
            const released = pelican.spitOnePerson();
            if (released) {
              const sp = released.sprite;
              sp.root.visible = true;
              sp.root.alpha = 1;
              sp.setPose('flail');

              // Tọa độ chóp mỏ lúc phun
              const beakOffset = pelican.getBeakContactOffset();
              const spitStartX = pelican.x + beakOffset.x * pelican.scale.x;
              const spitStartY = pelican.y + beakOffset.y * pelican.scale.y;

              sp.x = spitStartX;
              sp.y = spitStartY;
              sp.root.position.set(spitStartX, spitStartY);

              // Sinh chùm giọt nước bọt & bong bóng hoạt hình
              const spitFx = new SpitParticlesEffect(
                spitStartX,
                spitStartY,
                destX >= spitStartX ? 1 : -1
              );
              worldScene.crowdManager.charactersContainer.addChild(spitFx);
              spitParticlesList.push(spitFx);
            }

            ctx.reportProgress?.('ia_ra', 0.55 + 0.35 * ((k + 1) / victimCount));
          },
        });

        // B. TWEEN CUNG PARABOL & XOAY TÍT
        const victimSprite = chosenSprites[k]!;
        const spitStartX = pelican.x;
        const spitStartY = pelican.y;

        timeline.addTween({
          start: spitLaunchLabel,
          duration: perVictimFlightDur,
          ease: ChoreoEase.linear,
          onUpdate: (t) => {
            // Khép dần mỏ lại sau cú phun
            if (t > 0.4) {
              pelican.beakOpenRatio = Math.max(0, 1.0 - (t - 0.4) * 2.5);
              pelican.neckHeadContainer.rotation = Math.max(0, 0.24 - (t - 0.4) * 0.6);
              pelican.updateBeakAndPouch();
            }

            // Quỹ đạo Parabol: Bay vọt lên rồi rơi xuống đất
            const arcHeight = Math.sin(t * Math.PI) * (victimCount > 5 ? 65 : 90);
            victimSprite.x = spitStartX + (destX - spitStartX) * t;
            victimSprite.y = spitStartY + (groundY - spitStartY) * t - arcHeight;
            victimSprite.root.position.set(victimSprite.x, victimSprite.y);

            // Người xoay tít 2-3 vòng trên không
            victimSprite.root.rotation = t * Math.PI * 4;

            // Hiệu ứng tiếp đất squash & bounce ở 25% thời gian cuối
            if (t > 0.75) {
              const landT = (t - 0.75) / 0.25;
              const squash = Math.sin(landT * Math.PI);
              victimSprite.root.scale.set(1 + squash * 0.35, 1 - squash * 0.35);
            }
          },
        });

        // C. CUE ĐÁP ĐẤT: Squash nảy đàn hồi, vòng sao choáng váng, bubble tên nảy lên
        timeline.addLabel(spitLandLabel, cumulativeTime + perVictimFlightDur);

        timeline.addCue(spitLandLabel, {
          label: `cue_land_${k}`,
          sfx: 'result_pop',
          visual: () => {
            soundEffects.playSquashBounce();
            audio.play('result_pop');

            victimSprite.y = groundY;
            victimSprite.root.position.set(destX, groundY);
            victimSprite.root.rotation = 0;
            victimSprite.root.scale.set(1, 1);
            victimSprite.resetPose();

            // Hiệu ứng vòng sao choáng váng quay trên đầu
            const dizzy = new DizzyStarsEffect();
            dizzy.position.set(0, -68);
            victimSprite.root.addChild(dizzy);
            dizzyEffects.push(dizzy);

            // Bubble tên nảy lên nổi bật
            if (victimSprite.bubble) {
              victimSprite.bubble.restoreName();
              victimSprite.bubble.setVisible(true);
            }

            // Thoại choáng váng hài hước qua Speech API
            if (showCaptions) {
              const quip =
                PELICAN_DIZZY_QUIPS[(k + ctx.round) % PELICAN_DIZZY_QUIPS.length]!;
              speech.say(victimSprite.id, quip, { owner: 'pelican', ttl: 3500 });
            }

            // Camera rung nhẹ khi tiếp đất
            if (!ctx.config.reducedEffects) {
              worldScene.shake(160, 2.0);
            }
          },
        });

        cumulativeTime += perVictimSpitInterval;
      }

      // Thời gian dừng lại để người xem tận hưởng màn choáng váng và tên nảy lên (~0.8s)
      const durDizzy = 0.8 * dramaFactor;
      timeline.addLabel('phase_dizzy_pause', cumulativeTime);
      cumulativeTime += durDizzy;

      // ==============================================================
      // GIAI ĐOẠN 5: BỒ NÔNG BAY VÚT ĐI KHỎI MÀN HÌNH (~0.85s)
      // Mắt cười híp mãn nguyện, sải cánh bay vút
      // ==============================================================
      const dur5 = 0.85 * dramaFactor;
      timeline.addLabel('phase_5_exit', cumulativeTime);

      timeline.addCue('phase_5_exit', {
        label: 'exit_cue',
        sfx: 'pelican_swoop',
        visual: () => {
          ctx.reportProgress?.('bay_di', 0.95);
          // Đám đông bình tĩnh trở lại tư thế đi bộ bình thường
          allSprites.forEach((s) => s.resetPose());
          worldScene.actors.resetAll();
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

      // Dọn dẹp hiệu ứng phụ
      dizzyEffects.forEach((d) => {
        if (d.parent) d.parent.removeChild(d);
        d.destroy({ children: true });
      });
      spitParticlesList.forEach((sp) => {
        if (sp.parent) sp.parent.removeChild(sp);
        sp.destroy({ children: true });
      });

      if (pelicanShadow.parent) {
        pelicanShadow.parent.removeChild(pelicanShadow);
      }
      pelicanShadow.destroy();

      if (pelican.parent) {
        pelican.parent.removeChild(pelican);
      }
      pelican.destroy({ children: true });

      // Phục hồi nguyên vẹn các nhân vật
      chosenSprites.forEach((sprite) => {
        sprite.root.visible = true;
        sprite.root.alpha = 1;
        sprite.root.scale.set(1, 1);
        sprite.root.rotation = 0;
        sprite.resetPose();
      });
      allSprites.forEach((s) => s.resetPose());

      // Dọn dẹp toàn bộ hiệu ứng nền và thoại theo Hợp đồng Phase 3e
      backdrop.resetEffect('wind');
      backdrop.resetEffect('shake');
      worldScene.actors.resetAll();
      speech.clearByOwner('pelican');
    }
  },
};
