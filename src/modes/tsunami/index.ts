import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop, actors, speech } from '../../world/scene';
import { RisingWaterActor } from './wave-actor';
import { UnderwaterEnvironment } from './underwater';
import { AirBubbleActor, computeBubbleLayout, type BubbleSlot } from './bubble-actor';
import { audio } from '../../audio/api';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import type { PersonSprite } from '../../world/person-sprite';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine, getQuip } from '../../core/quips';

export { computeBubbleLayout, type BubbleSlot };

/**
 * Chế độ bốc thăm Sóng Thần (Tsunami Mode — Phase 3e Remake)
 * - Ý TƯỞNG MỚI: NƯỚC TRÀO TỪ DƯỚI LÊN (bỏ sóng cuộn cũ)
 * - Trình tự 4 giai đoạn chuẩn mực:
 *   A. Báo hiệu ngắn (~1.5s):
 *      + Mặt đất rung nhẹ (backdrop.setEffect('shake', { intensity: 0.5 }))
 *      + Nước rỉ ra từ cống và mép đường, chim bay tán loạn
 *      + Còi cảnh báo cute wave_warning
 *      + NPC, thú và người hoảng hốt: actors.applyEffectToKind('panic')
 *      + Thoại hoảng loạn qua speech.say (owner: 'tsunami')
 *   B. Nước dâng từ dưới đáy màn hình lên (~2.2s):
 *      + 4 lớp mặt nước lượn (tổng sin) trong suốt chồng nhau, viền bọt kem, gradient aqua/teal
 *      + Hạt nước bắn tung tóe ở mặt, ánh sáng caustics
 *      + backdrop.setEffect('waterLevel', { intensity: 0.85 }) + 'tint' (aqua) + 'lightRays'
 *      + Lực nổi: Mọi actor bị nhấc bồng bềnh (actors.applyEffectToAll('float'))
 *      + Bong bóng ôm đúng người trúng phình ra tại vị trí gốc vỉa hè
 *   C. Toàn cảnh chìm dưới nước (~2.2s):
 *      + NỀN TOÀN CÁ: Đàn cá nhỏ bơi theo boids rẻ tiền, sinh vật cute (sứa biển, rùa, cá mập con hiền lành)
 *      + Bong bóng khí liên tục từ đáy
 *      + Người KHÔNG trúng trôi nổi mềm mại ở lớp sau (nhạt hơn theo chiều sâu, vẫy tay chân chậm)
 *      + Người TRÚNG ở lớp trước: Nằm trong BONG BÓNG KHÍ ôm đúng người, nổi lên và tản đều vị trí đẹp (không đè nhau)
 *   D. Công bố & Nước rút (~2.4s):
 *      + Bong bóng nổ lần lượt theo nhãn 'pop_i': Vỡ thành giọt nước + sparkle, giải phóng người cùng khung hình
 *      + SFX bubble_pop qua Audio API, công bố tên qua speech.say
 *      + Nước rút xuống mượt, mọi actor và nền hạ cánh về chỗ cũ, backdrop.resetAllEffects()
 * - Kỹ thuật: Quad đơn cho nước thay vì filter trên từng sprite, >= 55-60 FPS, hỗ trợ reducedEffects
 * - Dev assertion: assertTargetIsChosen xác nhận 100% người trong bóng chính là chosen
 */
export const tsunamiMode: PickMode = {
  id: 'tsunami',
  name: 'Sóng Thần',
  description:
    'Nước dâng trào ngập sân trường NEU, đàn cá bơi lội và người trúng tuyển bồng bềnh trong bong bóng khí trong veo',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    // 0. DEV ASSERTION KIỂM TRA CHOSEN LIST BAN ĐẦU
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }

    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      ctx.reportProgress?.('bao_hieu', 0.2);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('song_up', 0.5);
      await new Promise((r) => setTimeout(r, 40));
      ctx.reportProgress?.('duoi_nuoc', 0.7);
      await new Promise((r) => setTimeout(r, 40));
      for (let i = 0; i < chosen.length; i++) {
        ctx.reportProgress?.(`pop_${i}`, 0.85 + (i / Math.max(1, chosen.length)) * 0.1);
        await new Promise((r) => setTimeout(r, 20));
      }
      ctx.reportProgress?.('nuoc_rut', 0.95);
      await new Promise((r) => setTimeout(r, 20));
      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, screenHeight * 0.60);

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.8;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    const reducedEffects = ctx.config.reducedEffects ?? false;

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => !s.isFiller && chosenIds.has(s.id));
    const nonChosenSprites = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Lưu lại vị trí ban đầu của mọi người để phục hồi sạch sẽ sau khi nước rút
    const initialPositions = new Map<PersonSprite, { x: number; y: number; dir: number }>();
    for (const s of allSprites) {
      initialPositions.set(s, { x: s.x, y: s.y, dir: s.direction });
    }

    // Khởi tạo các diễn viên: Nước dâng từ đáy và Môi trường dưới nước
    const risingWater = new RisingWaterActor('rising');
    risingWater.reducedEffects = reducedEffects;

    const underwater = new UnderwaterEnvironment();
    underwater.reducedEffects = reducedEffects;
    underwater.resize(screenWidth, screenHeight);
    underwater.visible = false;

    worldScene.ufoLayer.addChild(risingWater);
    worldScene.ufoLayer.addChild(underwater);

    const bubbleActors: AirBubbleActor[] = [];
    const spriteBubbleMap = new Map<PersonSprite, AirBubbleActor>();
    const bubbledSprites = new Set<PersonSprite>();

    // Phân bổ trước vị trí đích (layout slots) cho N người trúng
    const N = chosenSprites.length;
    const slots = computeBubbleLayout(N, screenWidth, screenHeight, groundY);

    const timeline = new ChoreoTimeline();

    try {
      // ==============================================================
      // GIAI ĐOẠN A: BÁO HIỆU NGẮN (~1.5s)
      // - Mặt đất rung nhẹ: backdrop.setEffect('shake', { intensity: 0.5 })
      // - Nước rỉ ra từ cống/mép đường, chim trời bay tán loạn
      // - Còi cảnh báo cute wave_warning
      // - Mọi người ngơ ngác, NPC & thú hoảng hốt: actors.applyEffectToKind('panic')
      // - Thoại hoảng loạn qua speech.say (owner: 'tsunami')
      // ==============================================================
      const durA = 1.5 * dramaFactor;
      timeline.addLabel('phase_a', 0);

      timeline.addCue('phase_a', {
        label: 'wave_warning_cue',
        sfx: 'wave_warning',
        visual: () => {
          ctx.reportProgress?.('bao_hieu', 0.2);

          // 1. Mặt đất rung nhẹ theo hợp đồng Phase 3e
          backdrop.setEffect('shake', { intensity: 0.5, duration: durA });

          // 2. Tác động lên Actor Registry: Diễn viên hoảng hốt
          actors.applyEffectToKind('person', 'panic', { intensity: 0.8 });
          actors.applyEffectToKind('npc', 'panic', { intensity: 0.8 });
          actors.applyEffectToKind('creature', 'panic', { intensity: 0.8 });

          // 3. Tư thế nhân vật: chạy tán loạn hoặc giơ tay hốt hoảng
          allSprites.forEach((sprite) => {
            sprite.isControlled = true;
            if (sprite.alive) {
              sprite.setPose(Math.random() > 0.5 ? 'panicRun' : 'armsUp', { direction: 1 });
            }
          });

          // 4. Thoại qua Speech API chuẩn mực
          const speaker = chosenSprites[0] || allSprites[0];
          if (speaker && captionsEnabled(ctx.config)) {
            const panicLine =
              getPanicLine('tsunami', ctx.config) || 'Ủa nước ở đâu rỉ ra từ cống vậy nè?!';
            speech.say(speaker.id, panicLine, {
              owner: 'tsunami',
              ttl: 2500,
            });
          }
        },
      });

      timeline.addTween({
        start: 'phase_a',
        duration: durA,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          // Cập nhật hiệu ứng vũng nước rỉ và chim bay tán loạn
          risingWater.updateWarning(t, screenWidth, screenHeight, groundY);

          // Nhún nhảy nhẹ lấy đà giật mình
          allSprites.forEach((sprite, idx) => {
            const hop = Math.abs(Math.sin(t * Math.PI * 3 + idx)) * 4;
            const orig = initialPositions.get(sprite);
            sprite.y = (orig?.y ?? groundY) - hop;
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN B: NƯỚC DÂNG TỪ DƯỚI ĐÁY MÀN HÌNH LÊN (~2.2s)
      // - 4 lớp mặt nước lượn (tổng sin) trong suốt chồng nhau, viền bọt kem, gradient aqua
      // - backdrop.setEffect('waterLevel', 0.85) + 'tint' (0x4dd0e1) + 'lightRays'
      // - Lực nổi: actors.applyEffectToAll('float') nhấc bồng bềnh mọi thực thể (người, thú, props)
      // - BONG BÓNG ÔM ĐÚNG NGƯỜI: Phình ra quanh chính nhân vật tại vị trí gốc vỉa hè
      // ==============================================================
      const durB = 2.2 * dramaFactor;
      timeline.addLabel('phase_b', durA);

      timeline.addCue('phase_b', {
        label: 'water_rising_cue',
        sfx: () => {
          audio.loop('underwater_loop');
        },
        visual: () => {
          ctx.reportProgress?.('song_up', 0.45);

          // Thiết lập hiệu ứng nền nước ngập toàn cảnh
          backdrop.setEffect('waterLevel', { intensity: 0.85 });
          backdrop.setEffect('tint', { color: 0x4dd0e1, intensity: 0.7 });
          backdrop.setEffect('lightRays', { color: 0x80deea, intensity: 0.55 });
        },
      });

      // Theo dõi thời gian bắt đầu bọc bóng của từng người trúng
      const bubbleBirthTimes = new Map<PersonSprite, number>();

      timeline.addTween({
        start: 'phase_b',
        duration: durB,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          // 1. Nước trào dâng từ đáy lên với 4 tầng sin và viền bọt kem
          risingWater.updateWaterLevel(t, screenWidth, screenHeight, dt);

          // 2. Lực nổi: Mọi actor bị nhấc bồng bềnh qua Actor Registry
          actors.applyEffectToAll('float', {
            intensity: Math.min(1.0, t * 1.2),
            phase: t * 8,
          });

          // 3. Người KHÔNG trúng: Trôi nổi dập dềnh nhẹ nhàng theo dòng nước dâng
          nonChosenSprites.forEach((sprite, idx) => {
            const orig = initialPositions.get(sprite);
            const baseY = orig?.y ?? groundY;
            sprite.setPose('dangle');
            sprite.y = baseY - t * 35 + Math.sin(t * 8 + idx) * 8;
          });

          // 4. Người TRÚNG (CHOSEN): Bong bóng phình ra quanh chính người đó tại chỗ
          chosenSprites.forEach((sprite) => {
            const orig = initialPositions.get(sprite);
            const spriteFootY = orig?.y ?? groundY;

            // Khi mực nước chạm tới chân nhân vật
            if (!bubbledSprites.has(sprite) && risingWater.currentHeight >= (screenHeight - spriteFootY - 20)) {
              bubbledSprites.add(sprite);
              bubbleBirthTimes.set(sprite, t);

              // Dev assertion: Người trong bong bóng chính là chosen
              assertTargetIsChosen(sprite.id, chosen);

              const slotIndex = chosenSprites.indexOf(sprite);
              const slot = slots[slotIndex] ?? {
                targetX: sprite.x,
                targetY: 240,
                radius: 66,
              };

              // Tạo bong bóng ngay tại tọa độ ban đầu của nhân vật
              const bubble = new AirBubbleActor(
                sprite.person?.name || sprite.name || 'Người Trúng',
                slot.radius
              );
              bubble.reducedEffects = reducedEffects;
              bubble.startX = sprite.x;
              bubble.startY = sprite.y;
              bubble.targetX = slot.targetX;
              bubble.targetY = slot.targetY;

              bubble.x = sprite.x;
              bubble.y = sprite.y;
              bubble.scale.set(0, 0);

              // Reparent: nhân vật trở thành con trực tiếp của bong bóng
              bubble.attachPerson(sprite, chosen);

              worldScene.ufoLayer.addChild(bubble);
              bubbleActors.push(bubble);
              spriteBubbleMap.set(sprite, bubble);
            }

            // Nếu đã được bọc bóng: diễn hoạt phình bóng đàn hồi quanh nhân vật
            const bubble = spriteBubbleMap.get(sprite);
            if (bubble) {
              const birthT = bubbleBirthTimes.get(sprite) ?? t;
              const age = Math.min(1, (t - birthT) / 0.28);
              bubble.setInflateProgress(age);
            }
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN C: TOÀN CẢNH CHÌM DƯỚI NƯỚC (~2.2s)
      // - NỀN TOÀN CÁ: Đàn cá boids bơi lượn, sứa biển, rùa biển, cá mập con hiền lành
      // - Bong bóng khí liên tục từ đáy
      // - Người KHÔNG trúng trôi nổi mềm mại ở lớp sau (nhạt hơn, vẫy tay chân chậm)
      // - Người TRÚNG ở lớp trước: Bong bóng nổi lên giữa và tản đều vị trí đẹp (không đè nhau)
      // ==============================================================
      const durC = 2.2 * dramaFactor;
      const timeC = durA + durB;
      timeline.addLabel('phase_c', timeC);

      timeline.addCue('phase_c', {
        label: 'underwater_scene_start',
        visual: () => {
          ctx.reportProgress?.('duoi_nuoc', 0.65);
          underwater.visible = true;
          risingWater.visible = false;

          // Đảm bảo toàn bộ chosenSprites đều đã được bọc bóng an toàn (phòng ngừa màn hình lớn)
          chosenSprites.forEach((sprite) => {
            if (!bubbledSprites.has(sprite)) {
              bubbledSprites.add(sprite);
              const slotIndex = chosenSprites.indexOf(sprite);
              const slot = slots[slotIndex] ?? {
                targetX: sprite.x,
                targetY: 240,
                radius: 66,
              };

              const bubble = new AirBubbleActor(
                sprite.person?.name || sprite.name || 'Người Trúng',
                slot.radius
              );
              bubble.reducedEffects = reducedEffects;
              bubble.startX = sprite.x;
              bubble.startY = sprite.y;
              bubble.targetX = slot.targetX;
              bubble.targetY = slot.targetY;
              bubble.x = sprite.x;
              bubble.y = sprite.y;

              bubble.attachPerson(sprite, chosen);
              worldScene.ufoLayer.addChild(bubble);
              bubbleActors.push(bubble);
              spriteBubbleMap.set(sprite, bubble);
            }
          });

          // Làm nhạt nhẹ lớp người không trúng để tạo chiều sâu thị giác (Depth Cue)
          nonChosenSprites.forEach((s) => {
            s.root.alpha = 0.72;
          });
        },
      });

      timeline.addTween({
        start: 'phase_c',
        duration: durC,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          // 1. Cập nhật môi trường dưới nước: Boids cá, sứa, rùa, cá mập con, bọt khí
          underwater.update(dt, screenWidth, screenHeight);

          // 2. Người KHÔNG trúng: Trôi nổi mềm mại ở lớp sau, nhấp nhô theo dòng nước
          nonChosenSprites.forEach((sprite, idx) => {
            const orig = initialPositions.get(sprite);
            const baseY = orig?.y ?? groundY;
            sprite.y = baseY - 45 + Math.sin(t * 6 + idx) * 14;
            sprite.floatRotation = Math.sin(t * 3 + idx) * 0.08;
          });

          // 3. Người TRÚNG: Bong bóng nổi từ vỉa hè lên và tản ra vị trí layout slots
          bubbleActors.forEach((bubble) => {
            bubble.setFlightProgress(t);
            bubble.updatePhysics(dt);
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN D: BỒNG BỀNH & CÔNG BỐ (Nổ bong bóng lần lượt theo nhãn pop_i)
      // - ChoreoTimeline nhãn 'pop_i' cho từng người trúng
      // - Vỡ thành giọt nước + sparkle, người được giải phóng cùng khung hình
      // - Âm thanh bubble_pop qua Audio API, công bố tên qua speech.say
      // ==============================================================
      const durFloat = 1.0 * dramaFactor;
      const timeFloat = timeC + durC;
      timeline.addLabel('phase_float', timeFloat);

      timeline.addTween({
        start: 'phase_float',
        duration: durFloat,
        ease: ChoreoEase.linear,
        onUpdate: (_t, _eased, dt) => {
          underwater.update(dt, screenWidth, screenHeight);
          bubbleActors.forEach((b) => b.updatePhysics(dt));
        },
      });

      // Các mốc nổ bong bóng lần lượt (Staggered Pop)
      const timePopsStart = timeFloat + durFloat;
      const staggerDelay = Math.max(0.18, 0.42 - N * 0.012) * dramaFactor;

      for (let i = 0; i < bubbleActors.length; i++) {
        const bubble = bubbleActors[i]!;
        const popTime = timePopsStart + i * staggerDelay;
        const popLabel = `pop_${i}`;
        const person = chosen[i];

        timeline.addLabel(popLabel, popTime);

        timeline.addCue(popLabel, {
          label: popLabel,
          sfx: 'bubble_pop',
          visual: () => {
            bubble.pop();
            ctx.reportProgress?.(popLabel, 0.85 + (i / Math.max(1, N)) * 0.1);

            // Công bố tên và câu thoại vui vẻ qua Speech API
            if (person) {
              const winQuip = getQuip() || `Tui sống rồi bà con ơiii!`;
              speech.say(person.id, winQuip, {
                owner: 'tsunami',
                ttl: 3000,
              });
            }
          },
        });
      }

      // Duy trì chuyển động dưới nước trong suốt chuỗi nổ
      const durAllPops = bubbleActors.length * staggerDelay + 0.6 * dramaFactor;
      timeline.addTween({
        start: timePopsStart,
        duration: durAllPops,
        ease: ChoreoEase.linear,
        onUpdate: (_t, _eased, dt) => {
          underwater.update(dt, screenWidth, screenHeight);
          bubbleActors.forEach((b) => {
            if (!b.isPopped) b.updatePhysics(dt);
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN E: NƯỚC RÚT XUỐNG MƯỢT MÀ & KẾT THÚC (~1.4s)
      // - Dừng âm thanh dưới nước
      // - Mực nước rút dần xuống đáy, mọi actor và nền hạ cánh về chỗ cũ
      // - backdrop.resetAllEffects() đưa cảnh quan về bình thường
      // ==============================================================
      const timeDrain = timePopsStart + durAllPops;
      const durDrain = 1.4 * dramaFactor;
      timeline.addLabel('phase_drain', timeDrain);

      timeline.addCue('phase_drain', {
        label: 'nuoc_rut_cue',
        sfx: () => {
          audio.stop('underwater_loop');
        },
        visual: () => {
          ctx.reportProgress?.('nuoc_rut', 0.95);
          underwater.visible = false;
          risingWater.visible = true;
        },
      });

      timeline.addTween({
        start: 'phase_drain',
        duration: durDrain,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          // Mực nước rút dần từ trên xuống đáy
          risingWater.updateWithdraw(t, screenWidth, screenHeight);
          backdrop.setEffect('waterLevel', { intensity: (1 - t) * 0.85 });

          // Người trúng và người không trúng dần hạ chân về vị trí ban đầu
          allSprites.forEach((sprite) => {
            const orig = initialPositions.get(sprite);
            if (orig) {
              const settle = 1 - Math.pow(1 - t, 2);
              sprite.y = orig.y - (1 - settle) * 35;
            }
          });
        },
      });

      // Nhãn hoàn tất
      const timeFinish = timeDrain + durDrain;
      timeline.addLabel('phase_finish', timeFinish);
      timeline.addCue('phase_finish', {
        label: 'hoan_tat_cue',
        visual: () => {
          ctx.reportProgress?.('hoan_tat', 1.0);
        },
      });

      // Chạy toàn bộ chuỗi hoạt ảnh đồng bộ ChoreoTimeline
      await timeline.play({ reducedEffects });
    } finally {
      // Dọn dẹp tuyệt đối tài nguyên
      audio.stop('underwater_loop');
      timeline.cancel();

      // Dọn sạch hiệu ứng nền và thu hồi câu thoại theo hợp đồng Phase 3e
      backdrop.resetAllEffects();
      speech.clearByOwner('tsunami');
      actors.resetAll();

      // Trả lại sprite của người trúng về charactersContainer
      for (const bubble of bubbleActors) {
        if (bubble.attachedSprite && worldScene.crowdManager) {
          worldScene.crowdManager.charactersContainer.addChild(bubble.attachedSprite.root);
        }
        bubble.destroy({ children: true });
      }

      risingWater.destroy();
      underwater.destroy();

      // Phục hồi nguyên trạng mọi sprite
      if (worldScene.crowdManager) {
        for (const s of worldScene.crowdManager.sprites) {
          const orig = initialPositions.get(s);
          if (orig) {
            s.x = orig.x;
            s.y = orig.y;
            s.direction = orig.dir;
          }
          s.root.alpha = 1;
          s.isControlled = false;
          s.resetPose();
          if (s.bubble) {
            s.bubble.restoreName();
            s.bubble.setVisible(s.alive);
          }
        }
      }
    }
  },
};
