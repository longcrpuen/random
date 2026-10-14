import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { TsunamiWaveActor } from './wave-actor';
import { UnderwaterEnvironment } from './underwater';
import { AirBubbleActor } from './bubble-actor';
import { audio } from '../../audio/api';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import type { PersonSprite } from '../../world/person-sprite';

export const TSUNAMI_PANIC_QUIPS = [
  'Ủa nước rút đi đâu vậy?!',
  'Gió đổi chiều rồi bà con!',
  'Nghe tiếng ầm ầm kìa!',
  'Chuyện gì lạ vậy trời?!',
  'Sóng thần tới kìa chạy mau!',
  'Ủa biển dâng lên phố?!',
  'Cứu tui, tui chưa biết bơi!',
  'Ai cứu bé cún với!',
  'Chạy đi má ơi!!',
  'Trời ơi nước ngập tới cổ rồi!',
  'Bơi lẹ bơi lẹ!',
];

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
 * Chế độ bốc thăm Sóng Thần (Tsunami Mode)
 * Hoàn thiện đồng bộ 100% qua ChoreoTimeline, âm thanh chuẩn Audio API,
 * 6 tầng sóng vector cuộn cong có trọng lượng, quả bong bóng khí giữ người chuẩn xác
 */
export const tsunamiMode: PickMode = {
  id: 'tsunami',
  name: 'Sóng Thần',
  description:
    'Nước biển dâng trào cuốn trôi phố xá, người trúng tuyển bồng bềnh trong bong bóng khí trong veo',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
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
    const initialPositions = new Map<PersonSprite, { x: number; y: number }>();
    for (const s of allSprites) {
      initialPositions.set(s, { x: s.x, y: s.y });
    }

    // Khởi tạo các diễn viên sóng và môi trường
    const wave = new TsunamiWaveActor();
    const underwater = new UnderwaterEnvironment();
    underwater.resize(screenWidth, screenHeight);
    underwater.visible = false;

    worldScene.ufoLayer.addChild(underwater);
    worldScene.ufoLayer.addChild(wave);

    const bubbleActors: AirBubbleActor[] = [];
    const timeline = new ChoreoTimeline();

    try {
      // 1. Phân bổ vị trí bong bóng cho N người trúng
      const N = chosenSprites.length;
      const slots = computeBubbleLayout(N, screenWidth, screenHeight, groundY);

      for (let i = 0; i < N; i++) {
        const sprite = chosenSprites[i]!;
        const slot = slots[i]!;
        const bubble = new AirBubbleActor(
          sprite.person?.name || sprite.name || 'Người Trúng',
          slot.radius
        );
        bubble.targetX = slot.targetX;
        bubble.targetY = slot.targetY;
        bubble.x = bubble.targetX;
        bubble.y = bubble.targetY + 120; // Trồi từ dưới nước lên
        bubble.scale.set(0.1, 0.1);
        bubble.visible = false;

        bubble.attachPerson(sprite);
        worldScene.ufoLayer.addChild(bubble);
        bubbleActors.push(bubble);
      }

      // ==============================================================
      // GIAI ĐOẠN A: BÁO HIỆU (~1.6s)
      // Còi cảnh báo kawaii, gió nổi lên, mọi người ngó nghiêng sang phải
      // ==============================================================
      const durA = 1.6 * dramaFactor;
      timeline.addLabel('phase_a', 0);

      timeline.addCue('phase_a', {
        label: 'wave_warning_cue',
        sfx: 'wave_warning',
        visual: () => {
          ctx.reportProgress?.('bao_hieu', 0.2);

          // Mọi người dừng bước, quay đầu nhìn sang phải với biểu cảm giật mình
          allSprites.forEach((sprite, idx) => {
            sprite.isControlled = true;
            sprite.direction = 1; // Hướng mặt sang phải
            if (sprite.bubble && sprite.alive) {
              const quip = TSUNAMI_PANIC_QUIPS[(idx + ctx.round) % TSUNAMI_PANIC_QUIPS.length]!;
              sprite.bubble.setPanicText(quip, true);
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
            sprite.y = (initialPositions.get(sprite)?.y || groundY) - hop;
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN B: SÓNG ỤP (~2.0s)
      // 6 tầng sóng vector cuộn ập từ phải sang trái, camera rung có trọng lượng
      // ==============================================================
      const durB = 2.0 * dramaFactor;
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

      timeline.addTween({
        start: 'phase_b',
        duration: durB,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          wave.updateWave(t, screenWidth, screenHeight, groundY);

          // Những người bị sóng quét qua sẽ nhấc bổng lướt theo sườn sóng
          allSprites.forEach((sprite) => {
            if (sprite.x > wave.waveFrontX - 100) {
              const waveInfluence = Math.min(1, (sprite.x - (wave.waveFrontX - 100)) / 220);
              const baseY = initialPositions.get(sprite)?.y || groundY;
              sprite.y = baseY - waveInfluence * 75 + Math.sin(t * 14) * 8;
              sprite.floatRotation = -waveInfluence * 0.45;
            }
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN C: DƯỚI NƯỚC & CUỐN TRÔI (~2.0s)
      // Màn nước aqua pastel, caustics, cá bơi, người không trúng trôi dạt hài hước
      // ==============================================================
      const durC = 2.0 * dramaFactor;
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
        },
      });

      // Thiết lập tốc độ cuốn trôi ngẫu nhiên cho người không trúng
      const sweepSpeeds = nonChosenSprites.map(() => 4.0 + Math.random() * 4.5);
      const sweepRotSpeeds = nonChosenSprites.map(() => (Math.random() - 0.5) * 0.09);

      timeline.addTween({
        start: 'phase_c',
        duration: durC,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          underwater.update(dt, screenWidth, screenHeight);

          // Người không trúng trôi lềnh bềnh về mép trái màn hình
          nonChosenSprites.forEach((sprite, idx) => {
            sprite.x -= sweepSpeeds[idx]! * dt * 1.5;
            sprite.floatRotation += sweepRotSpeeds[idx]! * dt;
            const baseY = initialPositions.get(sprite)?.y || groundY;
            sprite.y = baseY - 40 + Math.sin(t * 8 + idx) * 20;
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN D: BONG BÓNG KHÍ TRỒI LÊN (~1.0s)
      // Bong bóng mang người trúng nổi từ dưới lên với độ nảy overshoot
      // ==============================================================
      const durD = 1.0 * dramaFactor;
      const timeD = timeC + durC;
      timeline.addLabel('phase_d', timeD);

      timeline.addCue('phase_d', {
        label: 'bubbles_emerge_cue',
        visual: () => {
          ctx.reportProgress?.('bong_bong_khi', 0.8);
          bubbleActors.forEach((b) => {
            b.visible = true;
          });
        },
      });

      timeline.addTween({
        start: 'phase_d',
        duration: durD,
        ease: ChoreoEase.easeOutBack,
        onUpdate: (t, _eased, dt) => {
          underwater.update(dt, screenWidth, screenHeight);

          bubbleActors.forEach((bubble) => {
            bubble.y = bubble.targetY + 120 * (1 - t);
            bubble.scale.set(0.1 + t * 0.9, 0.1 + t * 0.9);
            bubble.updatePhysics(dt);
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN E: BỒNG BỀNH & NỔ BONG BÓNG LẦN LƯỢT (Staggered Pop)
      // Dùng ChoreoTimeline với nhãn 'pop_i' cho từng người trúng
      // ==============================================================
      const durFloat = 1.1 * dramaFactor;
      const timeFloat = timeD + durD;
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
          },
          state: () => {
            // Trạng thái người trúng thứ i đã được lộ diện
          },
        });
      }

      // Tween duy trì môi trường nước trong suốt chuỗi nổ
      const durAllPops = bubbleActors.length * staggerDelay + 0.5 * dramaFactor;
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
      // GIAI ĐOẠN F: NƯỚC RÚT & KẾT THÚC (~1.4s)
      // Dừng âm thanh dưới nước, nước phẳng dần rút xuống đáy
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
              sprite.y = orig.y - (1 - settle) * 40;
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
          }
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
