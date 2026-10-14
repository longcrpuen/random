import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { TsunamiWaveActor } from './wave-actor';
import { UnderwaterEnvironment } from './underwater';
import { AirBubbleActor } from './bubble-actor';
import { audio } from '../../audio/api';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import type { PersonSprite } from '../../world/person-sprite';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine, getQuip } from '../../core/quips';

export interface BubbleSlot {
  targetX: number;
  targetY: number;
  radius: number;
}

/**
 * Thuật toán phân bổ vị trí các quả bong bóng khí thông minh
 * Đảm bảo N = 1, 2, 5, 15... quả bóng không bao giờ đè lên nhau và luôn nằm gọn trong khung hình
 */
export function computeBubbleLayout(
  count: number,
  screenWidth: number,
  screenHeight: number,
  groundY: number
): BubbleSlot[] {
  if (count <= 0) return [];

  // Xác định số cột và số hàng tối ưu
  let cols: number;
  let rows: number;

  if (count === 1) {
    cols = 1;
    rows = 1;
  } else if (count === 2) {
    cols = 2;
    rows = 1;
  } else if (count === 3) {
    cols = 3;
    rows = 1;
  } else if (count === 4) {
    cols = 2;
    rows = 2;
  } else if (count <= 6) {
    cols = 3;
    rows = 2;
  } else if (count <= 8) {
    cols = 4;
    rows = 2;
  } else if (count <= 12) {
    cols = 4;
    rows = 3;
  } else if (count <= 16) {
    cols = 4;
    rows = 4;
  } else {
    cols = 5;
    rows = Math.ceil(count / 5);
  }

  // Vùng hiển thị an toàn trên không trung (dưới vỉa hè, trên thanh công cụ)
  const availableWidth = screenWidth * 0.86;
  const availableHeight = Math.min(screenHeight * 0.58, groundY - 50);

  const maxSpacingX = availableWidth / Math.max(1, cols);
  const maxSpacingY = availableHeight / Math.max(1, rows);

  // Bán kính bóng tự thích ứng dựa trên mật độ để KHÔNG BAO GIỜ chạm hay đè nhau
  const baseRadius = Math.min(
    74,
    Math.max(34, Math.floor(Math.min(maxSpacingX * 0.40, maxSpacingY * 0.38)))
  );

  const colSpacing = Math.min(maxSpacingX, baseRadius * 2.35);
  const rowSpacing = Math.min(maxSpacingY, baseRadius * 2.35);

  const totalGridHeight = (rows - 1) * rowSpacing;

  const centerY = Math.max(baseRadius + 50, (groundY - 20) * 0.52);
  const startY = centerY - totalGridHeight * 0.5;

  const slots: BubbleSlot[] = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;

    // Căn giữa cho hàng cuối cùng nếu ít hơn số cột
    const itemsInThisRow = Math.min(cols, count - row * cols);
    const rowWidth = (itemsInThisRow - 1) * colSpacing;
    const rowStartX = screenWidth * 0.5 - rowWidth * 0.5;

    const x = rowStartX + col * colSpacing;
    const y = startY + row * rowSpacing;

    slots.push({
      targetX: x,
      targetY: y,
      radius: baseRadius,
    });
  }

  return slots;
}

/**
 * Chế độ bốc thăm Sóng Thần (Tsunami Mode — Phase 3d)
 * - Sóng cuộn khắc gỗ cute đa tầng uy dũng phong cách anime Hokusai
 * - Báo hiệu: nước rút, trời đổi màu, còi dễ thương, Pose API 'panicRun'/'armsUp'
 * - BONG BÓNG ÔM ĐÚNG NGƯỜI LIÊN TỤC: Khi sóng chạm tới, bong bóng phình ra từ chính người đó
 *   ngay tại vị trí mặt đất/vỉa hè; reparent làm con trực tiếp của bong bóng; Pose API 'flail'
 *   vùng vẫy trong nước; highlight đè lên người; sau đó nổi lên tản ra vị trí đẹp
 * - Đồng bộ 100% ChoreoTimeline với nhãn 'pop_i' cho từng người trúng
 * - SFX bubble_pop, wave_warning, wave_crash, underwater_loop qua Audio API
 * - Hỗ trợ Captions API qua captionsEnabled(), tắt thoại khi người dùng tắt
 * - Dev assertion: assertTargetIsChosen xác thực người trong bóng là chosen
 * - Hỗ trợ cả nhân vật Custom Avatar (Bò) và chế độ reducedEffects
 */
export const tsunamiMode: PickMode = {
  id: 'tsunami',
  name: 'Sóng Thần',
  description:
    'Nước biển dâng trào cuốn trôi sân trường NEU, người trúng tuyển bồng bềnh trong bong bóng khí trong veo',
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

    // Lưu lại vị trí ban đầu của mọi người để phục hồi sau khi nước rút
    const initialPositions = new Map<PersonSprite, { x: number; y: number; dir: number }>();
    for (const s of allSprites) {
      initialPositions.set(s, { x: s.x, y: s.y, dir: s.direction });
    }

    // Khởi tạo các diễn viên sóng và môi trường
    const wave = new TsunamiWaveActor('woodblock');
    wave.reducedEffects = reducedEffects;

    const underwater = new UnderwaterEnvironment();
    underwater.reducedEffects = reducedEffects;
    underwater.resize(screenWidth, screenHeight);
    underwater.visible = false;

    worldScene.ufoLayer.addChild(underwater);
    worldScene.ufoLayer.addChild(wave);

    const bubbleActors: AirBubbleActor[] = [];
    const spriteBubbleMap = new Map<PersonSprite, AirBubbleActor>();
    const bubbledSprites = new Set<PersonSprite>();

    // Phân bổ trước vị trí đích (layout slots) cho N người trúng
    const N = chosenSprites.length;
    const slots = computeBubbleLayout(N, screenWidth, screenHeight, groundY);

    const timeline = new ChoreoTimeline();

    try {
      // ==============================================================
      // GIAI ĐOẠN A: BÁO HIỆU (~1.6s)
      // Còi cảnh báo cute wave_warning, mọi người ngó nghiêng, Pose API panicRun/armsUp
      // Thoại hoảng loạn qua getPanicLine CHỈ HIỆN KHI captionsEnabled()
      // ==============================================================
      const durA = 1.6 * dramaFactor;
      timeline.addLabel('phase_a', 0);

      timeline.addCue('phase_a', {
        label: 'wave_warning_cue',
        sfx: 'wave_warning',
        visual: () => {
          ctx.reportProgress?.('bao_hieu', 0.2);

          const showCaptions = captionsEnabled(ctx.config);

          // Mọi người dừng bước, quay đầu nhìn sang phải với biểu cảm hốt hoảng
          allSprites.forEach((sprite) => {
            sprite.isControlled = true;
            sprite.direction = 1; // Hướng mặt sang phải đón sóng

            // Pose API: chạy tán loạn hoặc giơ tay hốt hoảng
            if (sprite.alive) {
              sprite.setPose(Math.random() > 0.5 ? 'panicRun' : 'armsUp', { direction: 1 });
            }

            // Thoại hoảng loạn tuân thủ nghiêm ngặt captionsEnabled()
            if (sprite.bubble && sprite.alive) {
              const quip = showCaptions ? getPanicLine('tsunami', ctx.config) : null;
              if (quip !== null) {
                sprite.bubble.setPanicText(quip, true);
                sprite.bubble.setVisible(true);
              } else {
                sprite.bubble.setVisible(false);
              }
            }
          });
        },
      });

      timeline.addTween({
        start: 'phase_a',
        duration: durA,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          // Nhún nhảy nhẹ lấy đà giật mình
          allSprites.forEach((sprite, idx) => {
            const hop = Math.abs(Math.sin(t * Math.PI * 3 + idx)) * 4;
            const orig = initialPositions.get(sprite);
            sprite.y = (orig?.y ?? groundY) - hop;
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN B: SÓNG ỤP & BONG BÓNG BỌC NGƯỜI TẠI CHỖ (~2.2s)
      // 6 tầng sóng vector cuộn ập từ phải sang trái, camera rung có trọng lượng
      // KHI SÓNG CHẠM TỚI: Bong bóng nở ra từ chính người đó ngay tại vị trí của họ!
      // ==============================================================
      const durB = 2.2 * dramaFactor;
      timeline.addLabel('phase_b', durA);

      timeline.addCue('phase_b', {
        label: 'wave_crash_cue',
        sfx: 'wave_crash',
        visual: () => {
          ctx.reportProgress?.('song_up', 0.45);
          if (!reducedEffects) {
            worldScene.shake(1200 * dramaFactor, 4.0); // Rung lắc có trọng lượng hoạt hình
          }
        },
      });

      // Theo dõi thời gian bắt đầu bọc bóng của từng người trúng
      const bubbleBirthTimes = new Map<PersonSprite, number>();

      timeline.addTween({
        start: 'phase_b',
        duration: durB,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          wave.updateWave(t, screenWidth, screenHeight, groundY);

          // 1. NGƯỜI KHÔNG TRÚNG: Bị sóng cuốn lềnh bềnh, xoay tròn về bên trái
          nonChosenSprites.forEach((sprite) => {
            if (sprite.x > wave.waveFrontX - 80) {
              const orig = initialPositions.get(sprite);
              const baseY = orig?.y ?? groundY;
              sprite.setPose('dangle');
              sprite.y = baseY - 45 + Math.sin(t * 12) * 12;
              sprite.floatRotation = -Math.min(1.2, (sprite.x - (wave.waveFrontX - 80)) / 150);
            }
          });

          // 2. NGƯỜI ĐƯỢC CHỌN (CHOSEN): BONG BÓNG PHÌNH RA TỪ ĐÚNG VỊ TRÍ NHÂN VẬT
          chosenSprites.forEach((sprite) => {
            // Khi sóng chạm tới nhân vật (mép sóng quét qua vị trí x của sprite)
            if (!bubbledSprites.has(sprite) && wave.waveFrontX <= sprite.x + 60) {
              bubbledSprites.add(sprite);
              bubbleBirthTimes.set(sprite, t);

              // Xác nhận Dev Assertion: người trong bong bóng chính là chosen
              assertTargetIsChosen(sprite.id, chosen);

              const slotIndex = chosenSprites.indexOf(sprite);
              const slot = slots[slotIndex] ?? {
                targetX: sprite.x,
                targetY: 240,
                radius: 66,
              };

              // Tạo bóng ngay tại tọa độ hiện tại của nhân vật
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
      // GIAI ĐOẠN C: DƯỚI NƯỚC & BONG BÓNG NỔI LÊN TẢN RA VỊ TRÍ ĐẸP (~2.2s)
      // Màn nước aqua pastel, caustics, cá bơi, đồ vật trôi
      // Bong bóng mang người trúng nổi từ vị trí vỉa hè lên và tản ra vị trí layout slots
      // ==============================================================
      const durC = 2.2 * dramaFactor;
      const timeC = durA + durB;
      timeline.addLabel('phase_c', timeC);

      timeline.addCue('phase_c', {
        label: 'underwater_loop_start',
        sfx: () => {
          audio.loop('underwater_loop');
        },
        visual: () => {
          ctx.reportProgress?.('duoi_nuoc', 0.65);
          underwater.visible = true;
          wave.visible = false;

          // Đảm bảo toàn bộ chosenSprites đều đã được bọc bóng an toàn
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
        },
      });

      // Tốc độ cuốn trôi ngẫu nhiên cho người không trúng
      const sweepSpeeds = nonChosenSprites.map(() => 4.2 + Math.random() * 4.5);
      const sweepRotSpeeds = nonChosenSprites.map(() => (Math.random() - 0.5) * 0.08);

      timeline.addTween({
        start: 'phase_c',
        duration: durC,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          underwater.update(dt, screenWidth, screenHeight);

          // Người không trúng bị cuốn trôi lềnh bềnh về mép trái màn hình
          nonChosenSprites.forEach((sprite, idx) => {
            sprite.x -= sweepSpeeds[idx]! * dt * 1.5;
            sprite.floatRotation += sweepRotSpeeds[idx]! * dt;
            const baseY = initialPositions.get(sprite)?.y || groundY;
            sprite.y = baseY - 40 + Math.sin(t * 8 + idx) * 20;
          });

          // Các bong bóng nổi lên và tản dần từ (startX, startY) ra (targetX, targetY)
          bubbleActors.forEach((bubble) => {
            bubble.setFlightProgress(t);
            bubble.updatePhysics(dt);
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN D: BỒNG BỀNH & NỔ BONG BÓNG LẦN LƯỢT (Staggered Pop)
      // Dùng ChoreoTimeline với nhãn 'pop_i' cho từng người trúng
      // Nổ đúng khung hình: vỡ thành giọt nước + sparkle, giải phóng người, SFX bubble_pop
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

      // Các mốc nổ bong bóng nhãn 'pop_i'
      const timePopsStart = timeFloat + durFloat;
      const staggerDelay = Math.max(0.18, 0.42 - N * 0.012) * dramaFactor;

      for (let i = 0; i < bubbleActors.length; i++) {
        const bubble = bubbleActors[i]!;
        const popTime = timePopsStart + i * staggerDelay;
        const popLabel = `pop_${i}`;

        timeline.addLabel(popLabel, popTime);

        timeline.addCue(popLabel, {
          label: popLabel,
          sfx: 'bubble_pop',
          visual: () => {
            bubble.pop();
            ctx.reportProgress?.(popLabel, 0.85 + (i / N) * 0.1);

            // Nếu bật thoại, người trúng mừng rỡ
            if (captionsEnabled(ctx.config) && bubble.attachedSprite?.bubble) {
              const winQuip = getQuip();
              if (winQuip !== null) {
                bubble.attachedSprite.bubble.setPanicText(winQuip, false);
                bubble.attachedSprite.bubble.setVisible(true);
              }
            }
          },
          state: () => {
            // Trạng thái người trúng thứ i đã được công bố
          },
        });
      }

      // Tween duy trì môi trường nước trong suốt chuỗi nổ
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
      // GIAI ĐOẠN E: NƯỚC RÚT & KẾT THÚC (~1.4s)
      // Dừng âm thanh dưới nước, nước phẳng dần rút xuống đáy, người trúng hạ cánh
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
          wave.visible = true;
        },
      });

      timeline.addTween({
        start: 'phase_drain',
        duration: durDrain,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          wave.updateWithdraw(t, screenWidth, screenHeight);

          // Người trúng dần hạ chân xuống vỉa hè
          chosenSprites.forEach((sprite) => {
            const orig = initialPositions.get(sprite);
            if (orig) {
              const settle = 1 - Math.pow(1 - t, 2);
              sprite.y = orig.y - (1 - settle) * 35;
            }
          });
        },
      });

      // Nhãn kết thúc hoàn tất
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
      // Dọn dẹp tuyệt đối tài nguyên, dừng loop âm thanh
      audio.stop('underwater_loop');
      timeline.cancel();

      // Trả lại sprite của người trúng về crowdManager container
      for (const bubble of bubbleActors) {
        if (bubble.attachedSprite && worldScene.crowdManager) {
          worldScene.crowdManager.charactersContainer.addChild(bubble.attachedSprite.root);
        }
        bubble.destroy({ children: true });
      }

      wave.destroy();
      underwater.destroy();

      // Phục hồi vị trí người không trúng và dọn dẹp tư thế
      if (worldScene.crowdManager) {
        for (const s of worldScene.crowdManager.sprites) {
          const orig = initialPositions.get(s);
          if (orig) {
            s.x = orig.x;
            s.y = orig.y;
            s.direction = orig.dir;
          }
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
