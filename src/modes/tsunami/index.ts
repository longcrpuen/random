import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { TsunamiWaveActor } from './wave-actor';
import { UnderwaterEnvironment } from './underwater';
import { AirBubbleActor } from './bubble-actor';
import { soundEffects } from '../../audio/sound-effects';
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
];

/**
 * Hàm điều khiển dòng thời gian diễn hoạt theo thời gian thực (60 FPS)
 */
function animateTimeline(
  durationMs: number,
  onFrame: (t: number, dt: number) => void
): Promise<void> {
  return new Promise((resolve) => {
    let lastTime = performance.now();
    const startTime = lastTime;

    function frame(now: number) {
      const elapsed = now - startTime;
      const dt = Math.min(3, Math.max(0.1, (now - lastTime) / 16.666));
      lastTime = now;
      const t = Math.min(1, elapsed / durationMs);

      onFrame(t, dt);

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(frame);
  });
}

/**
 * Chế độ bốc thăm Sóng Thần (Tsunami Mode)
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

    // Hệ số thời gian theo dramaLevel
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

    try {
      // ==============================================================
      // GIAI ĐOẠN A: BÁO HIỆU (~1.8s)
      // Còi cảnh báo kawaii, chim bay tán loạn, người nhìn sang phải
      // ==============================================================
      ctx.reportProgress?.('bao_hieu', 0.2);
      soundEffects.playCuteSiren();

      // Mọi người dừng bước, quay đầu nhìn sang phải (nơi sóng sắp ập đến)
      allSprites.forEach((sprite, idx) => {
        sprite.isControlled = true;
        sprite.direction = 1; // Hướng mặt sang phải
        if (sprite.bubble && sprite.alive) {
          const quip = TSUNAMI_PANIC_QUIPS[(idx + ctx.round) % TSUNAMI_PANIC_QUIPS.length]!;
          sprite.bubble.setPanicText(quip, true);
        }
      });

      await animateTimeline(1600 * dramaFactor, (_t) => {});

      // ==============================================================
      // GIAI ĐOẠN B: SÓNG ỤP (~2.2s)
      // Sóng vector 3 lớp cuộn vào từ phải sang trái, cuốn xoay tròn
      // ==============================================================
      ctx.reportProgress?.('song_up', 0.45);
      soundEffects.playWaveRush();

      if (!reducedEffects) {
        worldScene.shake(380, 3.5); // Rung giật camera hoạt hình
      }

      await animateTimeline(2000 * dramaFactor, (t) => {
        wave.updateWave(t, screenWidth, screenHeight, groundY);

        // Những người bị sóng quét qua sẽ nhấc bổng lướt theo con sóng
        allSprites.forEach((sprite) => {
          if (sprite.x > wave.waveFrontX - 80) {
            const waveInfluence = Math.min(1, (sprite.x - (wave.waveFrontX - 80)) / 200);
            sprite.y = groundY - waveInfluence * 65 + Math.sin(t * 12) * 8;
            sprite.floatRotation = -waveInfluence * 0.45;
          }
        });
      });

      // ==============================================================
      // GIAI ĐOẠN C: DƯỚI NƯỚC (~2.4s)
      // Màn nước mint pastel, caustics, cá bơi, người không trúng trôi dạt
      // ==============================================================
      ctx.reportProgress?.('duoi_nuoc', 0.65);
      underwater.visible = true;
      wave.visible = false;
      soundEffects.playUnderwaterBubbles();

      // Những người KHÔNG trúng bị dòng nước cuốn trôi lềnh bềnh ra khỏi mép trái màn hình
      const sweepSpeeds = nonChosenSprites.map(() => 3.5 + Math.random() * 4);
      const sweepRotSpeeds = nonChosenSprites.map(() => (Math.random() - 0.5) * 0.08);

      await animateTimeline(2200 * dramaFactor, (t, dt) => {
        underwater.update(dt, screenWidth, screenHeight);

        // Cuốn trôi người không trúng
        nonChosenSprites.forEach((sprite, idx) => {
          sprite.x -= sweepSpeeds[idx]! * dt;
          sprite.floatRotation += sweepRotSpeeds[idx]! * dt;
          sprite.y = groundY - 35 + Math.sin(t * 8 + idx) * 18;
        });
      });

      // ==============================================================
      // GIAI ĐOẠN D: NGƯỜI TRÚNG TRONG BONG BÓNG KHÍ KHỔNG LỒ (~2.8s)
      // ==============================================================
      ctx.reportProgress?.('bong_bong_khi', 0.85);

      // Sắp xếp phân bổ các quả bong bóng khí không đè nhau
      const N = chosenSprites.length;
      const numCols = Math.min(N, N > 4 ? 4 : Math.min(4, Math.max(1, N)));
      const numRows = Math.ceil(N / numCols);

      const colSpacing = Math.min(200, (screenWidth * 0.75) / Math.max(1, numCols));
      const rowSpacing = Math.min(160, 220 / Math.max(1, numRows));
      const startGridX = screenWidth * 0.5 - ((numCols - 1) * colSpacing) / 2;
      const startGridY = groundY - 140 - ((numRows - 1) * rowSpacing) / 2;

      for (let i = 0; i < N; i++) {
        const sprite = chosenSprites[i]!;
        const col = i % numCols;
        const row = Math.floor(i / numCols);

        const bubble = new AirBubbleActor(sprite.person?.name || sprite.name || 'Người Trúng');
        bubble.targetX = startGridX + col * colSpacing;
        bubble.targetY = startGridY + row * rowSpacing;
        bubble.x = bubble.targetX;
        bubble.y = bubble.targetY + 80; // Trồi từ dưới nước lên
        bubble.scale.set(0.2, 0.2);

        bubble.attachPerson(sprite);
        worldScene.ufoLayer.addChild(bubble);
        bubbleActors.push(bubble);
      }

      // Diễn hoạt bóng khí trồi lên và phóng to đàn hồi (Overshoot bounce)
      await animateTimeline(700, (t, dt) => {
        underwater.update(dt, screenWidth, screenHeight);
        bubbleActors.forEach((bubble) => {
          const ease = 1 - Math.pow(1 - t, 3);
          bubble.y = bubble.targetY + 80 * (1 - ease);
          bubble.scale.set(0.2 + ease * 0.8, 0.2 + ease * 0.8);
        });
      });

      // Đung đưa dập dềnh giữa dòng nước trong 1.2s
      await animateTimeline(1200, (_t, dt) => {
        underwater.update(dt, screenWidth, screenHeight);
        bubbleActors.forEach((b) => b.updatePhysics(dt));
      });

      // Từng quả bóng "POP!" lần lượt (Staggered pop)
      for (let i = 0; i < bubbleActors.length; i++) {
        const bubble = bubbleActors[i]!;
        soundEffects.playBubblePop();
        bubble.pop();
        await new Promise((r) => setTimeout(r, 180));
      }

      await new Promise((r) => setTimeout(r, 400));

      // ==============================================================
      // GIAI ĐOẠN E: NƯỚC RÚT & KẾT THÚC (~1.5s)
      // Nước phẳng dần rút xuống đáy, cảnh phục hồi
      // ==============================================================
      ctx.reportProgress?.('nuoc_rut', 0.95);
      underwater.visible = false;
      wave.visible = true;

      await animateTimeline(1200 * dramaFactor, (t) => {
        wave.updateWithdraw(t, screenWidth, screenHeight);
      });

      // Phục hồi vị trí người không trúng và dọn dẹp tư thế
      for (const s of allSprites) {
        const orig = initialPositions.get(s);
        if (orig) {
          s.x = orig.x;
          s.y = orig.y;
        }
        s.resetPose();
      }

      // Trả lại sprite của người trúng về crowdManager container
      for (const bubble of bubbleActors) {
        if (bubble.attachedSprite) {
          worldScene.crowdManager.charactersContainer.addChild(bubble.attachedSprite.root);
        }
      }
    } finally {
      // Dọn dẹp sạch sẽ
      for (const b of bubbleActors) {
        b.destroy({ children: true });
      }
      wave.destroy();
      underwater.destroy();
    }
  },
};
