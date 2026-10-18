import { Graphics } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { globalEventBus } from '../../core/event-bus';
import { worldScene, backdrop, actors, speech } from '../../world/scene';
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';
import { choreo, ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import { RisingWaterActor } from './wave-actor';
import { UnderwaterEnvironment } from './underwater';
import { AirBubbleActor, computeBubbleLayout, type BubbleSlot } from './bubble-actor';
import { TsunamiWaterSplash, TsunamiDizzyStars } from './landing-effect';
import { audio } from '../../audio/api';
import type { PersonSprite } from '../../world/person-sprite';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine, getQuip } from '../../core/quips';

export { computeBubbleLayout, type BubbleSlot };
export { TsunamiWaterSplash, TsunamiDizzyStars } from './landing-effect';

/**
 * 4G-09: Thuật toán Dàn Lưới Bong Bóng Toàn Màn Hình Cho Mode Sóng Thần
 * - Chiều ngang an toàn từ xMin = 185 đến xMax = 1735 (rộng 1550px)
 * - Tối đa 5 bong bóng/hàng (khoảng cách >= 310px cho bảng tên)
 * - So le tổ ong giữa hàng chẵn và lẻ, rowGapY = 152px
 */
export function computeTsunamiBubbleSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { hoverX: number; hoverY: number; bubbleScale: number } {
  const safeLeft = stageBounds.xMin + 185;
  const safeRight = stageBounds.xMax - 185;
  const usableWidth = safeRight - safeLeft; // 1550px

  // Tối đa 5 bong bóng trên 1 hàng ngang để mỗi bong bóng có >= 310px không gian ngang cho bảng tên!
  const maxCols = total <= 5 ? total : 5;
  const totalRows = Math.ceil(total / maxCols);
  const row = Math.floor(index / maxCols);
  const colInRow = index % maxCols;
  const itemsInThisRow = Math.min(maxCols, total - row * maxCols);

  // Khoảng cách ngang rộng rãi giữa các cột trong hàng:
  const colSpacing =
    itemsInThisRow <= 1 ? 0 : Math.min(340, usableWidth / (itemsInThisRow - 1));
  const rowTotalW = colSpacing * (itemsInThisRow - 1);
  let rowStartX = (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowTotalW * 0.5;

  // Dịch so le tổ ong (Honeycomb Offset) giữa hàng chẵn và hàng lẻ khi có >= 2 hàng:
  if (totalRows >= 2 && itemsInThisRow === maxCols) {
    rowStartX += row % 2 === 0 ? -28 : 28;
  }

  const hoverX = rowStartX + colInRow * colSpacing;

  // Phân bố chiều dọc từ y = 155px xuống, cách nhau 152px mỗi hàng:
  const topBaseY = totalRows <= 1 ? 260 : totalRows === 2 ? 205 : totalRows === 3 ? 165 : 140;
  const rowGapY = totalRows <= 2 ? 170 : totalRows === 3 ? 152 : 132;
  const hoverY = topBaseY + row * rowGapY;

  const bubbleScale = total <= 6 ? 1.0 : total <= 12 ? 0.9 : 0.82;
  return { hoverX, hoverY, bubbleScale };
}

let activeTimeline: ChoreoTimeline | null = null;
let isAborted: boolean = false;

/**
 * Chế độ bốc thăm Sóng Thần (Tsunami Mode — Phase 3f)
 * - Ý TƯỞNG: NƯỚC TRÀO TỪ DƯỚI LÊN & BONG BÓNG ÔM NGƯỜI
 * - Trình tự 5 giai đoạn hoàn thiện chuẩn Phase 3f:
 *   A. Báo hiệu ngắn (~1.5s):
 *      + Rung mặt đất (backdrop.setEffect('shake', { intensity: 0.5 }))
 *      + Nước rỉ từ cống và mép đường, chim trời bay tán loạn
 *      + Còi cảnh báo wave_warning, mọi người hoảng loạn (actors.applyEffectToKind('panic'))
 *      + Thoại hoảng hốt qua speech.say (owner: 'tsunami')
 *   B. Nước dâng từ đáy lên (~2.2s):
 *      + 4 tầng mặt nước lượn bao trọn toàn bộ stage.bounds (hỗ trợ 16:9, 21:9, 32:9)
 *      + Bọt kem mềm mại, ánh sáng caustics lung linh, hạt nước bắn
 *      + Lực nổi: mọi actor bị nhấc bồng bềnh (actors.applyEffectToAll('float'))
 *      + Bong bóng khí phình to ôm đúng người trúng theo actorScale ('vua' 1.0 / 'lon' 1.35 / 'rat_lon' 1.7)
 *   C. Toàn cảnh chìm dưới nước (~2.2s):
 *      + NỀN TOÀN CÁ: Đàn cá boids, sứa biển, rùa biển, cá mập con hiền lành
 *      + Bong bóng khí liên tục từ đáy, đồ vật đường phố trôi dạt dí dỏm
 *      + Người trúng trong bong bóng nổi lên giữa màn hình và tản đều ra vị trí layout không đè nhau
 *      + Camera Dynamic Focus: camera.focus(...) zoom 1.3 vào nhóm bong bóng nổi bật
 *   D. Nước rút, bong bóng nổ & người RƠI THẬT SỰ xuống đất (~2.8s):
 *      + Trình tự cho từng người (nhãn 'pop_i' và 'fall_i'):
 *        * 'pop_i': Bong bóng nổ vỡ thành giọt nước + sparkle StyleKit + âm thanh bubble_pop
 *        * Nhả người ra: Rơi tự do theo gia tốc trọng trường g = 9.8 từ trên cao xuống mặt đất
 *        * 'fall_i' (tiếp đất): Bắn nước tung tóe (TsunamiWaterSplash), nảy đàn hồi (squash & bounce),
 *          vòng sao choáng váng quay trên đầu (TsunamiDizzyStars)
 *        * CÔNG BỐ TÊN NGAY LẬP TỨC khi chạm đất: Khớp 100% hình, tiếng và sự kiện
 *        * N > 1: So le nhịp nhàng, vui nhộn
 *      + Nước rút dần từ trên xuống đáy phẳng lặng, mọi actor khác hạ cánh an toàn về vị trí ban đầu
 *   E. Kết thúc & Dọn sạch:
 *      + Nền và tint trở về bình thường, backdrop.resetAllEffects() dọn sạch
 *      + Camera reset mượt mà, phục hồi nguyên trạng
 *   - Chốt chặn an toàn: choreo.step bảo vệ bước, hỗ trợ tsunamiMode.abort(reason)
 *   - 100% đường nét qua StyleKit (viền mận #6B3A5B, round join/cap)
 */
export function drawAnimeImpactStar8(
  g: Graphics,
  cx: number,
  cy: number,
  outerRadius: number,
  fillColor = 0xFFF7F2,
  strokeColor = 0xF72585
): void {
  const innerRadius = outerRadius * 0.28;
  const numPoints = 16;
  for (let k = 0; k < numPoints; k++) {
    const angle = (k * Math.PI) / 8 - Math.PI / 2;
    const r = k % 2 === 0 ? outerRadius : innerRadius;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (k === 0) {
      g.moveTo(px, py);
    } else {
      g.lineTo(px, py);
    }
  }
  g.closePath();
  g.fill({ color: fillColor });
  g.stroke({ color: strokeColor, width: 3.5 });
}

export interface TsunamiPickMode extends PickMode {
  explodeCapturedBubblesAnimeFX(bubbles: AirBubbleActor[]): Promise<void>;
}

export const tsunamiMode: TsunamiPickMode = {
  id: 'tsunami',
  name: 'Sóng Thần',
  description:
    'Nước dâng trào ngập sân trường NEU, đàn cá bơi lội, người trúng tuyển bồng bềnh trong bong bóng khí rồi rơi ngoạn mục xuống đất',
  weight: 5,

  abort(reason?: string): void {
    void reason;
    isAborted = true;
    if (activeTimeline) {
      activeTimeline.cancel();
      activeTimeline = null;
    }
    backdrop.resetAllEffects();
    actors.resetAll();
    speech.clearByOwner('tsunami');
    stage.clearAllWinnerNamePills();
    camera.reset(0.2).catch(() => {});
  },

  /**
   * 4B-04: Kích hoạt và chờ đợi hiệu ứng nổ bong bóng Anime 2D FX (950ms)
   */
  async explodeCapturedBubblesAnimeFX(bubbles: AirBubbleActor[]): Promise<void> {
    if (!bubbles || bubbles.length === 0) return;
    await Promise.all(bubbles.map((b) => b.pop()));
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    isAborted = false;

    // 0. DEV ASSERTION KIỂM TRA CHOSEN LIST BAN ĐẦU
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }

    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      ctx.reportProgress?.('intro', 0.2);
      ctx.reportProgress?.('bao_hieu', 0.2);
      await new Promise((r) => setTimeout(r, 20));
      ctx.reportProgress?.('action', 0.5);
      ctx.reportProgress?.('song_up', 0.5);
      await new Promise((r) => setTimeout(r, 20));
      ctx.reportProgress?.('duoi_nuoc', 0.7);
      ctx.reportProgress?.('bubble_float', 0.75);
      await new Promise((r) => setTimeout(r, 20));
      for (let i = 0; i < chosen.length; i++) {
        ctx.reportProgress?.(`pop_${i}`, 0.80 + (i / Math.max(1, chosen.length)) * 0.04);
        await new Promise((r) => setTimeout(r, 10));
        ctx.reportProgress?.(`fall_${i}`, 0.84 + (i / Math.max(1, chosen.length)) * 0.04);
        await new Promise((r) => setTimeout(r, 10));
        ctx.reportProgress?.(`landed_${i}`, 0.88 + (i / Math.max(1, chosen.length)) * 0.04);
        await new Promise((r) => setTimeout(r, 10));
      }
      ctx.reportProgress?.('outro', 0.95);
      ctx.reportProgress?.('nuoc_rut', 0.96);
      await new Promise((r) => setTimeout(r, 20));
      ctx.reportProgress?.('result:show', 1.0);
      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;

    // Trích xuất biên sân khấu an toàn từ StageManager
    const stageBounds = stage?.bounds || {
      xMin: 0,
      xMax: screenWidth,
      yMin: 0,
      yMax: screenHeight,
      width: screenWidth,
      height: screenHeight,
      minX: 0,
      maxX: screenWidth,
      minY: 0,
      maxY: screenHeight,
    };

    // Hệ số kích thước nhân vật (actorScale)
    const actorScale = stage?.getActorScale(ctx.config) ?? 1.35;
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
    const initialPositions = new Map<
      PersonSprite,
      { x: number; y: number; dir: number; scaleX: number; scaleY: number }
    >();
    for (const s of allSprites) {
      initialPositions.set(s, {
        x: s.x,
        y: s.y,
        dir: s.direction,
        scaleX: s.root.scale.x,
        scaleY: s.root.scale.y,
      });
    }

    // Vùng nhìn thấy thực tế (visibleRect)
    const visibleRect = stage?.visibleRect || {
      x: 0,
      y: 0,
      width: screenWidth,
      height: screenHeight,
      centerX: screenWidth * 0.5,
      centerY: screenHeight * 0.5,
    };

    // Khởi tạo các diễn viên: Nước dâng từ đáy và Môi trường dưới nước
    const risingWater = new RisingWaterActor('rising');
    risingWater.reducedEffects = reducedEffects;
    risingWater.stageBounds = stageBounds;
    risingWater.visibleRect = visibleRect;

    const underwater = new UnderwaterEnvironment();
    underwater.reducedEffects = reducedEffects;
    underwater.resize(screenWidth, screenHeight, stageBounds, visibleRect);
    underwater.visible = false;

    // Lắng nghe resize / fullscreenchange để tính lại kích thước bao phủ hai bên (J1)
    const onStageResize = () => {
      const curW = app.screen.width;
      const curH = app.screen.height;
      const curBounds = stage?.bounds || {
        xMin: 0,
        xMax: curW,
        yMin: 0,
        yMax: curH,
        width: curW,
        height: curH,
        minX: 0,
        maxX: curW,
        minY: 0,
        maxY: curH,
      };
      const curVisibleRect = stage?.visibleRect || {
        x: 0,
        y: 0,
        width: curW,
        height: curH,
        centerX: curW * 0.5,
        centerY: curH * 0.5,
      };
      risingWater.stageBounds = curBounds;
      risingWater.visibleRect = curVisibleRect;
      underwater.resize(curW, curH, curBounds, curVisibleRect);
    };

    window.addEventListener('resize', onStageResize);
    document.addEventListener('fullscreenchange', onStageResize);

    worldScene.ufoLayer.addChild(risingWater);
    worldScene.ufoLayer.addChild(underwater);

    const bubbleActors: AirBubbleActor[] = [];
    const spriteBubbleMap = new Map<PersonSprite, AirBubbleActor>();
    const bubbledSprites = new Set<PersonSprite>();

    // Danh sách các hiệu ứng tiếp đất (splashes & dizzy stars) cần dọn dẹp
    const splashEffects: TsunamiWaterSplash[] = [];
    const dizzyEffects: { dizzy: TsunamiDizzyStars; sprite: PersonSprite }[] = [];
    const bubbleFxLayers: Graphics[] = [];

    // 4G-09: Tạo sẵn bubbleActors cho N người trúng theo lưới dàn rộng computeTsunamiBubbleSlot
    const N = chosenSprites.length;
    for (let i = 0; i < N; i++) {
      const sprite = chosenSprites[i]!;
      const tsunamiSlot = computeTsunamiBubbleSlot(i, N, stageBounds);
      const targetX = tsunamiSlot.hoverX;
      const targetY = tsunamiSlot.hoverY;
      const radius = 66 * tsunamiSlot.bubbleScale;

      const bubble = new AirBubbleActor(
        sprite.person?.name || sprite.name || 'Người Trúng',
        radius,
        actorScale * tsunamiSlot.bubbleScale
      );
      bubble.reducedEffects = reducedEffects;
      bubble.startX = sprite.x;
      bubble.startY = sprite.y;
      bubble.targetX = targetX;
      bubble.targetY = targetY;
      bubble.x = sprite.x;
      bubble.y = sprite.y;
      bubble.scale.set(0, 0);
      bubble.visible = false;
      worldScene.ufoLayer.addChild(bubble);
      bubbleActors.push(bubble);
      spriteBubbleMap.set(sprite, bubble);
    }

    const timeline = new ChoreoTimeline();
    activeTimeline = timeline;

    try {
      // ==============================================================
      // GIAI ĐOẠN A: BÁO HIỆU NGẮN (~1.5s)
      // - Rung mặt đất: backdrop.setEffect('shake', { intensity: 0.5 })
      // - Nước rỉ ra từ cống và mép đường, chim bay tán loạn
      // - Còi cảnh báo cute wave_warning
      // - NPC, thú và người hoảng hốt: actors.applyEffectToKind('panic')
      // - Thoại hoảng loạn qua speech.say (owner: 'tsunami')
      // ==============================================================
      const durA = 1.5 * dramaFactor;
      timeline.addLabel('phase_a', 0);

      timeline.addCue('phase_a', {
        label: 'wave_warning_cue',
        sfx: 'wave_warning',
        visual: () => {
          ctx.reportProgress?.('intro', 0.2);

          // 1. Mặt đất rung nhẹ theo hợp đồng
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
      // - 4 lớp mặt nước dâng bao trọn stage.bounds
      // - backdrop.setEffect('waterLevel', 0.85) + 'tint' (0x4dd0e1) + 'lightRays'
      // - Lực nổi: actors.applyEffectToAll('float') nhấc bồng bềnh mọi thực thể
      // - BONG BÓNG ÔM ĐÚNG NGƯỜI: Phình ra quanh chính nhân vật tại chỗ
      // ==============================================================
      const durB = 2.2 * dramaFactor;
      timeline.addLabel('phase_b', durA);

      timeline.addCue('phase_b', {
        label: 'water_rising_cue',
        sfx: () => {
          audio.loop('underwater_loop');
        },
        visual: () => {
          ctx.reportProgress?.('action', 0.45);

          // Thiết lập hiệu ứng nền nước ngập toàn cảnh
          backdrop.setEffect('waterLevel', { intensity: 0.85 });
          backdrop.setEffect('tint', { color: 0x4dd0e1, intensity: 0.7 });
          backdrop.setEffect('lightRays', { color: 0x80deea, intensity: 0.55 });
        },
      });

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
            if (
              !bubbledSprites.has(sprite) &&
              risingWater.currentHeight >= screenHeight - spriteFootY - 20
            ) {
              bubbledSprites.add(sprite);
              bubbleBirthTimes.set(sprite, t);

              // Dev assertion: Người trong bong bóng chính là chosen
              assertTargetIsChosen(sprite.id, chosen);

              // Sử dụng bong bóng đã được khởi tạo sẵn từ đầu hàm
              const bubble = spriteBubbleMap.get(sprite);
              if (bubble) {
                bubble.visible = true;
                bubble.attachPerson(sprite, chosen);
              }
            }

            // Nếu đã được bọc bóng: diễn hoạt phình bóng đàn hồi quanh nhân vật
            const bubble = spriteBubbleMap.get(sprite);
            if (bubble && bubbledSprites.has(sprite)) {
              const birthT = bubbleBirthTimes.get(sprite) ?? t;
              const age = Math.min(1, (t - birthT) / 0.28);
              bubble.setInflateProgress(age);
            }
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN C: TOÀN CẢNH CHÌM DƯỚI NƯỚC (~2.2s)
      // - NỀN TOÀN CÁ: Đàn cá boids bơi lượn, sứa biển, rùa, cá mập con
      // - Người KHÔNG trúng trôi nổi mềm mại ở lớp sau
      // - Người TRÚNG: Bong bóng nổi lên giữa và tản đều vị trí layout
      // - CAMERA DYNAMIC FOCUS: Focus vào nhóm bong bóng nổi giữa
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

          // Đảm bảo toàn bộ chosenSprites đều đã được bọc bóng an toàn
          chosenSprites.forEach((sprite) => {
            if (!bubbledSprites.has(sprite)) {
              bubbledSprites.add(sprite);
              const bubble = spriteBubbleMap.get(sprite);
              if (bubble) {
                bubble.visible = true;
                bubble.attachPerson(sprite, chosen);
                bubble.setInflateProgress(1);
              }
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
          // 1. Cập nhật môi trường dưới nước
          underwater.update(dt, screenWidth, screenHeight);

          // 2. Người KHÔNG trúng trôi nổi mềm mại ở lớp sau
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

          // 4F-11 & 4G-09: Giữ bảng tên to rõ WinnerNamePill rực rỡ và giải va chạm chống đè chữ
          chosenSprites.forEach((sprite) => {
            stage.showWinnerNamePill(sprite);
            stage.syncWinnerNamePillPosition(sprite);
          });
          stage.resolveWinnerPillCollisions();
        },
      });

      // NHÃN & CUE bubble_float (J2): Khẳng định mọi bong bóng đều chứa người con visible
      const timeBubbleFloat = timeC + durC * 0.65;
      timeline.addLabel('bubble_float', timeBubbleFloat);
      timeline.addCue('bubble_float', {
        label: 'bubble_float',
        visual: () => {
          ctx.reportProgress?.('bubble_float', 0.75);
          globalEventBus.emit('mode:progress', { mode: 'tsunami', phase: 'bubble_float', progress: 0.75 } as any);
          bubbleActors.forEach((bubble) => {
            if (bubble.attachedSprite) {
              bubble.attachedSprite.root.visible = true;
              bubble.attachedSprite.root.alpha = 1;
            }
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN D: NƯỚC RÚT, BONG BÓNG VỠ & RƠI THẬT SỰ XUỐNG ĐẤT (~2.8s)
      // 4C-04: ĐẬP ĐI LÀM LẠI 100% HIỆU ỨNG BONG BÓNG PHÁT NỔ ANIME FX & NGƯỜI RƠI
      // ==============================================================
      const timeDrainStart = timeC + durC;
      const staggerDelay = Math.min(0.50, Math.max(0.35, 0.45 - N * 0.005)) * dramaFactor;
      const durSwell = 0.26; // 260ms phình căng rung lắc
      const durBurst = 0.85; // 850ms nổ tung tóe Anime + rơi tự do chạm đất và nảy
      const durAllFalls = Math.max(
        2.5,
        (Math.max(1, N) - 1) * staggerDelay + durSwell + durBurst + 0.5
      ) * dramaFactor;

      worldScene.ufoLayer.sortableChildren = true;

      timeline.addLabel('phase_drain_start', timeDrainStart);
      timeline.addCue('phase_drain_start', {
        label: 'water_withdraw_start_cue',
        sfx: () => {
          audio.stop('underwater_loop');
        },
        visual: () => {
          ctx.reportProgress?.('nuoc_rut', 0.85);
          underwater.visible = false;
          risingWater.visible = true;
        },
      });

      // Theo dõi thông tin trạng thái người rơi
      const releasedSprites = new Map<
        number,
        {
          sprite: PersonSprite;
          hoverX: number;
          hoverY: number;
          landingX: number;
          landingY: number;
          baseR: number;
          hasLanded: boolean;
        }
      >();

      for (let i = 0; i < bubbleActors.length; i++) {
        const bubble = bubbleActors[i]!;
        const person = chosen[i];
        const bubbleStartTime = timeDrainStart + i * staggerDelay;
        const burstTime = bubbleStartTime + durSwell;
        const landTime = burstTime + durBurst * 0.68; // Tiếp đất tại 68% của pha rơi (~510ms)
        const popLabel = `pop_${i}`;
        const fallLabel = `fall_${i}`;
        const landedLabel = `landed_${i}`;

        const hoverX = bubble.targetX;
        const hoverY = bubble.targetY;
        const chosenSprite = chosenSprites[i];
        const orig = chosenSprite ? initialPositions.get(chosenSprite) : null;
        const landingX = orig ? orig.x : hoverX;
        const landingY = orig ? orig.y : groundY;
        const baseR = bubble.bubbleRadius || 56;
        const bubbleFx = new Graphics();
        bubbleFx.zIndex = 98000;
        worldScene.ufoLayer.addChild(bubbleFx);
        bubbleFxLayers.push(bubbleFx);

        // 1. NHÃN pop_i: Bong bóng bắt đầu phình căng rung lắc báo hiệu sắp nổ (260ms)
        timeline.addLabel(popLabel, bubbleStartTime);
        timeline.addCue(popLabel, {
          label: popLabel,
          visual: () => {
            ctx.reportProgress?.(popLabel, 0.82 + (i / Math.max(1, N)) * 0.04);
            globalEventBus.emit('mode:progress', { mode: 'tsunami', phase: popLabel, progress: 0.82 + (i / Math.max(1, N)) * 0.04 } as any);
            bubble.setWarningStroke(true);
          },
        });

        // Diễn hoạt Bước 1: Bong bóng phình căng & rung lắc (260ms)
        timeline.addTween({
          start: bubbleStartTime,
          duration: durSwell,
          ease: ChoreoEase.linear,
          onUpdate: (p) => {
            const swell = 1 + 0.38 * p;
            const shakeX = Math.sin(p * Math.PI * 12) * 5 * p;
            bubble.setShellTransform(hoverX + shakeX, hoverY, swell);
            bubble.setWarningStroke(true);
            if (chosenSprite) {
              stage.showWinnerNamePill(chosenSprite);
              stage.syncWinnerNamePillPosition(chosenSprite);
              stage.resolveWinnerPillCollisions();
            }
          },
        });

        // 2. NHÃN fall_i: PHÁT NỔ TUNG TÓE KIỂU ANIME + BẮT ĐẦU RƠI TỰ DO (750ms)
        timeline.addLabel(fallLabel, burstTime);
        timeline.addCue(fallLabel, {
          label: fallLabel,
          sfx: 'bubble_pop',
          visual: () => {
            ctx.reportProgress?.(fallLabel, 0.86 + (i / Math.max(1, N)) * 0.04);
            globalEventBus.emit('mode:progress', { mode: 'tsunami', phase: fallLabel, progress: 0.86 + (i / Math.max(1, N)) * 0.04 } as any);
            if (!reducedEffects) {
              worldScene.shake(180, 4.5);
            }

            // TẮT NGAY LẬP TỨC VỎ BONG BÓNG TRÒN để thấy rõ bóng đã vỡ!
            bubble.hideBubbleShellImmediately();

            const rel = bubble.releasePerson();
            const sp = rel?.sprite ?? chosenSprite;
            if (sp) {
              sp.revealAsCapturedWinner();
              worldScene.crowdManager?.onTargetCaptured?.([sp.id]);
              const container = worldScene.crowdManager?.charactersContainer ?? worldScene.ufoLayer;
              container.addChild(sp.root);
              sp.x = hoverX;
              sp.y = hoverY;
              sp.root.position.set(hoverX, hoverY);
              sp.root.visible = true;
              sp.root.alpha = 1;
              sp.isControlled = true;
              sp.setPose('flail', { lock: true });

              releasedSprites.set(i, {
                sprite: sp,
                hoverX,
                hoverY,
                landingX,
                landingY,
                baseR,
                hasLanded: false,
              });
            }
          },
        });

        // 3. NHÃN landed_i: Chạm mặt nước / đất tại 68% của pha rơi
        timeline.addLabel(landedLabel, landTime);
        timeline.addCue(landedLabel, {
          label: landedLabel,
          sfx: 'wave_crash',
          visual: () => {
            ctx.reportProgress?.(landedLabel, 0.90 + (i / Math.max(1, N)) * 0.04);
            globalEventBus.emit('mode:progress', { mode: 'tsunami', phase: landedLabel, progress: 0.90 + (i / Math.max(1, N)) * 0.04 } as any);
            const state = releasedSprites.get(i);
            if (state) {
              state.hasLanded = true;
              const sp = state.sprite;

              // Vòng sao hoa mắt trên đầu
              const dizzy = new TsunamiDizzyStars(actorScale);
              dizzy.position.set(0, -78 * actorScale);
              sp.root.addChild(dizzy);
              dizzyEffects.push({ dizzy, sprite: sp });

              // Hiệu ứng hạt nước bắn
              if (!reducedEffects) {
                const splash = new TsunamiWaterSplash(state.landingX, state.landingY, 16);
                worldScene.ufoLayer.addChild(splash);
                splashEffects.push(splash);
              }

              // Câu thoại quip chiến thắng
              if (person) {
                const winQuip = getQuip() || `Tui sống rồi bà con ơiii!`;
                speech.say(person.id, `${person.name}: ${winQuip}`, {
                  owner: 'tsunami',
                  ttl: 3500,
                });
              }
            }
          },
        });

        // Diễn hoạt Bước 2: Hiệu ứng Nổ Anime 2D FX + Rơi tự do & Tiếp đất đàn hồi (750ms)
        timeline.addTween({
          start: burstTime,
          duration: durBurst,
          ease: ChoreoEase.linear,
          onUpdate: (p) => {
            bubbleFx.clear();
            const state = releasedSprites.get(i);
            if (!state) return;
            const sp = state.sprite;

            // 2A. Vẽ Hiệu ứng Nổ Anime 2D FX trong 420ms đầu (u từ 0 -> 1)
            const u = Math.min(1, p / 0.56);
            const easeOut = 1 - Math.pow(1 - u, 3);

            if (u < 1) {
              // Chớp Ngôi Sao Nổ 8 Cánh Anime Impact Frame trong 90ms đầu (u < 0.22)
              if (u < 0.22) {
                const starScale = 1 + (u / 0.22) * 0.85;
                drawAnimeImpactStar8(bubbleFx, hoverX, hoverY, baseR * starScale, 0xFFF7F2, 0xF72585);
              }

              // 2 Vòng Sóng Xung Kích Đồng Tâm (Double Shockwave Rings)
              const rOuter = baseR * (0.9 + 2.0 * easeOut);
              const rInner = baseR * (0.6 + 1.5 * easeOut);
              const ringAlpha = Math.max(0, 1 - u);
              bubbleFx.circle(hoverX, hoverY, rOuter).stroke({
                color: 0x98E4D6,
                width: Math.max(1, 6 * (1 - u)),
                alpha: ringAlpha,
              });
              bubbleFx.circle(hoverX, hoverY, rInner).stroke({
                color: 0xFF8FAB,
                width: Math.max(1, 4 * (1 - u)),
                alpha: ringAlpha * 0.9,
              });

              // 6 Lưỡi Liềm Nước (Anime Crescent Splash Arcs) + 18 Giọt Nước Bắn 360 Độ
              for (let k = 0; k < 18; k++) {
                const angle = (k * Math.PI * 2) / 18 + (i * 0.35);
                const speedDist = baseR * (0.8 + (k % 3 === 0 ? 2.4 : 1.75) * easeOut);
                const dropX = hoverX + Math.cos(angle) * speedDist;
                const dropY = hoverY + Math.sin(angle) * speedDist + 95 * u * u; // Trọng lực uốn cong giọt nước
                const dropR = Math.max(2, (k % 2 === 0 ? 7.5 : 5) * (1 - u * 0.65));
                const dropColor = k % 3 === 0 ? 0x98E4D6 : k % 3 === 1 ? 0xFFF7F2 : 0xFFE082;

                bubbleFx.circle(dropX, dropY, dropR)
                  .fill({ color: dropColor, alpha: ringAlpha })
                  .stroke({ color: 0x6B3A5B, width: 2, alpha: ringAlpha });
              }
            }

            // 2B. 4E-06: NGƯỜI BỊ RƠI TỰ DO XUYÊN QUA MẶT NƯỚC RA KHỎI VÙNG ĐẤT (out of bounds)
            const offscreenDropY = stage.bounds.yMax + 180;
            const fallT = Math.min(1, p / 0.85);
            const gravityCurve = fallT * fallT; // Gia tốc trọng lực rơi nhanh dần
            sp.x = hoverX;
            sp.y = hoverY + (offscreenDropY - hoverY) * gravityCurve;
            sp.root.position.set(sp.x, sp.y);
            sp.root.rotation = Math.sin(p * Math.PI * 6) * 0.35;
            sp.root.scale.set(1, 1); // Giữ kích cỡ nhân vật bình thường 1.0x!
            sp.setPose('flail', { lock: true });

            // Bảng tên to rõ trên topmostWinnerNameHUD đi theo đầu nhân vật cho tới khi chạm mép dưới màn hình:
            if (sp.y >= stage.bounds.yMax + 40) {
              sp.root.visible = false;
              stage.hideWinnerNamePill(sp.person?.id || sp.id);
            } else {
              stage.showWinnerNamePill(sp);
              stage.syncWinnerNamePillPosition(sp);
            }
          },
        });
      }

      // Tween tổng quát cho toàn bộ giai đoạn nước rút:
      // Mực nước hạ dần phẳng lặng, non-chosen actors hạ cánh về chỗ cũ, backdrop reset
      timeline.addTween({
        start: timeDrainStart,
        duration: durAllFalls,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          // 1. Mực nước rút dần xuống đáy
          risingWater.updateWithdraw(t, screenWidth, screenHeight);
          backdrop.setEffect('waterLevel', { intensity: (1 - t) * 0.85 });
          backdrop.setEffect('tint', { color: 0x4dd0e1, intensity: (1 - t) * 0.7 });
          backdrop.setEffect('lightRays', { color: 0x80deea, intensity: (1 - t) * 0.55 });

          // 2. Diễn viên không trúng (NPC, thú, props) dần hạ cánh an toàn về vị trí ban đầu
          nonChosenSprites.forEach((sprite) => {
            const orig = initialPositions.get(sprite);
            if (orig) {
              const settle = 1 - Math.pow(1 - t, 2);
              sprite.y = orig.y - (1 - settle) * 35;
              sprite.floatRotation = (1 - settle) * 0.05;
              if (t >= 0.85 && sprite.isPoseLocked) {
                sprite.resetPose();
              }
            }
          });

          // 3. Cập nhật các hạt nước bắn và vòng sao
          splashEffects.forEach((s) => s.update(dt * 60));
          dizzyEffects.forEach((d) => d.dizzy.update(dt * 60));

          // 4. Các bong bóng chưa nổ tiếp tục đung đưa
          bubbleActors.forEach((b) => {
            if (!b.isPopped) b.updatePhysics(dt);
          });
        },
      });

      // ==============================================================
      // GIAI ĐOẠN E: HOÀN TẤT & KHÔI PHỤC TOÀN CẢNH (tối thiểu ~0.8s theo hợp đồng 1.1)
      // ==============================================================
      const durOutro = Math.max(1.5, 1.5 * dramaFactor);
      const timeFinish = timeDrainStart + durAllFalls;
      timeline.addLabel('outro', timeFinish);

      timeline.addCue('outro', {
        label: 'outro',
        visual: () => {
          ctx.reportProgress?.('outro', 0.95);
          backdrop.resetAllEffects();
          void camera.reset(durOutro * 0.8);
        },
      });

      timeline.addTween({
        start: 'outro',
        duration: durOutro,
        ease: ChoreoEase.linear,
        onUpdate: (t) => {
          if (t >= 0.8) {
            underwater.visible = false;
            risingWater.visible = false;
          }
        },
      });

      // Tối thiểu 1.5 giây giữa pop cuối và result:show (4D-2)
      const lastBurstTime = timeDrainStart + (Math.max(1, N) - 1) * staggerDelay + durSwell;
      const timeResult = Math.max(timeFinish + durOutro, lastBurstTime + 1.6);
      timeline.addLabel('result:show', timeResult);
      timeline.addCue('result:show', {
        label: 'result:show',
        visual: () => {
          ctx.reportProgress?.('result:show', 1.0);
          globalEventBus.emit('mode:progress', { mode: 'tsunami', phase: 'result:show', progress: 1.0 } as any);

          // BẤT BIẾN DEV — 4D-2:
          // Trước result:show số nhãn pop_i = N, mọi bong bóng ở trạng thái popped (không còn visible), mọi người ở trạng thái landed
          const poppedBubbles = bubbleActors.filter((b) => b.isPopped && !b.visible);
          const allPopped = poppedBubbles.length === N;
          let allLanded = true;
          for (let k = 0; k < N; k++) {
            const st = releasedSprites.get(k);
            if (!st || !st.hasLanded) {
              allLanded = false;
              break;
            }
          }

          if (!allPopped || !allLanded) {
            const warnMsg = `[Tsunami Invariant Error] Trước result:show: popped=${poppedBubbles.length}/${N}, allLanded=${allLanded}`;
            console.error(warnMsg);
            globalEventBus.emit('debug:warning', {
              timestamp: Date.now(),
              message: warnMsg,
              round: ctx.round,
            });
          }
        },
      });
      timeline.addLabel('final_end', timeResult + 0.1);

      // Chạy toàn bộ chuỗi hoạt ảnh đồng bộ ChoreoTimeline được bảo vệ bởi choreo.step
      await choreo.step(
        'tsunami_choreo_run',
        {
          maxMs: 25000,
          onTimeout: () => {
            tsunamiMode.abort?.('TIMEOUT');
          },
        },
        async () => {
          if (isAborted) return;
          await timeline.play({ reducedEffects });
        }
      );

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // Dọn dẹp an toàn tuyệt đối mọi tài nguyên theo hợp đồng
      activeTimeline = null;
      audio.stop('underwater_loop');
      timeline.cancel();

      // Dọn sạch hiệu ứng nền, camera và thu hồi câu thoại
      backdrop.resetAllEffects();
      speech.clearByOwner('tsunami');
      stage.clearAllWinnerNamePills();
      actors.resetAll();
      camera.reset(0.2).catch(() => {});

      // Dọn dẹp splash effects
      for (const splash of splashEffects) {
        splash.destroy({ children: true });
      }

      // Dọn dẹp dizzy stars
      for (const d of dizzyEffects) {
        if (d.dizzy.parent) {
          d.dizzy.parent.removeChild(d.dizzy);
        }
        d.dizzy.destroy({ children: true });
      }

      // Trả lại sprite của người trúng về charactersContainer nếu còn sót trong bong bóng
      for (const bubble of bubbleActors) {
        if (bubble.attachedSprite && worldScene.crowdManager) {
          worldScene.crowdManager.charactersContainer.addChild(bubble.attachedSprite.root);
        }
        bubble.destroy({ children: true });
      }

      for (const fx of bubbleFxLayers) {
        if (fx.parent) {
          fx.parent.removeChild(fx);
        }
        fx.destroy({ children: true });
      }

      window.removeEventListener('resize', onStageResize);
      document.removeEventListener('fullscreenchange', onStageResize);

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
            s.root.scale.set(orig.scaleX, orig.scaleY);
          }
          s.root.alpha = 1;
          s.isControlled = false;
          s.floatOffsetY = 0;
          s.floatRotation = 0;
          s.floatScaleX = 1;
          s.floatScaleY = 1;
          s.unlockPose();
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
